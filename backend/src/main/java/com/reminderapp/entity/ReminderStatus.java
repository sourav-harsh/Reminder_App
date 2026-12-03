package com.reminderapp.entity;

public enum ReminderStatus {
    /** Waiting for its date to arrive. */
    PENDING,
    /** Delivered successfully over at least one channel. */
    SENT,
    /** Every configured channel failed. */
    FAILED,
    /** SENT long enough ago that it is out of the hot index. */
    ARCHIVED
}