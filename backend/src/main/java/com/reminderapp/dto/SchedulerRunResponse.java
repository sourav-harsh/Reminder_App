package com.reminderapp.dto;

import java.time.Instant;
import java.time.LocalDate;

public record SchedulerRunResponse(
        String runType,
        LocalDate runDate,
        int remindersSeen,
        int sent,
        int failed,
        Instant startedAt,
        Instant finishedAt) {
}