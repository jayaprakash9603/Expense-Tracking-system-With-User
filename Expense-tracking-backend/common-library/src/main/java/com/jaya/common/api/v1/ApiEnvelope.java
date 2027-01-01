package com.jaya.common.api.v1;

import com.fasterxml.jackson.annotation.JsonInclude;
import com.jaya.common.error.ApiError;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@JsonInclude(JsonInclude.Include.NON_NULL)
public class ApiEnvelope<T> {
    private boolean success;
    private T data;
    private String message;
    private ApiError error;
    private ApiMeta meta;

    public static <T> ApiEnvelope<T> success(T data, ApiMeta meta) {
        return ApiEnvelope.<T>builder().success(true).data(data).meta(meta).build();
    }

    public static <T> ApiEnvelope<T> success(T data, String message, ApiMeta meta) {
        return ApiEnvelope.<T>builder().success(true).data(data).message(message).meta(meta).build();
    }

    public static <T> ApiEnvelope<T> failure(ApiError error, ApiMeta meta) {
        return ApiEnvelope.<T>builder().success(false).error(error).meta(meta).build();
    }
}
