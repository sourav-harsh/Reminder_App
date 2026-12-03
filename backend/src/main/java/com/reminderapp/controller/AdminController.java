package com.reminderapp.controller;

import com.reminderapp.scheduler.ReminderScanScheduler;
import com.reminderapp.scheduler.SentCleanupScheduler;
import java.util.LinkedHashMap;
import java.util.Map;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/** Manual triggers, handy while developing and for the "test now" button. */
@RestController
@RequestMapping("/api/v1/admin")
public class AdminController {

    private final ReminderScanScheduler scanScheduler;
    private final SentCleanupScheduler cleanupScheduler;

    public AdminController(
            ReminderScanScheduler scanScheduler, SentCleanupScheduler cleanupScheduler) {
        this.scanScheduler = scanScheduler;
        this.cleanupScheduler = cleanupScheduler;
    }

    @PostMapping("/run-scan")
    public Map<String, Object> runScan() {
        scanScheduler.scan();
        Map<String, Object> body = new LinkedHashMap<>();
        body.put("triggered", "SCAN");
        return body;
    }

    @PostMapping("/run-cleanup")
    public Map<String, Object> runCleanup() {
        cleanupScheduler.cleanup();
        Map<String, Object> body = new LinkedHashMap<>();
        body.put("triggered", "CLEANUP");
        return body;
    }
}