package com.reminderapp.error;

import java.time.Instant;
import java.util.Map;

/**
 * Stable error contract for the extension.
 *
 * <p>{@code code} is a machine-readable string the UI switches on (e.g.
 * {@code NO_LINKED_CHANNEL}); {@code fieldErrors} is keyed by request field name.
 */
public record ApiError(
        Instant timestamp,
        String path,
        String code,
        String message,
        Map<String, String> fieldErrors) {

    public static ApiError of(String path, String code, String message) {
        return new ApiError(Instant.now(), path, code, message, Map.of());
    }

    public static ApiError of(String path, String code, String message, Map<String, String> fieldErrors) {
        return new ApiError(
                Instant.now(), path, code, message, fieldErrors == null ? Map.of() : fieldErrors);
    }
}