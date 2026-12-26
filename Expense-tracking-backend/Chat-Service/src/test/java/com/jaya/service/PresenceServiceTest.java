package com.jaya.service;

import com.jaya.common.cache.KeyValueStorePort;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Nested;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.test.util.ReflectionTestUtils;

import java.util.Set;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.verify;

@ExtendWith(MockitoExtension.class)
class PresenceServiceTest {

    @Mock
    private KeyValueStorePort keyValueStore;

    @Mock
    private SimpMessagingTemplate messagingTemplate;

    private PresenceService presenceService;

    @BeforeEach
    void setUp() {
        presenceService = new PresenceService();
        ReflectionTestUtils.setField(presenceService, "keyValueStore", keyValueStore);
        ReflectionTestUtils.setField(presenceService, "messagingTemplate", messagingTemplate);
    }

    @Nested
    @DisplayName("setUserOnline / isUserOnline")
    class OnlineStatus {

        @Test
        @DisplayName("shouldSetUserOnline")
        void shouldSetUserOnline() {
            presenceService.setUserOnline(1, "session1");

            assertThat(presenceService.isUserOnline(1)).isTrue();
        }

        @Test
        @DisplayName("shouldSetUserOfflineWhenLastSessionRemoved")
        void shouldSetUserOfflineWhenLastSessionRemoved() {
            presenceService.setUserOnline(1, "s1");
            presenceService.setUserOffline(1, "s1");

            assertThat(presenceService.isUserOnline(1)).isFalse();
        }

        @Test
        @DisplayName("shouldRemainOnlineWhenOneOfMultipleSessionsRemoved")
        void shouldRemainOnlineWhenOneOfMultipleSessionsRemoved() {
            presenceService.setUserOnline(1, "s1");
            presenceService.setUserOnline(1, "s2");
            presenceService.setUserOffline(1, "s1");

            assertThat(presenceService.isUserOnline(1)).isTrue();
        }
    }

    @Nested
    @DisplayName("getLastSeen")
    class LastSeen {

        @Test
        @DisplayName("shouldReturnNullLastSeenWhenUserOnline")
        void shouldReturnNullLastSeenWhenUserOnline() {
            presenceService.setUserOnline(1, "s1");

            assertThat(presenceService.getLastSeen(1)).isNull();
        }

        @Test
        @DisplayName("shouldReturnLastSeenAfterGoingOffline")
        void shouldReturnLastSeenAfterGoingOffline() {
            presenceService.setUserOnline(1, "s1");
            presenceService.setUserOffline(1, "s1");

            assertThat(presenceService.getLastSeen(1)).isNotNull();
        }
    }

    @Nested
    @DisplayName("getAllOnlineUsers")
    class AllOnlineUsers {

        @Test
        @DisplayName("shouldReturnAllOnlineUsers")
        void shouldReturnAllOnlineUsers() {
            presenceService.setUserOnline(1, "s1");
            presenceService.setUserOnline(2, "s2");

            Set<Integer> online = presenceService.getAllOnlineUsers();

            assertThat(online).containsExactlyInAnyOrder(1, 2);
        }
    }

    @Nested
    @DisplayName("null handling")
    class NullHandling {

        @Test
        @DisplayName("shouldHandleNullUserId")
        void shouldHandleNullUserId() {
            assertThat(presenceService.isUserOnline(null)).isFalse();
            assertThat(presenceService.getLastSeen(null)).isNull();
        }
    }

    @Nested
    @DisplayName("heartbeat")
    class Heartbeat {

        @Test
        @DisplayName("shouldUpdateHeartbeat")
        void shouldUpdateHeartbeat() {
            presenceService.heartbeat(1);

            verify(keyValueStore).addToSet(eq("chat:online_users"), eq("1"));
        }
    }
}
