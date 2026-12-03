package com.reminderapp.dto;

import com.reminderapp.entity.Channel;
import java.time.Instant;
import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;
import java.util.Map;
import java.util.Set;

public record ReminderResponse(
        java.util.UUID id,
        String title,
        Map<String, Object> metadata,
        LocalDate reminderDate,
        LocalTime reminderTime,
        String status,
        Instant sentAt,
        int attempts,
        String lastError,
        Set<Channel> channels,
        Instant createdAt,
        Instant updatedAt,
        int version,
        List<DeliveryAttemptResponse> deliveries) {
}