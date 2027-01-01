package com.jaya.scheduler;

import com.jaya.common.feature.ConditionalOnFeatureModule;
import com.jaya.common.feature.FeatureCatalog;
import com.jaya.service.SharedResourceService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
@Slf4j
@ConditionalOnProperty(name = "scheduling.enabled", havingValue = "true", matchIfMissing = true)
@ConditionalOnFeatureModule(FeatureCatalog.SHARING)
public class FriendshipScheduledJobs {

    private final SharedResourceService sharedResourceService;

    @Scheduled(cron = "0 0 * * * *")
    public void deactivateExpiredShares() {
        log.info("Running scheduled job to deactivate expired shares");
        sharedResourceService.deactivateExpiredSharesInternal();
    }
}
