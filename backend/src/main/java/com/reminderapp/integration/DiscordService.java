package com.reminderapp.integration;

import com.reminderapp.error.ExternalServiceException;
import java.util.Map;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientResponseException;

/**
 * Posts to a Discord channel webhook. No bot token, no OAuth - just the URL Discord
 * hands you in Channel Settings -> Integrations -> Webhooks.
 */
@Component
public class DiscordService {

    private static final Logger log = LoggerFactory.getLogger(DiscordService.class);

    /** Discord rejects any single content field over 2000 characters. */
    private static final int MAX_CONTENT_LENGTH = 2000;

    private final RestClient restClient;

    public DiscordService(RestClient.Builder builder) {
        this.restClient = builder.build();
    }

    /**
     * @throws ExternalServiceException on any non-2xx, with a UI-friendly code.
     */
    public void send(String webhookUrl, String content) {
        String payload = content.length() <= MAX_CONTENT_LENGTH
                ? content
                : content.substring(0, MAX_CONTENT_LENGTH - 1) + "\u2026";

        try {
            restClient
                    .post()
                    .uri(webhookUrl)
                    .contentType(MediaType.APPLICATION_JSON)
                    .body(Map.of("content", payload))
                    .retrieve()
                    .toBodilessEntity(); // 204 No Content is the success path
            log.debug("Discord webhook accepted a message");
        } catch (RestClientResponseException ex) {
            int status = ex.getStatusCode().value();
            if (status == 429) {
                throw new ExternalServiceException(
                        "DISCORD_RATE_LIMITED",
                        "Discord is rate-limiting this webhook. Try again in a few seconds.",
                        ex);
            }
            if (status == 401 || status == 403 || status == 404) {
                throw new ExternalServiceException(
                        "DISCORD_REJECTED",
                        "Discord rejected that webhook. Copy the URL again from the channel settings.",
                        ex);
            }
            throw new ExternalServiceException(
                    "DISCORD_FAILED",
                    "Discord returned HTTP " + status + " while sending the reminder.",
                    ex);
        } catch (RuntimeException ex) {
            throw new ExternalServiceException(
                    "DISCORD_UNREACHABLE", "Could not reach Discord: " + ex.getMessage(), ex);
        }
    }
}