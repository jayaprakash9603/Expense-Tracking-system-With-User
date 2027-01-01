package com.jaya.service;

import com.jaya.common.config.FeignAuthForwardingConfig;
import com.jaya.models.PaymentMethod;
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
 * Creates payment methods from a bulk import in the background while the client polls progress.
 * Each row goes through {@link PaymentMethodService#createPaymentMethod}, so the duplicate check (same name and type)
 * still applies. A duplicate or invalid row is counted as skipped and the job moves on to the next row.
 *
 * <p>The worker pool is private to this service, the same as in the budget import.
 */
@Service
@Slf4j
public class PaymentMethodBulkImportService {

    private static final int MAX_QUEUED_JOBS = 50;
    private static final String DEFAULT_TYPE = "expense";

    private final PaymentMethodService paymentMethodService;
    private final BulkProgressTracker progressTracker;
    private final ThreadPoolExecutor workers = new ThreadPoolExecutor(
            2, 2, 60L, TimeUnit.SECONDS,
            new LinkedBlockingQueue<>(MAX_QUEUED_JOBS),
            namedThreads("payment-bulk-"),
            new ThreadPoolExecutor.AbortPolicy());

    public PaymentMethodBulkImportService(PaymentMethodService paymentMethodService,
                                          BulkProgressTracker progressTracker) {
        this.paymentMethodService = paymentMethodService;
        this.progressTracker = progressTracker;
    }

    /**
     * Registers a job and processes the payment methods in the background.
     *
     * @return the job id the client polls for progress
     * @throws IllegalStateException when too many jobs are already waiting
     */
    public String startImport(List<PaymentMethod> paymentMethods, Integer ownerId, String authToken) {
        String jobId = progressTracker.start(ownerId, paymentMethods.size(),
                "Bulk payment methods import started");
        try {
            workers.execute(() -> runImport(paymentMethods, ownerId, authToken, jobId));
        } catch (RejectedExecutionException ex) {
            progressTracker.remove(jobId);
            throw new IllegalStateException("Too many payment method imports are in progress. Try again shortly.", ex);
        }
        return jobId;
    }

    private void runImport(List<PaymentMethod> paymentMethods, Integer ownerId, String authToken, String jobId) {
        try {
            FeignAuthForwardingConfig.setAsyncAuthToken(authToken);
            int saved = 0;
            int skipped = 0;
            String firstIssue = null;
            for (PaymentMethod incoming : paymentMethods) {
                try {
                    paymentMethodService.createPaymentMethod(ownerId, toNewPaymentMethod(incoming));
                    saved++;
                } catch (Exception ex) {
                    skipped++;
                    if (firstIssue == null) {
                        firstIssue = ex.getMessage();
                    }
                    log.warn("Skipped a payment method during bulk import for user {}: {}", ownerId, ex.getMessage());
                }
                progressTracker.increment(jobId, 1);
            }
            progressTracker.complete(jobId, summarize(saved, skipped, firstIssue), saved, skipped);
        } catch (RuntimeException ex) {
            log.error("Bulk payment method import {} failed", jobId, ex);
            progressTracker.fail(jobId, "Payment methods import failed: " + ex.getMessage());
        } finally {
            FeignAuthForwardingConfig.clearAsyncAuthToken();
        }
    }

    /**
     * Copies only the fields a client may set on create. Id and the user/expense link collections are never taken
     * from the request.
     */
    private static PaymentMethod toNewPaymentMethod(PaymentMethod incoming) {
        if (incoming == null || incoming.getName() == null || incoming.getName().isBlank()) {
            throw new IllegalArgumentException("Payment method name is required");
        }
        PaymentMethod paymentMethod = new PaymentMethod();
        paymentMethod.setName(incoming.getName().trim());
        paymentMethod.setType(incoming.getType() == null || incoming.getType().isBlank()
                ? DEFAULT_TYPE
                : incoming.getType().trim());
        paymentMethod.setDescription(trimmedOrEmpty(incoming.getDescription()));
        paymentMethod.setColor(trimmedOrEmpty(incoming.getColor()));
        paymentMethod.setIcon(trimmedOrEmpty(incoming.getIcon()));
        paymentMethod.setGlobal(incoming.isGlobal());
        return paymentMethod;
    }

    private static String trimmedOrEmpty(String value) {
        return value == null ? "" : value.trim();
    }

    private static String summarize(int saved, int skipped, String firstIssue) {
        String savedText = "Saved " + saved + (saved == 1 ? " payment method" : " payment methods");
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
