package com.reminderapp.service;

import com.reminderapp.config.AppProperties;
import com.reminderapp.entity.Reminder;
import java.time.Duration;
import java.time.Instant;
import java.time.ZoneId;
import java.time.ZonedDateTime;
import org.springframework.stereotype.Component;

/**
 * The one place timezone maths lives, and it is deliberately free of Spring/JPA so it
 * can be unit-tested against any server zone.
 *
 * <p>Reminders are stored as a wall-clock pair in {@code app.timezone}. A container in
 * UTC must still fire a 09:00 IST reminder at 03:30 UTC, so the pair is converted to an
 * {@link Instant} and every comparison happens on instants.
 */
@Component
public class ReminderTriggerPolicy {

    private final ZoneId businessZone;
    private final ZoneId serverZone;

    public ReminderTriggerPolicy(AppProperties properties) {
        this.businessZone = ZoneId.of(properties.getTimezone());
        this.serverZone = ZoneId.systemDefault();
    }

    public ZoneId getBusinessZone() {
        return businessZone;
    }

    public ZoneId getServerZone() {
        return serverZone;
    }

    /** Convert the stored wall-clock pair into the absolute moment it should fire. */
    public Instant triggerInstant(Reminder reminder) {
        return ZonedDateTime.of(
                        reminder.getReminderDate(), reminder.getReminderTime(), businessZone)
                .toInstant();
    }

    /** True when the trigger moment has arrived (or passed). */
    public boolean isDue(Reminder reminder, Instant now) {
        return !now.isBefore(triggerInstant(reminder));
    }

    /**
     * True when we are still inside the catch-up window, i.e. the server was asleep when
     * the reminder came due and may still send it late.
     */
    public boolean isWithinCatchUp(Reminder reminder, Instant now, Duration window) {
        Instant trigger = triggerInstant(reminder);
        return !now.isBefore(trigger) && !now.isAfter(trigger.plus(window));
    }

    /** The same instant expressed on the server clock - for logs and the /meta endpoint. */
    public ZonedDateTime onServerClock(Instant instant) {
        return instant.atZone(serverZone);
    }

    public ZonedDateTime nowOnBusinessClock() {
        return ZonedDateTime.now(businessZone);
    }
}