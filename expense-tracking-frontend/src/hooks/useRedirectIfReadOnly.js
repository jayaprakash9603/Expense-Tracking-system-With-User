import { useEffect } from "react";
import { useNavigate, useLocation, useParams } from "react-router-dom";
import useFriendAccess from "../features/friends/hooks/useFriendAccess";

export default function useRedirectIfReadOnly(friendId, options = {}) {
  const navigate = useNavigate();
  const location = useLocation();

  const params = useParams();
  const effectiveFriendId = friendId !== undefined ? friendId : params.friendId;

  const { hasWriteAccess } = useFriendAccess(effectiveFriendId);

  const {
    buildFriendPath = (fid) => `/bill/${fid}`,
    selfPath = "/bill",
    defaultPath = "/",
    getFrom = (loc) => loc?.state?.from,
    replace = true,
    auto = true,
  } = options || {};

  useEffect(() => {
    if (!auto) return;
    if (hasWriteAccess) return;

    const from = getFrom(location);
    if (from) {
      navigate(from, { replace });
      return;
    }

    if (effectiveFriendId) {
      navigate(buildFriendPath(effectiveFriendId), { replace });
    } else if (selfPath) {
      navigate(selfPath, { replace });
    } else {
      navigate(defaultPath, { replace });
    }
  }, [
    auto,
    hasWriteAccess,
    location,
    navigate,
    effectiveFriendId,
    buildFriendPath,
    selfPath,
    defaultPath,
    getFrom,
    replace,
  ]);

  return { hasWriteAccess };
}
