const AUTH_KEY_PREFIX = "auth.";

export function resolveAuthMessage(message, translate, fallbackKey) {
  const resolved = String(message || fallbackKey);
  return resolved.startsWith(AUTH_KEY_PREFIX) ? translate(resolved) : resolved;
}
