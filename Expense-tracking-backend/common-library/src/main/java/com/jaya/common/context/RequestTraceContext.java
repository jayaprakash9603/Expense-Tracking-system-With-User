package com.jaya.common.context;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class RequestTraceContext {
    private String requestId;
    private String traceId;
    private String correlationId;
    private String userId;
    private String serviceName;
}
