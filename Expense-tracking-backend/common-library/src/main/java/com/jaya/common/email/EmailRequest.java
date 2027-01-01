package com.jaya.common.email;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;
import java.util.Map;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class EmailRequest {
    @NotEmpty
    private List<@Email @NotBlank String> recipients;
    @NotBlank
    private String subject;
    private EmailTemplate template;
    private String body;
    private Map<String, Object> templateVariables;
    @Valid
    private List<EmailAttachment> attachments;
}
