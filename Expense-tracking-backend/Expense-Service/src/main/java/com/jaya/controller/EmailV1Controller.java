package com.jaya.controller;

import com.jaya.common.api.v1.ApiEnvelope;
import com.jaya.common.api.v1.ApiMeta;
import com.jaya.common.email.EmailRequest;
import com.jaya.common.job.DurableJobClient;
import com.jaya.common.job.JobStatus;
import com.jaya.common.processing.ProcessingMode;
import com.jaya.common.service.client.IUserServiceClient;
import com.jaya.common.dto.UserDTO;
import com.jaya.service.EmailService;
import jakarta.validation.Valid;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import java.util.Map;
import java.util.UUID;
import java.util.concurrent.CompletableFuture;

@RestController
@RequestMapping("/api/v1/emails")
public class EmailV1Controller {
    private final EmailService emailService;
    private final IUserServiceClient users;
    private final DurableJobClient jobs;

    public EmailV1Controller(EmailService emailService, IUserServiceClient users, DurableJobClient jobs) {
        this.emailService = emailService; this.users = users; this.jobs = jobs;
    }

    @PostMapping
    public ResponseEntity<ApiEnvelope<?>> send(@RequestHeader("Authorization") String jwt,
                                                @RequestHeader(value = "Idempotency-Key", required = false) String key,
                                                @RequestParam(defaultValue = "AUTO") ProcessingMode processingMode,
                                                @Valid @RequestBody EmailRequest request) {
        authenticated(jwt);
        ProcessingMode mode = processingMode == ProcessingMode.AUTO
                ? (request.getRecipients().size() > 1 || request.getAttachments() != null
                    && !request.getAttachments().isEmpty() ? ProcessingMode.ASYNC : ProcessingMode.SYNC)
                : processingMode;
        if (mode == ProcessingMode.SYNC) {
            emailService.send(request);
            return ResponseEntity.ok(success(Map.of("status", "SENT")));
        }
        String jobId = jobs.create(jwt, "EMAIL_BATCH", request.getRecipients().size(), key,
                "{\"recipients\":" + request.getRecipients().size() + "}");
        jobs.status(jwt, jobId, JobStatus.PROCESSING);
        CompletableFuture.runAsync(() -> {
            try {
                emailService.send(request);
                jobs.progress(jwt, jobId, request.getRecipients().size(),
                        request.getRecipients().size(), 0);
                jobs.status(jwt, jobId, JobStatus.COMPLETED);
            } catch (RuntimeException ex) {
                try { jobs.status(jwt, jobId, JobStatus.FAILED); } catch (RuntimeException ignored) { }
            }
        });
        return ResponseEntity.accepted().body(success(Map.of(
                "jobId", jobId, "status", "QUEUED", "jobType", "EMAIL_BATCH")));
    }

    private UserDTO authenticated(String jwt) {
        UserDTO user = users.getUserProfile(jwt);
        if (user == null || user.getId() == null)
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Unauthenticated");
        return user;
    }
    private <T> ApiEnvelope<T> success(T data) {
        return ApiEnvelope.success(data, ApiMeta.builder().requestId(UUID.randomUUID().toString())
                .path("/api/v1/emails").service("EXPENSE-SERVICE").build());
    }
}
