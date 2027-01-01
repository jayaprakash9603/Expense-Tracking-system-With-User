package com.jaya.common.job;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class JobResult<T> {
    private boolean successful;
    private T value;
    private String errorCode;
    private String message;

    public static <T> JobResult<T> success(T value) {
        return JobResult.<T>builder().successful(true).value(value).build();
    }

    public static <T> JobResult<T> failure(String errorCode, String message) {
        return JobResult.<T>builder().successful(false).errorCode(errorCode).message(message).build();
    }
}
