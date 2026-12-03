package com.reminderapp.dto;

import java.time.Instant;

/** Server/browser clock facts so a zone mismatch is visible, never silent. */
public record MetaResponse(
        String serverZone,
        String businessZone,
        Instant serverTime,
        Instant businessTime,
        boolean whatsappEnabled,
        String version) {
}