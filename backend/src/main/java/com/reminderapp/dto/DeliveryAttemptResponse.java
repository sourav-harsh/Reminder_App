package com.reminderapp.dto;

import com.reminderapp.entity.Channel;
import java.time.Instant;

public record DeliveryAttemptResponse(
        Channel channel, String status, String error, Instant attemptedAt) {
}