package com.jaya.common.config;

import com.jaya.common.security.JwtAuthenticationFilter;
import com.jaya.common.security.JwtUtil;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.autoconfigure.AutoConfiguration;
import org.springframework.boot.autoconfigure.condition.ConditionalOnClass;
import org.springframework.boot.autoconfigure.condition.ConditionalOnMissingBean;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.boot.autoconfigure.condition.ConditionalOnWebApplication;
import org.springframework.boot.context.properties.EnableConfigurationProperties;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.ComponentScan;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Import;

@AutoConfiguration
@Slf4j
@EnableConfigurationProperties(CommonLibraryProperties.class)
@Import({
    CommonKafkaConfig.class,
    InMemoryEventBusConfig.class,
    SharedAsyncConfig.class,
    SharedMailConfig.class
})
public class CommonLibraryAutoConfiguration {

    public CommonLibraryAutoConfiguration() {
        log.info("Initializing Common Library Auto-Configuration");
    }

    @Configuration
    @ConditionalOnWebApplication
    @ConditionalOnProperty(name = "common-library.exception-handling.enabled", havingValue = "true", matchIfMissing = true)
    @ComponentScan(basePackages = "com.jaya.common.exception.handler")
    static class WebExceptionHandlerConfiguration {
        public WebExceptionHandlerConfiguration() {
            log.debug("Exception handler configuration enabled");
        }
    }

    @Configuration
    @ConditionalOnClass(name = "org.springframework.security.core.Authentication")
    @ConditionalOnProperty(name = "common-library.security.enabled", havingValue = "true", matchIfMissing = true)
    static class SecurityConfiguration {

        @Bean
        @ConditionalOnMissingBean
        @ConditionalOnProperty(name = "common-library.jwt.enabled", havingValue = "true", matchIfMissing = true)
        public JwtUtil jwtUtil() {
            log.debug("Registering JwtUtil from common-library");
            return new JwtUtil();
        }
    }

    @Configuration
    @ConditionalOnClass(name = {
            "org.springframework.security.core.Authentication",
            "jakarta.servlet.Filter"
    })
    @ConditionalOnWebApplication(type = ConditionalOnWebApplication.Type.SERVLET)
    @ConditionalOnProperty(name = "common-library.security.enabled", havingValue = "true", matchIfMissing = true)
    static class JwtFilterConfiguration {

        @Bean
        @ConditionalOnMissingBean
        @ConditionalOnProperty(name = "common-library.jwt.filter.enabled", havingValue = "true", matchIfMissing = false)
        public JwtAuthenticationFilter jwtAuthenticationFilter(JwtUtil jwtUtil) {
            log.debug("Registering JwtAuthenticationFilter from common-library");
            return new JwtAuthenticationFilter(jwtUtil);
        }
    }

    @Configuration
    @ConditionalOnProperty(name = "spring.profiles.active", havingValue = "monolithic")
    @ComponentScan(basePackages = "com.jaya.common.service.client.local")
    static class LocalClientConfiguration {
        public LocalClientConfiguration() {
            log.debug("Local client configuration enabled for monolithic mode");
        }
    }

    @Configuration
    @ConditionalOnProperty(name = "common-library.events.enabled", havingValue = "true", matchIfMissing = true)
    @ComponentScan(basePackages = "com.jaya.common.event")
    static class EventConfiguration {
        public EventConfiguration() {
            log.debug("Event handling configuration enabled");
        }
    }
}
