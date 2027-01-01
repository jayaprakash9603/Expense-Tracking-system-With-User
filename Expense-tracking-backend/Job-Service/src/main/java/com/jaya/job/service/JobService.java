package com.jaya.job.service;

import com.jaya.job.dto.JobDtos.*;
import com.jaya.job.model.*;
import com.jaya.job.repository.*;
import jakarta.persistence.OptimisticLockException;
import org.springframework.dao.OptimisticLockingFailureException;
import org.springframework.data.domain.*;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import java.util.List;
import java.time.Instant;

@Service
public class JobService {
    private final JobRepository jobs;
    private final JobResultRepository results;
    private final JobErrorRepository errors;
    private final JobArtifactRepository artifacts;
    private final JobOutboxRepository outbox;

    public JobService(JobRepository jobs, JobResultRepository results,
                      JobErrorRepository errors, JobArtifactRepository artifacts,
                      JobOutboxRepository outbox) {
        this.jobs = jobs; this.results = results; this.errors = errors;
        this.artifacts = artifacts; this.outbox = outbox;
    }

    @Transactional
    public JobResponse create(Integer ownerId, CreateJobRequest request) {
        if (request.idempotencyKey() != null && !request.idempotencyKey().isBlank()) {
            var existing = jobs.findByOwnerIdAndIdempotencyKey(ownerId, request.idempotencyKey());
            if (existing.isPresent()) return response(existing.get());
        }
        Job job = new Job();
        job.setOwnerId(ownerId); job.setType(request.type());
        job.setIdempotencyKey(request.idempotencyKey());
        job.setInputPayload(request.inputPayload());
        job.setTotalRecords(request.totalRecords());
        job.setMaxRetries(request.maxRetries() > 0 ? request.maxRetries() : 3);
        Job saved = jobs.save(job);
        if (outbox != null) {
            JobOutbox command = new JobOutbox();
            command.setJobId(saved.getId());
            command.setType(saved.getType());
            command.setPayload(saved.getInputPayload() == null ? "{}" : saved.getInputPayload());
            outbox.save(command);
        }
        return response(saved);
    }

    @Transactional(readOnly = true)
    public Page<JobResponse> list(Integer ownerId, Pageable pageable) {
        return jobs.findByOwnerId(ownerId, pageable).map(this::response);
    }

    @Transactional(readOnly = true)
    public JobDetails get(Integer ownerId, String id) {
        Job job = owned(ownerId, id);
        return new JobDetails(response(job),
                results.findByJobIdOrderByCreatedAtAsc(id).stream().map(this::result).toList(),
                errors.findByJobIdOrderByCreatedAtAsc(id).stream().map(this::error).toList(),
                artifacts.findByJobIdOrderByCreatedAtAsc(id).stream().map(this::artifact).toList());
    }

    @Transactional
    public JobResponse updateStatus(Integer ownerId, String id, StatusRequest request) {
        Job job = owned(ownerId, id);
        if (!validTransition(job.getStatus(), request.status())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Invalid job status transition");
        }
        job.setStatus(request.status());
        if (request.status() == JobStatus.PROCESSING || request.status() == JobStatus.RUNNING) {
            if (job.getStartedAt() == null) job.setStartedAt(Instant.now());
            job.setLastHeartbeatAt(Instant.now());
        }
        if (request.status() == JobStatus.COMPLETED || request.status() == JobStatus.PARTIALLY_COMPLETED
                || request.status() == JobStatus.FAILED || request.status() == JobStatus.CANCELLED
                || request.status() == JobStatus.SUCCEEDED) {
            job.setCompletedAt(Instant.now());
        }
        try { return response(jobs.saveAndFlush(job)); }
        catch (OptimisticLockException | OptimisticLockingFailureException ex) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Job was modified concurrently");
        }
    }

    @Transactional
    public JobResponse cancel(Integer ownerId, String id) {
        Job job = owned(ownerId, id);
        if (job.getStatus() == JobStatus.COMPLETED || job.getStatus() == JobStatus.SUCCEEDED
                || job.getStatus() == JobStatus.FAILED || job.getStatus() == JobStatus.CANCELLED
                || job.getStatus() == JobStatus.TIMED_OUT) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Job cannot be cancelled in its current state");
        }
        job.setCancelRequested(true);
        job.setStatus(JobStatus.CANCEL_REQUESTED);
        return response(jobs.saveAndFlush(job));
    }

    @Transactional
    public JobResponse progress(Integer ownerId, String id, long processed, long successful, long failed) {
        Job job = owned(ownerId, id);
        if (job.isCancelRequested()) throw new ResponseStatusException(HttpStatus.CONFLICT, "Job cancellation requested");
        job.setProcessedRecords(Math.max(0, processed));
        job.setSuccessfulRecords(Math.max(0, successful));
        job.setFailedRecords(Math.max(0, failed));
        job.setLastHeartbeatAt(Instant.now());
        return response(jobs.saveAndFlush(job));
    }

    @Transactional
    public ResultResponse addResult(Integer ownerId, String id, ResultRequest request) {
        Job job = owned(ownerId, id);
        JobResult result = new JobResult(); result.setJob(job); result.setPayload(request.payload());
        return result(results.save(result));
    }
    @Transactional
    public ErrorResponse addError(Integer ownerId, String id, ErrorRequest request) {
        Job job = owned(ownerId, id);
        JobError error = new JobError(); error.setJob(job); error.setCode(request.code()); error.setMessage(request.message());
        return error(errors.save(error));
    }
    @Transactional
    public ArtifactResponse addArtifact(Integer ownerId, String id, ArtifactRequest request) {
        Job job = owned(ownerId, id);
        JobArtifact artifact = new JobArtifact(); artifact.setJob(job); artifact.setName(request.name());
        artifact.setLocation(request.location()); artifact.setContentType(request.contentType());
        if (request.contentBase64() != null && !request.contentBase64().isBlank()) {
            try {
                artifact.setContent(java.util.Base64.getDecoder().decode(request.contentBase64()));
            } catch (IllegalArgumentException ex) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid artifact content");
            }
        }
        return artifact(artifacts.save(artifact));
    }

    @Transactional(readOnly = true)
    public JobArtifact artifactContent(Integer ownerId, String jobId, Long artifactId) {
        owned(ownerId, jobId);
        return artifacts.findById(artifactId)
                .filter(a -> a.getJob().getId().equals(jobId))
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Artifact not found"));
    }

    private Job owned(Integer ownerId, String id) {
        return jobs.findByIdAndOwnerId(id, ownerId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Job not found"));
    }
    private boolean validTransition(JobStatus from, JobStatus to) {
        if (from == to) return true;
        return switch (from) {
            case PENDING -> to == JobStatus.QUEUED || to == JobStatus.CANCEL_REQUESTED;
            case QUEUED -> to == JobStatus.PROCESSING || to == JobStatus.RUNNING
                    || to == JobStatus.CANCEL_REQUESTED || to == JobStatus.CANCELLED || to == JobStatus.FAILED;
            case PROCESSING, RUNNING -> to == JobStatus.COMPLETED || to == JobStatus.SUCCEEDED
                    || to == JobStatus.PARTIALLY_COMPLETED || to == JobStatus.FAILED
                    || to == JobStatus.CANCEL_REQUESTED || to == JobStatus.CANCELLED;
            case CANCEL_REQUESTED -> to == JobStatus.CANCELLED || to == JobStatus.FAILED;
            case COMPLETED, PARTIALLY_COMPLETED, SUCCEEDED, FAILED, CANCELLED, TIMED_OUT -> false;
        };
    }
    private JobResponse response(Job j) {
        return new JobResponse(j.getId(), j.getOwnerId(), j.getType(), j.getStatus(), j.getIdempotencyKey(),
                j.getInputPayload(), j.getVersion(), j.getTotalRecords(), j.getProcessedRecords(),
                j.getSuccessfulRecords(), j.getFailedRecords(), j.getRetryCount(), j.getMaxRetries(),
                j.isCancelRequested(), j.getStartedAt(), j.getCompletedAt(), j.getCreatedAt(), j.getUpdatedAt());
    }
    private ResultResponse result(JobResult r) { return new ResultResponse(r.getId(), r.getPayload(), r.getCreatedAt()); }
    private ErrorResponse error(JobError e) { return new ErrorResponse(e.getId(), e.getCode(), e.getMessage(), e.getCreatedAt()); }
    private ArtifactResponse artifact(JobArtifact a) { return new ArtifactResponse(a.getId(), a.getName(), a.getLocation(), a.getContentType(), a.getCreatedAt()); }
}
