package com.reminderapp.dto;

import com.reminderapp.entity.Channel;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PastOrPresent;
import jakarta.validation.constraints.Size;
import java.time.LocalDate;
import java.time.LocalTime;
import java.util.Map;
import java.util.Set;

public record CreateReminderRequest(
        @NotBlank(message = "Title is required.")
        @Size(max = 160, message = "Title must be 160 characters or fewer.")
        String title,

        Map<String, Object> metadata,

        @NotNull(message = "Reminder date is required.")
        @PastOrPresent(message = "Reminder date cannot be in the past.")
        LocalDate reminderDate,

        @NotNull(message = "Reminder time is required.")
        LocalTime reminderTime,

        @NotEmpty(message = "Pick at least one channel.")
        Set<Channel> channels) {
}