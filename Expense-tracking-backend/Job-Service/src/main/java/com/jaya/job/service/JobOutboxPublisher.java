package com.jaya.job.service;

import com.jaya.common.messaging.MessagingPort;
import com.jaya.job.model.JobOutbox;
import com.jaya.job.repository.JobOutboxRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.Map;

@Component
public class JobOutboxPublisher {
    private final JobOutboxRepository outbox;
    private final MessagingPort messaging;

    @Autowired
    public JobOutboxPublisher(JobOutboxRepository outbox,
                              @Autowired(required = false) MessagingPort messaging) {
        this.outbox = outbox;
        this.messaging = messaging;
    }

    @Scheduled(fixedDelayString = "${jobs.outbox-delay-ms:1000}")
    @Transactional
    public void publishPending() {
        if (messaging == null) return;
        for (JobOutbox command : outbox.findTop100ByPublishedAtIsNullOrderByCreatedAtAsc()) {
            try {
                messaging.send("expense.jobs.commands", command.getJobId(),
                        Map.of("jobId", command.getJobId(), "type", command.getType(),
                                "payload", command.getPayload()));
                command.setAttemptCount(command.getAttemptCount() + 1);
                command.setPublishedAt(Instant.now());
                outbox.save(command);
            } catch (RuntimeException ex) {
                command.setAttemptCount(command.getAttemptCount() + 1);
                outbox.save(command);
            }
        }
    }
}
