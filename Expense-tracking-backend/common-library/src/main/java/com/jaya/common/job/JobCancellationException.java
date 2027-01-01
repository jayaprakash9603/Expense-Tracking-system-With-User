package com.jaya.common.job;

public class JobCancellationException extends RuntimeException {
    public JobCancellationException() {
        super("Job cancellation requested");
    }
}
