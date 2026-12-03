package com.reminderapp.entity;

public enum SchedulerRunType {
    /** The reminder due-scan. */
    SCAN,
    /** The "archive SENT older than a month" sweep. */
    CLEANUP
}