package com.reminderapp.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.Instant;
import java.time.LocalDate;
import java.util.Objects;
import java.util.UUID;

/**
 * One row per scheduler firing per day. The unique index on {@code (run_type, run_date)}
 * makes a restart or a manual re-trigger unable to double-send.
 */
@Entity
@Table(name = "scheduler_run")
public class SchedulerRun {

    @Id
    @Column(name = "id", nullable = false)
    private UUID id = UUID.randomUUID();

    @Enumerated(EnumType.STRING)
    @Column(name = "run_type", nullable = false, length = 16)
    private SchedulerRunType runType;

    @Column(name = "run_date", nullable = false)
    private LocalDate runDate;

    @Column(name = "reminders_seen", nullable = false)
    private int remindersSeen;

    @Column(name = "sent", nullable = false)
    private int sent;

    @Column(name = "failed", nullable = false)
    private int failed;

    @Column(name = "started_at", nullable = false)
    private Instant startedAt;

    @Column(name = "finished_at")
    private Instant finishedAt;

    protected SchedulerRun() {
        // for JPA
    }

    public SchedulerRun(SchedulerRunType runType, LocalDate runDate) {
        this.runType = runType;
        this.runDate = runDate;
        this.startedAt = Instant.now();
    }

    public UUID getId() {
        return id;
    }

    public SchedulerRunType getRunType() {
        return runType;
    }

    public LocalDate getRunDate() {
        return runDate;
    }

    public int getRemindersSeen() {
        return remindersSeen;
    }

    public void setRemindersSeen(int remindersSeen) {
        this.remindersSeen = remindersSeen;
    }

    public int getSent() {
        return sent;
    }

    public void setSent(int sent) {
        this.sent = sent;
    }

    public int getFailed() {
        return failed;
    }

    public void setFailed(int failed) {
        this.failed = failed;
    }

    public Instant getStartedAt() {
        return startedAt;
    }

    public Instant getFinishedAt() {
        return finishedAt;
    }

    public void setFinishedAt(Instant finishedAt) {
        this.finishedAt = finishedAt;
    }

    @Override
    public boolean equals(Object o) {
        if (this == o) {
            return true;
        }
        if (!(o instanceof SchedulerRun that)) {
            return false;
        }
        return id != null && id.equals(that.id);
    }

    @Override
    public int hashCode() {
        return Objects.hashCode(id);
    }

    @Override
    public String toString() {
        return "SchedulerRun{type=" + runType + ", date=" + runDate
                + ", seen=" + remindersSeen + ", sent=" + sent + ", failed=" + failed + '}';
    }
}