package com.jaya.task.user.service.config;

import lombok.Data;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.stereotype.Component;

import java.time.Duration;
import java.util.ArrayList;
import java.util.List;

@Data
@Component
@ConfigurationProperties(prefix = "account-deletion")
public class AccountDeletionProperties {

    private boolean sagaEnabled = true;

    private Duration gracePeriod = Duration.ofDays(5);

    private Duration schedulerInterval = Duration.ofMinutes(1);

    private int maxAttempts = 5;

    private Duration retryBaseDelay = Duration.ofMinutes(2);

    private Duration retryMaxDelay = Duration.ofHours(6);

    private List<String> participants = new ArrayList<>(List.of(
            "user-service",
            "expense-service",
            "budget-service",
            "bill-service",
            "event-service",
            "category-service",
            "payment-method-service",
            "friendship-service",
            "notification-service",
            "search-service",
            "story-service",
            "chat-service",
            "audit-service"
    ));
}
