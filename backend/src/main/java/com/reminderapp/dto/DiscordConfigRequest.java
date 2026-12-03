package com.reminderapp.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record DiscordConfigRequest(
        @NotBlank(message = "Webhook URL is required.")
        @Size(max = 512, message = "Webhook URL is too long.")
        String webhookUrl,

        @Size(max = 80, message = "Channel label must be 80 characters or fewer.")
        String channelLabel) {
}