package com.jaya.common.job;

import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ArtifactReference {
    @NotBlank
    private String name;
    @NotBlank
    private String contentType;
    private String location;
    private long sizeBytes;
}
