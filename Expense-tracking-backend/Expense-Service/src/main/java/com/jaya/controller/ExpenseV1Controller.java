package com.jaya.controller;

import com.jaya.common.api.v1.ApiEnvelope;
import com.jaya.common.api.v1.ApiMeta;
import com.jaya.common.pagination.PageQuery;
import com.jaya.common.processing.CreateItemsRequest;
import com.jaya.common.processing.ProcessingMode;
import com.jaya.common.job.DurableJobClient;
import com.jaya.common.job.JobStatus;
import com.jaya.dto.ExpenseDTO;
import com.jaya.dto.ProgressStatus;
import com.jaya.kafka.service.UnifiedActivityService;
import com.jaya.models.Expense;
import com.jaya.service.ExpenseService;
import com.jaya.service.ExcelService;
import com.jaya.util.BulkProgressTracker;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.task.TaskExecutor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.http.MediaType;
import org.springframework.core.io.InputStreamResource;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.bind.annotation.*;

import java.io.ByteArrayInputStream;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/expenses")
public class ExpenseV1Controller extends BaseExpenseController {
    private final BulkProgressTracker progressTracker;
    private final TaskExecutor taskExecutor;
    private final int asyncThreshold;
    private final DurableJobClient durableJobs;

    @Autowired
    private ExcelService excelService;

    @Autowired
    private UnifiedActivityService unifiedActivityService;

    @Autowired
    public ExpenseV1Controller(BulkProgressTracker progressTracker,
                               @Qualifier("expensePostExecutor") TaskExecutor taskExecutor,
                               DurableJobClient durableJobs,
                               @Value("${expense.api.async-threshold:50}") int asyncThreshold) {
        this.progressTracker = progressTracker;
        this.taskExecutor = taskExecutor;
        this.durableJobs = durableJobs;
        this.asyncThreshold = Math.max(1, asyncThreshold);
    }

    @PostMapping
    public ResponseEntity<ApiEnvelope<?>> create(
            @RequestHeader(value = "Authorization", required = false) String jwt,
            @RequestHeader(value = "Idempotency-Key", required = false) String idempotencyKey,
            @RequestParam(required = false) Integer targetId,
            @Valid @RequestBody CreateItemsRequest<ExpenseDTO> request) throws Exception {
        var actor = getAuthenticatedUser(jwt);
        var target = getTargetUserWithPermission(jwt, targetId, true);
        ProcessingMode mode = request.getProcessingMode() == ProcessingMode.AUTO
                ? (request.getItems().size() >= asyncThreshold ? ProcessingMode.ASYNC : ProcessingMode.SYNC)
                : request.getProcessingMode();
        if (mode == ProcessingMode.SYNC) {
            List<ExpenseDTO> created = new ArrayList<>();
            for (ExpenseDTO item : request.getItems()) {
                created.add(expenseService.addExpense(item, target.getId()));
            }
            unifiedActivityService.sendBulkExpensesCreatedEvent(toEntities(created), actor, target);
            return ResponseEntity.status(HttpStatus.CREATED).body(success(created));
        }

        String jobId = durableJobs.create(jwt, "EXPENSE_BULK_CREATE", request.getItems().size(),
                idempotencyKey, "{\"resource\":\"expenses\"}");
        durableJobs.status(jwt, jobId, JobStatus.PROCESSING);
        taskExecutor.execute(() -> {
            int processed = 0;
            int failed = 0;
            List<ExpenseDTO> saved = new ArrayList<>();
            try {
                for (ExpenseDTO item : request.getItems()) {
                    try {
                        saved.add(expenseService.addExpense(item, target.getId()));
                    } catch (Exception ignored) {
                        failed++;
                    }
                    processed++;
                    durableJobs.progress(jwt, jobId, processed, processed - failed, failed);
                }
                if (!saved.isEmpty()) {
                    unifiedActivityService.sendBulkExpensesCreatedEvent(toEntities(saved), actor, target);
                }
                if (failed == 0) {
                    durableJobs.status(jwt, jobId, JobStatus.COMPLETED);
                } else {
                    durableJobs.status(jwt, jobId, JobStatus.PARTIALLY_COMPLETED);
                }
            } catch (Exception ex) {
                try { durableJobs.status(jwt, jobId, JobStatus.FAILED); }
                catch (RuntimeException ignored) { }
            }
        });
        return ResponseEntity.accepted().body(success(Map.of(
                "jobId", jobId,
                "status", "QUEUED",
                "jobType", "EXPENSE_BULK_CREATE",
                "totalRecords", request.getItems().size(),
                "processedRecords", 0,
                "failedRecords", 0)));
    }

    @GetMapping
    public ApiEnvelope<Page<Expense>> search(
            @RequestHeader(value = "Authorization", required = false) String jwt,
            @Valid PageQuery query) throws Exception {
        var user = getAuthenticatedUser(jwt);
        List<Expense> all = expenseService.getAllExpenses(user.getId());
        int externalPage = query.getPage() == 0 ? 1 : query.getPage();
        int from = Math.min((externalPage - 1) * query.getSize(), all.size());
        int to = Math.min(from + query.getSize(), all.size());
        Page<Expense> page = new PageImpl<>(all.subList(from, to),
                org.springframework.data.domain.PageRequest.of(externalPage - 1, query.getSize()),
                all.size());
        return success(page);
    }

    @GetMapping("/{id}")
    public ApiEnvelope<Expense> get(@RequestHeader("Authorization") String jwt,
                                    @PathVariable Integer id) throws Exception {
        var user = getAuthenticatedUser(jwt);
        return success(expenseService.getExpenseById(id, user.getId()));
    }

    @PutMapping("/{id}")
    public ApiEnvelope<Expense> update(@RequestHeader("Authorization") String jwt,
                                       @PathVariable Integer id,
                                       @Valid @RequestBody ExpenseDTO request) throws Exception {
        var user = getAuthenticatedUser(jwt);
        return success(expenseService.updateExpense(id, expenseMapper.toEntity(request), user.getId()));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiEnvelope<Void>> delete(@RequestHeader("Authorization") String jwt,
                                                     @PathVariable Integer id,
                                                     @RequestParam(required = false) Integer targetId) throws Exception {
        var actor = getAuthenticatedUser(jwt);
        var target = getTargetUserWithPermission(jwt, targetId, true);
        Expense existing = expenseService.getExpenseById(id, target.getId());
        String name = existing != null && existing.getExpense() != null ? existing.getExpense().getExpenseName() : "Expense";
        Double amount = existing != null && existing.getExpense() != null ? existing.getExpense().getAmount() : null;
        expenseService.deleteExpense(id, target.getId());
        unifiedActivityService.sendExpenseDeletedEvent(id, name, amount, actor, target);
        return ResponseEntity.ok(success(null));
    }

    @PostMapping(value = "/imports", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<ApiEnvelope<?>> importExcel(
            @RequestHeader("Authorization") String jwt,
            @RequestPart("file") MultipartFile file) throws Exception {
        var user = getAuthenticatedUser(jwt);
        if (file == null || file.isEmpty()) {
            return ResponseEntity.badRequest().body(success(Map.of("message", "File is required")));
        }
        byte[] content = file.getBytes();
        String jobId = progressTracker.start(user.getId(), 0, "Reading file");
        taskExecutor.execute(() -> {
            try {
                List<Expense> parsed = excelService.parseExcelFile(new ByteArrayInputStream(content),
                        (processed, total) -> progressTracker.updateParseProgress(jobId, processed, total));
                progressTracker.storeResult(jobId, assignImportIds(parsed));
                progressTracker.complete(jobId, "Parsed " + parsed.size() + " rows");
            } catch (Exception ex) {
                progressTracker.fail(jobId, ex.getMessage());
            }
        });
        return ResponseEntity.accepted().body(success(Map.of(
                "jobId", jobId, "status", "QUEUED", "jobType", "EXCEL_IMPORT")));
    }

    @GetMapping("/imports/{jobId}")
    public ResponseEntity<ApiEnvelope<ProgressStatus>> importStatus(
            @RequestHeader("Authorization") String jwt,
            @PathVariable String jobId) throws Exception {
        ProgressStatus status = ownedImportJob(jobId, jwt);
        return status == null ? ResponseEntity.notFound().build() : ResponseEntity.ok(success(status));
    }

    @GetMapping("/imports/{jobId}/result")
    public ResponseEntity<ApiEnvelope<List<Expense>>> importResult(
            @RequestHeader("Authorization") String jwt,
            @PathVariable String jobId) throws Exception {
        ProgressStatus status = ownedImportJob(jobId, jwt);
        if (status == null) {
            return ResponseEntity.notFound().build();
        }
        if (!"COMPLETED".equals(status.getStatus())) {
            return ResponseEntity.status(HttpStatus.CONFLICT).build();
        }
        List<Expense> rows = progressTracker.getResult(jobId);
        return rows == null ? ResponseEntity.notFound().build() : ResponseEntity.ok(success(rows));
    }

    @PostMapping("/exports")
    public ResponseEntity<InputStreamResource> export(
            @RequestHeader("Authorization") String jwt) throws Exception {
        var user = getAuthenticatedUser(jwt);
        return ResponseEntity.ok()
                .contentType(MediaType.parseMediaType(
                        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"))
                .header("Content-Disposition", "attachment; filename=expenses.xlsx")
                .body(new InputStreamResource(excelService.generateExcel(
                        expenseService.getAllExpenses(user.getId()))));
    }

    private ProgressStatus ownedImportJob(String jobId, String jwt) throws Exception {
        var user = getAuthenticatedUser(jwt);
        ProgressStatus status = progressTracker.get(jobId);
        return status != null && Objects.equals(user.getId(), status.getUserId()) ? status : null;
    }

    private List<Expense> assignImportIds(List<Expense> expenses) {
        for (int i = 0; i < expenses.size(); i++) {
            Expense expense = expenses.get(i);
            expense.setId(i);
            if (expense.getExpense() != null) {
                expense.getExpense().setId(i);
            }
        }
        return expenses;
    }

    private List<Expense> toEntities(List<ExpenseDTO> dtos) {
        return dtos.stream().map(expenseMapper::toEntity).toList();
    }

    private <T> ApiEnvelope<T> success(T data) {
        return ApiEnvelope.success(data, ApiMeta.builder()
                .requestId(UUID.randomUUID().toString())
                .path("/api/v1/expenses")
                .service("EXPENSE-SERVICE")
                .build());
    }
}
