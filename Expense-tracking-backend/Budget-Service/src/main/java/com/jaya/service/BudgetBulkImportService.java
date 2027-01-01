package com.jaya.service;

import com.jaya.common.config.FeignAuthForwardingConfig;
import com.jaya.models.Budget;
import com.jaya.util.BulkProgressTracker;
import jakarta.annotation.PreDestroy;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.concurrent.LinkedBlockingQueue;
import java.util.concurrent.RejectedExecutionException;
import java.util.concurrent.ThreadFactory;
import java.util.concurrent.ThreadPoolExecutor;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicInteger;

/**
 * Creates budgets from a bulk import in the background while the client polls progress.
 * Each row goes through {@link BudgetService#createBudget}, so the usual validation and ownership rules apply.
 * A row that fails is counted as skipped and the job moves on to the next row.
 *
 * <p>The worker pool is private to this service on purpose: registering another TaskExecutor bean would change
 * the default executor used by the existing {@code @Async} notification methods in this service.
 */
@Service
@Slf4j
public class BudgetBulkImportService {

    private static final int MAX_QUEUED_JOBS = 50;

    private final BudgetService budgetService;
    private final BulkProgressTracker progressTracker;
    private final ThreadPoolExecutor workers = new ThreadPoolExecutor(
            2, 2, 60L, TimeUnit.SECONDS,
            new LinkedBlockingQueue<>(MAX_QUEUED_JOBS),
            namedThreads("budget-bulk-"),
            new ThreadPoolExecutor.AbortPolicy());

    public BudgetBulkImportService(BudgetService budgetService, BulkProgressTracker progressTracker) {
        this.budgetService = budgetService;
        this.progressTracker = progressTracker;
    }

    /**
     * Registers a job and processes the budgets in the background.
     *
     * @return the job id the client polls for progress
     * @throws IllegalStateException when too many jobs are already waiting
     */
    public String startImport(List<Budget> budgets, Integer ownerId, String authToken) {
        String jobId = progressTracker.start(ownerId, budgets.size(), "Bulk budgets import started");
        try {
            workers.execute(() -> runImport(budgets, ownerId, authToken, jobId));
        } catch (RejectedExecutionException ex) {
            progressTracker.remove(jobId);
            throw new IllegalStateException("Too many budget imports are in progress. Try again shortly.", ex);
        }
        return jobId;
    }

    private void runImport(List<Budget> budgets, Integer ownerId, String authToken, String jobId) {
        try {
            FeignAuthForwardingConfig.setAsyncAuthToken(authToken);
            int saved = 0;
            int skipped = 0;
            String firstIssue = null;
            for (Budget incoming : budgets) {
                try {
                    budgetService.createBudget(toNewBudget(incoming), ownerId);
                    saved++;
                } catch (Exception ex) {
                    skipped++;
                    if (firstIssue == null) {
                        firstIssue = ex.getMessage();
                    }
                    log.warn("Skipped a budget during bulk import for user {}: {}", ownerId, ex.getMessage());
                }
                progressTracker.increment(jobId, 1);
            }
            progressTracker.complete(jobId, summarize(saved, skipped, firstIssue), saved, skipped);
        } catch (RuntimeException ex) {
            log.error("Bulk budget import {} failed", jobId, ex);
            progressTracker.fail(jobId, "Budget import failed: " + ex.getMessage());
        } finally {
            FeignAuthForwardingConfig.clearAsyncAuthToken();
        }
    }

    /**
     * Copies only the fields a client may set on create. Id, linked expenses and notification flags are never taken
     * from the request, so a row cannot overwrite an existing budget or attach expenses it does not own.
     */
    private static Budget toNewBudget(Budget incoming) {
        if (incoming == null) {
            throw new IllegalArgumentException("Budget row is empty");
        }
        Budget budget = new Budget();
        budget.setName(incoming.getName());
        budget.setDescription(incoming.getDescription());
        budget.setAmount(incoming.getAmount());
        budget.setRemainingAmount(incoming.getAmount());
        budget.setStartDate(incoming.getStartDate());
        budget.setEndDate(incoming.getEndDate());
        return budget;
    }

    private static String summarize(int saved, int skipped, String firstIssue) {
        String savedText = "Saved " + saved + (saved == 1 ? " budget" : " budgets");
        if (skipped == 0) {
            return savedText + ".";
        }
        return savedText + ", skipped " + skipped + ". First issue: " + (firstIssue == null ? "unknown" : firstIssue);
    }

    private static ThreadFactory namedThreads(String prefix) {
        AtomicInteger counter = new AtomicInteger(1);
        return task -> {
            Thread thread = new Thread(task, prefix + counter.getAndIncrement());
            thread.setDaemon(true);
            return thread;
        };
    }

    @PreDestroy
    public void shutdown() {
        workers.shutdownNow();
    }
}
