package com.jaya.common.config;

import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Profile;

@Configuration
@Profile("monolithic")
@ConditionalOnProperty(name = "kafka.enabled", havingValue = "false", matchIfMissing = false)
public class InMemoryEventBusConfig {

}
