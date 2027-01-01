package com.jaya.job.repository;
import com.jaya.job.model.JobError;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
public interface JobErrorRepository extends JpaRepository<JobError, Long> {
    List<JobError> findByJobIdOrderByCreatedAtAsc(String jobId);
}
