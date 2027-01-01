package com.jaya.controller;

import com.jaya.common.api.v1.ApiEnvelope;
import com.jaya.common.api.v1.ApiMeta;
import com.jaya.common.dto.UserDTO;
import com.jaya.common.service.client.IUserServiceClient;
import com.jaya.models.EmailLog;
import com.jaya.service.EmailLogService;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/email-logs")
public class EmailLogV1Controller {
    private final EmailLogService emailLogs;
    private final IUserServiceClient users;

    public EmailLogV1Controller(EmailLogService emailLogs, IUserServiceClient users) {
        this.emailLogs = emailLogs;
        this.users = users;
    }

    /**
     * One endpoint for all supported time windows.
     *
     * Examples:
     * /api/v1/email-logs?window=current-year
     * /api/v1/email-logs?window=month&year=2027&month=1
     * /api/v1/email-logs?window=last-hours&amount=24
     */
    @GetMapping
    public ApiEnvelope<List<EmailLog>> query(
            @RequestHeader("Authorization") String jwt,
            @RequestParam(defaultValue = "all") String window,
            @RequestParam(required = false) Integer year,
            @RequestParam(required = false) Integer month,
            @RequestParam(required = false) Integer day,
            @RequestParam(required = false) Integer amount) {
        UserDTO user = users.getUserProfile(jwt);
        if (user == null || user.getId() == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Unauthenticated");
        }
        try {
            return ApiEnvelope.success(emailLogs.query(window, year, month, day, amount, user),
                    ApiMeta.builder().requestId(UUID.randomUUID().toString())
                            .path("/api/v1/email-logs").service("EXPENSE-SERVICE").build());
        } catch (IllegalArgumentException ex) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, ex.getMessage(), ex);
        }
    }
}
