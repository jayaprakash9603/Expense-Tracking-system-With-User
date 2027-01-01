package com.jaya.common.config;

import feign.RequestInterceptor;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.boot.autoconfigure.condition.ConditionalOnClass;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.context.request.RequestContextHolder;
import org.springframework.web.context.request.ServletRequestAttributes;

@Configuration
@ConditionalOnClass(name = "feign.RequestInterceptor")
@ConditionalOnProperty(name = "common-library.feign.enabled", havingValue = "true", matchIfMissing = true)
public class FeignAuthForwardingConfig {

    private static final ThreadLocal<String> asyncAuthToken = new ThreadLocal<>();

    public static void setAsyncAuthToken(String token) {
        asyncAuthToken.set(token);
    }

    public static void clearAsyncAuthToken() {
        asyncAuthToken.remove();
    }

    @Bean
    public RequestInterceptor authHeaderForwardingInterceptor() {
        return template -> {
            if (template.headers().containsKey("Authorization")) {
                return;
            }

            var requestAttributes = RequestContextHolder.getRequestAttributes();
            if (requestAttributes instanceof ServletRequestAttributes servletAttrs) {
                HttpServletRequest request = servletAttrs.getRequest();
                String authHeader = request.getHeader("Authorization");
                if (authHeader != null) {
                    template.header("Authorization", authHeader);
                    return;
                }
            }

            String token = asyncAuthToken.get();
            if (token != null) {
                template.header("Authorization", token);
            }
        };
    }
}
