package com.jaya.job.model;

public enum JobStatus {
    PENDING, QUEUED, PROCESSING, COMPLETED, PARTIALLY_COMPLETED, FAILED,
    CANCEL_REQUESTED, CANCELLED, TIMED_OUT,
    /** Kept while older producers are migrated. */
    @Deprecated RUNNING,
    @Deprecated SUCCEEDED
}
