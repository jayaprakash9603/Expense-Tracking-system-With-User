package com.jaya.job.controller;

import com.jaya.common.dto.UserDTO;
import com.jaya.common.api.v1.ApiEnvelope;
import com.jaya.common.api.v1.ApiMeta;
import com.jaya.common.service.client.IUserServiceClient;
import com.jaya.job.dto.JobDtos.*;
import com.jaya.job.model.JobArtifact;
import com.jaya.job.service.JobService;
import jakarta.validation.Valid;
import org.springframework.data.domain.*;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/jobs")
public class JobController {
    private final JobService service;
    private final IUserServiceClient users;
    public JobController(JobService service, IUserServiceClient users) {
        this.service = service; this.users = users;
    }
    @PostMapping
    public ResponseEntity<ApiEnvelope<JobResponse>> create(@RequestHeader("Authorization") String jwt,
                                               @RequestHeader(value = "Idempotency-Key", required = false) String idempotencyKey,
                                               @Valid @RequestBody CreateJobRequest request) {
        CreateJobRequest normalized = request.idempotencyKey() == null && idempotencyKey != null
                ? new CreateJobRequest(request.type(), idempotencyKey, request.inputPayload(),
                request.totalRecords(), request.maxRetries()) : request;
        return ResponseEntity.status(HttpStatus.ACCEPTED).body(ok(service.create(owner(jwt), normalized)));
    }
    @GetMapping
    public ApiEnvelope<Page<JobResponse>> list(@RequestHeader("Authorization") String jwt,
                                  @PageableDefault(size = 20, sort = "createdAt", direction = Sort.Direction.DESC)
                                  Pageable pageable) {
        return ok(service.list(owner(jwt), pageable));
    }
    @GetMapping("/{id}")
    public ApiEnvelope<JobDetails> get(@RequestHeader("Authorization") String jwt, @PathVariable String id) {
        return ok(service.get(owner(jwt), id));
    }
    @PatchMapping("/{id}/status")
    public ApiEnvelope<JobResponse> status(@RequestHeader("Authorization") String jwt, @PathVariable String id,
                              @Valid @RequestBody StatusRequest request) {
        return ok(service.updateStatus(owner(jwt), id, request));
    }
    @PostMapping("/{id}/results")
    public ApiEnvelope<ResultResponse> result(@RequestHeader("Authorization") String jwt, @PathVariable String id,
                                 @Valid @RequestBody ResultRequest request) {
        return ok(service.addResult(owner(jwt), id, request));
    }
    @PostMapping("/{id}/errors")
    public ApiEnvelope<ErrorResponse> error(@RequestHeader("Authorization") String jwt, @PathVariable String id,
                               @Valid @RequestBody ErrorRequest request) {
        return ok(service.addError(owner(jwt), id, request));
    }
    @PostMapping("/{id}/artifacts")
    public ApiEnvelope<ArtifactResponse> artifact(@RequestHeader("Authorization") String jwt, @PathVariable String id,
                                     @Valid @RequestBody ArtifactRequest request) {
        return ok(service.addArtifact(owner(jwt), id, request));
    }
    @GetMapping("/{id}/results")
    public ApiEnvelope<JobDetails> results(@RequestHeader("Authorization") String jwt, @PathVariable String id) {
        return ok(service.get(owner(jwt), id));
    }
    @PostMapping("/{id}/cancel")
    public ApiEnvelope<JobResponse> cancel(@RequestHeader("Authorization") String jwt, @PathVariable String id) {
        return ok(service.cancel(owner(jwt), id));
    }
    @GetMapping("/{id}/artifacts/{artifactId}")
    public ResponseEntity<byte[]> downloadArtifact(@RequestHeader("Authorization") String jwt,
                                                    @PathVariable String id,
                                                    @PathVariable Long artifactId) {
        JobArtifact artifact = service.artifactContent(owner(jwt), id, artifactId);
        if (artifact.getContent() == null) {
            throw new org.springframework.web.server.ResponseStatusException(
                    HttpStatus.NOT_FOUND, "Artifact content is not available");
        }
        MediaType type = MediaType.APPLICATION_OCTET_STREAM;
        try {
            if (artifact.getContentType() != null) type = MediaType.parseMediaType(artifact.getContentType());
        } catch (IllegalArgumentException ignored) {
            // Fall back to a safe binary content type.
        }
        return ResponseEntity.ok().contentType(type)
                .header(HttpHeaders.CONTENT_DISPOSITION,
                        "attachment; filename=\"" + artifact.getName().replaceAll("[^A-Za-z0-9._-]", "_") + "\"")
                .body(artifact.getContent());
    }
    @PostMapping("/{id}/progress")
    public ApiEnvelope<JobResponse> progress(@RequestHeader("Authorization") String jwt, @PathVariable String id,
                                             @RequestParam long processedRecords,
                                             @RequestParam long successfulRecords,
                                             @RequestParam long failedRecords) {
        return ok(service.progress(owner(jwt), id, processedRecords, successfulRecords, failedRecords));
    }
    private <T> ApiEnvelope<T> ok(T data) {
        return ApiEnvelope.success(data, ApiMeta.builder().requestId(java.util.UUID.randomUUID().toString())
                .path("/api/v1/jobs").service("JOB-SERVICE").build());
    }
    private Integer owner(String jwt) {
        UserDTO user = users.getUserProfile(jwt);
        if (user == null || user.getId() == null) {
            throw new org.springframework.web.server.ResponseStatusException(HttpStatus.UNAUTHORIZED, "Unauthenticated");
        }
        return user.getId();
    }
}
