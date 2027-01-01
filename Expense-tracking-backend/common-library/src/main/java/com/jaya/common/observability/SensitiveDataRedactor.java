package com.jaya.common.observability;

import java.util.Map;
import java.util.Set;

/** Central redaction policy for structured logs and job metadata. */
public final class SensitiveDataRedactor {
    private static final Set<String> SENSITIVE_KEYS = Set.of(
            "password", "token", "authorization", "secret", "otp",
            "mfaSecret", "backupCodes", "attachment", "inputPayload");

    private SensitiveDataRedactor() {}

    public static String redact(String key, Object value) {
        if (key != null && SENSITIVE_KEYS.stream().anyMatch(key::equalsIgnoreCase)) {
            return "[REDACTED]";
        }
        return value == null ? null : String.valueOf(value);
    }

    public static Map<String, Object> redactMap(Map<String, Object> values) {
        return values == null ? Map.of() : values.entrySet().stream()
                .collect(java.util.stream.Collectors.toUnmodifiableMap(
                        Map.Entry::getKey,
                        entry -> redact(entry.getKey(), entry.getValue())));
    }
}
