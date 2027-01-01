package com.jaya.common.job;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.Instant;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class JobSnapshot {
    private String jobId;
    private JobType type;
    private JobStatus status;
    private int progressPercent;
    private long totalRecords;
    private long processedRecords;
    private long successfulRecords;
    private long failedRecords;
    private int retryCount;
    private boolean cancelRequested;
    private String message;
    private String errorCode;
    private Instant createdAt;
    private Instant startedAt;
    private Instant completedAt;
}
