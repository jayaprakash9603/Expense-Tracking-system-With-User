package com.jaya.common.cache.user;

import lombok.Data;
import org.springframework.boot.context.properties.ConfigurationProperties;

@Data
@ConfigurationProperties(prefix = "common-library.user-profile-cache")
public class UserProfileCacheProperties {

    private boolean enabled = true;

    private long ttlMinutes = 10;

    private long maxSize = 10_000;
}
