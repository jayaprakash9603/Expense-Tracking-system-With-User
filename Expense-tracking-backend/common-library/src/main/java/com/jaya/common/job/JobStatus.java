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

    @Deprecated RUNNING,
    @Deprecated SUCCEEDED
}
