package com.reminderapp.dto;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.Map;
import java.util.Set;

import com.reminderapp.entity.Channel;

import jakarta.validation.constraints.FutureOrPresent;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record CreateReminderRequest(
        @NotBlank(message = "Title is required.")
        @Size(max = 160, message = "Title must be 160 characters or fewer.")
        String title,

        Map<String, Object> metadata,

        @NotNull(message = "Reminder date is required.")
        @FutureOrPresent (message = "Reminder date cannot be in the past.")
        LocalDate reminderDate,

        @NotNull(message = "Reminder time is required.")
        LocalTime reminderTime,

        @NotEmpty(message = "Pick at least one channel.")
        Set<Channel> channels) {
}