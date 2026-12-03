package com.reminderapp.repository;

import com.reminderapp.entity.SchedulerRun;
import com.reminderapp.entity.SchedulerRunType;
import java.time.LocalDate;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface SchedulerRunRepository extends JpaRepository<SchedulerRun, UUID> {

    Optional<SchedulerRun> findByRunTypeAndRunDate(SchedulerRunType runType, LocalDate runDate);

    boolean existsByRunTypeAndRunDate(SchedulerRunType runType, LocalDate runDate);
}