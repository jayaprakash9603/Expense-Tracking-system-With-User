import { useMemo } from "react";
import { useSelector } from "react-redux";
import { normalizeLevel } from "../../../utils/api/accessControl";

export default function useFriendAccess(friendId) {
  const friendship = useSelector(
    (s) => (s.friends && s.friends.friendship) || null
  );

  const currentUserId = useSelector(
    (s) => s.auth?.user?.id || s.auth?.userId || null
  );

  const accessLevel = useMemo(() => {

    if (!friendId || friendId === "undefined" || friendId === currentUserId) {
      return "FULL";
    }
    if (!friendship || !currentUserId) return "NONE";

    const isRequester = friendship?.requester?.id === currentUserId;
    const raw = isRequester
      ? friendship?.requesterAccess
      : friendship?.recipientAccess;
    return normalizeLevel(raw);
  }, [friendship, currentUserId, friendId]);

  const hasWriteAccess = accessLevel === "WRITE" || accessLevel === "FULL";
  const canRead = ["READ", "WRITE", "FULL"].includes(accessLevel);
  const isOwn =
    !friendId || friendId === "undefined" || friendId === currentUserId;

  return {
    accessLevel,
    hasWriteAccess,
    canRead,
    isOwn,
    friendship,
    currentUserId,
    friendId,
  };
}
