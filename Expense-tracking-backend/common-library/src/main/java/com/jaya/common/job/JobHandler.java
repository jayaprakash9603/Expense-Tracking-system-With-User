package com.jaya.common.job;

public interface JobHandler<C, R> {
    JobType supportedType();
    JobResult<R> handle(C command, CancellationToken cancellationToken, ProgressReporter progressReporter);
}
