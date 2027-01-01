package com.jaya.common.api.v1;

import com.fasterxml.jackson.annotation.JsonInclude;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.Instant;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@JsonInclude(JsonInclude.Include.NON_NULL)
public class ApiMeta {
    @Builder.Default
    private Instant timestamp = Instant.now();
    private String requestId;
    private String correlationId;
    private String traceId;
    private String spanId;
    private String jobId;
    private String path;
    private String service;
    private String serviceName;
    private Integer page;
    private Integer size;
    private Long totalElements;
    private Integer totalPages;
}
