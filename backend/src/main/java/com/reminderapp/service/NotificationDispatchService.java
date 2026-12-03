package com.reminderapp.service;

import com.reminderapp.entity.Channel;
import com.reminderapp.entity.DeliveryAttempt;
import com.reminderapp.entity.DeliveryStatus;
import com.reminderapp.entity.Reminder;
import com.reminderapp.entity.ReminderStatus;
import com.reminderapp.integration.DiscordService;
import com.reminderapp.integration.WhatsAppClient;
import com.reminderapp.repository.DeliveryAttemptRepository;
import com.reminderapp.repository.ReminderRepository;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Fans a reminder out to every selected channel, records one audit row per attempt, and
 * settles the reminder: SENT when at least one channel succeeded, FAILED when none did.
 */
@Service
public class NotificationDispatchService {

    private static final Logger log = LoggerFactory.getLogger(NotificationDispatchService.class);

    private static final int MAX_ERROR_LENGTH = 500;

    private final ReminderRepository reminders;
    private final DeliveryAttemptRepository deliveryAttempts;
    private final IntegrationService integrations;
    private final DiscordService discordService;
    private final WhatsAppClient whatsAppClient;

    public NotificationDispatchService(
            ReminderRepository reminders,
            DeliveryAttemptRepository deliveryAttempts,
            IntegrationService integrations,
            DiscordService discordService,
            WhatsAppClient whatsAppClient) {
        this.reminders = reminders;
        this.deliveryAttempts = deliveryAttempts;
        this.integrations = integrations;
        this.discordService = discordService;
        this.whatsAppClient = whatsAppClient;
    }

    public record Result(int sent, int failed, List<String> errors) {
    }

    @Transactional
    public Result dispatch(Reminder reminder) {
        String message = buildMessage(reminder);
        String discordUrl = integrations.discordWebhookUrl();
        String whatsappJid = integrations.whatsappJid();

        int sent = 0;
        int failed = 0;
        List<String> errors = new ArrayList<>();

        for (Channel channel : reminder.getChannels()) {
            try {
                switch (channel) {
                    case WHATSAPP -> {
                        if (whatsappJid == null) {
                            throw new IllegalStateException("WhatsApp is not linked.");
                        }
                        whatsAppClient.send(whatsappJid, message);
                    }
                    case DISCORD -> {
                        if (discordUrl == null) {
                            throw new IllegalStateException("Discord is not linked.");
                        }
                        discordService.send(discordUrl, message);
                    }
                }
                deliveryAttempts.save(new DeliveryAttempt(
                        reminder.getId(), channel, DeliveryStatus.SUCCESS, null));
                sent++;
            } catch (RuntimeException ex) {
                String error = truncate(ex.getMessage());
                log.warn("Delivery failed for {} via {}: {}", reminder.getId(), channel, error);
                deliveryAttempts.save(new DeliveryAttempt(
                        reminder.getId(), channel, DeliveryStatus.FAILED, error));
                failed++;
                errors.add(channel + ": " + error);
            }
        }

        reminder.setAttempts(reminder.getAttempts() + 1);
        if (sent > 0) {
            reminder.setStatus(ReminderStatus.SENT);
            reminder.setSentAt(Instant.now());
            reminder.setLastError(null);
        } else {
            reminder.setStatus(ReminderStatus.FAILED);
            reminder.setLastError(String.join(" | ", errors));
        }
        reminders.save(reminder);

        return new Result(sent, failed, errors);
    }

    /** Title first, then the metadata URL and note, so it reads well in both apps. */
    private String buildMessage(Reminder reminder) {
        StringBuilder sb = new StringBuilder();
        sb.append("\uD83D\uDD14 ").append(reminder.getTitle()).append('\n');

        Object url = reminder.getMetadata().get("url");
        if (url != null && !url.toString().isBlank()) {
            sb.append(url.toString().trim()).append('\n');
        }
        Object note = reminder.getMetadata().get("note");
        if (note != null && !note.toString().isBlank()) {
            sb.append(note.toString().trim()).append('\n');
        }
        Object tags = reminder.getMetadata().get("tags");
        if (tags instanceof List<?> list && !list.isEmpty()) {
            sb.append('#').append(String.join(" #", list.stream().map(String::valueOf).toList()));
        }
        return sb.toString().trim();
    }

    private String truncate(String value) {
        if (value == null) {
            return "unknown error";
        }
        return value.length() <= MAX_ERROR_LENGTH
                ? value
                : value.substring(0, MAX_ERROR_LENGTH - 1) + "\u2026";
    }
}