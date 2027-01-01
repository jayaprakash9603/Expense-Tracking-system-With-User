package com.jaya.controller;

import com.jaya.common.api.v1.ApiEnvelope;
import com.jaya.common.api.v1.ApiMeta;
import com.jaya.common.dto.UserDTO;
import com.jaya.common.job.DurableJobClient;
import com.jaya.common.job.JobStatus;
import com.jaya.common.processing.CreateItemsRequest;
import com.jaya.common.processing.ProcessingMode;
import com.jaya.common.service.client.IUserServiceClient;
import com.jaya.models.Budget;
import com.jaya.service.BudgetService;
import com.jaya.service.excel.BudgetExcelParser;
import jakarta.validation.Valid;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.concurrent.CompletableFuture;

@RestController
@RequestMapping("/api/v1/budgets")
public class BudgetV1Controller {
    private final BudgetService service;
    private final IUserServiceClient users;
    private final DurableJobClient jobs;
    private final BudgetExcelParser parser;

    public BudgetV1Controller(BudgetService service, IUserServiceClient users, DurableJobClient jobs,
                              BudgetExcelParser parser) {
        this.service = service; this.users = users; this.jobs = jobs; this.parser = parser;
    }

    @PostMapping
    public ResponseEntity<ApiEnvelope<?>> create(@RequestHeader("Authorization") String jwt,
                                                  @RequestHeader(value = "Idempotency-Key", required = false) String key,
                                                  @Valid @RequestBody CreateItemsRequest<Budget> request)
            throws Exception {
        UserDTO user = authenticated(jwt);
        ProcessingMode mode = request.getProcessingMode() == ProcessingMode.AUTO
                ? (request.getItems().size() > 25 ? ProcessingMode.ASYNC : ProcessingMode.SYNC)
                : request.getProcessingMode();
        if (mode == ProcessingMode.SYNC) {
            List<Budget> saved = request.getItems().stream().map(item -> {
                try { return service.createBudget(item, user.getId()); }
                catch (Exception ex) { throw new RuntimeException(ex); }
            }).toList();
            return ResponseEntity.status(HttpStatus.CREATED).body(success(saved));
        }
        String jobId = jobs.create(jwt, "BUDGET_BULK_CREATE", request.getItems().size(), key,
                "{\"resource\":\"budgets\"}");
        jobs.status(jwt, jobId, JobStatus.PROCESSING);
        CompletableFuture.runAsync(() -> {
            int processed = 0, failed = 0;
            for (Budget item : request.getItems()) {
                try { service.createBudget(item, user.getId()); } catch (Exception ex) { failed++; }
                processed++;
                try { jobs.progress(jwt, jobId, processed, processed - failed, failed); }
                catch (RuntimeException ignored) { }
            }
            try { jobs.status(jwt, jobId, failed == 0 ? JobStatus.COMPLETED : JobStatus.PARTIALLY_COMPLETED); }
            catch (RuntimeException ignored) { }
        });
        return ResponseEntity.accepted().body(success(Map.of("jobId", jobId, "status", "QUEUED",
                "jobType", "BUDGET_BULK_CREATE", "totalRecords", request.getItems().size())));
    }

    @GetMapping
    public ApiEnvelope<List<Budget>> list(@RequestHeader("Authorization") String jwt) {
        return success(service.getBudgetsForUser(authenticated(jwt).getId()));
    }

    @PostMapping(value = "/imports", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<ApiEnvelope<?>> importExcel(@RequestHeader("Authorization") String jwt,
                                                       @RequestHeader(value = "Idempotency-Key", required = false) String key,
                                                       @RequestPart("file") MultipartFile file) throws Exception {
        UserDTO user = authenticated(jwt);
        List<Budget> parsed = parser.parse(file).budgets();
        String jobId = jobs.create(jwt, "EXCEL_IMPORT", parsed.size(), key,
                "{\"resource\":\"budgets\",\"format\":\"xlsx\"}");
        jobs.status(jwt, jobId, JobStatus.PROCESSING);
        CompletableFuture.runAsync(() -> {
            int processed = 0, failed = 0;
            for (Budget budget : parsed) {
                try { service.createBudget(budget, user.getId()); } catch (Exception ex) { failed++; }
                processed++;
                try { jobs.progress(jwt, jobId, processed, processed - failed, failed); }
                catch (RuntimeException ignored) { }
            }
            try { jobs.status(jwt, jobId, failed == 0 ? JobStatus.COMPLETED : JobStatus.PARTIALLY_COMPLETED); }
            catch (RuntimeException ignored) { }
        });
        return ResponseEntity.accepted().body(success(Map.of("jobId", jobId, "status", "QUEUED",
                "jobType", "EXCEL_IMPORT", "totalRecords", parsed.size())));
    }

    @GetMapping("/{id}")
    public ApiEnvelope<Budget> get(@RequestHeader("Authorization") String jwt, @PathVariable Integer id)
            throws Exception {
        return success(service.getBudgetById(id, authenticated(jwt).getId()));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiEnvelope<Void>> delete(@RequestHeader("Authorization") String jwt,
                                                     @PathVariable Integer id) throws Exception {
        service.deleteBudget(id, authenticated(jwt).getId());
        return ResponseEntity.ok(success(null));
    }

    private UserDTO authenticated(String jwt) {
        UserDTO user = users.getUserProfile(jwt);
        if (user == null || user.getId() == null)
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Unauthenticated");
        return user;
    }
    private <T> ApiEnvelope<T> success(T data) {
        return ApiEnvelope.success(data, ApiMeta.builder().requestId(UUID.randomUUID().toString())
                .path("/api/v1/budgets").service("BUDGET-SERVICE").build());
    }
}
