package com.jaya.controller;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.jaya.common.api.v1.ApiEnvelope;
import com.jaya.common.api.v1.ApiMeta;
import com.jaya.common.dto.CategoryDTO;
import com.jaya.common.dto.UserDTO;
import com.jaya.common.job.DurableJobClient;
import com.jaya.common.job.JobStatus;
import com.jaya.common.processing.CreateItemsRequest;
import com.jaya.common.processing.ProcessingMode;
import com.jaya.common.service.client.IUserServiceClient;
import com.jaya.models.Category;
import com.jaya.service.CategoryService;
import com.jaya.util.mapper.CategoryMapper;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.concurrent.Executor;

@RestController
@RequestMapping("/api/v1/categories")
public class CategoryV1Controller {
    private final CategoryService service;
    private final IUserServiceClient users;
    private final CategoryMapper mapper;
    private final ObjectMapper json;
    private final DurableJobClient jobs;
    private final Executor executor;

    public CategoryV1Controller(CategoryService service, IUserServiceClient users,
                                CategoryMapper mapper, ObjectMapper json, DurableJobClient jobs,
                                @Qualifier("categoryTaskExecutor") Executor executor) {
        this.service = service;
        this.users = users;
        this.mapper = mapper;
        this.json = json;
        this.jobs = jobs;
        this.executor = executor;
    }

    @PostMapping
    public ResponseEntity<ApiEnvelope<?>> create(@RequestHeader("Authorization") String jwt,
                                                  @RequestHeader(value = "Idempotency-Key", required = false) String key,
                                                  @Valid @RequestBody CreateItemsRequest<JsonNode> request) {
        UserDTO user = authenticated(jwt);
        List<JsonNode> items = request.getItems();
        ProcessingMode mode = request.getProcessingMode() == ProcessingMode.AUTO
                ? (items.size() > 25 ? ProcessingMode.ASYNC : ProcessingMode.SYNC)
                : request.getProcessingMode();
        if (mode == ProcessingMode.SYNC) {
            List<CategoryDTO> created = items.stream()
                    .map(item -> service.create(json.convertValue(item, Category.class), user.getId()))
                    .map(mapper::toResponse).toList();
            return ResponseEntity.status(HttpStatus.CREATED).body(success(created));
        }
        String jobId = jobs.create(jwt, "CATEGORY_BULK_CREATE", items.size(), key,
                "{\"resource\":\"categories\"}");
        jobs.status(jwt, jobId, JobStatus.PROCESSING);
        executor.execute(() -> {
            int processed = 0, failed = 0;
            for (JsonNode item : items) {
                try {
                    service.create(json.convertValue(item, Category.class), user.getId());
                } catch (RuntimeException ex) {
                    failed++;
                }
                processed++;
                try { jobs.progress(jwt, jobId, processed, processed - failed, failed); }
                catch (RuntimeException ignored) { }
            }
            try { jobs.status(jwt, jobId, failed == 0 ? JobStatus.COMPLETED : JobStatus.PARTIALLY_COMPLETED); }
            catch (RuntimeException ignored) { }
        });
        return ResponseEntity.accepted().body(success(Map.of(
                "jobId", jobId, "status", "QUEUED", "jobType", "CATEGORY_BULK_CREATE",
                "totalRecords", items.size())));
    }

    @GetMapping
    public ApiEnvelope<List<Category>> list(@RequestHeader("Authorization") String jwt) {
        UserDTO user = authenticated(jwt);
        return success(service.getAll(user.getId()));
    }

    @GetMapping("/{id}")
    public ApiEnvelope<Category> get(@RequestHeader("Authorization") String jwt, @PathVariable Integer id) {
        return success(service.getById(id, authenticated(jwt).getId()));
    }

    private UserDTO authenticated(String jwt) {
        UserDTO user = users.getUserProfile(jwt);
        if (user == null || user.getId() == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Unauthenticated");
        }
        return user;
    }

    private <T> ApiEnvelope<T> success(T data) {
        return ApiEnvelope.success(data, ApiMeta.builder().requestId(UUID.randomUUID().toString())
                .path("/api/v1/categories").service("CATEGORY-SERVICE").build());
    }
}
