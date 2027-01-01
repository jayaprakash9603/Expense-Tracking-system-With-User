package com.jaya.common.job;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class JobCommand<T> {
    @NotBlank
    private String jobId;
    private Integer ownerId;
    @NotNull
    private JobType type;
    @NotNull
    private T payload;
    private RetryPolicy retryPolicy;
}
