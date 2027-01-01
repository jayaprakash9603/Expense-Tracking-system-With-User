package com.jaya.common.context;

import jakarta.servlet.http.HttpServletRequest;
import org.springframework.web.context.request.RequestContextHolder;
import org.springframework.web.context.request.ServletRequestAttributes;

import java.util.UUID;

public final class RequestTraceContextUtil {
    private RequestTraceContextUtil() {
    }

    public static RequestTraceContext current() {
        ServletRequestAttributes attributes =
                (ServletRequestAttributes) RequestContextHolder.getRequestAttributes();
        HttpServletRequest request = attributes == null ? null : attributes.getRequest();
        return RequestTraceContext.builder()
                .requestId(value(request, RequestContextConstants.REQUEST_ID, UUID.randomUUID().toString()))
                .traceId(value(request, RequestContextConstants.TRACE_ID, UUID.randomUUID().toString()))
                .correlationId(value(request, RequestContextConstants.CORRELATION_ID, UUID.randomUUID().toString()))
                .userId(value(request, RequestContextConstants.USER_ID, null))
                .serviceName(value(request, RequestContextConstants.SERVICE_NAME, null))
                .build();
    }

    private static String value(HttpServletRequest request, String header, String fallback) {
        if (request == null) {
            return fallback;
        }
        String value = request.getHeader(header);
        return value == null || value.isBlank() ? fallback : value.trim();
    }
}
