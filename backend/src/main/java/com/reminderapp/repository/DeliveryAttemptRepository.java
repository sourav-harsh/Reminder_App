package com.reminderapp.repository;

import com.reminderapp.entity.DeliveryAttempt;
import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface DeliveryAttemptRepository extends JpaRepository<DeliveryAttempt, UUID> {

    List<DeliveryAttempt> findByReminderIdOrderByAttemptedAtDesc(UUID reminderId);

    void deleteByReminderId(UUID reminderId);
}