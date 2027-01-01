package com.jaya.common.job;

import jakarta.validation.constraints.Min;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class RetryPolicy {
    @Min(0)
    @Builder.Default
    private int maxAttempts = 3;
    @Min(0)
    @Builder.Default
    private long backoffMillis = 1000;
}
