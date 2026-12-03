package com.reminderapp.scheduler;

import com.reminderapp.config.AppProperties;
import com.reminderapp.entity.SchedulerRun;
import com.reminderapp.entity.SchedulerRunType;
import com.reminderapp.repository.ReminderRepository;
import com.reminderapp.repository.SchedulerRunRepository;
import com.reminderapp.service.ReminderTriggerPolicy;
import java.time.Instant;
import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

/**
 * The monthly sweep: SENT reminders older than {@code app.schedule.sent-retention-days}
 * become ARCHIVED. {@code sent_at} is kept for audit; only the hot partial index shrinks.
 */
@Component
public class SentCleanupScheduler {

    private static final Logger log = LoggerFactory.getLogger(SentCleanupScheduler.class);

    private static final long CLEANUP_LOCK = 918_273_646L;

    private final ReminderRepository reminders;
    private final SchedulerRunRepository runs;
    private final ReminderTriggerPolicy policy;
    private final AppProperties properties;
    private final JdbcTemplate jdbc;

    public SentCleanupScheduler(
            ReminderRepository reminders,
            SchedulerRunRepository runs,
            ReminderTriggerPolicy policy,
            AppProperties properties,
            JdbcTemplate jdbc) {
        this.reminders = reminders;
        this.runs = runs;
        this.policy = policy;
        this.properties = properties;
        this.jdbc = jdbc;
    }

    @Scheduled(cron = "${app.schedule.cleanup-cron:0 30 3 * * *}")
    @Transactional
    public void cleanup() {
        jdbc.execute("SELECT pg_advisory_xact_lock(" + CLEANUP_LOCK + ")");

        LocalDate today = LocalDate.now(policy.getBusinessZone());
        if (runs.existsByRunTypeAndRunDate(SchedulerRunType.CLEANUP, today)) {
            log.debug("Cleanup already ran today ({})", today);
            return;
        }

        SchedulerRun run = runs.save(new SchedulerRun(SchedulerRunType.CLEANUP, today));
        int retentionDays = properties.getSchedule().getSentRetentionDays();
        Instant cutoff = Instant.now().minus(retentionDays, ChronoUnit.DAYS);

        int archived = reminders.archiveSentBefore(cutoff, Instant.now());

        run.setRemindersSeen(archived);
        run.setFinishedAt(Instant.now());
        runs.save(run);

        log.info("Cleanup archived {} SENT reminder(s) older than {} days", archived, retentionDays);
    }
}