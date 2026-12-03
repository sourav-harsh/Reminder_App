package com.reminderapp.controller;

import com.reminderapp.dto.MetaResponse;
import com.reminderapp.service.ReminderTriggerPolicy;
import java.time.Instant;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * Clock facts for the extension footer. A server in UTC and a user in IST is the normal
 * case, so the mismatch is surfaced rather than hidden.
 */
@RestController
@RequestMapping("/api/v1/meta")
public class MetaController {

    private final ReminderTriggerPolicy policy;
    private final boolean whatsappEnabled;
    private final String version;

    public MetaController(
            ReminderTriggerPolicy policy,
            @Value("${app.whatsapp.enabled:true}") boolean whatsappEnabled,
            @Value("${app.version:0.1.0}") String version) {
        this.policy = policy;
        this.whatsappEnabled = whatsappEnabled;
        this.version = version;
    }

    @GetMapping
    public MetaResponse meta() {
        Instant now = Instant.now();
        return new MetaResponse(
                policy.getServerZone().getId(),
                policy.getBusinessZone().getId(),
                now,
                policy.nowOnBusinessClock().toInstant(),
                whatsappEnabled,
                version);
    }
}