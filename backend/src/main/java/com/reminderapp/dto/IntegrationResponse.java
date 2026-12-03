package com.reminderapp.dto;

import com.reminderapp.entity.IntegrationType;
import java.time.Instant;
import java.util.Map;

public record IntegrationResponse(
        IntegrationType type,
        String status,
        boolean linked,
        Map<String, Object> config,
        String qrCode,
        Instant qrExpiresAt,
        Instant verifiedAt,
        Instant lastCheckedAt) {
}