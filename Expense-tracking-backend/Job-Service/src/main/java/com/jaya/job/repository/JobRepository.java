package com.jaya.job.repository;

import com.jaya.job.model.Job;
import org.springframework.data.domain.*;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;
import java.time.Instant;
import java.util.List;

public interface JobRepository extends JpaRepository<Job, String> {
    Optional<Job> findByOwnerIdAndIdempotencyKey(Integer ownerId, String idempotencyKey);
    Page<Job> findByOwnerId(Integer ownerId, Pageable pageable);
    Optional<Job> findByIdAndOwnerId(String id, Integer ownerId);
    List<Job> findByStatusInAndLastHeartbeatAtBefore(
            java.util.Collection<com.jaya.job.model.JobStatus> statuses, Instant cutoff);
}
