package com.jaya.config;

import com.jaya.common.config.SharedMailConfig;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Import;

@Configuration
@Import(SharedMailConfig.class)
public class CategoryMailConfig {

}
