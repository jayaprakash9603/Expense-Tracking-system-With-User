package com.jaya.job.repository;

import com.jaya.job.model.JobOutbox;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface JobOutboxRepository extends JpaRepository<JobOutbox, Long> {
    List<JobOutbox> findTop100ByPublishedAtIsNullOrderByCreatedAtAsc();
}
