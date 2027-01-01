package com.jaya.job.repository;
import com.jaya.job.model.JobArtifact;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
public interface JobArtifactRepository extends JpaRepository<JobArtifact, Long> {
    List<JobArtifact> findByJobIdOrderByCreatedAtAsc(String jobId);
}
