package com.reminderapp.repository;

import com.reminderapp.entity.Reminder;
import com.reminderapp.entity.ReminderStatus;
import java.time.Instant;
import java.time.LocalDate;
import java.time.LocalTime;
import java.util.Collection;
import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface ReminderRepository extends JpaRepository<Reminder, UUID> {

    /** Dashboard list: everything not archived, soonest first. */
    List<Reminder> findByStatusInOrderByReminderDateAscReminderTimeAsc(
            Collection<ReminderStatus> statuses);

    List<Reminder> findByStatusOrderByReminderDateAscReminderTimeAsc(ReminderStatus status);

    /**
     * The due-scan query. Matches the partial index
     * {@code idx_reminder_due (reminder_date, reminder_time) WHERE status = 'PENDING'}.
     */
    @Query("""
            select r from Reminder r
            where r.status = :status
              and (r.reminderDate < :today
                   or (r.reminderDate = :today and r.reminderTime <= :time))
            order by r.reminderDate asc, r.reminderTime asc
            """)
    List<Reminder> findDue(
            @Param("status") ReminderStatus status,
            @Param("today") LocalDate today,
            @Param("time") LocalTime time);

    /** The monthly sweep: SENT older than the cutoff becomes ARCHIVED. */
    @Modifying
    @Query("""
            update Reminder r
               set r.status = com.reminderapp.entity.ReminderStatus.ARCHIVED,
                   r.updatedAt = :now
             where r.status = com.reminderapp.entity.ReminderStatus.SENT
               and r.sentAt < :cutoff
            """)
    int archiveSentBefore(@Param("cutoff") Instant cutoff, @Param("now") Instant now);

    long countByStatus(ReminderStatus status);
}