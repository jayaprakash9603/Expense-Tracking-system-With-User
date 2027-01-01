package com.jaya.service;

import com.jaya.common.dto.ProfileVisibilityDTO;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestParam;

@FeignClient(name = "EXPENSE-TRACKING-SYSTEM", url = "${EXPENSE_SERVICE_URL:http://localhost:6000}", contextId = "friendshipProfileVisibilityClient")
public interface ProfileVisibilityClient {

    @GetMapping("/api/settings/internal/profile-visibility")
    ProfileVisibilityDTO getProfileVisibility(@RequestParam("userId") Integer userId);
}
