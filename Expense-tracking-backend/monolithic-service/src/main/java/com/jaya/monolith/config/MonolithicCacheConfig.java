package com.jaya.monolith.config;

import org.springframework.cache.CacheManager;
import org.springframework.cache.annotation.CachingConfigurer;
import org.springframework.cache.annotation.EnableCaching;
import org.springframework.cache.concurrent.ConcurrentMapCacheManager;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Primary;

@Configuration
@EnableCaching
public class MonolithicCacheConfig implements CachingConfigurer {

    @Bean("monolithicCacheManager")
    @Primary
    public CacheManager monolithicCacheManager() {
        return new ConcurrentMapCacheManager();
    }

    @Override
    public CacheManager cacheManager() {
        return monolithicCacheManager();
    }
}
