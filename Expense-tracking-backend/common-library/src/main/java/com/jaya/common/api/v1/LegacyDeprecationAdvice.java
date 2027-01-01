package com.jaya.common.api.v1;

import jakarta.servlet.http.HttpServletRequest;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.server.ServerHttpRequest;
import org.springframework.http.server.ServerHttpResponse;
import org.springframework.web.bind.annotation.ControllerAdvice;
import org.springframework.web.servlet.mvc.method.annotation.ResponseBodyAdvice;

/**
 * Signals migration status without removing legacy consumers. Only known
 * resource routes are marked; auth, internal, and realtime routes are not.
 */
@ControllerAdvice
public class LegacyDeprecationAdvice implements ResponseBodyAdvice<Object> {
    private static final String[] LEGACY_PREFIXES = {
            "/api/expenses", "/api/categories", "/api/budgets",
            "/api/payment-methods", "/api/bills"
    };

    private final HttpServletRequest request;

    public LegacyDeprecationAdvice(HttpServletRequest request) {
        this.request = request;
    }

    @Override
    public boolean supports(org.springframework.core.MethodParameter returnType,
                            Class<? extends org.springframework.http.converter.HttpMessageConverter<?>> converterType) {
        String path = request.getRequestURI();
        if (path.startsWith("/api/v1/")) return false;
        for (String prefix : LEGACY_PREFIXES) if (path.startsWith(prefix)) return true;
        return false;
    }

    @Override
    public Object beforeBodyWrite(Object body, org.springframework.core.MethodParameter returnType,
                                  MediaType selectedContentType,
                                  Class<? extends org.springframework.http.converter.HttpMessageConverter<?>> selectedConverterType,
                                  ServerHttpRequest req, ServerHttpResponse response) {
        response.getHeaders().add("Deprecation", "true");
        response.getHeaders().add("Sunset", "Wed, 31 Dec 2027 23:59:59 GMT");
        response.getHeaders().add("Link", "</api/v1" + request.getRequestURI().substring(4)
                + ">; rel=\"successor-version\"");
        return body;
    }
}
