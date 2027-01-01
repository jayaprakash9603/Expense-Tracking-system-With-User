package com.jaya.common.security;

public final class JwtSecretConstants {

    public static final String SECRET =
            "expensio-static-jwt-hmac-secret-key-min-32-chars-v1";

    public static final long EXPIRATION_MS = 86400000L;

    private JwtSecretConstants() {
    }
}
