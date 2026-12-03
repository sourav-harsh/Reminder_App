package com.reminderapp.repository;

import com.reminderapp.entity.Integration;
import com.reminderapp.entity.IntegrationStatus;
import com.reminderapp.entity.IntegrationType;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface IntegrationRepository extends JpaRepository<Integration, UUID> {

    Optional<Integration> findByType(IntegrationType type);

    List<Integration> findAllByOrderByCreatedAtAsc();

    boolean existsByTypeAndStatus(IntegrationType type, IntegrationStatus status);

    long countByTypeAndStatus(IntegrationType type, IntegrationStatus status);
}