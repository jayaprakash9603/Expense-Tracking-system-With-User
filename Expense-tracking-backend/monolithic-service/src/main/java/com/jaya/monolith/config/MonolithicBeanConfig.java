package com.jaya.monolith.config;

import org.springframework.beans.factory.config.BeanFactoryPostProcessor;
import org.springframework.beans.factory.config.ConfigurableListableBeanFactory;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Profile;

@Configuration
@Profile("monolithic")
public class MonolithicBeanConfig {

    @Bean
    public static BeanFactoryPostProcessor beanFactoryPostProcessor() {
        return (ConfigurableListableBeanFactory beanFactory) -> {

        };
    }
}
