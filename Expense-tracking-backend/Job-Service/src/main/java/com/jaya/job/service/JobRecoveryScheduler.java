package com.jaya.job.service;

import com.jaya.job.model.Job;
import com.jaya.job.model.JobStatus;
import com.jaya.job.repository.JobRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.time.Duration;
import java.util.List;

/**
 * Converts abandoned processing jobs into retryable failures after a durable
 * heartbeat timeout. It never silently deletes state.
 */
@Component
public class JobRecoveryScheduler {
    private final JobRepository jobs;
    private final long timeoutSeconds;

    public JobRecoveryScheduler(JobRepository jobs,
                                @Value("${jobs.processing-timeout-seconds:900}") long timeoutSeconds) {
        this.jobs = jobs;
        this.timeoutSeconds = Math.max(60, timeoutSeconds);
    }

    @Scheduled(fixedDelayString = "${jobs.recovery-delay-ms:60000}")
    @Transactional
    public void recoverStaleJobs() {
        Instant cutoff = Instant.now().minus(Duration.ofSeconds(timeoutSeconds));
        List<Job> stale = jobs.findByStatusInAndLastHeartbeatAtBefore(
                List.of(JobStatus.PROCESSING, JobStatus.RUNNING), cutoff);
        for (Job job : stale) {
            if (job.getRetryCount() < job.getMaxRetries()) {
                job.setRetryCount(job.getRetryCount() + 1);
                job.setStatus(JobStatus.QUEUED);
                job.setLastHeartbeatAt(Instant.now());
            } else {
                job.setStatus(JobStatus.TIMED_OUT);
                job.setCompletedAt(Instant.now());
            }
        }
        if (!stale.isEmpty()) jobs.saveAll(stale);
    }
}
