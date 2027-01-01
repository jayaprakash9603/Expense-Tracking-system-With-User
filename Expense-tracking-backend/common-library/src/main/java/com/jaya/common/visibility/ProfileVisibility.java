package com.jaya.common.visibility;

public enum ProfileVisibility {
    PUBLIC,
    FRIENDS,
    PRIVATE;

    public static ProfileVisibility fromValue(String value) {
        if (value == null || value.isBlank()) {
            return PUBLIC;
        }
        try {
            return valueOf(value.trim().toUpperCase());
        } catch (IllegalArgumentException unknownValue) {
            return PRIVATE;
        }
    }

    public boolean isOnHold() {
        return this == PRIVATE;
    }

    public boolean isHiddenFromStrangers() {
        return this != PUBLIC;
    }

    public boolean isFindableBy(boolean viewerIsFriend) {
        return switch (this) {
            case PUBLIC -> true;
            case FRIENDS -> viewerIsFriend;
            case PRIVATE -> false;
        };
    }
}
