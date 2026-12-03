package com.reminderapp.controller;

import com.reminderapp.dto.CreateReminderRequest;
import com.reminderapp.dto.ReminderResponse;
import com.reminderapp.dto.UpdateReminderRequest;
import com.reminderapp.service.ReminderService;
import jakarta.validation.Valid;
import java.util.List;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/reminders")
public class ReminderController {

    private final ReminderService service;

    public ReminderController(ReminderService service) {
        this.service = service;
    }

    @GetMapping
    public List<ReminderResponse> list() {
        return service.list();
    }

    @GetMapping("/{id}")
    public ReminderResponse get(@PathVariable UUID id) {
        return service.get(id);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ReminderResponse create(@Valid @RequestBody CreateReminderRequest request) {
        return service.create(request);
    }

    @PutMapping("/{id}")
    public ReminderResponse update(
            @PathVariable UUID id, @Valid @RequestBody UpdateReminderRequest request) {
        return service.update(id, request);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable UUID id) {
        service.delete(id);
    }

    @PostMapping("/{id}/send-now")
    @ResponseStatus(HttpStatus.ACCEPTED)
    public ReminderResponse sendNow(@PathVariable UUID id) {
        return service.sendNow(id);
    }
}