package com.jaya.job.repository;
import com.jaya.job.model.JobResult;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
public interface JobResultRepository extends JpaRepository<JobResult, Long> {
    List<JobResult> findByJobIdOrderByCreatedAtAsc(String jobId);
}
