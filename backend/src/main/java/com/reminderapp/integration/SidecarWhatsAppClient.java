package com.reminderapp.integration;

import com.reminderapp.config.AppProperties;
import com.reminderapp.error.ExternalServiceException;
import java.time.Duration;
import java.util.Map;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;

/**
 * Talks to the Baileys sidecar over HTTP. The sidecar owns the WhatsApp socket and the
 * auth_info directory; the backend only ever sees state transitions and the QR string.
 */
@Component
@ConditionalOnProperty(prefix = "app.whatsapp", name = "enabled", havingValue = "true", matchIfMissing = true)
public class SidecarWhatsAppClient implements WhatsAppClient {

    private static final Logger log = LoggerFactory.getLogger(SidecarWhatsAppClient.class);

    private final RestClient restClient;

    public SidecarWhatsAppClient(AppProperties properties, RestClient.Builder builder) {
        this.restClient = builder
                .baseUrl(properties.getWhatsapp().getBaseUrl())
                .build();
        log.info(
                "WhatsApp sidecar client -> {} (timeout {} ms)",
                properties.getWhatsapp().getBaseUrl(),
                properties.getWhatsapp().getConnectTimeoutMs());
    }

    @Override
    public boolean isEnabled() {
        return true;
    }

    @Override
    public WhatsAppStatus status() {
        try {
            WhatsAppStatus status = restClient
                    .get()
                    .uri("/status")
                    .retrieve()
                    .body(WhatsAppStatus.class);
                if(status == null ) return WhatsAppStatus.disconnected();
                if(status.connection() != "connection"){
                    if(status.qrAvailable()){
                        WhatsAppQr qr = restClient.get().uri("/qr").retrieve().body(WhatsAppQr.class);
                        status.withQr(qr.qr());
                    }else{
                        String qr = refreshQr();
                        status.withQr(qr);
                    }
                }
            return status;
        } catch (RestClientException ex) {
            log.debug("Sidecar status unavailable: {}", ex.getMessage());
            return new WhatsAppStatus("close", false, null, null, "sidecar unreachable", false);
        }
    }

    @Override 
    public WhatsAppQr getQrCode(){
     try {
            return restClient
                    .get()
                    .uri("/qr")
                    .retrieve()
                    .body(WhatsAppQr.class);
        } catch (RestClientException ex) {
            throw new ExternalServiceException(
                    "WHATSAPP_SEND_FAILED", "WhatsApp send failed: " + ex.getMessage(), ex);
        }
    }

    @Override
    public String refreshQr() {
        try {
            Map<?, ?> body = restClient
                    .post()
                    .uri("/refresh")
                    .contentType(MediaType.APPLICATION_JSON)
                    .body(Map.of())
                    .retrieve()
                    .body(Map.class);
            if (body == null || body.get("qr") == null) {
                throw new ExternalServiceException(
                        "WHATSAPP_QR_UNAVAILABLE", "The sidecar did not return a QR code.");
            }
            return String.valueOf(body.get("qr"));
        } catch (ExternalServiceException ex) {
            throw ex;
        } catch (RestClientException ex) {
            throw new ExternalServiceException(
                    "WHATSAPP_UNREACHABLE", "Could not reach the WhatsApp sidecar.", ex);
        }
    }

    @Override
    public void send(String to, String text) {
        try {
            restClient
                    .post()
                    .uri("/send")
                    .contentType(MediaType.APPLICATION_JSON)
                    .body(Map.of("to", to, "text", text))
                    .retrieve()
                    .toBodilessEntity();
        } catch (RestClientException ex) {
            throw new ExternalServiceException(
                    "WHATSAPP_SEND_FAILED", "WhatsApp send failed: " + ex.getMessage(), ex);
        }
    }

    @Override
    public void disconnect() {
        try {
            restClient.delete().uri("/session").retrieve().toBodilessEntity();
        } catch (RestClientException ex) {
            log.warn("Sidecar session delete failed: {}", ex.getMessage());
        }
    }

    /** Kept for symmetry with the disabled implementation. */
    public Duration timeout() {
        return Duration.ofMillis(2000);
    }
}