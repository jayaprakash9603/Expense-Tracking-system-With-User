package com.jaya.service.feign;

import com.jaya.common.config.InternalServiceAuthProperties;
import com.jaya.common.security.InternalServiceAuthSupport;
import feign.RequestInterceptor;
import org.springframework.context.annotation.Bean;

public class InternalServiceFeignConfiguration {

    @Bean
    public RequestInterceptor internalServiceTokenFeignInterceptor(InternalServiceAuthProperties properties) {
        return template -> {
            if (InternalServiceAuthSupport.isInternalPath(template.path())) {
                template.header(InternalServiceAuthSupport.SERVICE_TOKEN_HEADER, properties.resolveToken());
            }
        };
    }
}
