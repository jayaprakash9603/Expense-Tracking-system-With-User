package com.jaya.common.job;

public interface JobDispatcher {
    JobSnapshot dispatch(JobCommand<?> command);
}
