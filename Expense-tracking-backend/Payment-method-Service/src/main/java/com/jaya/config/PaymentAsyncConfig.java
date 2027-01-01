package com.jaya.config;

import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Import;
import org.springframework.scheduling.annotation.EnableAsync;
import com.jaya.common.config.SharedAsyncConfig;

@Configuration
@EnableAsync
@Import(SharedAsyncConfig.class)
public class PaymentAsyncConfig {

}
