package com.jaya.common.excel;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ExcelRowError {
    private int rowNumber;
    private String column;
    private String code;
    private String message;
    private Object rejectedValue;
}
