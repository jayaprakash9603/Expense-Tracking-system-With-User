package com.jaya.common.job;

import com.fasterxml.jackson.databind.JsonNode;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;

import java.util.Map;

/**
 * Small HTTP adapter used by domain services when the durable Job-Service is
 * deployed separately. Domain workers remain responsible for business rules;
 * this client only records durable lifecycle/progress state.
 */
@Component
public class DurableJobClient {
    private final RestClient client;

    public DurableJobClient(@Value("${job-service.url:http://localhost:6011}") String baseUrl) {
        this.client = RestClient.builder().baseUrl(baseUrl).build();
    }

    public String create(String authorization, String type, long totalRecords,
                         String idempotencyKey, String payload) {
        JsonNode body = client.post().uri("/api/v1/jobs")
                .header("Authorization", authorization)
                .header("Idempotency-Key", idempotencyKey == null ? "" : idempotencyKey)
                .body(Map.of("type", type, "totalRecords", totalRecords,
                        "maxRetries", 3, "inputPayload", payload == null ? "{}" : payload))
                .retrieve().body(JsonNode.class);
        JsonNode id = body == null ? null : body.path("data").path("id");
        if (id == null || id.isMissingNode() || id.asText().isBlank()) {
            throw new IllegalStateException("Job-Service did not return a job id");
        }
        return id.asText();
    }

    public void status(String authorization, String jobId, JobStatus status) {
        client.patch().uri("/api/v1/jobs/{id}/status", jobId)
                .header("Authorization", authorization)
                .body(Map.of("status", status.name()))
                .retrieve().toBodilessEntity();
    }

    public void progress(String authorization, String jobId, long processed,
                         long successful, long failed) {
        client.post().uri(uri -> uri.path("/api/v1/jobs/{id}/progress")
                        .queryParam("processedRecords", processed)
                        .queryParam("successfulRecords", successful)
                        .queryParam("failedRecords", failed).build(jobId))
                .header("Authorization", authorization)
                .retrieve().toBodilessEntity();
    }
}
