package com.jaya.job.model;

public enum JobStatus {
    PENDING, QUEUED, PROCESSING, COMPLETED, PARTIALLY_COMPLETED, FAILED,
    CANCEL_REQUESTED, CANCELLED, TIMED_OUT,

    @Deprecated RUNNING,
    @Deprecated SUCCEEDED
}
