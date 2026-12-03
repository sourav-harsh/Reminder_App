package com.reminderapp.dto;

public record IntegrationsResponse(
        IntegrationResponse whatsapp, IntegrationResponse discord, boolean anyLinked) {
}