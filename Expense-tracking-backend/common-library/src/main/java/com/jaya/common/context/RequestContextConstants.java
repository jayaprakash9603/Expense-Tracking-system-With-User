package com.jaya.common.context;

public final class RequestContextConstants {
    public static final String REQUEST_ID = "X-Request-Id";
    public static final String TRACE_ID = "X-Trace-Id";
    public static final String CORRELATION_ID = "X-Correlation-Id";
    public static final String USER_ID = "X-User-Id";
    public static final String SERVICE_NAME = "X-Service-Name";

    private RequestContextConstants() {
    }
}
