package com.jaya.common.visibility;

import org.junit.jupiter.api.Test;

import static org.assertj.core.api.Assertions.assertThat;

class ProfileVisibilityTest {

    @Test
    void fromValue_shouldDefaultMissingValueToPublic() {
        assertThat(ProfileVisibility.fromValue(null)).isEqualTo(ProfileVisibility.PUBLIC);
        assertThat(ProfileVisibility.fromValue(" ")).isEqualTo(ProfileVisibility.PUBLIC);
    }

    @Test
    void fromValue_shouldAcceptAnyCasing() {
        assertThat(ProfileVisibility.fromValue("friends")).isEqualTo(ProfileVisibility.FRIENDS);
        assertThat(ProfileVisibility.fromValue("Private")).isEqualTo(ProfileVisibility.PRIVATE);
    }

    @Test
    void fromValue_shouldFailClosedForUnknownValue() {
        assertThat(ProfileVisibility.fromValue("everyone")).isEqualTo(ProfileVisibility.PRIVATE);
    }

    @Test
    void publicProfileIsFindableByAnyone() {
        assertThat(ProfileVisibility.PUBLIC.isFindableBy(false)).isTrue();
        assertThat(ProfileVisibility.PUBLIC.isFindableBy(true)).isTrue();
    }

    @Test
    void friendsProfileIsFindableOnlyByFriends() {
        assertThat(ProfileVisibility.FRIENDS.isFindableBy(false)).isFalse();
        assertThat(ProfileVisibility.FRIENDS.isFindableBy(true)).isTrue();
    }

    @Test
    void privateProfileIsNeverFindableAndIsOnHold() {
        assertThat(ProfileVisibility.PRIVATE.isFindableBy(true)).isFalse();
        assertThat(ProfileVisibility.PRIVATE.isOnHold()).isTrue();
        assertThat(ProfileVisibility.FRIENDS.isOnHold()).isFalse();
        assertThat(ProfileVisibility.PUBLIC.isOnHold()).isFalse();
    }

    @Test
    void onlyPublicIsVisibleToStrangers() {
        assertThat(ProfileVisibility.PUBLIC.isHiddenFromStrangers()).isFalse();
        assertThat(ProfileVisibility.FRIENDS.isHiddenFromStrangers()).isTrue();
        assertThat(ProfileVisibility.PRIVATE.isHiddenFromStrangers()).isTrue();
    }
}
