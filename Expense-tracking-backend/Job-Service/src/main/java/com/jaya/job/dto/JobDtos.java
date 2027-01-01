package com.jaya.job.dto;

import com.jaya.job.model.JobStatus;
import jakarta.validation.constraints.*;
import java.time.Instant;
import java.util.List;

public final class JobDtos {
    private JobDtos() {}
    public record CreateJobRequest(@NotBlank @Size(max = 120) String type,
                                   @Size(max = 255) String idempotencyKey,
                                   String inputPayload,
                                   @Min(0) long totalRecords,
                                   @Min(0) int maxRetries) {
        public CreateJobRequest(String type, String idempotencyKey, String inputPayload) {
            this(type, idempotencyKey, inputPayload, 0, 3);
        }
    }
    public record StatusRequest(@NotNull JobStatus status, @Size(max = 500) String message) {}
    public record ResultRequest(@NotBlank String payload) {}
    public record ErrorRequest(@NotBlank @Size(max = 80) String code, @NotBlank String message) {}
    public record ArtifactRequest(@NotBlank @Size(max = 255) String name,
                                  @NotBlank @Size(max = 500) String location,
                                  @Size(max = 120) String contentType,
                                  String contentBase64) {
        public ArtifactRequest(String name, String location, String contentType) {
            this(name, location, contentType, null);
        }
    }
    public record JobResponse(String id, Integer ownerId, String type, JobStatus status,
                              String idempotencyKey, String inputPayload, long version,
                              long totalRecords, long processedRecords, long successfulRecords,
                              long failedRecords, int retryCount, int maxRetries,
                              boolean cancelRequested, Instant startedAt, Instant completedAt,
                              Instant createdAt, Instant updatedAt) {
        public JobResponse(String id, Integer ownerId, String type, JobStatus status,
                           String idempotencyKey, String inputPayload, long version,
                           Instant createdAt, Instant updatedAt) {
            this(id, ownerId, type, status, idempotencyKey, inputPayload, version,
                    0, 0, 0, 0, 0, 3, false, null, null, createdAt, updatedAt);
        }
    }
    public record ResultResponse(Long id, String payload, Instant createdAt) {}
    public record ErrorResponse(Long id, String code, String message, Instant createdAt) {}
    public record ArtifactResponse(Long id, String name, String location, String contentType,
                                   Instant createdAt) {}
    public record JobDetails(JobResponse job, List<ResultResponse> results,
                             List<ErrorResponse> errors, List<ArtifactResponse> artifacts) {}
}
