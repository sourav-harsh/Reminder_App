package com.reminderapp.integration;

import com.reminderapp.error.ExternalServiceException;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.stereotype.Component;

/**
 * Used when {@code app.whatsapp.enabled=false}, so the whole stack still boots and the
 * Discord path keeps working without a sidecar.
 */
@Component
@ConditionalOnProperty(prefix = "app.whatsapp", name = "enabled", havingValue = "false")
public class DisabledWhatsAppClient implements WhatsAppClient {

    @Override
    public boolean isEnabled() {
        return false;
    }

    @Override
    public WhatsAppStatus status() {
        return WhatsAppStatus.disconnected();
    }

    @Override
    public String refreshQr() {
        throw new ExternalServiceException(
                "WHATSAPP_DISABLED", "WhatsApp is disabled on this server.");
    }

    @Override
    public void send(String to, String text) {
        throw new ExternalServiceException(
                "WHATSAPP_DISABLED", "WhatsApp is disabled on this server.");
    }

    @Override
    public void disconnect() {
        // no-op
    }

    @Override 
    public WhatsAppQr getQrCode(){
         throw new ExternalServiceException(
                "WHATSAPP_DISABLED", "WhatsApp is disabled on this server.");
    }
}