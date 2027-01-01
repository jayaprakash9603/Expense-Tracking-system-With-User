package com.jaya.service;

import com.jaya.common.dto.UserDTO;
import com.jaya.common.service.client.IUserServiceClient;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import com.jaya.common.cache.KeyValueStorePort;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.Duration;
import java.util.*;
import java.util.concurrent.CompletableFuture;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.TimeUnit;
import java.util.stream.Collectors;

@Service
public class UserCacheService {

    private static final Logger logger = LoggerFactory.getLogger(UserCacheService.class);
    private static final String USER_CACHE_PREFIX = "user:cache:";
    private static final int USER_CACHE_TTL_MINUTES = 5;

    @Autowired
    private IUserServiceClient userClient;

    @Autowired
    private KeyValueStorePort keyValueStore;

    private final ThreadLocal<Map<Integer, UserDTO>> requestScopeCache = ThreadLocal.withInitial(ConcurrentHashMap::new);

    public UserDTO getUser(Integer userId) {
        if (userId == null) {
            return null;
        }

        Map<Integer, UserDTO> localCache = requestScopeCache.get();
        if (localCache.containsKey(userId)) {
            return localCache.get(userId);
        }

        String cacheKey = USER_CACHE_PREFIX + userId;
        try {
            UserDTO cached = keyValueStore.get(cacheKey, UserDTO.class).orElse(null);
            if (cached != null) {
                localCache.put(userId, cached);
                return cached;
            }
        } catch (Exception e) {
            logger.debug("Redis cache miss for user {}: {}", userId, e.getMessage());
        }

        try {
            UserDTO user = userClient.getUserById(userId);
            if (user != null) {
                cacheUser(userId, user);
                localCache.put(userId, user);
                return user;
            }
        } catch (Exception e) {
            logger.debug("Failed to fetch user {}: {}", userId, e.getMessage());
        }

        return null;
    }

    public void preloadUsers(Set<Integer> userIds) {
        if (userIds == null || userIds.isEmpty()) {
            return;
        }

        Map<Integer, UserDTO> localCache = requestScopeCache.get();
        Set<Integer> toFetch = new HashSet<>();

        for (Integer userId : userIds) {
            if (userId != null && !localCache.containsKey(userId)) {
                String cacheKey = USER_CACHE_PREFIX + userId;
                try {
                    UserDTO cached = keyValueStore.get(cacheKey, UserDTO.class).orElse(null);
                    if (cached != null) {
                        localCache.put(userId, cached);
                        continue;
                    }
                } catch (Exception e) {
                }
                toFetch.add(userId);
            }
        }

        if (toFetch.isEmpty()) {
            return;
        }

        logger.debug("Preloading {} users: {}", toFetch.size(), toFetch);
        List<CompletableFuture<Void>> futures = toFetch.stream()
                .map(userId -> CompletableFuture.runAsync(() -> {
                    try {
                        UserDTO user = userClient.getUserById(userId);
                        if (user != null) {
                            cacheUser(userId, user);
                            localCache.put(userId, user);
                        }
                    } catch (Exception e) {
                        logger.debug("Failed to preload user {}: {}", userId, e.getMessage());
                    }
                }))
                .collect(Collectors.toList());

        try {
            CompletableFuture.allOf(futures.toArray(new CompletableFuture[0]))
                    .get(10, TimeUnit.SECONDS);
        } catch (Exception e) {
            logger.warn("Timeout or error during user preload: {}", e.getMessage());
        }
    }

    public Set<Integer> extractSenderIds(List<?> chats) {
        if (chats == null || chats.isEmpty()) {
            return Collections.emptySet();
        }

        Set<Integer> senderIds = new HashSet<>();
        for (Object chat : chats) {
            if (chat instanceof com.jaya.models.Chat) {
                Integer senderId = ((com.jaya.models.Chat) chat).getSenderId();
                if (senderId != null) {
                    senderIds.add(senderId);
                }
            }
        }
        return senderIds;
    }

    public void clearRequestCache() {
        requestScopeCache.remove();
    }

    private void cacheUser(Integer userId, UserDTO user) {
        String cacheKey = USER_CACHE_PREFIX + userId;
        try {
            keyValueStore.set(cacheKey, user, Duration.ofMinutes(USER_CACHE_TTL_MINUTES));
        } catch (Exception e) {
            logger.debug("Failed to cache user {}: {}", userId, e.getMessage());
        }
    }

    public void invalidateUser(Integer userId) {
        if (userId == null) {
            return;
        }
        String cacheKey = USER_CACHE_PREFIX + userId;
        try {
            keyValueStore.delete(cacheKey);
            requestScopeCache.get().remove(userId);
        } catch (Exception e) {
            logger.debug("Failed to invalidate user cache {}: {}", userId, e.getMessage());
        }
    }
}
