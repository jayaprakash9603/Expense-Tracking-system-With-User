package com.jaya.common.pagination;

import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class FilterQuery {
    private String field;
    private String operator;
    @Size(max = 500)
    private String value;

    public FilterQuery normalized() {
        return FilterQuery.builder()
                .field(trim(field)).operator(operator == null ? "EQ" : operator.trim().toUpperCase())
                .value(value == null ? null : value.trim()).build();
    }

    private static String trim(String value) {
        return value == null ? null : value.trim();
    }
}
