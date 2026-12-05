package com.reminderapp.integration;

/** Snapshot of the sidecar's link state, as reported by GET /status. */
public record WhatsAppStatus(
        String connection,
        boolean qrAvailable,
        String qr,
        String phoneNumber,
        String lastError,
        boolean restartRequired) {

    public static WhatsAppStatus disconnected() {
        return new WhatsAppStatus("close", false, null, null, null, false);
    }

    public boolean isConnected() {
        return "open".equalsIgnoreCase(connection);
    }

    public WhatsAppStatus withQr(String qr) {
    return new WhatsAppStatus(
            connection,
            qrAvailable,
            qr,
            phoneNumber,
            lastError,
            restartRequired
    );
}
}