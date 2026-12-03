package com.reminderapp.scheduler;

import com.reminderapp.integration.WhatsAppClient;
import com.reminderapp.service.IntegrationService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

/**
 * Mirrors the sidecar's link state into the DB on a fixed delay, so a QR that was
 * scanned with the popup closed still flips the integration to CONNECTED.
 */
@Component
public class QrRefreshScheduler {

    private static final Logger log = LoggerFactory.getLogger(QrRefreshScheduler.class);

    private final IntegrationService integrations;
    private final WhatsAppClient whatsAppClient;

    public QrRefreshScheduler(IntegrationService integrations, WhatsAppClient whatsAppClient) {
        this.integrations = integrations;
        this.whatsAppClient = whatsAppClient;
    }

    @Scheduled(fixedDelayString = "${app.whatsapp.poll-interval-ms:5000}")
    public void poll() {
        if (!whatsAppClient.isEnabled()) {
            return;
        }
        try {
            integrations.refreshWhatsAppStatus();
        } catch (RuntimeException ex) {
            log.debug("WhatsApp status poll failed: {}", ex.getMessage());
        }
    }
}