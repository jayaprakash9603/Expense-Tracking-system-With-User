package com.jaya.common.pagination;

import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class SortQuery {
    @NotBlank
    private String field;
    @Builder.Default
    private SortDirection direction = SortDirection.DESC;

    public SortQuery normalized() {
        return SortQuery.builder().field(field == null ? null : field.trim()).direction(
                direction == null ? SortDirection.DESC : direction).build();
    }
}
