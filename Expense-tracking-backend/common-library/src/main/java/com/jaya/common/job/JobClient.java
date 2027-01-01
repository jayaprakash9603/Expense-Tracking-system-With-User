package com.jaya.common.job;

import java.util.Optional;

public interface JobClient {
    JobSnapshot submit(JobCommand<?> command);
    Optional<JobSnapshot> find(String jobId);
    boolean cancel(String jobId);
}
