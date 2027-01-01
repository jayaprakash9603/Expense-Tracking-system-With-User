package com.jaya.common.job;

public enum JobStatus {
    PENDING,
    QUEUED,
    PROCESSING,
    COMPLETED,
    PARTIALLY_COMPLETED,
    FAILED,
    CANCEL_REQUESTED,
    CANCELLED,
    TIMED_OUT,
    /** Legacy aliases retained for source compatibility with existing adapters. */
    @Deprecated RUNNING,
    @Deprecated SUCCEEDED
}
