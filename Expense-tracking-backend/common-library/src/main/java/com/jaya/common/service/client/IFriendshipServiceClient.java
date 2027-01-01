package com.jaya.common.service.client;

import java.util.List;

public interface IFriendshipServiceClient {

    boolean canUserAccessExpenses(Integer targetUserId, Integer requesterId);

    boolean canUserModifyExpenses(Integer targetUserId, Integer requesterId);

    boolean areFriends(Integer userId1, Integer userId2);

    List<Integer> getFriendIds(Integer userId);

    String getUserAccessLevel(Integer userId, Integer viewerId);
}
