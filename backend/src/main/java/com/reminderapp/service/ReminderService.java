package com.reminderapp.service;

import com.reminderapp.dto.CreateReminderRequest;
import com.reminderapp.dto.DeliveryAttemptResponse;
import com.reminderapp.dto.ReminderResponse;
import com.reminderapp.dto.UpdateReminderRequest;
import com.reminderapp.entity.Reminder;
import com.reminderapp.entity.ReminderStatus;
import com.reminderapp.error.BadRequestException;
import com.reminderapp.error.ConflictException;
import com.reminderapp.error.NoChannelLinkedException;
import com.reminderapp.error.NotFoundException;
import com.reminderapp.repository.DeliveryAttemptRepository;
import com.reminderapp.repository.ReminderRepository;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.UUID;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class ReminderService {

    private static final Logger log = LoggerFactory.getLogger(ReminderService.class);

    private static final List<ReminderStatus> VISIBLE_STATUSES =
            List.of(ReminderStatus.PENDING, ReminderStatus.SENT, ReminderStatus.FAILED);

    private final ReminderRepository reminders;
    private final DeliveryAttemptRepository deliveryAttempts;
    private final IntegrationService integrations;
    private final NotificationDispatchService dispatcher;

    public ReminderService(
            ReminderRepository reminders,
            DeliveryAttemptRepository deliveryAttempts,
            IntegrationService integrations,
            NotificationDispatchService dispatcher) {
        this.reminders = reminders;
        this.deliveryAttempts = deliveryAttempts;
        this.integrations = integrations;
        this.dispatcher = dispatcher;
    }

    /** Dashboard list: soonest first, archived rows hidden. */
    @Transactional(readOnly = true)
    public List<ReminderResponse> list() {
        return reminders
                .findByStatusInOrderByReminderDateAscReminderTimeAsc(VISIBLE_STATUSES)
                .stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public ReminderResponse get(UUID id) {
        return toResponse(reminders.findById(id)
                .orElseThrow(() -> new NotFoundException(
                        "REMINDER_NOT_FOUND", "Reminder " + id + " does not exist.")));
    }

    @Transactional
    public ReminderResponse create(CreateReminderRequest request) {
        requireLinkedChannel();
        validateMetadata(request.metadata());

        Reminder reminder = new Reminder(
                request.title().trim(),
                normalizeMetadata(request.metadata()),
                request.reminderDate(),
                request.reminderTime(),
                request.channels());

        Reminder saved = reminders.save(reminder);
        log.info("Created reminder {} for {}", saved.getId(), saved.getReminderDate());
        return toResponse(saved);
    }

    @Transactional
    public ReminderResponse update(UUID id, UpdateReminderRequest request) {
        requireLinkedChannel();
        validateMetadata(request.metadata());

        Reminder reminder = reminders.findById(id)
                .orElseThrow(() -> new NotFoundException(
                        "REMINDER_NOT_FOUND", "Reminder " + id + " does not exist."));

        if (!Objects.equals(reminder.getVersion(), request.version())) {
            throw new ConflictException(
                    "VERSION_CONFLICT",
                    "This reminder changed since you opened it. Reload and try again.");
        }

        reminder.setTitle(request.title().trim());
        reminder.setMetadata(normalizeMetadata(request.metadata()));
        reminder.setReminderDate(request.reminderDate());
        reminder.setReminderTime(request.reminderTime());
        reminder.setChannels(request.channels());

        return toResponse(reminders.save(reminder));
    }

    @Transactional
    public void delete(UUID id) {
        Reminder reminder = reminders.findById(id)
                .orElseThrow(() -> new NotFoundException(
                        "REMINDER_NOT_FOUND", "Reminder " + id + " does not exist."));
        deliveryAttempts.deleteByReminderId(id);
        reminders.delete(reminder);
        log.info("Deleted reminder {}", id);
    }

    /** Manual "send now" from the dashboard. */
    @Transactional
    public ReminderResponse sendNow(UUID id) {
        Reminder reminder = reminders.findById(id)
                .orElseThrow(() -> new NotFoundException(
                        "REMINDER_NOT_FOUND", "Reminder " + id + " does not exist."));
        dispatcher.dispatch(reminder);
        return toResponse(reminder);
    }

    // ---- helpers --------------------------------------------------------------

    private void requireLinkedChannel() {
        if (!integrations.anyLinked()) {
            throw new NoChannelLinkedException();
        }
    }

    private void validateMetadata(Map<String, Object> metadata) {
        if (metadata == null) {
            return;
        }
        Object url = metadata.get("url");
        if (url != null && !url.toString().isBlank()) {
            String value = url.toString().trim();
            if (!value.startsWith("http://") && !value.startsWith("https://")) {
                throw new BadRequestException(
                        "INVALID_METADATA_URL",
                        "Metadata 'url' must start with http:// or https://.");
            }
        }
    }

    /** Drops nulls and blank strings so the jsonb column stays tidy. */
    private Map<String, Object> normalizeMetadata(Map<String, Object> metadata) {
        Map<String, Object> out = new LinkedHashMap<>();
        if (metadata == null) {
            return out;
        }
        metadata.forEach((key, value) -> {
            if (value == null) {
                return;
            }
            if (value instanceof String s && s.isBlank()) {
                return;
            }
            out.put(key, value);
        });
        return out;
    }

    private ReminderResponse toResponse(Reminder reminder) {
        List<DeliveryAttemptResponse> deliveries = deliveryAttempts
                .findByReminderIdOrderByAttemptedAtDesc(reminder.getId())
                .stream()
                .map(a -> new DeliveryAttemptResponse(
                        a.getChannel(), a.getStatus().name(), a.getError(), a.getAttemptedAt()))
                .toList();

        return new ReminderResponse(
                reminder.getId(),
                reminder.getTitle(),
                reminder.getMetadata(),
                reminder.getReminderDate(),
                reminder.getReminderTime(),
                reminder.getStatus().name(),
                reminder.getSentAt(),
                reminder.getAttempts(),
                reminder.getLastError(),
                reminder.getChannels(),
                reminder.getCreatedAt(),
                reminder.getUpdatedAt(),
                reminder.getVersion(),
                deliveries);
    }
}