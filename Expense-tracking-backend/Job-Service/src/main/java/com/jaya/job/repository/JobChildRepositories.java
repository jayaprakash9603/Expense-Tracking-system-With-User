package com.jaya.job.repository;

import com.jaya.job.model.*;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

interface JobResultRepositoryLegacy extends JpaRepository<JobResult, Long> {
    List<JobResult> findByJobIdOrderByCreatedAtAsc(String jobId);
}
interface JobErrorRepositoryLegacy extends JpaRepository<JobError, Long> {
    List<JobError> findByJobIdOrderByCreatedAtAsc(String jobId);
}
interface JobArtifactRepositoryLegacy extends JpaRepository<JobArtifact, Long> {
    List<JobArtifact> findByJobIdOrderByCreatedAtAsc(String jobId);
}
