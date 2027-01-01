package com.jaya.controller;

import com.jaya.common.api.v1.ApiEnvelope;
import com.jaya.common.api.v1.ApiMeta;
import com.jaya.common.dto.UserDTO;
import com.jaya.common.job.DurableJobClient;
import com.jaya.common.job.JobStatus;
import com.jaya.common.processing.CreateItemsRequest;
import com.jaya.common.processing.ProcessingMode;
import com.jaya.common.service.client.IUserServiceClient;
import com.jaya.dto.BillRequestDTO;
import com.jaya.dto.BillResponseDTO;
import com.jaya.models.Bill;
import com.jaya.service.BillService;
import com.jaya.service.ExcelExportService;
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
@RequestMapping("/api/v1/bills")
public class BillV1Controller {
    private final BillService service;
    private final IUserServiceClient users;
    private final DurableJobClient jobs;
    private final ExcelExportService excel;
    public BillV1Controller(BillService service, IUserServiceClient users, DurableJobClient jobs,
                            ExcelExportService excel) {
        this.service = service; this.users = users; this.jobs = jobs; this.excel = excel;
    }

    @PostMapping
    public ResponseEntity<ApiEnvelope<?>> create(@RequestHeader("Authorization") String jwt,
                                                  @RequestHeader(value = "Idempotency-Key", required = false) String key,
                                                  @Valid @RequestBody CreateItemsRequest<BillRequestDTO> request)
            throws Exception {
        UserDTO user = authenticated(jwt);
        ProcessingMode mode = request.getProcessingMode() == ProcessingMode.AUTO
                ? (request.getItems().size() > 25 ? ProcessingMode.ASYNC : ProcessingMode.SYNC)
                : request.getProcessingMode();
        if (mode == ProcessingMode.SYNC) {
            List<Bill> input = request.getItems().stream()
                    .map(dto -> com.jaya.mapper.BillMapper.toEntity(dto, user.getId())).toList();
            List<BillResponseDTO> saved = service.addMultipleBills(input, user.getId()).stream()
                    .map(com.jaya.mapper.BillMapper::toDto).toList();
            return ResponseEntity.status(HttpStatus.CREATED).body(success(saved));
        }
        String jobId = jobs.create(jwt, "BILL_BULK_CREATE", request.getItems().size(), key,
                "{\"resource\":\"bills\"}");
        jobs.status(jwt, jobId, JobStatus.PROCESSING);
        CompletableFuture.runAsync(() -> {
            int processed = 0, failed = 0;
            for (BillRequestDTO dto : request.getItems()) {
                try { service.createBill(com.jaya.mapper.BillMapper.toEntity(dto, user.getId()), user.getId()); }
                catch (Exception ex) { failed++; }
                processed++;
                try { jobs.progress(jwt, jobId, processed, processed - failed, failed); }
                catch (RuntimeException ignored) { }
            }
            try { jobs.status(jwt, jobId, failed == 0 ? JobStatus.COMPLETED : JobStatus.PARTIALLY_COMPLETED); }
            catch (RuntimeException ignored) { }
        });
        return ResponseEntity.accepted().body(success(Map.of("jobId", jobId, "status", "QUEUED",
                "jobType", "BILL_BULK_CREATE", "totalRecords", request.getItems().size())));
    }

    @GetMapping
    public ApiEnvelope<List<Bill>> list(@RequestHeader("Authorization") String jwt) throws Exception {
        return success(service.getAllBillsForUser(authenticated(jwt).getId()));
    }
    @PostMapping(value = "/imports", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<ApiEnvelope<?>> importExcel(@RequestHeader("Authorization") String jwt,
                                                       @RequestHeader(value = "Idempotency-Key", required = false) String key,
                                                       @RequestPart("file") MultipartFile file) throws Exception {
        UserDTO user = authenticated(jwt);
        List<BillRequestDTO> parsed = excel.importBillsFromExcel(file);
        String jobId = jobs.create(jwt, "EXCEL_IMPORT", parsed.size(), key,
                "{\"resource\":\"bills\",\"format\":\"xlsx\"}");
        jobs.status(jwt, jobId, JobStatus.PROCESSING);
        CompletableFuture.runAsync(() -> {
            int processed = 0, failed = 0;
            for (BillRequestDTO dto : parsed) {
                try { service.createBill(com.jaya.mapper.BillMapper.toEntity(dto, user.getId()), user.getId()); }
                catch (Exception ex) { failed++; }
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
    public ApiEnvelope<Bill> get(@RequestHeader("Authorization") String jwt, @PathVariable Integer id)
            throws Exception {
        return success(service.getByBillId(id, authenticated(jwt).getId()));
    }
    @PutMapping("/{id}")
    public ApiEnvelope<Bill> update(@RequestHeader("Authorization") String jwt, @PathVariable Integer id,
                                    @RequestBody BillRequestDTO request) throws Exception {
        UserDTO user = authenticated(jwt);
        Bill bill = com.jaya.mapper.BillMapper.toEntity(request, user.getId());
        bill.setId(id);
        return success(service.updateBill(bill, user.getId()));
    }
    @DeleteMapping("/{id}")
    public ResponseEntity<ApiEnvelope<Void>> delete(@RequestHeader("Authorization") String jwt,
                                                     @PathVariable Integer id) throws Exception {
        service.deleteBill(id, authenticated(jwt).getId());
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
                .path("/api/v1/bills").service("BILL-SERVICE").build());
    }
}
