package com.reminderapp.service;

import com.reminderapp.dto.DiscordConfigRequest;
import com.reminderapp.dto.IntegrationResponse;
import com.reminderapp.dto.IntegrationsResponse;
import com.reminderapp.entity.Integration;
import com.reminderapp.entity.IntegrationStatus;
import com.reminderapp.entity.IntegrationType;
import com.reminderapp.error.BadRequestException;
import com.reminderapp.error.NotFoundException;
import com.reminderapp.integration.DiscordService;
import com.reminderapp.integration.WhatsAppClient;
import com.reminderapp.integration.WhatsAppQr;
import com.reminderapp.integration.WhatsAppStatus;
import com.reminderapp.repository.IntegrationRepository;
import jakarta.annotation.PostConstruct;
import java.time.Instant;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.regex.Pattern;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Owns the two integration slots. The invariant "a reminder needs at least one linked
 * channel" is answered by {@link #anyLinked()} and enforced by {@code ReminderService}.
 */
@Service
public class IntegrationService {

    private static final Logger log = LoggerFactory.getLogger(IntegrationService.class);

    /** https://discord.com/api/webhooks/&lt;id&gt;/&lt;token&gt; (canary/ptb hosts included). */
    private static final Pattern DISCORD_WEBHOOK = Pattern.compile(
            "^https://(?:canary\\.|ptb\\.)?discord(?:app)?\\.com/api/webhooks/\\d+/[A-Za-z0-9_-]+$");

    private static final long QR_TTL_SECONDS = 60;

    private final IntegrationRepository repository;
    private final DiscordService discordService;
    private final WhatsAppClient whatsAppClient;

    public IntegrationService(
            IntegrationRepository repository,
            DiscordService discordService,
            WhatsAppClient whatsAppClient) {
        this.repository = repository;
        this.discordService = discordService;
        this.whatsAppClient = whatsAppClient;
    }

    /** Make sure both slots exist before the first request arrives. */
    @PostConstruct
    void ensureSlots() {
        for (IntegrationType type : IntegrationType.values()) {
            repository.findByType(type).orElseGet(() -> {
                log.info("Creating integration slot for {}", type);
                return repository.save(new Integration(type));
            });
        }
    }

    @Transactional(readOnly = true)
    public IntegrationsResponse snapshot() {
        Integration whatsapp = checkSlot(IntegrationType.WHATSAPP);
        Integration discord = checkSlot(IntegrationType.DISCORD);
        boolean anyLinked = isLinked(whatsapp) || isLinked(discord);
        return new IntegrationsResponse(whatsapp != null?toResponse(whatsapp): null, toResponse(discord), anyLinked);
    }

    @Transactional(readOnly = true)
    public boolean anyLinked() {
        return repository.countByTypeAndStatus(IntegrationType.WHATSAPP, IntegrationStatus.CONNECTED) > 0
                || repository.countByTypeAndStatus(IntegrationType.DISCORD, IntegrationStatus.CONNECTED) > 0;
    }

    // ---- Discord --------------------------------------------------------------

    @Transactional
    public IntegrationResponse saveDiscord(DiscordConfigRequest request) {
        String url = request.webhookUrl() == null ? "" : request.webhookUrl().trim();
        if (!DISCORD_WEBHOOK.matcher(url).matches()) {
            throw new BadRequestException(
                    "INVALID_WEBHOOK",
                    "That does not look like a Discord webhook URL. Expected "
                            + "https://discord.com/api/webhooks/<id>/<token>.");
        }
        Integration integration = requireSlot(IntegrationType.DISCORD);
        Map<String, Object> config = new LinkedHashMap<>(integration.getConfig());
        config.put("webhookUrl", url);
        config.put(
                "channelLabel",
                request.channelLabel() == null ? "" : request.channelLabel().trim());
        integration.setConfig(config);
        integration.setStatus(IntegrationStatus.CONNECTED);
        integration.setVerifiedAt(Instant.now());
        integration.setQrCode(null);
        integration.setQrExpiresAt(null);
        log.info("Discord webhook saved for channel '{}'", config.get("channelLabel"));
        return toResponse(repository.save(integration));
    }

    /** Sends a real message so the user can watch it land in the channel. */
    @Transactional
    public IntegrationResponse testDiscord() {
        Integration integration = requireSlot(IntegrationType.DISCORD);
        String url = discordWebhookUrl();
        if (url == null) {
            throw new BadRequestException("DISCORD_NOT_CONFIGURED", "Save a webhook URL first.");
        }
        discordService.send(url, "ReminderApp: your Discord channel is linked \u2705");
        integration.setStatus(IntegrationStatus.CONNECTED);
        integration.setVerifiedAt(Instant.now());
        return toResponse(repository.save(integration));
    }

    @Transactional
    public IntegrationResponse disconnectDiscord() {
        Integration integration = requireSlot(IntegrationType.DISCORD);
        integration.setConfig(new LinkedHashMap<>());
        integration.setStatus(IntegrationStatus.DISCONNECTED);
        integration.setVerifiedAt(null);
        return toResponse(repository.save(integration));
    }

    /** @return the stored webhook URL, or null when Discord is not configured. */
    public String discordWebhookUrl() {
        Object url = requireSlot(IntegrationType.DISCORD).getConfig().get("webhookUrl");
        return url == null || url.toString().isBlank() ? null : url.toString();
    }

    // ---- WhatsApp -------------------------------------------------------------

    @Transactional
    public IntegrationResponse refreshWhatsAppQr() {
        if (!whatsAppClient.isEnabled()) {
            throw new BadRequestException("WHATSAPP_DISABLED", "WhatsApp is disabled on this server.");
        }
        Integration integration = requireSlot(IntegrationType.WHATSAPP);
        String qr = whatsAppClient.refreshQr();
        integration.setQrCode(qr);
        integration.setQrExpiresAt(Instant.now().plusSeconds(QR_TTL_SECONDS));
        integration.setStatus(IntegrationStatus.QR_PENDING);
        return toResponse(repository.save(integration));
    }

    /**
     * Polls the sidecar and mirrors its state. Called on a fixed delay so linking keeps
     * working even while the popup is closed.
     */
    @Transactional
    public void refreshWhatsAppStatus() {
        if (!whatsAppClient.isEnabled()) {
            return;
        }
        Integration integration = requireSlot(IntegrationType.WHATSAPP);
        WhatsAppStatus status = whatsAppClient.status();
        Instant now = Instant.now();
        integration.setLastCheckedAt(now);

        if (status.isConnected()) {
            integration.setStatus(IntegrationStatus.CONNECTED);
            integration.setSessionRef("default");
            integration.setVerifiedAt(now);
            integration.setQrCode(null);
            integration.setQrExpiresAt(null);
            Map<String, Object> config = new LinkedHashMap<>(integration.getConfig());
            if (status.phoneNumber() != null) {
                config.put("phoneNumber", status.phoneNumber());
            }
            integration.setConfig(config);
        } else if (status.qrAvailable()) {
            // Sidecar has a fresh QR; move to QR_PENDING if not already there.
            if (integration.getStatus() != IntegrationStatus.QR_PENDING) {
                integration.setStatus(IntegrationStatus.QR_PENDING);
                integration.setQrCode(status.qr());
                integration.setQrExpiresAt(now.plusSeconds(QR_TTL_SECONDS));
            } else if(integration.getStatus() == IntegrationStatus.QR_PENDING && integration.getQrCode() == null){
                WhatsAppQr qrCode = whatsAppClient.getQrCode();
                integration.setQrCode(qrCode.qr());
                integration.setQrExpiresAt(now.plusMillis(qrCode.expiresInMs()));
            }
        } else if (integration.getStatus() == IntegrationStatus.CONNECTED
                && status.lastError() != null) {
            integration.setStatus(IntegrationStatus.ERROR);
        } else if (integration.getStatus() == IntegrationStatus.QR_PENDING
                && integration.getQrExpiresAt() != null
                && integration.getQrExpiresAt().isBefore(now)) {
            integration.setStatus(IntegrationStatus.EXPIRED);
            integration.setQrCode(null);
        } else if (integration.getStatus() != IntegrationStatus.QR_PENDING) {
            integration.setStatus(IntegrationStatus.DISCONNECTED);
        }

    
        repository.save(integration);
    }

    @Transactional
    public IntegrationResponse disconnectWhatsApp() {
        whatsAppClient.disconnect();
        Integration integration = requireSlot(IntegrationType.WHATSAPP);
        integration.setStatus(IntegrationStatus.DISCONNECTED);
        integration.setQrCode(null);
        integration.setQrExpiresAt(null);
        integration.setVerifiedAt(null);
        integration.setSessionRef(null);
        return toResponse(repository.save(integration));
    }

    /** @return full JID for the linked number, or null when WhatsApp is not linked. */
    public String whatsappJid() {
        Object phone = requireSlot(IntegrationType.WHATSAPP).getConfig().get("phoneNumber");
        if (phone == null || phone.toString().isBlank()) {
            return null;
        }
        String digits = phone.toString().replaceAll("[^0-9]", "");
        return digits.isBlank() ? null : digits + "@s.whatsapp.net";
    }

    // ---- helpers --------------------------------------------------------------

    private Integration requireSlot(IntegrationType type) {
        return repository.findByType(type)
                .orElseThrow(() -> new NotFoundException(
                        "INTEGRATION_NOT_FOUND", "No integration slot for " + type + "."));
    }

    private Integration checkSlot(IntegrationType type) {
        return repository.findByType(type).orElse(null);
    }

    private boolean isLinked(Integration integration) {
        if(integration == null) return false;
        return integration.getStatus() == IntegrationStatus.CONNECTED;
    }

    private IntegrationResponse toResponse(Integration integration) {
        return new IntegrationResponse(
                integration.getType(),
                integration.getStatus().name(),
                isLinked(integration),
                safeConfig(integration),
                integration.getQrCode(),
                integration.getQrExpiresAt(),
                integration.getVerifiedAt(),
                integration.getLastCheckedAt());
    }

    /** Never leak the webhook token back to the browser. */
    private Map<String, Object> safeConfig(Integration integration) {
        Map<String, Object> out = new LinkedHashMap<>();
        if (integration.getType() == IntegrationType.DISCORD) {
            Object url = integration.getConfig().get("webhookUrl");
            out.put("webhookConfigured", url != null && !url.toString().isBlank());
            out.put("webhookUrlMasked", maskWebhook(url));
            out.put("channelLabel", integration.getConfig().getOrDefault("channelLabel", ""));
        } else {
            out.put("phoneNumber", integration.getConfig().getOrDefault("phoneNumber", ""));
        }
        return out;
    }

    private String maskWebhook(Object url) {
        if (url == null || url.toString().isBlank()) {
            return "";
        }
        String raw = url.toString();
        int slash = raw.lastIndexOf('/');
        String prefix = slash > 0 ? raw.substring(0, slash + 1) : raw;
        return prefix + "****";
    }
}