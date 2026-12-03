package com.reminderapp.entity;

public enum IntegrationStatus {
    /** Nothing linked. */
    DISCONNECTED,
    /** A QR is on screen waiting to be scanned. */
    QR_PENDING,
    /** Linked and able to send. */
    CONNECTED,
    /** The QR timed out before it was scanned. */
    EXPIRED,
    /** Linked but currently failing (socket dropped, webhook rejected). */
    ERROR
}