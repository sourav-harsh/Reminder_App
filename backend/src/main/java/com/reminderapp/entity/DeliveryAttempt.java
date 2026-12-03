package com.reminderapp.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.Instant;
import java.util.Objects;
import java.util.UUID;

/** Audit row for one channel's attempt at delivering one reminder. */
@Entity
@Table(name = "delivery_attempt")
public class DeliveryAttempt {

    @Id
    @Column(name = "id", nullable = false)
    private UUID id = UUID.randomUUID();

    @Column(name = "reminder_id", nullable = false)
    private UUID reminderId;

    @Enumerated(EnumType.STRING)
    @Column(name = "channel", nullable = false, length = 16)
    private Channel channel;

    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false, length = 16)
    private DeliveryStatus status;

    @Column(name = "error")
    private String error;

    @Column(name = "attempted_at", nullable = false)
    private Instant attemptedAt = Instant.now();

    protected DeliveryAttempt() {
        // for JPA
    }

    public DeliveryAttempt(UUID reminderId, Channel channel, DeliveryStatus status, String error) {
        this.reminderId = reminderId;
        this.channel = channel;
        this.status = status;
        this.error = error;
        this.attemptedAt = Instant.now();
    }

    public UUID getId() {
        return id;
    }

    public UUID getReminderId() {
        return reminderId;
    }

    public Channel getChannel() {
        return channel;
    }

    public DeliveryStatus getStatus() {
        return status;
    }

    public String getError() {
        return error;
    }

    public Instant getAttemptedAt() {
        return attemptedAt;
    }

    @Override
    public boolean equals(Object o) {
        if (this == o) {
            return true;
        }
        if (!(o instanceof DeliveryAttempt that)) {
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
        return "DeliveryAttempt{reminderId=" + reminderId + ", channel=" + channel
                + ", status=" + status + '}';
    }
}