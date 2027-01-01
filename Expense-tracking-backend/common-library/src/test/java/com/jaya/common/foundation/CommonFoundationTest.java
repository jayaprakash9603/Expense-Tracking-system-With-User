package com.jaya.common.foundation;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.jaya.common.api.v1.ApiEnvelope;
import com.jaya.common.error.ApiError;
import com.jaya.common.job.JobStatus;
import com.jaya.common.job.JobType;
import com.jaya.common.pagination.FilterQuery;
import com.jaya.common.pagination.PageQuery;
import com.jaya.common.pagination.SortDirection;
import com.jaya.common.pagination.SortQuery;
import com.jaya.common.processing.CreateItemsRequest;
import com.jaya.common.processing.ProcessingMode;
import jakarta.validation.Validation;
import jakarta.validation.Validator;
import org.junit.jupiter.api.Test;

import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;

class CommonFoundationTest {
    private final Validator validator = Validation.buildDefaultValidatorFactory().getValidator();

    @Test
    void envelopeSerializesSuccessAndMeta() throws Exception {
        ApiEnvelope<String> envelope = ApiEnvelope.success("ok", null);
        String json = new ObjectMapper().findAndRegisterModules().writeValueAsString(envelope);
        assertThat(json).contains("\"success\":true", "\"data\":\"ok\"");
    }

    @Test
    void queryNormalizationAppliesSafeDefaultsAndTrimsValues() {
        PageQuery query = PageQuery.builder().page(-1).size(1000)
                .sorts(List.of(SortQuery.builder().field(" createdAt ").direction(null).build()))
                .filters(List.of(FilterQuery.builder().field(" status ").operator(null).value(" open ").build()))
                .build().normalized();
        assertThat(query.getPage()).isZero();
        assertThat(query.getSize()).isEqualTo(100);
        assertThat(query.getSorts().get(0).getField()).isEqualTo("createdAt");
        assertThat(query.getSorts().get(0).getDirection()).isEqualTo(SortDirection.DESC);
        assertThat(query.getFilters().get(0).getOperator()).isEqualTo("EQ");
    }

    @Test
    void lifecycleEnumsExposeStableValues() {
        assertThat(JobStatus.valueOf("RUNNING")).isEqualTo(JobStatus.RUNNING);
        assertThat(JobType.values()).contains(JobType.IMPORT, JobType.EXPORT);
        assertThat(ProcessingMode.valueOf("ASYNC")).isEqualTo(ProcessingMode.ASYNC);
    }

    @Test
    void idempotencyKeyValidationRejectsUnsafeValues() {
        CreateItemsRequest<String> request = CreateItemsRequest.<String>builder()
                .items(List.of("item")).idempotencyKey("bad key").build();
        assertThat(validator.validate(request).stream()
                .anyMatch(error -> error.getPropertyPath().toString().equals("idempotencyKey"))).isTrue();
    }

    @Test
    void envelopeCanReuseExistingApiError() {
        ApiError error = ApiError.builder().errorCode("BAD_REQUEST").message("bad").status(400).build();
        assertThat(ApiEnvelope.failure(error, null).getError()).isSameAs(error);
    }
}
