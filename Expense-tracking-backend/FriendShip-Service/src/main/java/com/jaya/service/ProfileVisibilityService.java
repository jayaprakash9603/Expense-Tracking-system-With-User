package com.jaya.service;

import com.jaya.common.visibility.ProfileVisibility;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

@Service
public class ProfileVisibilityService {

    @Autowired
    private ProfileVisibilityClient profileVisibilityClient;

    public ProfileVisibility visibilityOf(Integer userId) {
        return ProfileVisibility.fromValue(
                profileVisibilityClient.getProfileVisibility(userId).profileVisibility());
    }

    public boolean isOnHold(Integer userId) {
        return visibilityOf(userId).isOnHold();
    }

    public boolean isHiddenFromStrangers(Integer userId) {
        return visibilityOf(userId).isHiddenFromStrangers();
    }
}
