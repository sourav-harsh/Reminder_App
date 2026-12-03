package com.reminderapp.scheduler;

import com.reminderapp.config.AppProperties;
import com.reminderapp.entity.Reminder;
import com.reminderapp.entity.ReminderStatus;
import com.reminderapp.repository.ReminderRepository;
import com.reminderapp.service.NotificationDispatchService;
import com.reminderapp.service.ReminderTriggerPolicy;
import java.time.Instant;
import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

/**
 * The due-scan.
 *
 * <p>Runs on a fixed delay rather than one 00:05 cron: a 09:00 reminder would otherwise
 * fire at 00:05. The {@code PENDING} partial index keeps each pass to a handful of rows.
 */
@Component
public class ReminderScanScheduler {

    private static final Logger log = LoggerFactory.getLogger(ReminderScanScheduler.class);

    /** Arbitrary but stable key; serialises the scan across instances. */
    private static final long SCAN_LOCK = 918_273_645L;

    private final ReminderRepository reminders;
    private final NotificationDispatchService dispatcher;
    private final ReminderTriggerPolicy policy;
    private final AppProperties properties;
    private final JdbcTemplate jdbc;

    public ReminderScanScheduler(
            ReminderRepository reminders,
            NotificationDispatchService dispatcher,
            ReminderTriggerPolicy policy,
            AppProperties properties,
            JdbcTemplate jdbc) {
        this.reminders = reminders;
        this.dispatcher = dispatcher;
        this.policy = policy;
        this.properties = properties;
        this.jdbc = jdbc;
    }

    @Scheduled(
            fixedDelayString = "${app.schedule.scan-interval-ms:60000}",
            initialDelayString = "${app.schedule.initial-delay-ms:10000}")
    @Transactional
    public void scan() {
        jdbc.execute("SELECT pg_advisory_xact_lock(" + SCAN_LOCK + ")");

        LocalDate today = LocalDate.now(policy.getBusinessZone());
        LocalTime nowTime = LocalTime.now(policy.getBusinessZone());
        Instant now = Instant.now();

        List<Reminder> due = reminders.findDue(ReminderStatus.PENDING, today, nowTime);
        if (due.isEmpty()) {
            return;
        }

        int sent = 0;
        int failed = 0;
        for (Reminder reminder : due) {
            if (!policy.isDue(reminder, now)) {
                continue;
            }
            boolean withinWindow =
                    policy.isWithinCatchUp(reminder, now, properties.getSchedule().getCatchUpWindow());
            if (!properties.getSchedule().isCatchUpEnabled() && !withinWindow) {
                reminder.setStatus(ReminderStatus.FAILED);
                reminder.setLastError("Missed while the server was offline.");
                reminders.save(reminder);
                failed++;
                continue;
            }
            NotificationDispatchService.Result result = dispatcher.dispatch(reminder);
            sent += result.sent();
            failed += result.failed();
        }
        log.info("Reminder scan: due={} sent={} failed={}", due.size(), sent, failed);
    }
}