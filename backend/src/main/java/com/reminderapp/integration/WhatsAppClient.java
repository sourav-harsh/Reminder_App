package com.reminderapp.integration;

/** Everything the backend needs from the WhatsApp sidecar. */
public interface WhatsAppClient {

    boolean isEnabled();

    WhatsAppStatus status();

    WhatsAppQr getQrCode();

    /** Rebuilds the socket and returns the raw QR string for the extension to render. */
    String refreshQr();

    /** @param to full JID, e.g. {@code 919876543210@s.whatsapp.net} */
    void send(String to, String text);

    void disconnect();
}