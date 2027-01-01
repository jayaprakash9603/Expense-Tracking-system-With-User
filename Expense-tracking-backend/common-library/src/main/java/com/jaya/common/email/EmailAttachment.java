package com.jaya.common.email;

import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class EmailAttachment {
    @NotBlank
    private String fileName;
    @NotBlank
    private String contentType;
    private byte[] content;
}
