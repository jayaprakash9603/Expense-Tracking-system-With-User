package com.jaya.common.config;

import lombok.Data;
import org.springframework.boot.context.properties.ConfigurationProperties;

@Data
@ConfigurationProperties(prefix = "common-library")
public class CommonLibraryProperties {

    private ExceptionHandlingProperties exceptionHandling = new ExceptionHandlingProperties();
    private SecurityProperties security = new SecurityProperties();
    private JwtProperties jwt = new JwtProperties();
    private FeignProperties feign = new FeignProperties();
    private EventsProperties events = new EventsProperties();
    private KafkaProperties kafka = new KafkaProperties();

    @Data
    public static class ExceptionHandlingProperties {

        private boolean enabled = true;
    }

    @Data
    public static class SecurityProperties {

        private boolean enabled = true;
    }

    @Data
    public static class JwtProperties {

        private boolean enabled = true;

        private JwtFilterProperties filter = new JwtFilterProperties();

        @Data
        public static class JwtFilterProperties {

            private boolean enabled = false;
        }
    }

    @Data
    public static class FeignProperties {

        private boolean enabled = true;
    }

    @Data
    public static class EventsProperties {

        private boolean enabled = true;
    }

    @Data
    public static class KafkaProperties {

        private boolean enabled = true;
    }
}
