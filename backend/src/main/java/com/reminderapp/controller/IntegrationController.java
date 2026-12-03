package com.reminderapp.controller;

import com.reminderapp.dto.DiscordConfigRequest;
import com.reminderapp.dto.IntegrationResponse;
import com.reminderapp.dto.IntegrationsResponse;
import com.reminderapp.integration.WhatsAppStatus;
import com.reminderapp.service.IntegrationService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/integrations")
public class IntegrationController {

    private final IntegrationService service;

    public IntegrationController(IntegrationService service) {
        this.service = service;
    }

    @GetMapping
    public IntegrationsResponse snapshot() {
        return service.snapshot();
    }

    @GetMapping("/whatsapp/status")
    public IntegrationResponse whatsappStatus() {
        return service.snapshot().whatsapp();
    }

    @PostMapping("/whatsapp/refresh")
    @ResponseStatus(HttpStatus.ACCEPTED)
    public IntegrationResponse whatsappRefresh() {
        return service.refreshWhatsAppQr();
    }

    @DeleteMapping("/whatsapp")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void whatsappDisconnect() {
        service.disconnectWhatsApp();
    }

    @PutMapping("/discord")
    public IntegrationResponse saveDiscord(@Valid @RequestBody DiscordConfigRequest request) {
        return service.saveDiscord(request);
    }

    @PostMapping("/discord/test")
    public IntegrationResponse testDiscord() {
        return service.testDiscord();
    }

    @DeleteMapping("/discord")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void disconnectDiscord() {
        service.disconnectDiscord();
    }
}