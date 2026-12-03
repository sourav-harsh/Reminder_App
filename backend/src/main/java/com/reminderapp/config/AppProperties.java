package com.reminderapp.config;

import java.time.Duration;
import java.util.ArrayList;
import java.util.List;
import org.springframework.boot.context.properties.ConfigurationProperties;

/**
 * Every knob the app exposes, bound from {@code application.yml} / environment.
 * Mutable POJOs on purpose: nested binding is the least surprising this way.
 */
@ConfigurationProperties(prefix = "app")
public class AppProperties {

    /** Wall-clock zone reminders are authored in (not necessarily the server zone). */
    private String timezone = "Asia/Kolkata";

    private final Schedule schedule = new Schedule();
    private final Whatsapp whatsapp = new Whatsapp();
    private final Cors cors = new Cors();

    public String getTimezone() {
        return timezone;
    }

    public void setTimezone(String timezone) {
        this.timezone = timezone;
    }

    public Schedule getSchedule() {
        return schedule;
    }

    public Whatsapp getWhatsapp() {
        return whatsapp;
    }

    public Cors getCors() {
        return cors;
    }

    public static class Schedule {

        private long scanIntervalMs = 60_000;
        private long initialDelayMs = 10_000;
        private String cleanupCron = "0 30 3 * * *";
        private boolean catchUpEnabled = true;
        private Duration catchUpWindow = Duration.ofHours(24);
        private int sentRetentionDays = 31;

        public long getScanIntervalMs() {
            return scanIntervalMs;
        }

        public void setScanIntervalMs(long scanIntervalMs) {
            this.scanIntervalMs = scanIntervalMs;
        }

        public long getInitialDelayMs() {
            return initialDelayMs;
        }

        public void setInitialDelayMs(long initialDelayMs) {
            this.initialDelayMs = initialDelayMs;
        }

        public String getCleanupCron() {
            return cleanupCron;
        }

        public void setCleanupCron(String cleanupCron) {
            this.cleanupCron = cleanupCron;
        }

        public boolean isCatchUpEnabled() {
            return catchUpEnabled;
        }

        public void setCatchUpEnabled(boolean catchUpEnabled) {
            this.catchUpEnabled = catchUpEnabled;
        }

        public Duration getCatchUpWindow() {
            return catchUpWindow;
        }

        public void setCatchUpWindow(Duration catchUpWindow) {
            this.catchUpWindow = catchUpWindow;
        }

        public int getSentRetentionDays() {
            return sentRetentionDays;
        }

        public void setSentRetentionDays(int sentRetentionDays) {
            this.sentRetentionDays = sentRetentionDays;
        }
    }

    public static class Whatsapp {

        private boolean enabled = true;
        private String baseUrl = "http://whatsapp-sidecar:3000";
        private long pollIntervalMs = 5_000;
        private long connectTimeoutMs = 2_000;

        public boolean isEnabled() {
            return enabled;
        }

        public void setEnabled(boolean enabled) {
            this.enabled = enabled;
        }

        public String getBaseUrl() {
            return baseUrl;
        }

        public void setBaseUrl(String baseUrl) {
            this.baseUrl = baseUrl;
        }

        public long getPollIntervalMs() {
            return pollIntervalMs;
        }

        public void setPollIntervalMs(long pollIntervalMs) {
            this.pollIntervalMs = pollIntervalMs;
        }

        public long getConnectTimeoutMs() {
            return connectTimeoutMs;
        }

        public void setConnectTimeoutMs(long connectTimeoutMs) {
            this.connectTimeoutMs = connectTimeoutMs;
        }
    }

    public static class Cors {

        private List<String> allowedOrigins = new ArrayList<>(List.of("chrome-extension://*"));

        public List<String> getAllowedOrigins() {
            return allowedOrigins;
        }

        public void setAllowedOrigins(List<String> allowedOrigins) {
            this.allowedOrigins = allowedOrigins;
        }
    }
}