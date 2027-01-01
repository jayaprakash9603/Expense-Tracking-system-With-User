package com.jaya.common.excel;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.ArrayList;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ExcelValidationResult {
    @Builder.Default
    private boolean valid = true;
    @Builder.Default
    private List<ExcelRowError> errors = new ArrayList<>();

    public static ExcelValidationResult valid() {
        return ExcelValidationResult.builder().valid(true).build();
    }

    public static ExcelValidationResult invalid(List<ExcelRowError> errors) {
        return ExcelValidationResult.builder().valid(false).errors(errors).build();
    }
}
