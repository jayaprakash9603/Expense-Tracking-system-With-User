package com.jaya.controller;

import com.jaya.common.dto.UserDTO;
import com.jaya.common.service.client.IUserServiceClient;
import com.jaya.dto.ExpenseSearchDTO;
import com.jaya.dto.ProgressStatus;
import com.jaya.dto.TopExpenseNamesRequest;
import com.jaya.exceptions.UserException;
import com.jaya.kafka.service.UnifiedActivityService;
import com.jaya.models.*;
import com.jaya.repository.ExpenseRepository;
import com.jaya.service.*;
import com.jaya.util.UserPermissionHelper;
import com.jaya.util.BulkProgressTracker;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.core.io.ByteArrayResource;
import org.springframework.core.io.InputStreamResource;
import org.springframework.core.task.TaskExecutor;
import com.jaya.common.config.FeignAuthForwardingConfig;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import com.jaya.dto.ExpenseDTO;
import com.jaya.dto.ExpenseDetailsDTO;
import com.jaya.mapper.ExpenseMapper;
import com.jaya.dto.cashflow.CashflowDashboardResponse;
import com.jaya.service.cashflow.CashflowAggregationService;
import com.jaya.service.expenses.constants.ExpenseConstants;

import jakarta.mail.MessagingException;

import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.Year;
import java.time.format.DateTimeParseException;
import java.util.*;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/expenses")
public class ExpenseController extends BaseExpenseController {

    private static final Logger log = LoggerFactory.getLogger(ExpenseController.class);

    private final ExpenseServiceHelper helper;
    private final ExcelService excelService;
    private final EmailService emailService;
    private final BulkProgressTracker progressTracker;
    private final TaskExecutor taskExecutor;
    private final UnifiedActivityService unifiedActivityService;
    private final ReportHistoryService reportHistoryService;
    private final com.jaya.service.BillExportClient billExportClient;
    private final CashflowAggregationService cashflowAggregationService;
    private final com.jaya.service.ExpenseViewService expenseViewService;

    @Autowired
    public ExpenseController(ExpenseServiceHelper helper,
            ExcelService excelService,
            EmailService emailService,
            BulkProgressTracker progressTracker,
            @Qualifier("expensePostExecutor") TaskExecutor taskExecutor,
            UnifiedActivityService unifiedActivityService,
            ReportHistoryService reportHistoryService,
            com.jaya.service.BillExportClient billExportClient,
            CashflowAggregationService cashflowAggregationService,
            com.jaya.service.ExpenseViewService expenseViewService) {
        this.helper = helper;
        this.excelService = excelService;
        this.emailService = emailService;
        this.progressTracker = progressTracker;
        this.taskExecutor = taskExecutor;
        this.unifiedActivityService = unifiedActivityService;
        this.reportHistoryService = reportHistoryService;
        this.billExportClient = billExportClient;
        this.cashflowAggregationService = cashflowAggregationService;
        this.expenseViewService = expenseViewService;
    }

    @PostMapping("/add-expense")
    public ResponseEntity<ExpenseDTO> addExpense(@Validated @RequestBody ExpenseDTO expenseDTO,
            @RequestHeader(ExpenseConstants.AUTH_HEADER) String jwt,
            @RequestParam(required = false) Integer targetId) throws Exception {

        UserDTO reqUser = getAuthenticatedUser(jwt);
        UserDTO targetUser = getTargetUserWithPermission(jwt, targetId, true);
        log.debug("Target user id: {}", targetUser.getId());
        ExpenseDTO createdExpenseDTO = expenseService.addExpense(expenseDTO, targetUser.getId());

        
        unifiedActivityService.sendExpenseCreatedEvent(createdExpenseDTO, reqUser, targetUser);

        return new ResponseEntity<>(createdExpenseDTO, HttpStatus.CREATED);

    }

    @PostMapping("/{expenseId}/copy")
    public ResponseEntity<Expense> copyExpense(
            @PathVariable Integer expenseId,
            @RequestHeader(ExpenseConstants.AUTH_HEADER) String jwt,
            @RequestParam(required = false) Integer targetId) throws Exception {

        UserDTO reqUser = getAuthenticatedUser(jwt);
        UserDTO targetUser = getTargetUserWithPermission(jwt, targetId, true);
        Expense createdExpense = expenseService.copyExpense(targetUser.getId(), expenseId);

        
        unifiedActivityService.sendExpenseCopiedEvent(createdExpense, reqUser, targetUser);

        return ResponseEntity.ok(createdExpense);

    }

    @GetMapping("/UserDTO/{userId}")
    public ResponseEntity<?> getUserExpenses(@PathVariable Integer userId,
            @RequestHeader(ExpenseConstants.AUTH_HEADER) String jwt) throws Exception {
        UserDTO viewer = getAuthenticatedUser(jwt);

        if (viewer.getId().equals(userId)) {
            List<Expense> expenses = expenseService.getAllExpenses(viewer.getId());
            return ResponseEntity.ok(expenses);
        }
        return handleFriendExpenseAccess(userId, viewer);
    }

    @PostMapping("/add-multiple")
    public ResponseEntity<List<Expense>> addMultipleExpenses(@RequestHeader(ExpenseConstants.AUTH_HEADER) String jwt,
            @RequestBody List<Expense> expenses,
            @RequestParam(required = false) Integer targetId) throws Exception {

        UserDTO reqUser = getAuthenticatedUser(jwt);
        UserDTO targetUser = getTargetUserWithPermission(jwt, targetId, true);
        List<Expense> savedExpenses = expenseService.addMultipleExpenses(expenses, targetUser.getId());

        
        unifiedActivityService.sendBulkExpensesCreatedEvent(savedExpenses, reqUser, targetUser);

        return ResponseEntity.status(HttpStatus.CREATED).body(savedExpenses);

    }

    
    @PostMapping("/add-multiple/tracked")
    public ResponseEntity<Map<String, String>> addMultipleExpensesTracked(@RequestHeader(ExpenseConstants.AUTH_HEADER) String jwt,
            @RequestBody List<Expense> expenses,
            @RequestParam(required = false) Integer targetId) throws Exception {
        UserDTO targetUser = getTargetUserWithPermission(jwt, targetId, true);

        String jobId = progressTracker.start(targetUser.getId(), expenses != null ? expenses.size() : 0,
                "Bulk import started");

        taskExecutor.execute(() -> {
            try {
                FeignAuthForwardingConfig.setAsyncAuthToken(jwt);
                List<Expense> saved;
                try {
                    saved = expenseService.addMultipleExpensesWithProgress(expenses, targetUser.getId(), jobId);
                } catch (Exception ex) {
                    throw ex;
                }
                progressTracker.complete(jobId,
                        "Bulk import completed: " + (saved != null ? saved.size() : 0) + " records");
            } catch (Exception ex) {
                progressTracker.fail(jobId, ex.getMessage());
            } finally {
                FeignAuthForwardingConfig.clearAsyncAuthToken();
            }
        });

        Map<String, String> response = new HashMap<>();
        response.put("jobId", jobId);
        return ResponseEntity.accepted().body(response);
    }

    
    @GetMapping("/add-multiple/progress/{jobId}")
    public ResponseEntity<ProgressStatus> getAddMultipleProgress(@PathVariable String jobId,
            @RequestHeader(ExpenseConstants.AUTH_HEADER) String jwt) throws Exception {
        IUserServiceClient.getUserProfile(jwt); 
        ProgressStatus status = progressTracker.get(jobId);
        if (status == null)
            return ResponseEntity.notFound().build();
        return ResponseEntity.ok(status);
    }

    // Parsing an uploaded sheet runs as a background job so the client can show real progress.
    @PostMapping("/upload/tracked")
    public ResponseEntity<Map<String, String>> uploadExpensesTracked(
            @RequestParam("file") MultipartFile file,
            @RequestHeader(ExpenseConstants.AUTH_HEADER) String jwt) throws Exception {
        UserDTO reqUser = getAuthenticatedUser(jwt);
        // Copy the bytes now: the multipart temp file is removed once this request returns.
        byte[] content = file.getBytes();

        String jobId = progressTracker.start(reqUser.getId(), 0, "Reading file");
        taskExecutor.execute(() -> {
            try {
                List<Expense> parsed = excelService.parseExcelFile(new ByteArrayInputStream(content),
                        (processed, total) -> progressTracker.updateParseProgress(jobId, processed, total));
                progressTracker.storeResult(jobId, assignUploadIds(parsed));
                progressTracker.complete(jobId, "Parsed " + parsed.size() + " rows");
            } catch (Exception ex) {
                progressTracker.fail(jobId, ex.getMessage());
            }
        });

        Map<String, String> response = new HashMap<>();
        response.put("jobId", jobId);
        return ResponseEntity.accepted().body(response);
    }

    @GetMapping("/upload/tracked/progress/{jobId}")
    public ResponseEntity<ProgressStatus> getUploadProgress(@PathVariable String jobId,
            @RequestHeader(ExpenseConstants.AUTH_HEADER) String jwt) throws Exception {
        ProgressStatus status = ownedUploadJob(jobId, jwt);
        return status == null ? ResponseEntity.notFound().build() : ResponseEntity.ok(status);
    }

    @GetMapping("/upload/tracked/result/{jobId}")
    public ResponseEntity<List<Expense>> getUploadResult(@PathVariable String jobId,
            @RequestHeader(ExpenseConstants.AUTH_HEADER) String jwt) throws Exception {
        ProgressStatus status = ownedUploadJob(jobId, jwt);
        if (status == null) {
            return ResponseEntity.notFound().build();
        }
        if (!"COMPLETED".equals(status.getStatus())) {
            return ResponseEntity.status(HttpStatus.CONFLICT).build();
        }
        List<Expense> expenses = progressTracker.getResult(jobId);
        return expenses == null ? ResponseEntity.notFound().build() : ResponseEntity.ok(expenses);
    }

    // Returns the job only when the caller started it, so job ids cannot be read across accounts.
    private ProgressStatus ownedUploadJob(String jobId, String jwt) throws Exception {
        UserDTO reqUser = getAuthenticatedUser(jwt);
        ProgressStatus status = progressTracker.get(jobId);
        return status != null && Objects.equals(reqUser.getId(), status.getUserId()) ? status : null;
    }

    private List<Expense> assignUploadIds(List<Expense> expenses) {
        int i = 0;
        for (Expense expense : expenses) {
            expense.setId(i++);
            expense.setCategoryId(expense.getCategoryId());
            expense.setBudgetIds(expense.getBudgetIds());
            expense.setIncludeInBudget(expense.isIncludeInBudget());
            expense.setDate(expense.getDate());
            if (expense.getExpense() != null) {
                expense.getExpense().setId(i);
            }
        }
        return expenses;
    }

    @DeleteMapping("/delete-all")
    public ResponseEntity<String> deleteAllExpenses(
            @RequestHeader(ExpenseConstants.AUTH_HEADER) String jwt,
            @RequestParam(required = false) Integer targetId) throws Exception {

        UserDTO reqUser = getAuthenticatedUser(jwt);
        UserDTO targetUser = getTargetUserWithPermission(jwt, targetId, true);
        List<Expense> allExpenses = expenseService.getAllExpenses(targetUser.getId());
        int count = allExpenses != null ? allExpenses.size() : 0;
        expenseService.deleteAllExpenses(targetUser.getId(), allExpenses);

        
        unifiedActivityService.sendAllExpensesDeletedEvent(count, reqUser, targetUser);

        return new ResponseEntity<>("all expense are deleted", HttpStatus.NO_CONTENT);

    }

    @GetMapping("/expense/{id}")
    public ResponseEntity<Expense> getExpenseById(@PathVariable Integer id,
            @RequestHeader(ExpenseConstants.AUTH_HEADER) String jwt,
            @RequestParam(required = false) Integer targetId) throws Exception {

        UserDTO targetUser = getTargetUserWithPermission(jwt, targetId, true);
        return new ResponseEntity<>(expenseService.getExpenseById(id, targetUser.getId()), HttpStatus.OK);
    }

    














    @GetMapping("/expense/{id}/detailed")
    public ResponseEntity<?> getExpenseDetailedView(@PathVariable Integer id,
            @RequestHeader(ExpenseConstants.AUTH_HEADER) String jwt,
            @RequestParam(required = false) Integer targetId) {
        try {
            UserDTO targetUser = getTargetUserWithPermission(jwt, targetId, false);
            com.jaya.dto.ExpenseViewDTO expenseView = expenseViewService.getExpenseDetailedView(id, targetUser.getId());
            return ResponseEntity.ok(expenseView);
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(Map.of("error", "Expense not found", "message", e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("error", "Failed to fetch expense details", "message", e.getMessage()));
        }
    }

    /** @deprecated Superseded by GET /api/expenses?range=custom. */
    @Deprecated
    @GetMapping("/fetch-expenses-by-date")
    public ResponseEntity<Object> getExpensesByDateRange(@RequestParam LocalDate from,
            @RequestParam LocalDate to,
            @RequestHeader(ExpenseConstants.AUTH_HEADER) String jwt,
            @RequestParam(required = false) Integer targetId) throws Exception {
        UserDTO targetUser = getTargetUserWithPermission(jwt, targetId, true);
        return new ResponseEntity<>(expenseService.getExpensesByDateRange(from, to, targetUser.getId()), HttpStatus.OK);
    }

    @GetMapping("/fetch-expenses")
    public ResponseEntity<List<Expense>> getAllExpenses(
            @RequestHeader(ExpenseConstants.AUTH_HEADER) String jwt,
            @RequestParam(defaultValue = "desc") String sort,
            @RequestParam(required = false) Integer targetId) throws Exception {

        UserDTO targetUser = getTargetUserWithPermission(jwt, targetId, true);

        List<Expense> expenses = sort.equalsIgnoreCase("asc")
                ? expenseService.getExpensesByUserAndSort(targetUser.getId(), "asc")
                : expenseService.getExpensesByUserAndSort(targetUser.getId(), "desc");

        return ResponseEntity.ok(expenses);

    }

    @GetMapping("/fetch-expenses-paginated")
    public ResponseEntity<Map<String, Object>> getExpensesPaginated(
            @RequestHeader(ExpenseConstants.AUTH_HEADER) String jwt,
            @RequestParam(defaultValue = "desc") String sort,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "100") int size,
            @RequestParam(required = false) Integer targetId) throws Exception {

        UserDTO targetUser = getTargetUserWithPermission(jwt, targetId, true);

        List<Expense> allExpenses = sort.equalsIgnoreCase("asc")
                ? expenseService.getExpensesByUserAndSort(targetUser.getId(), "asc")
                : expenseService.getExpensesByUserAndSort(targetUser.getId(), "desc");

        int totalElements = allExpenses.size();
        int totalPages = (int) Math.ceil((double) totalElements / size);
        int fromIndex = page * size;
        int toIndex = Math.min(fromIndex + size, totalElements);

        List<Expense> paginatedExpenses = fromIndex < totalElements
                ? allExpenses.subList(fromIndex, toIndex)
                : List.of();

        Map<String, Object> response = new HashMap<>();
        response.put("content", paginatedExpenses);
        response.put("currentPage", page);
        response.put("totalPages", totalPages);
        response.put("totalElements", totalElements);
        response.put("size", size);
        response.put("hasMore", page < totalPages - 1);

        return ResponseEntity.ok(response);
    }

    @GetMapping("/summary-expenses")
    public ResponseEntity<Map<String, Object>> summary(
            @RequestHeader(ExpenseConstants.AUTH_HEADER) String jwt,
            @RequestParam(required = false) Integer targetId) throws Exception {

        UserDTO targetUser = getTargetUserWithPermission(jwt, targetId, true);
        Map<String, Object> summary = expenseService.generateExpenseSummary(targetUser.getId());
        return ResponseEntity.ok(summary);

    }

    @PutMapping("/edit-expense/{id}")
    public ResponseEntity<Expense> updateExpense(
            @PathVariable Integer id,
            @RequestBody Expense expense,
            @RequestHeader(ExpenseConstants.AUTH_HEADER) String jwt,
            @RequestParam(required = false) Integer targetId) throws Exception {

        UserDTO reqUser = getAuthenticatedUser(jwt);
        UserDTO targetUser = getTargetUserWithPermission(jwt, targetId, true);

        
        Expense oldExpense = expenseService.getExpenseById(id, targetUser.getId());

        Expense updatedExpense = expenseService.updateExpense(id, expense, targetUser.getId());

        
        unifiedActivityService.sendExpenseUpdatedEvent(updatedExpense, oldExpense, reqUser, targetUser);

        return ResponseEntity.ok(updatedExpense);

    }

    @PutMapping("/edit-multiple")
    public ResponseEntity<List<Expense>> updateMultipleExpenses(
            @RequestBody List<Expense> expenses,
            @RequestHeader(ExpenseConstants.AUTH_HEADER) String jwt,
            @RequestParam(required = false) Integer targetId) throws Exception {

        UserDTO reqUser = getAuthenticatedUser(jwt);
        UserDTO targetUser = getTargetUserWithPermission(jwt, targetId, true);
        List<Expense> updatedExpenses = expenseService.updateMultipleExpenses(targetUser.getId(), expenses);

        
        unifiedActivityService.sendBulkExpensesUpdatedEvent(updatedExpenses, reqUser, targetUser);

        return ResponseEntity.ok(updatedExpenses);

    }

    @DeleteMapping("/delete/{id}")
    public ResponseEntity<String> deleteExpense(
            @PathVariable Integer id,
            @RequestHeader(ExpenseConstants.AUTH_HEADER) String jwt,
            @RequestParam(required = false) Integer targetId) throws Exception {

        UserDTO reqUser = getAuthenticatedUser(jwt);
        UserDTO targetUser = getTargetUserWithPermission(jwt, targetId, true);

        
        Expense expense = expenseService.getExpenseById(id, targetUser.getId());
        String description = "Expense";
        Double amount = null;
        if (expense != null && expense.getExpense() != null) {
            description = expense.getExpense().getExpenseName();
            amount = expense.getExpense().getAmount();
        }

        expenseService.deleteExpense(id, targetUser.getId());

        
        unifiedActivityService.sendExpenseDeletedEvent(id, description, amount, reqUser, targetUser);

        return ResponseEntity.ok("Expense deleted successfully");

    }

    @DeleteMapping("/delete-multiple")
    public ResponseEntity<String> deleteMultipleExpenses(
            @RequestBody List<Integer> ids,
            @RequestHeader(ExpenseConstants.AUTH_HEADER) String jwt,
            @RequestParam(required = false) Integer targetId) throws Exception {
        UserDTO reqUser = getAuthenticatedUser(jwt);
        UserDTO targetUser = getTargetUserWithPermission(jwt, targetId, true);
        int count = ids != null ? ids.size() : 0;
        expenseService.deleteExpensesByIds(ids, targetUser.getId());

        
        unifiedActivityService.sendBulkExpensesDeletedEvent(count, reqUser, targetUser);

        return ResponseEntity.ok("Expenses deleted successfully");

    }

    @GetMapping("/monthly-summary/{year}/{month}")
    public ResponseEntity<MonthlySummary> getMonthlySummary(
            @PathVariable Integer year,
            @PathVariable Integer month,
            @RequestHeader(ExpenseConstants.AUTH_HEADER) String jwt,
            @RequestParam(required = false) Integer targetId) throws Exception {
        UserDTO targetUser = getTargetUserWithPermission(jwt, targetId, false);

        MonthlySummary summary = expenseService.getMonthlySummary(year, month, targetUser.getId());
        return ResponseEntity.ok(summary);

    }

    @GetMapping("/yearly-summary/{year}")
    public ResponseEntity<Map<String, MonthlySummary>> getYearlySummary(
            @PathVariable Integer year,
            @RequestHeader(ExpenseConstants.AUTH_HEADER) String jwt,
            @RequestParam(required = false) Integer targetId) throws Exception {

        UserDTO targetUser = getTargetUserWithPermission(jwt, targetId, false);

        Map<String, MonthlySummary> yearlySummary = expenseService.getYearlySummary(year, targetUser.getId());
        return ResponseEntity.ok(yearlySummary);

    }

    /** @deprecated Superseded by GET /api/expenses?range=between-dates. */
    @Deprecated
    @GetMapping("/between-dates")
    public ResponseEntity<List<MonthlySummary>> getSummaryBetweenDates(
            @RequestParam Integer startYear,
            @RequestParam Integer startMonth,
            @RequestParam Integer endYear,
            @RequestParam Integer endMonth,
            @RequestHeader(ExpenseConstants.AUTH_HEADER) String jwt,
            @RequestParam(required = false) Integer targetId) throws Exception {

        UserDTO targetUser = getTargetUserWithPermission(jwt, targetId, false);
        List<MonthlySummary> summaries = expenseService.getSummaryBetweenDates(startYear, startMonth, endYear, endMonth,
                targetUser.getId());
        return ResponseEntity.ok(summaries);

    }

    /** @deprecated Superseded by GET /api/expenses/top?metric=amount. */
    @Deprecated
    @GetMapping("/top-n")
    public ResponseEntity<List<Expense>> getTopNExpenses(
            @RequestParam int n,
            @RequestHeader(ExpenseConstants.AUTH_HEADER) String jwt,
            @RequestParam(required = false) Integer targetId) throws Exception {

        UserDTO targetUser = getTargetUserWithPermission(jwt, targetId, false);
        List<Expense> topExpenses = expenseService.getTopNExpenses(n, targetUser.getId());
        return ResponseEntity.ok(topExpenses);
    }

    @GetMapping("/search")
    public ResponseEntity<List<Expense>> searchExpenses(
            @RequestParam String expenseName,
            @RequestHeader(ExpenseConstants.AUTH_HEADER) String jwt,
            @RequestParam(required = false) Integer targetId) throws Exception {

        UserDTO targetUser = getTargetUserWithPermission(jwt, targetId, false);
        List<Expense> expenses = expenseService.searchExpensesByName(expenseName, targetUser.getId());
        return ResponseEntity.ok(expenses);
    }

    




    @GetMapping("/internal/search/fuzzy")
    public ResponseEntity<List<ExpenseSearchDTO>> searchExpensesFuzzy(
            @RequestParam String query,
            @RequestParam(defaultValue = "20") int limit,
            @RequestHeader(ExpenseConstants.AUTH_HEADER) String jwt,
            @RequestParam(required = false) Integer targetId) throws Exception {

        UserDTO targetUser = getTargetUserWithPermission(jwt, targetId, false);
        List<ExpenseSearchDTO> expenses = expenseService.searchExpensesFuzzy(targetUser.getId(), query, limit);
        return ResponseEntity.ok(expenses);
    }

    @GetMapping("/filter")
    public ResponseEntity<List<Expense>> filterExpenses(
            @RequestParam(required = false) String expenseName,
            @RequestParam(required = false) LocalDate startDate,
            @RequestParam(required = false) LocalDate endDate,
            @RequestParam(required = false) String type,
            @RequestParam(required = false) String paymentMethod,
            @RequestParam(required = false) Double minAmount,
            @RequestParam(required = false) Double maxAmount,
            @RequestHeader(ExpenseConstants.AUTH_HEADER) String jwt,
            @RequestParam(required = false) Integer targetId) throws Exception {

        UserDTO targetUser = getTargetUserWithPermission(jwt, targetId, false);
        List<Expense> filteredExpenses = expenseService.filterExpenses(expenseName, startDate, endDate, type,
                paymentMethod, minAmount, maxAmount, targetUser.getId());
        return ResponseEntity.ok(filteredExpenses);
    }

    /** @deprecated Superseded by GET /api/expenses/top?metric=name. */
    @Deprecated
    @GetMapping("/top-expense-names")
    public ResponseEntity<Map<String, Object>> getTopExpenseNames(
            @RequestParam int topN,
            @RequestHeader(ExpenseConstants.AUTH_HEADER) String jwt,
            @RequestParam(required = false) Integer targetId) throws Exception {
        UserDTO targetUser = getTargetUserWithPermission(jwt, targetId, false);
        List<Map<String, String>> topExpenseNames = expenseService.getTopExpenseNamesAsMap(topN, targetUser.getId());
        return ResponseEntity.ok(toTopExpenseNamesResponse(topExpenseNames));
    }

    @PostMapping("/top-expense-names")
    public ResponseEntity<Map<String, Object>> getTopExpenseNamesByPayload(
            @RequestBody TopExpenseNamesRequest request,
            @RequestHeader(ExpenseConstants.AUTH_HEADER) String jwt) throws Exception {
        Integer targetId = request == null ? null : request.getTargetId();
        int topN = resolveTopN(request);
        UserDTO targetUser = getTargetUserWithPermission(jwt, targetId, false);
        List<Map<String, String>> topExpenseNames = expenseService.getTopExpenseNamesAsMap(topN, targetUser.getId());
        return ResponseEntity.ok(toTopExpenseNamesResponse(topExpenseNames));
    }

    private int resolveTopN(TopExpenseNamesRequest request) {
        if (request == null || request.getTopN() == null || request.getTopN() <= 0) {
            return 500;
        }
        return request.getTopN();
    }

    private Map<String, Object> toTopExpenseNamesResponse(List<Map<String, String>> topExpenseNames) {
        Map<String, Object> response = new LinkedHashMap<>();
        response.put("topExpenses", topExpenseNames);
        response.put("count", topExpenseNames.size());
        return response;
    }

    @GetMapping("/insights/monthly")
    public ResponseEntity<Map<String, Object>> getMonthlySpendingInsights(
            @RequestParam("year") int year,
            @RequestParam("month") int month,
            @RequestHeader(ExpenseConstants.AUTH_HEADER) String jwt,
            @RequestParam(required = false) Integer targetId) throws Exception {

        UserDTO targetUser = getTargetUserWithPermission(jwt, targetId, false);

        Map<String, Object> insights = expenseService.getMonthlySpendingInsights(year, month, targetUser.getId());
        return ResponseEntity.ok(insights);
    }

    @GetMapping("/payment-method")
    public ResponseEntity<List<String>> getPaymentMethods(
            @RequestHeader(ExpenseConstants.AUTH_HEADER) String jwt,
            @RequestParam(required = false) Integer targetId) throws Exception {

        UserDTO targetUser = getTargetUserWithPermission(jwt, targetId, false);

        List<String> paymentMethods = expenseService.getPaymentMethods(targetUser.getId());
        return ResponseEntity.ok(paymentMethods);
    }

    @GetMapping("/payment-method-summary")
    public ResponseEntity<Map<String, Map<String, Double>>> getPaymentMethodSummary(
            @RequestHeader(ExpenseConstants.AUTH_HEADER) String jwt,
            @RequestParam(required = false) Integer targetId) throws Exception {

        UserDTO targetUser = getTargetUserWithPermission(jwt, targetId, false);
        Map<String, Map<String, Double>> paymentMethodSummary = expenseService
                .getPaymentMethodSummary(targetUser.getId());
        return ResponseEntity.ok(paymentMethodSummary);
    }

    @GetMapping("/gain")
    public ResponseEntity<List<Expense>> getAllGainExpenses(
            @RequestHeader(ExpenseConstants.AUTH_HEADER) String jwt,
            @RequestParam(required = false) Integer targetId) throws Exception {

        UserDTO targetUser = getTargetUserWithPermission(jwt, targetId, false);

        List<Expense> expenses = expenseService.getExpensesByType("gain", targetUser.getId());
        return ResponseEntity.ok(expenses);
    }

    @GetMapping("/loss")
    public ResponseEntity<List<Expense>> getLossExpenses(
            @RequestHeader(ExpenseConstants.AUTH_HEADER) String jwt,
            @RequestParam(required = false) Integer targetId) throws Exception {

        UserDTO targetUser = getTargetUserWithPermission(jwt, targetId, false);

        List<Expense> lossExpenses = expenseService.getLossExpenses(targetUser.getId());
        if (lossExpenses.isEmpty()) {
            return ResponseEntity.noContent().build();
        }
        return ResponseEntity.ok(lossExpenses);
    }

    @GetMapping("/payment-method/{paymentMethod}")
    public ResponseEntity<List<Expense>> getExpensesByPaymentMethod(
            @PathVariable String paymentMethod,
            @RequestHeader(ExpenseConstants.AUTH_HEADER) String jwt,
            @RequestParam(required = false) Integer targetId) throws Exception {

        UserDTO targetUser = getTargetUserWithPermission(jwt, targetId, false);

        List<Expense> expenses = expenseService.getExpensesByPaymentMethod(paymentMethod, targetUser.getId());
        if (expenses.isEmpty()) {
            return ResponseEntity.noContent().build();
        }
        return ResponseEntity.ok(expenses);
    }

    @GetMapping("/{type}/{paymentMethod}")
    public ResponseEntity<List<Expense>> getExpensesByTypeAndPaymentMethod(
            @PathVariable String type,
            @PathVariable String paymentMethod,
            @RequestHeader(ExpenseConstants.AUTH_HEADER) String jwt,
            @RequestParam(required = false) Integer targetId) throws Exception {

        UserDTO targetUser = getTargetUserWithPermission(jwt, targetId, false);

        List<Expense> expenses = expenseService.getExpensesByTypeAndPaymentMethod(type, paymentMethod,
                targetUser.getId());

        if (expenses.isEmpty()) {
            return ResponseEntity.noContent().build();
        }

        return ResponseEntity.ok(expenses);

    }

    /** @deprecated Superseded by GET /api/expenses/top?metric=paymentMethod. */
    @Deprecated
    @GetMapping("/top-payment-methods")
    public ResponseEntity<List<String>> getTopPaymentMethods(
            @RequestHeader(ExpenseConstants.AUTH_HEADER) String jwt,
            @RequestParam(required = false) Integer targetId) throws Exception {

        UserDTO targetUser = getTargetUserWithPermission(jwt, targetId, false);

        List<String> topPaymentMethods = expenseService.getTopPaymentMethods(targetUser.getId());
        return ResponseEntity.ok(topPaymentMethods);
    }

    /** @deprecated Superseded by GET /api/expenses/top?metric=gain. */
    @Deprecated
    @GetMapping("/top-gains")
    public ResponseEntity<List<Expense>> getTopGains(
            @RequestHeader(ExpenseConstants.AUTH_HEADER) String jwt,
            @RequestParam(required = false) Integer targetId) throws Exception {

        UserDTO targetUser = getTargetUserWithPermission(jwt, targetId, false);
        List<Expense> topGains = expenseService.getTopGains(targetUser.getId());
        return ResponseEntity.ok(topGains);
    }

    /** @deprecated Superseded by GET /api/expenses/top?metric=loss. */
    @Deprecated
    @GetMapping("/top-losses")
    public ResponseEntity<List<Expense>> getTopLosses(
            @RequestHeader(ExpenseConstants.AUTH_HEADER) String jwt,
            @RequestParam(required = false) Integer targetId) throws Exception {

        UserDTO targetUser = getTargetUserWithPermission(jwt, targetId, false);

        List<Expense> topLosses = expenseService.getTopLosses(targetUser.getId());
        return ResponseEntity.ok(topLosses);
    }

    /** @deprecated Superseded by GET /api/expenses?range=month. */
    @Deprecated
    @GetMapping("/by-month")
    public ResponseEntity<List<Expense>> getExpensesByMonthAndYear(
            @RequestParam int month,
            @RequestParam int year,
            @RequestHeader(ExpenseConstants.AUTH_HEADER) String jwt,
            @RequestParam(required = false) Integer targetId) throws Exception {

        UserDTO targetUser = getTargetUserWithPermission(jwt, targetId, false);

        List<Expense> expenses = expenseService.getExpensesByMonthAndYear(month, year, targetUser.getId());
        return ResponseEntity.ok(expenses);
    }

    /** @deprecated Superseded by GET /api/expenses/top?metric=gain&unique=true. */
    @Deprecated
    @GetMapping("/top-gains/unique")
    public ResponseEntity<List<String>> getTopGains(
            @RequestParam(value = "limit", defaultValue = "10") int limit,
            @RequestHeader(ExpenseConstants.AUTH_HEADER) String jwt,
            @RequestParam(required = false) Integer targetId) throws Exception {

        UserDTO targetUser = getTargetUserWithPermission(jwt, targetId, false);

        
        List<String> topGains = expenseService.getUniqueTopExpensesByGain(targetUser.getId(), limit);

        
        if (topGains.size() > limit) {
            topGains = topGains.subList(0, limit);
        }

        return ResponseEntity.ok(topGains);

    }

    /** @deprecated Superseded by GET /api/expenses/top?metric=loss&unique=true. */
    @Deprecated
    @GetMapping("/top-losses/unique")
    public ResponseEntity<List<String>> getTopLosses(
            @RequestParam(value = "limit", defaultValue = "10") int limit,
            @RequestHeader(ExpenseConstants.AUTH_HEADER) String jwt,
            @RequestParam(required = false) Integer targetId) throws Exception {

        UserDTO targetUser = getTargetUserWithPermission(jwt, targetId, false);

        List<String> topLosses = expenseService.getUniqueTopExpensesByLoss(targetUser.getId(), limit);

        
        if (topLosses.size() > limit) {
            topLosses = topLosses.subList(0, limit);
        }

        return ResponseEntity.ok(topLosses);

    }

    /** @deprecated Superseded by GET /api/expenses?range=today. */
    @Deprecated
    @GetMapping("/today")
    public ResponseEntity<List<Expense>> getExpensesForToday(
            @RequestHeader(ExpenseConstants.AUTH_HEADER) String jwt,
            @RequestParam(required = false) Integer targetId) throws Exception {

        UserDTO targetUser = getTargetUserWithPermission(jwt, targetId, false);

        List<Expense> expenses = expenseService.getExpensesForToday(targetUser.getId());
        return ResponseEntity.ok(expenses);

    }

    /** @deprecated Superseded by GET /api/expenses?range=last-month. */
    @Deprecated
    @GetMapping("/last-month")
    public ResponseEntity<List<Expense>> getExpensesForLastMonth(
            @RequestHeader(ExpenseConstants.AUTH_HEADER) String jwt,
            @RequestParam(required = false) Integer targetId) throws Exception {

        UserDTO targetUser = getTargetUserWithPermission(jwt, targetId, false);
        List<Expense> expenses = expenseService.getExpensesForLastMonth(targetUser.getId());
        return ResponseEntity.ok(expenses);

    }

    /** @deprecated Superseded by GET /api/expenses?range=current-month. */
    @Deprecated
    @GetMapping("/current-month")
    public ResponseEntity<List<Expense>> getExpensesForCurrentMonth(
            @RequestHeader(ExpenseConstants.AUTH_HEADER) String jwt,
            @RequestParam(required = false) Integer targetId) throws Exception {

        UserDTO targetUser = getTargetUserWithPermission(jwt, targetId, false);
        List<Expense> expenses = expenseService.getExpensesForCurrentMonth(targetUser.getId());
        return ResponseEntity.ok(expenses);

    }

    @GetMapping("/{id}/comments")
    public ResponseEntity<String> getCommentsForExpense(
            @PathVariable Integer id,
            @RequestHeader(ExpenseConstants.AUTH_HEADER) String jwt,
            @RequestParam(required = false) Integer targetId) throws Exception {

        UserDTO targetUser = getTargetUserWithPermission(jwt, targetId, false);

        String comments = expenseService.getCommentsForExpense(id, targetUser.getId());
        return ResponseEntity.ok(comments);

    }

    @DeleteMapping("/{id}/remove-comment")
    public ResponseEntity<String> removeCommentForExpense(
            @PathVariable Integer id,
            @RequestHeader(ExpenseConstants.AUTH_HEADER) String jwt,
            @RequestParam(required = false) Integer targetId) throws Exception {

        UserDTO targetUser = getTargetUserWithPermission(jwt, targetId, false);

        String result = expenseService.removeCommentFromExpense(id, targetUser.getId());

        return ResponseEntity.ok(result);

    }

    @PostMapping("/{id}/generate-report")
    public ResponseEntity<ExpenseReport> generateReport(
            @PathVariable Integer id,
            @RequestHeader(ExpenseConstants.AUTH_HEADER) String jwt,
            @RequestParam(required = false) Integer targetId) throws Exception {

        UserDTO targetUser = getTargetUserWithPermission(jwt, targetId, false);

        
        ExpenseReport report = expenseService.generateExpenseReport(id, targetUser.getId());
        
        return new ResponseEntity<>(report, HttpStatus.CREATED);

    }

    @GetMapping("/amount/{amount}")
    public ResponseEntity<List<ExpenseDetails>> getExpenseDetailsByAmount(
            @PathVariable double amount,
            @RequestHeader(ExpenseConstants.AUTH_HEADER) String jwt,
            @RequestParam(required = false) Integer targetId) throws Exception {

        UserDTO targetUser = getTargetUserWithPermission(jwt, targetId, false);
        List<ExpenseDetails> expenseDetails = expenseService.getExpenseDetailsByAmount(amount, targetUser.getId());
        return ResponseEntity.ok(expenseDetails);

    }

    @GetMapping("/amount-range")
    public ResponseEntity<List<Expense>> getExpenseDetailsByAmountRange(
            @RequestParam double minAmount,
            @RequestParam double maxAmount,
            @RequestHeader(ExpenseConstants.AUTH_HEADER) String jwt,
            @RequestParam(required = false) Integer targetId) throws Exception {

        UserDTO targetUser = getTargetUserWithPermission(jwt, targetId, false);
        List<Expense> expenseDetails = expenseService.getExpenseDetailsByAmountRange(minAmount, maxAmount,
                targetUser.getId());
        return ResponseEntity.ok(expenseDetails);

    }

    @GetMapping("/total/{expenseName}")
    public ResponseEntity<String> getExpenseDetailsAndTotalByName(
            @PathVariable String expenseName,
            @RequestHeader(ExpenseConstants.AUTH_HEADER) String jwt,
            @RequestParam(required = false) Integer targetId) throws Exception {

        UserDTO targetUser = getTargetUserWithPermission(jwt, targetId, false);

        List<ExpenseDetails> expenses = expenseService.getExpensesByName(expenseName, targetUser.getId());
        Double totalExpense = expenseService.getTotalExpenseByName(expenseName);

        if (expenses.isEmpty()) {
            return ResponseEntity.ok("No expenses found for " + expenseName);
        }

        StringBuilder response = new StringBuilder("Expenses for " + expenseName + ":\n");
        expenses.forEach(expense -> response.append("ID: ").append(expense.getId())
                .append(", Date: ").append(expense.getExpense().getDate())
                .append(", Name: ").append(expense.getExpenseName())
                .append(", Amount: ").append(expense.getAmount())
                .append(", Type: ").append(expense.getType())
                .append(", Payment Method: ").append(expense.getPaymentMethod())
                .append("\n"));

        response.append("Total expenses for ").append(expenseName).append(": ").append(totalExpense);

        return ResponseEntity.ok(response.toString());
    }

    /** @deprecated Superseded by GET /api/expenses/totals?groupBy=category. */
    @Deprecated
    @GetMapping("/total-by-category")
    public ResponseEntity<List<Map<String, Object>>> getTotalByCategory(
            @RequestHeader(ExpenseConstants.AUTH_HEADER) String jwt,
            @RequestParam(required = false) Integer targetId) throws Exception {

        UserDTO targetUser = getTargetUserWithPermission(jwt, targetId, false);

        List<Map<String, Object>> categoryTotals = expenseService.getTotalByCategory(targetUser.getId());

        return ResponseEntity.ok(categoryTotals);
    }

    /** @deprecated Superseded by GET /api/expenses/totals?groupBy=date. */
    @Deprecated
    @GetMapping("/total-by-date")
    public ResponseEntity<Map<String, Double>> getTotalByDate(
            @RequestHeader(ExpenseConstants.AUTH_HEADER) String jwt,
            @RequestParam(required = false) Integer targetId) throws Exception {

        UserDTO targetUser = getTargetUserWithPermission(jwt, targetId, false);

        Map<String, Double> totalByDate = expenseService.getTotalByDate(targetUser.getId());

        return ResponseEntity.ok(totalByDate);
    }

    /** @deprecated Superseded by GET /api/expenses/totals?period=today. */
    @Deprecated
    @GetMapping("/expenses/total-today")
    public ResponseEntity<Double> getTotalForToday(
            @RequestHeader(ExpenseConstants.AUTH_HEADER) String jwt,
            @RequestParam(required = false) Integer targetId) throws Exception {

        UserDTO targetUser = getTargetUserWithPermission(jwt, targetId, false);

        Double totalToday = expenseService.getTotalForToday(targetUser.getId());

        return ResponseEntity.ok(totalToday);
    }

    /** @deprecated Superseded by GET /api/expenses/totals?period=current-month. */
    @Deprecated
    @GetMapping("/expenses/total-current-month")
    public ResponseEntity<Double> getTotalForCurrentMonth(
            @RequestHeader(ExpenseConstants.AUTH_HEADER) String jwt,
            @RequestParam(required = false) Integer targetId) throws Exception {

        UserDTO targetUser = getTargetUserWithPermission(jwt, targetId, false);

        Double totalCurrentMonth = expenseService.getTotalForCurrentMonth(targetUser.getId());

        return ResponseEntity.ok(totalCurrentMonth);
    }

    /** @deprecated Superseded by GET /api/expenses/totals?period=month. */
    @Deprecated
    @GetMapping("/expenses/total-by-month-year")
    public ResponseEntity<?> getTotalByMonthAndYear(
            @RequestParam int month,
            @RequestParam int year,
            @RequestHeader(ExpenseConstants.AUTH_HEADER) String jwt,
            @RequestParam(required = false) Integer targetId) throws Exception {

        UserDTO targetUser = getTargetUserWithPermission(jwt, targetId, false);

        Double total = expenseService.getTotalForMonthAndYear(month, year, targetUser.getId());

        if (total != null) {
            return ResponseEntity.ok(total);
        } else {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body("No expenses found for the specified month and year");
        }
    }

    /** @deprecated Superseded by GET /api/expenses/totals?period=range. */
    @Deprecated
    @GetMapping("/expenses/total-by-date-range")
    public ResponseEntity<Double> getTotalByDateRange(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate,
            @RequestHeader(ExpenseConstants.AUTH_HEADER) String jwt,
            @RequestParam(required = false) Integer targetId) throws Exception {
        UserDTO targetUser = getTargetUserWithPermission(jwt, targetId, false);
        Double total = expenseService.getTotalByDateRange(startDate, endDate, targetUser.getId());
        return new ResponseEntity<>(total, HttpStatus.OK);
    }

    /** @deprecated Superseded by GET /api/expenses/totals?groupBy=paymentMethod&period=current-month. */
    @Deprecated
    @GetMapping("/expenses/payment-wise-total-current-month")
    public ResponseEntity<Map<String, Double>> getPaymentWiseTotalForCurrentMonth(
            @RequestHeader(ExpenseConstants.AUTH_HEADER) String jwt,
            @RequestParam(required = false) Integer targetId) throws Exception {

        UserDTO targetUser = getTargetUserWithPermission(jwt, targetId, false);

        Map<String, Double> paymentWiseTotals = expenseService.getPaymentWiseTotalForCurrentMonth(targetUser.getId());

        return ResponseEntity.ok(paymentWiseTotals);
    }

    /** @deprecated Superseded by GET /api/expenses/totals?groupBy=paymentMethod&period=last-month. */
    @Deprecated
    @GetMapping("/expenses/payment-wise-total-last-month")
    public ResponseEntity<Map<String, Double>> getPaymentWiseTotalForLastMonth(
            @RequestHeader(ExpenseConstants.AUTH_HEADER) String jwt,
            @RequestParam(required = false) Integer targetId) throws Exception {

        UserDTO targetUser = getTargetUserWithPermission(jwt, targetId, false);

        Map<String, Double> paymentWiseTotals = expenseService.getPaymentWiseTotalForLastMonth(targetUser.getId());

        return ResponseEntity.ok(paymentWiseTotals);
    }

    /** @deprecated Superseded by GET /api/expenses/totals?groupBy=paymentMethod&period=range. */
    @Deprecated
    @GetMapping("/expenses/payment-wise-total-from-to")
    public ResponseEntity<Map<String, Double>> getPaymentWiseTotalForDateRange(
            @RequestParam("startDate") String startDate,
            @RequestParam("endDate") String endDate,
            @RequestHeader(ExpenseConstants.AUTH_HEADER) String jwt,
            @RequestParam(required = false) Integer targetId) throws Exception {
        UserDTO targetUser = getTargetUserWithPermission(jwt, targetId, false);

        
        LocalDate start = LocalDate.parse(startDate);
        LocalDate end = LocalDate.parse(endDate);

        
        Map<String, Double> paymentWiseTotals = expenseService.getPaymentWiseTotalForDateRange(start, end,
                targetUser.getId());

        return ResponseEntity.ok(paymentWiseTotals);
    }

    /** @deprecated Superseded by GET /api/expenses/totals?groupBy=paymentMethod&period=month. */
    @Deprecated
    @GetMapping("/expenses/payment-wise-total-month")
    public ResponseEntity<Map<String, Double>> getPaymentWiseTotalForMonth(
            @RequestParam("month") int month,
            @RequestParam("year") int year,
            @RequestHeader(ExpenseConstants.AUTH_HEADER) String jwt,
            @RequestParam(required = false) Integer targetId) throws Exception {

        UserDTO targetUser = getTargetUserWithPermission(jwt, targetId, false);
        Map<String, Double> paymentWiseTotals = expenseService.getPaymentWiseTotalForMonth(month, year,
                targetUser.getId());
        return ResponseEntity.ok(paymentWiseTotals);
    }

    /** @deprecated Superseded by GET /api/expenses/totals?groupBy=expensePaymentMethod&period=month. */
    @Deprecated
    @GetMapping("/expenses/total-by-expense-payment-method")
    public ResponseEntity<Map<String, Map<String, Double>>> getTotalByExpenseNameAndPaymentMethodForMonth(
            @RequestParam("month") int month,
            @RequestParam("year") int year,
            @RequestHeader(ExpenseConstants.AUTH_HEADER) String jwt,
            @RequestParam(required = false) Integer targetId) throws Exception {
        UserDTO targetUser = getTargetUserWithPermission(jwt, targetId, false);
        Map<String, Map<String, Double>> result = expenseService.getTotalByExpenseNameAndPaymentMethod(month, year,
                targetUser.getId());
        return ResponseEntity.ok(result);
    }

    /** @deprecated Superseded by GET /api/expenses/totals?groupBy=expensePaymentMethod&period=range. */
    @Deprecated
    @GetMapping("/expenses/total-by-expense-payment-method-range")
    public ResponseEntity<Map<String, Map<String, Double>>> getTotalByExpenseNameAndPaymentMethodForDateRange(
            @RequestParam("startDate") String startDateStr,
            @RequestParam("endDate") String endDateStr,
            @RequestHeader(ExpenseConstants.AUTH_HEADER) String jwt,
            @RequestParam(required = false) Integer targetId) throws Exception {

        UserDTO targetUser = getTargetUserWithPermission(jwt, targetId, false);
        LocalDate startDate = LocalDate.parse(startDateStr);
        LocalDate endDate = LocalDate.parse(endDateStr);

        Map<String, Map<String, Double>> result = expenseService
                .getTotalByExpenseNameAndPaymentMethodForDateRange(startDate, endDate, targetUser.getId());

        return ResponseEntity.ok(result);
    }

    /** @deprecated Superseded by GET /api/expenses/totals?groupBy=expensePaymentMethod. */
    @Deprecated
    @GetMapping("/expenses/total-expense-payment-method")
    public ResponseEntity<Map<String, Map<String, Double>>> getTotalExpensesGroupedByPaymentMethod(
            @RequestHeader(ExpenseConstants.AUTH_HEADER) String jwt,
            @RequestParam(required = false) Integer targetId) throws Exception {

        UserDTO targetUser = getTargetUserWithPermission(jwt, targetId, false);

        Map<String, Map<String, Double>> result = expenseService
                .getTotalExpensesGroupedByPaymentMethod(targetUser.getId());

        return ResponseEntity.ok(result);
    }

    @GetMapping("/generate-excel-report")
    public ResponseEntity<?> generateExcelReport(
            @RequestHeader(ExpenseConstants.AUTH_HEADER) String jwt,
            @RequestParam(required = false) Integer targetId,
            @RequestParam(required = false) String exportPath) throws Exception {

        UserDTO targetUser = getTargetUserWithPermission(jwt, targetId, false);

        String timestamp = java.time.LocalDateTime.now().format(java.time.format.DateTimeFormatter.ofPattern("yyyyMMdd_HHmmss"));
        String fileName = "expenses_report_" + timestamp + ".xlsx";

        if (exportPath != null && !exportPath.trim().isEmpty()) {
            java.io.File baseDir = new java.io.File(exportPath.trim());
            java.io.File expensesDir = new java.io.File(baseDir, "expenses");
            if (!expensesDir.exists()) {
                expensesDir.mkdirs();
            }
            java.io.File targetFile = new java.io.File(expensesDir, fileName);
            String fullPath = targetFile.getAbsolutePath();

            byte[] bytes = expenseService.generateExcelReportBytes(targetUser.getId());
            try (java.io.FileOutputStream fos = new java.io.FileOutputStream(targetFile)) {
                fos.write(bytes);
            }

            return ResponseEntity.ok("Excel file generated successfully at: " + fullPath);
        } else {
            byte[] bytes = expenseService.generateExcelReportBytes(targetUser.getId());
            org.springframework.http.HttpHeaders headers = new org.springframework.http.HttpHeaders();
            headers.add(org.springframework.http.HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=" + fileName);
            return ResponseEntity.ok()
                    .headers(headers)
                    .contentType(org.springframework.http.MediaType.parseMediaType("application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"))
                    .body(new org.springframework.core.io.ByteArrayResource(bytes));
        }
    }

    /** @deprecated Superseded by POST /api/expenses/reports/email. */
    @Deprecated
    @GetMapping("/send-excel-report")
    public ResponseEntity<String> sendExcelReport(
            @RequestParam String toEmail,
            @RequestHeader(ExpenseConstants.AUTH_HEADER) String jwt,
            @RequestParam(required = false) Integer targetId) throws Exception {

        UserDTO targetUser = getTargetUserWithPermission(jwt, targetId, false);
        String filePath = expenseService.generateExcelReport(targetUser.getId());
        expenseService.sendEmailWithAttachment(toEmail, "Expense Report", "Please find the attached expense report.",
                filePath);
        return ResponseEntity.ok(ExpenseConstants.MSG_EMAIL_SENT_SUCCESS);

    }

    /** @deprecated Superseded by POST /api/expenses/reports/email (scope=monthly-report). */
    @Deprecated
    @PostMapping("/send-monthly-report")
    public ResponseEntity<String> sendMonthlyReport(@RequestBody ReportRequest request) {
        return expenseService.generateAndSendMonthlyReport(request);
    }

    @GetMapping("/current-month/excel")
    public ResponseEntity<InputStreamResource> getCurrentMonthExpensesExcel(
            @RequestHeader(ExpenseConstants.AUTH_HEADER) String jwt,
            @RequestParam(required = false) Integer targetId) throws Exception {
        UserDTO targetUser = getTargetUserWithPermission(jwt, targetId, false);

        List<Expense> expenses = expenseService.getExpensesForCurrentMonth(targetUser.getId());
        ByteArrayInputStream in = excelService.generateExcel(expenses);

        HttpHeaders headers = new HttpHeaders();
        headers.add("Content-Disposition", "attachment; filename=expenses.xlsx");

        return ResponseEntity
                .ok()
                .headers(headers)
                .contentType(MediaType.APPLICATION_OCTET_STREAM)
                .body(new InputStreamResource(in));
    }

    /** @deprecated Superseded by POST /api/expenses/reports/email. */
    @Deprecated
    @GetMapping("/current-month/email")
    public ResponseEntity<String> sendCurrentMonthExpensesEmail(
            @RequestParam String email,
            @RequestHeader(ExpenseConstants.AUTH_HEADER) String jwt,
            @RequestParam(required = false) Integer targetId) throws Exception {

        UserDTO targetUser = getTargetUserWithPermission(jwt, targetId, false);
        String reportName = "Current Month Expenses Report";
        String reportType = "Current Month";
        String fileName = "current_month_expenses.xlsx";

        try {
            List<Expense> expenses = expenseService.getExpensesForCurrentMonth(targetUser.getId());
            ByteArrayInputStream in = excelService.generateExcel(expenses);
            byte[] bytes = in.readAllBytes();

            
            emailService.sendEmailWithAttachment(
                    email,
                    reportName,
                    "Please find attached the current month expenses.",
                    new ByteArrayResource(bytes),
                    fileName);

            
            LocalDate now = LocalDate.now();
            Map<String, Object> filters = reportHistoryService.createFilterMap(
                    "month", String.valueOf(now.getMonthValue()),
                    "year", String.valueOf(now.getYear()));
            reportHistoryService.logReportSuccess(
                    targetUser,
                    reportName,
                    reportType,
                    "Current month expense report",
                    email,
                    expenses.size(),
                    fileName,
                    filters);

            return ResponseEntity.ok(ExpenseConstants.MSG_EMAIL_SENT_SUCCESS);

        } catch (Exception e) {
            
            reportHistoryService.logReportFailure(
                    targetUser,
                    reportName,
                    reportType,
                    "Current month expense report",
                    email,
                    e.getMessage(),
                    null);
            throw e;
        }
    }

    /** @deprecated Superseded by POST /api/expenses/reports/email. */
    @Deprecated
    @GetMapping("/expenses/last-month/email")
    public ResponseEntity<?> sendLastMonthExpensesEmail(
            @RequestParam String email,
            @RequestHeader(ExpenseConstants.AUTH_HEADER) String jwt,
            @RequestParam(required = false) Integer targetId) throws Exception {

        UserDTO targetUser = getTargetUserWithPermission(jwt, targetId, false);

        List<Expense> expenses = expenseService.getExpensesForLastMonth(targetUser.getId());
        ByteArrayInputStream in = excelService.generateExcel(expenses);
        byte[] bytes = in.readAllBytes();

        String subject = "Last Month's Expenses Report";
        emailService.sendEmailWithAttachment(
                email,
                subject,
                "Please find attached the last month's expenses.",
                new ByteArrayResource(bytes),
                "last_month_expenses.xlsx");

        return ResponseEntity.ok(ExpenseConstants.MSG_EMAIL_SENT_SUCCESS);

    }

    /** @deprecated Superseded by POST /api/expenses/reports/email. */
    @Deprecated
    @GetMapping("/by-month/email")
    public ResponseEntity<String> sendExpensesByMonthAndYearEmail(
            @RequestParam int month,
            @RequestParam int year,
            @RequestHeader(ExpenseConstants.AUTH_HEADER) String jwt,
            @RequestParam String email,
            @RequestParam(required = false) Integer targetId) throws Exception {

        UserDTO targetUser = getTargetUserWithPermission(jwt, targetId, false);

        List<Expense> expenses = expenseService.getExpensesByMonthAndYear(month, year, targetUser.getId());
        ByteArrayInputStream in = excelService.generateExcel(expenses);
        byte[] bytes = in.readAllBytes();

        String subject = "Expenses Report for " + month + "/" + year;
        emailService.sendEmailWithAttachment(
                email,
                subject,
                "Please find attached the expenses report for " + month + "/" + year + ".",
                new ByteArrayResource(bytes),
                "expenses_" + month + "_" + year + ".xlsx");

        return ResponseEntity.ok(ExpenseConstants.MSG_EMAIL_SENT_SUCCESS);

    }

    /** @deprecated Superseded by POST /api/expenses/reports/email. */
    @Deprecated
    @GetMapping("/email/all")
    public ResponseEntity<?> sendAllExpensesEmail(
            @RequestParam String email,
            @RequestHeader(ExpenseConstants.AUTH_HEADER) String jwt,
            @RequestParam(required = false) Integer targetId) throws Exception {

        UserDTO targetUser = getTargetUserWithPermission(jwt, targetId, false);
        String reportName = "All Expenses Report";
        String reportType = "All Expenses";
        String expensesFileName = "all_expenses.xlsx";
        String billsFileName = "all_bills.xlsx";

        try {
            
            String expenseReportPath = expenseService.generateExcelReport(targetUser.getId());
            if (expenseReportPath == null || expenseReportPath.isBlank()) {
                throw new RuntimeException("Expense report service returned empty path for Excel export");
            }
            byte[] expenseBytes = Files.readAllBytes(Path.of(expenseReportPath.trim()));

            
            List<Expense> expenses = expenseService.getAllExpenses(targetUser.getId());

            
            double totalExpenseAmount = expenses.stream()
                    .map(Expense::getExpense)
                    .filter(Objects::nonNull)
                    .mapToDouble(ExpenseDetails::getAmount)
                    .sum();

            Optional<ExpenseDetails> maxExpenseDetailsOpt = expenses.stream()
                    .map(Expense::getExpense)
                    .filter(Objects::nonNull)
                    .max(Comparator.comparingDouble(ExpenseDetails::getAmount));

            double avgExpenseAmount = expenses.isEmpty() ? 0.0 : totalExpenseAmount / expenses.size();

            
            long totalExpenseAmountRounded = Math.round(totalExpenseAmount);
            long avgExpenseAmountRounded = Math.round(avgExpenseAmount);

            
            byte[] billsBytes = null;
            List<Object> rawBills = java.util.Collections.emptyList();

            try {
                
                
                
                String billsResponse = billExportClient.exportUserBillsToExcel(jwt, null);
                if (billsResponse != null && !billsResponse.isBlank()) {

                    String billsFilePath = billsResponse;
                    int idx = billsResponse.indexOf("C:");
                    if (idx >= 0) {
                        billsFilePath = billsResponse.substring(idx).trim();
                    }

                    if (!billsFilePath.isBlank()) {
                        billsBytes = Files.readAllBytes(Path.of(billsFilePath));
                    }
                }

                
                rawBills = billExportClient.getAllBills(jwt, targetId);
            } catch (Exception billEx) {
                
                
                billsBytes = null;
                rawBills = java.util.Collections.emptyList();
            }

            
            
            class BillView {
                final double amount;
                final String name;
                final String paymentMethod;

                BillView(double amount, String name, String paymentMethod) {
                    this.amount = amount;
                    this.name = name;
                    this.paymentMethod = paymentMethod;
                }
            }

            List<BillView> bills = new ArrayList<>();
            if (rawBills != null) {
                for (Object o : rawBills) {
                    if (o instanceof Map) {
                        @SuppressWarnings("unchecked")
                        Map<String, Object> m = (Map<String, Object>) o;
                        double amount = 0.0;
                        Object amountVal = m.get("amount");
                        if (amountVal instanceof Number) {
                            amount = ((Number) amountVal).doubleValue();
                        }
                        String name = Objects.toString(m.get("name"), null);
                        String paymentMethod = Objects.toString(m.get("paymentMethod"), null);
                        bills.add(new BillView(amount, name, paymentMethod));
                    }
                }
            }

            long totalBillsCount = bills.size();
            double totalBillAmount = bills.stream()
                    .mapToDouble(b -> b.amount)
                    .sum();

            Optional<BillView> maxBillOpt = bills.isEmpty() ? Optional.empty()
                    : bills.stream().max(Comparator.comparingDouble(b -> b.amount));

            double avgBillAmount = bills.isEmpty() ? 0.0 : totalBillAmount / bills.size();

            long totalBillAmountRounded = Math.round(totalBillAmount);
            long avgBillAmountRounded = Math.round(avgBillAmount);

            
            Map<String, Long> paymentMethodFrequency = new HashMap<>();

            expenses.stream()
                    .map(Expense::getExpense)
                    .filter(Objects::nonNull)
                    .map(ExpenseDetails::getPaymentMethod)
                    .filter(Objects::nonNull)
                    .forEach(pm -> paymentMethodFrequency.merge(pm, 1L, Long::sum));

            bills.stream()
                    .map(b -> b.paymentMethod)
                    .filter(Objects::nonNull)
                    .forEach(pm -> paymentMethodFrequency.merge(pm, 1L, Long::sum));

            String topPaymentMethodCombined = paymentMethodFrequency.entrySet().stream()
                    .max(Map.Entry.comparingByValue())
                    .map(Map.Entry::getKey)
                    .orElse("—");

            
            Map<String, org.springframework.core.io.ByteArrayResource> attachments = new HashMap<>();
            attachments.put(expensesFileName, new ByteArrayResource(expenseBytes));
            if (billsBytes != null) {
                attachments.put(billsFileName, new ByteArrayResource(billsBytes));
            }

            
            LocalDateTime generatedAt = LocalDateTime.now();
            java.time.format.DateTimeFormatter timeFormatter = java.time.format.DateTimeFormatter
                    .ofPattern("hh:mm:ss a");
            String timeLabel = generatedAt.format(timeFormatter);
            String subject = reportName + " - Generated at " + timeLabel;

            
            Map<String, String> templateVars = new HashMap<>();
            templateVars.put("subject", subject);
            templateVars.put("tagline", "All expenses & bills");
            templateVars.put("headline", "Your consolidated");
            templateVars.put("headlineAccent", "money overview");
            templateVars.put("subHeadline", "A complete Excel snapshot of your expenses and bill payments.");
            templateVars.put("reportRange", "All expenses");
            templateVars.put("totalExpenses", String.valueOf(expenses.size()));
            templateVars.put("totalBills", String.valueOf(totalBillsCount));
            templateVars.put("generatedOn", timeLabel);
            templateVars.put("totalExpenseAmount", Long.toString(totalExpenseAmountRounded));
            templateVars.put("totalBillAmount", Long.toString(totalBillAmountRounded));
            templateVars.put("maxExpenseAmount", maxExpenseDetailsOpt
                    .map(d -> Long.toString(Math.round(d.getAmount()))).orElse("—"));
            templateVars.put("maxExpenseCategory", maxExpenseDetailsOpt.map(ExpenseDetails::getExpenseName)
                    .orElse("—"));
            templateVars.put("avgExpenseAmount", Long.toString(avgExpenseAmountRounded));
            templateVars.put("maxBillAmount", maxBillOpt
                    .map(b -> Long.toString(Math.round(b.amount)))
                    .orElse("—"));
            templateVars.put("maxBillType",
                    maxBillOpt.map(b -> b.name).orElse("—"));
            templateVars.put("avgBillAmount", Long.toString(avgBillAmountRounded));
            templateVars.put("topPaymentMethod", topPaymentMethodCombined);
            templateVars.put("ctaUrl", "https://localhost:3000");
            String htmlBody = emailService.buildBaseTemplateBody(templateVars);

            emailService.sendEmailWithAttachments(
                    email,
                    subject,
                    htmlBody,
                    attachments);

            
            reportHistoryService.logReportSuccess(
                    targetUser,
                    reportName,
                    reportType,
                    "Complete list of all expenses and bills",
                    email,
                    expenses.size(),
                    expensesFileName + "," + billsFileName,
                    null);

            return ResponseEntity.ok(ExpenseConstants.MSG_EMAIL_SENT_SUCCESS);

        } catch (Exception e) {
            
            reportHistoryService.logReportFailure(
                    targetUser,
                    reportName,
                    reportType,
                    "Complete list of all expenses",
                    email,
                    e.getMessage(),
                    null);
            throw e;
        }
    }

    /** @deprecated Superseded by POST /api/expenses/reports/email. */
    @Deprecated
    @GetMapping("/{type}/{paymentMethod}/email")
    public ResponseEntity<String> sendExpensesByTypeAndPaymentMethodEmail(
            @PathVariable String type,
            @PathVariable String paymentMethod,
            @RequestParam String email,
            @RequestHeader(ExpenseConstants.AUTH_HEADER) String jwt,
            @RequestParam(required = false) Integer targetId) throws Exception {

        UserDTO targetUser = getTargetUserWithPermission(jwt, targetId, false);

        List<Expense> expenses = expenseService.getExpensesByTypeAndPaymentMethod(type, paymentMethod,
                targetUser.getId());
        if (expenses.isEmpty()) {
            return ResponseEntity.noContent().build();
        }

        ByteArrayInputStream in = excelService.generateExcel(expenses);
        byte[] bytes = in.readAllBytes();

        String subject = "Expenses Report for Type: " + type + " and Payment Method: " + paymentMethod;
        emailService.sendEmailWithAttachment(
                email,
                subject,
                "Please find attached the expenses report for type: " + type + " and payment method: " + paymentMethod
                        + ".",
                new ByteArrayResource(bytes),
                "expenses_" + type + "_" + paymentMethod + ".xlsx");

        return ResponseEntity.ok(ExpenseConstants.MSG_EMAIL_SENT_SUCCESS);

    }

    /** @deprecated Superseded by POST /api/expenses/reports/email. */
    @Deprecated
    @GetMapping("/fetch-expenses-by-date/email")
    public ResponseEntity<String> sendExpensesByDateRangeEmail(
            @RequestParam LocalDate from,
            @RequestParam LocalDate to,
            @RequestHeader(ExpenseConstants.AUTH_HEADER) String jwt,
            @RequestParam String email,
            @RequestParam(required = false) Integer targetId) throws Exception {

        UserDTO targetUser = getTargetUserWithPermission(jwt, targetId, false);

        List<Expense> expenses = expenseService.getExpensesByDateRange(from, to, targetUser.getId());
        if (expenses.isEmpty()) {
            return ResponseEntity.noContent().build();
        }

        ByteArrayInputStream in = excelService.generateExcel(expenses);
        byte[] bytes = in.readAllBytes();

        String subject = "Expenses Report from " + from + " to " + to;
        emailService.sendEmailWithAttachment(
                email,
                subject,
                "Please find attached the expenses report from " + from + " to " + to + ".",
                new ByteArrayResource(bytes),
                "expenses_" + from + "_to_" + to + ".xlsx");

        return ResponseEntity.ok(ExpenseConstants.MSG_EMAIL_SENT_SUCCESS);

    }

    /** @deprecated Superseded by POST /api/expenses/reports/email. */
    @Deprecated
    @GetMapping("/expenses/gain/email")
    public ResponseEntity<String> sendGainExpensesEmail(
            @RequestParam String email,
            @RequestHeader(ExpenseConstants.AUTH_HEADER) String jwt,
            @RequestParam(required = false) Integer targetId) throws Exception {

        UserDTO targetUser = getTargetUserWithPermission(jwt, targetId, false);

        List<Expense> expenses = expenseService.getExpensesByType("gain", targetUser.getId());

        ByteArrayInputStream in = excelService.generateExcel(expenses);
        byte[] bytes = in.readAllBytes();

        String subject = "Gain Expenses Report";
        emailService.sendEmailWithAttachment(
                email,
                subject,
                "Please find attached the gain expenses report.",
                new ByteArrayResource(bytes),
                "gain_expenses.xlsx");

        return ResponseEntity.ok(ExpenseConstants.MSG_EMAIL_SENT_SUCCESS);

    }

    /** @deprecated Superseded by POST /api/expenses/reports/email. */
    @Deprecated
    @GetMapping("/expenses/loss/email")
    public ResponseEntity<String> sendLossExpensesEmail(
            @RequestParam String email,
            @RequestHeader(ExpenseConstants.AUTH_HEADER) String jwt,
            @RequestParam(required = false) Integer targetId) throws Exception {

        UserDTO targetUser = getTargetUserWithPermission(jwt, targetId, false);

        List<Expense> expenses = expenseService.getLossExpenses(targetUser.getId());
        if (expenses.isEmpty()) {
            return ResponseEntity.noContent().build();
        }

        ByteArrayInputStream in = excelService.generateExcel(expenses);
        byte[] bytes = in.readAllBytes();

        String subject = "Loss Expenses Report";
        emailService.sendEmailWithAttachment(
                email,
                subject,
                "Please find attached the loss expenses report.",
                new ByteArrayResource(bytes),
                "loss_expenses.xlsx");

        return ResponseEntity.ok(ExpenseConstants.MSG_EMAIL_SENT_SUCCESS);

    }

    /** @deprecated Superseded by POST /api/expenses/reports/email. */
    @Deprecated
    @GetMapping("/expenses/today/email")
    public ResponseEntity<?> sendExpensesForTodayEmail(
            @RequestParam String email,
            @RequestHeader(ExpenseConstants.AUTH_HEADER) String jwt,
            @RequestParam(required = false) Integer targetId) throws Exception {

        UserDTO targetUser = getTargetUserWithPermission(jwt, targetId, false);
        String reportName = "Today's Expenses Report";
        String reportType = "Today";
        String fileName = "today_expenses.xlsx";

        try {
            List<Expense> expenses = expenseService.getExpensesForToday(targetUser.getId());

            ByteArrayInputStream in;
            if (expenses.isEmpty()) {
                in = excelService.generateEmptyExcelWithColumns();
            } else {
                in = excelService.generateExcel(expenses);
            }
            byte[] bytes = in.readAllBytes();

            String subject = reportName;
            emailService.sendEmailWithAttachment(
                    email,
                    subject,
                    "Please find attached today's expenses report.",
                    new ByteArrayResource(bytes),
                    fileName);

            
            Map<String, Object> filters = reportHistoryService.createFilterMap("date", LocalDate.now().toString());
            reportHistoryService.logReportSuccess(
                    targetUser,
                    reportName,
                    reportType,
                    "Today's expense report",
                    email,
                    expenses.size(),
                    fileName,
                    filters);

            return ResponseEntity.ok(ExpenseConstants.MSG_EMAIL_SENT_SUCCESS);

        } catch (Exception e) {
            
            reportHistoryService.logReportFailure(
                    targetUser,
                    reportName,
                    reportType,
                    "Today's expense report",
                    email,
                    e.getMessage(),
                    null);
            throw e;
        }
    }

    /** @deprecated Superseded by POST /api/expenses/reports/email. */
    @Deprecated
    @GetMapping("/payment-method/{paymentMethod}/email")
    public ResponseEntity<String> sendExpensesByPaymentMethodEmail(
            @PathVariable String paymentMethod,
            @RequestHeader(ExpenseConstants.AUTH_HEADER) String jwt,
            @RequestParam String email,
            @RequestParam(required = false) Integer targetId) throws Exception {

        UserDTO targetUser = getTargetUserWithPermission(jwt, targetId, false);

        List<Expense> expenses = expenseService.getExpensesByPaymentMethod(paymentMethod, targetUser.getId());

        ByteArrayInputStream in;
        if (expenses.isEmpty()) {
            in = excelService.generateEmptyExcelWithColumns();
        } else {
            in = excelService.generateExcel(expenses);
        }
        byte[] bytes = in.readAllBytes();

        String subject = "Expenses Report for Payment Method: " + paymentMethod;
        emailService.sendEmailWithAttachment(
                email,
                subject,
                "Please find attached the expenses report for payment method: " + paymentMethod + ".",
                new ByteArrayResource(bytes),
                "expenses_" + paymentMethod + ".xlsx");

        return ResponseEntity.ok(ExpenseConstants.MSG_EMAIL_SENT_SUCCESS);
    }

    /** @deprecated Superseded by POST /api/expenses/reports/email. */
    @Deprecated
    @GetMapping("/expenses/amount-range/email")
    public ResponseEntity<String> sendExpenseDetailsByAmountRangeEmail(
            @RequestParam double minAmount,
            @RequestParam double maxAmount,
            @RequestParam String email,
            @RequestHeader(ExpenseConstants.AUTH_HEADER) String jwt,
            @RequestParam(required = false) Integer targetId) throws Exception {

        UserDTO targetUser = getTargetUserWithPermission(jwt, targetId, false);

        List<Expense> expenseDetails = expenseService.getExpenseDetailsByAmountRange(minAmount, maxAmount,
                targetUser.getId());

        ByteArrayInputStream in;
        if (expenseDetails.isEmpty()) {
            in = excelService.generateEmptyExcelWithColumns();
        } else {
            in = excelService.generateExpenseDetailsExcel(expenseDetails);
        }
        byte[] bytes = in.readAllBytes();

        String subject = "Expense Details Report for Amount Range: " + minAmount + " - " + maxAmount;
        emailService.sendEmailWithAttachment(
                email,
                subject,
                "Please find attached the expense details report for amount range: " + minAmount + " - " + maxAmount
                        + ".",
                new ByteArrayResource(bytes),
                "expense_details_" + minAmount + "_" + maxAmount + ".xlsx");

        return ResponseEntity.ok(ExpenseConstants.MSG_EMAIL_SENT_SUCCESS);

    }

    /** @deprecated Superseded by POST /api/expenses/reports/email. */
    @Deprecated
    @GetMapping("/expenses/search/email")
    public ResponseEntity<String> sendSearchExpensesByEmail(
            @RequestParam String expenseName,
            @RequestParam String email,
            @RequestHeader(ExpenseConstants.AUTH_HEADER) String jwt,
            @RequestParam(required = false) Integer targetId) throws Exception {

        UserDTO targetUser = getTargetUserWithPermission(jwt, targetId, false);

        List<Expense> expenses = expenseService.searchExpensesByName(expenseName, targetUser.getId());

        ByteArrayInputStream in;
        if (expenses.isEmpty()) {
            in = excelService.generateEmptyExcelWithColumns();
        } else {
            in = excelService.generateExcel(expenses);
        }
        byte[] bytes = in.readAllBytes();

        String subject = "Expense Search Results for: " + expenseName;
        emailService.sendEmailWithAttachment(
                email,
                subject,
                "Please find attached the expense search results for: " + expenseName + ".",
                new ByteArrayResource(bytes),
                "expense_search_results_" + expenseName + ".xlsx");

        return ResponseEntity.ok(ExpenseConstants.MSG_EMAIL_SENT_SUCCESS);
    }

    /** @deprecated Superseded by POST /api/expenses/reports/email. */
    @Deprecated
    @GetMapping("/monthly-summary/{year}/{month}/email")
    public ResponseEntity<String> sendMonthlySummaryByEmail(
            @PathVariable Integer year,
            @PathVariable Integer month,
            @RequestParam String email,
            @RequestHeader(ExpenseConstants.AUTH_HEADER) String jwt,
            @RequestParam(required = false) Integer targetId) throws Exception {

        UserDTO targetUser = getTargetUserWithPermission(jwt, targetId, false);

        MonthlySummary summary = expenseService.getMonthlySummary(year, month, targetUser.getId());

        ByteArrayInputStream in = excelService.generateMonthlySummaryExcel(summary);
        byte[] bytes = in.readAllBytes();

        String subject = "Monthly Summary for " + year + "-" + month;
        emailService.sendEmailWithAttachment(
                email,
                subject,
                "Please find attached the monthly summary for " + year + "-" + month + ".",
                new ByteArrayResource(bytes),
                "monthly_summary_" + year + "_" + month + ".xlsx");

        return ResponseEntity.ok(ExpenseConstants.MSG_EMAIL_SENT_SUCCESS);
    }

    /** @deprecated Superseded by POST /api/expenses/reports/email. */
    @Deprecated
    @GetMapping("/payment-method-summary/email")
    public ResponseEntity<String> sendPaymentMethodSummaryByEmail(
            @RequestParam String email,
            @RequestHeader(ExpenseConstants.AUTH_HEADER) String jwt,
            @RequestParam(required = false) Integer targetId) throws Exception {

        UserDTO targetUser = getTargetUserWithPermission(jwt, targetId, false);

        Map<String, Map<String, Double>> summary = expenseService.getPaymentMethodSummary(targetUser.getId());

        ByteArrayInputStream in = excelService.generatePaymentMethodSummaryExcel(summary);
        byte[] bytes = in.readAllBytes();

        String subject = "Payment Method Summary";
        emailService.sendEmailWithAttachment(
                email,
                subject,
                "Please find attached the payment method summary.",
                new ByteArrayResource(bytes),
                "payment_method_summary.xlsx");

        return ResponseEntity.ok(ExpenseConstants.MSG_EMAIL_SENT_SUCCESS);
    }

    /** @deprecated Superseded by POST /api/expenses/reports/email. */
    @Deprecated
    @GetMapping("/yearly-summary/email")
    public ResponseEntity<String> sendYearlySummaryByEmail(
            @RequestParam Integer year,
            @RequestParam String email,
            @RequestHeader(ExpenseConstants.AUTH_HEADER) String jwt,
            @RequestParam(required = false) Integer targetId) throws Exception {

        UserDTO targetUser = getTargetUserWithPermission(jwt, targetId, false);

        Map<String, MonthlySummary> summary = expenseService.getYearlySummary(year, targetUser.getId());

        ByteArrayInputStream in = excelService.generateYearlySummaryExcel(summary);
        byte[] bytes = in.readAllBytes();

        String subject = "Yearly Summary for " + year;
        emailService.sendEmailWithAttachment(
                email,
                subject,
                "Please find attached the yearly summary for " + year + ".",
                new ByteArrayResource(bytes),
                "yearly_summary_" + year + ".xlsx");

        return ResponseEntity.ok(ExpenseConstants.MSG_EMAIL_SENT_SUCCESS);
    }

    /** @deprecated Superseded by POST /api/expenses/reports/email. */
    @Deprecated
    @GetMapping("/between-dates/email")
    public ResponseEntity<String> sendSummaryBetweenDatesByEmail(
            @RequestParam Integer startYear,
            @RequestParam Integer startMonth,
            @RequestParam Integer endYear,
            @RequestParam Integer endMonth,
            @RequestParam String email,
            @RequestHeader(ExpenseConstants.AUTH_HEADER) String jwt,
            @RequestParam(required = false) Integer targetId) throws Exception {

        UserDTO targetUser = getTargetUserWithPermission(jwt, targetId, false);

        List<MonthlySummary> summaries = expenseService.getSummaryBetweenDates(startYear, startMonth, endYear, endMonth,
                targetUser.getId());

        ByteArrayInputStream in = excelService.generateMonthlySummariesExcel(summaries);
        byte[] bytes = in.readAllBytes();

        String subject = "Monthly Summaries from " + startMonth + "/" + startYear + " to " + endMonth + "/" + endYear;
        emailService.sendEmailWithAttachment(
                email,
                subject,
                "Please find attached the monthly summaries.",
                new ByteArrayResource(bytes),
                "monthly_summaries.xlsx");

        return ResponseEntity.ok(ExpenseConstants.MSG_EMAIL_SENT_SUCCESS);
    }

    @GetMapping("/dropdown-values")
    public List<String> getDropdownValues() {
        return expenseService.getDropdownValues();
    }

    @GetMapping("/expenses/summary-types")
    public List<String> getLogTypes() {
        return expenseService.getSummaryTypes();
    }

    @GetMapping("/expenses/daily-summary-types")
    public List<String> getDailySummaryTypes() {
        return expenseService.getDailySummaryTypes();
    }

    @GetMapping("/expenses/expenses-types")
    public List<String> getExpensesTypes() {
        return expenseService.getExpensesTypes();
    }

    /** @deprecated Superseded by GET /api/expenses?range=month. */
    @Deprecated
    @GetMapping("/expenses/particular-month")
    public List<Expense> getParticularMonthExpenses(@RequestParam int year, @RequestParam int month) {
        return expenseService.getExpensesByMonth(year, month);
    }

    /** @deprecated Superseded by GET /api/expenses?range=yesterday. */
    @Deprecated
    @GetMapping("/expenses/yesterday")
    public ResponseEntity<List<Expense>> getYesterdayExpenses(
            @RequestHeader(ExpenseConstants.AUTH_HEADER) String jwt,
            @RequestParam(required = false) Integer targetId) throws Exception {

        UserDTO targetUser = getTargetUserWithPermission(jwt, targetId, false);

        List<Expense> expenses = expenseService.getExpensesByDate(LocalDate.now().minusDays(1), targetUser.getId());

        return ResponseEntity.ok(expenses);

    }

    /** @deprecated Superseded by GET /api/expenses?range=date. */
    @Deprecated
    @GetMapping("/particular-date")
    public ResponseEntity<List<Expense>> getParticularDateExpenses(
            @RequestParam String date,
            @RequestHeader(ExpenseConstants.AUTH_HEADER) String jwt,
            @RequestParam(required = false) Integer targetId) throws Exception {

        UserDTO targetUser = getTargetUserWithPermission(jwt, targetId, false);

        List<Expense> expenses = expenseService.getExpensesByDateString(date, targetUser.getId());
        return ResponseEntity.ok(expenses);

    }

    /** @deprecated Superseded by GET /api/expenses?range=current-week. */
    @Deprecated
    @GetMapping("/expenses/current-week")
    public List<Expense> getCurrentWeekExpenses(@RequestHeader(ExpenseConstants.AUTH_HEADER) String jwt) {
        UserDTO reqUser = IUserServiceClient.getUserProfile(jwt);
        return expenseService.getExpensesByCurrentWeek(reqUser.getId());
    }

    /** @deprecated Superseded by GET /api/expenses?range=last-week. */
    @Deprecated
    @GetMapping("/expenses/last-week")
    public List<Expense> getLastWeekExpenses(@RequestHeader(ExpenseConstants.AUTH_HEADER) String jwt) {
        UserDTO reqUser = IUserServiceClient.getUserProfile(jwt);
        return expenseService.getExpensesByLastWeek(reqUser.getId());
    }

    
    
    
    
    
    
    
    
    
    
    
    
    
    
    
    
    
    
    
    
    
    

    /** @deprecated Superseded by POST /api/expenses/reports/email. */
    @Deprecated
    @GetMapping("/expenses/yesterday/email")
    public ResponseEntity<String> sendYesterdayExpensesEmail(
            @RequestParam String email,
            @RequestHeader(ExpenseConstants.AUTH_HEADER) String jwt,
            @RequestParam(required = false) Integer targetId) throws Exception {

        UserDTO targetUser = getTargetUserWithPermission(jwt, targetId, false);
        String reportName = "Yesterday's Expenses Report";
        String reportType = "Yesterday";
        String fileName = "yesterday_expenses.xlsx";

        try {
            List<Expense> expenses = expenseService.getExpensesByDate(LocalDate.now().minusDays(1), targetUser.getId());

            ByteArrayInputStream in;
            if (expenses.isEmpty()) {
                in = excelService.generateEmptyExcelWithColumns();
            } else {
                in = excelService.generateExcel(expenses);
            }
            byte[] bytes = in.readAllBytes();

            String subject = reportName;
            emailService.sendEmailWithAttachment(
                    email,
                    subject,
                    "Please find attached the list of expenses for yesterday.",
                    new ByteArrayResource(bytes),
                    fileName);

            
            Map<String, Object> filters = reportHistoryService.createFilterMap("date",
                    LocalDate.now().minusDays(1).toString());
            reportHistoryService.logReportSuccess(
                    targetUser,
                    reportName,
                    reportType,
                    "Yesterday's expense report",
                    email,
                    expenses.size(),
                    fileName,
                    filters);

            return ResponseEntity.ok("Yesterday's expenses report sent successfully");

        } catch (Exception e) {
            
            reportHistoryService.logReportFailure(
                    targetUser,
                    reportName,
                    reportType,
                    "Yesterday's expense report",
                    email,
                    e.getMessage(),
                    null);
            throw e;
        }
    }

    /** @deprecated Superseded by POST /api/expenses/reports/email. */
    @Deprecated
    @GetMapping("/expenses/date/email")
    public ResponseEntity<String> sendDateExpensesEmail(
            @RequestParam String date,
            @RequestParam String email,
            @RequestHeader(ExpenseConstants.AUTH_HEADER) String jwt,
            @RequestParam(required = false) Integer targetId) throws Exception {

        UserDTO targetUser = getTargetUserWithPermission(jwt, targetId, false);

        LocalDate specificDate;

        specificDate = LocalDate.parse(date);

        List<Expense> expenses = expenseService.getExpensesByDate(specificDate, targetUser.getId());

        ByteArrayInputStream in;
        if (expenses.isEmpty()) {
            in = excelService.generateEmptyExcelWithColumns();
        } else {
            in = excelService.generateExcel(expenses);
        }
        byte[] bytes = in.readAllBytes();

        String subject = "Expenses Report for " + date;
        emailService.sendEmailWithAttachment(
                email,
                subject,
                "Please find attached the list of expenses for the date " + date + ".",
                new ByteArrayResource(bytes),
                "date_expenses_" + date + ".xlsx");

        return ResponseEntity.ok("Expenses report for " + date + " sent successfully");

    }

    
    
    
    
    
    
    
    
    
    
    
    
    
    
    
    
    
    
    
    
    
    
    
    
    
    
    
    
    
    
    
    
    
    
    
    

    /** @deprecated Superseded by POST /api/expenses/reports/email. */
    @Deprecated
    @GetMapping("/expenses/last-week/email")
    public ResponseEntity<String> sendLastWeekExpensesEmail(
            @RequestParam String email,
            @RequestHeader(ExpenseConstants.AUTH_HEADER) String jwt,
            @RequestParam(required = false) Integer targetId) throws Exception {

        UserDTO targetUser = getTargetUserWithPermission(jwt, targetId, false);

        List<Expense> expenses = expenseService.getExpensesByLastWeek(targetUser.getId());

        ByteArrayInputStream in;
        if (expenses.isEmpty()) {
            in = excelService.generateEmptyExcelWithColumns();
        } else {
            in = excelService.generateExcel(expenses);
        }
        byte[] bytes = in.readAllBytes();

        String subject = "Last Week Expenses Report";
        emailService.sendEmailWithAttachment(
                email,
                subject,
                "Please find attached the list of expenses for the last week.",
                new ByteArrayResource(bytes),
                "last_week_expenses.xlsx");

        return ResponseEntity.ok("Last week expenses report sent successfully");

    }

    @PostMapping("/validate-and-calculate")
    public ResponseEntity<Double> validateAndCalculateExpenses(@RequestBody List<ExpenseDTO> expenses) {
        List<ExpenseDTO> processedExpenses = expenseService.validateAndProcessExpenses(expenses);
        Map<String, Map<String, Double>> categorizedExpenses = expenseService.categorizeExpenses(processedExpenses);
        double totalAmount = expenseService.calculateTotalAmount(categorizedExpenses);
        return ResponseEntity.ok(totalAmount);
    }

    @PostMapping("/calculate-credit-due")
    public ResponseEntity<Double> calculateCreditDue(@RequestBody List<ExpenseDTO> expenses) {
        List<ExpenseDTO> processedExpenses = expenseService.validateAndProcessExpenses(expenses);
        double totalCreditDue = expenseService.calculateTotalCreditDue(processedExpenses);
        return ResponseEntity.ok(totalCreditDue);
    }

    @PostMapping("/find-top-expense-names")
    public List<String> findTopExpenseNames(@RequestBody List<ExpenseDTO> expenses, @RequestParam int topN) {
        expenseService.validateAndProcessExpenses(expenses);
        return expenseService.findTopExpenseNames(expenses, topN);
    }

    @PostMapping("/payload/find-top-payment-method")
    public String findTopPaymentMethod(@RequestBody List<ExpenseDTO> expenses) {
        return expenseService.findTopPaymentMethod(expenses);
    }

    @PostMapping("/payload/payment-method-names")
    public Set<String> getPaymentMethodNames(@RequestBody List<ExpenseDTO> expenses) {
        return expenseService.getPaymentMethodNames(expenses);
    }

    @PostMapping("/save")
    public ResponseEntity<List<Expense>> saveExpenses(
            @RequestBody List<Expense> expenses,
            @RequestHeader(ExpenseConstants.AUTH_HEADER) String jwt) throws Exception {

        UserDTO reqUser = IUserServiceClient.getUserProfile(jwt);

        
        List<Expense> saved = expenseService.addMultipleExpenses(expenses, reqUser.getId());

        return ResponseEntity.status(HttpStatus.CREATED).body(saved);
    }

    @PostMapping("/upload")
    public ResponseEntity<List<Expense>> getFileContent(
            @RequestParam("file") MultipartFile file,
            @RequestHeader(ExpenseConstants.AUTH_HEADER) String jwt) throws IOException {
        IUserServiceClient.getUserProfile(jwt);
        List<Expense> expenses = excelService.parseExcelFile(file);
        int i = 0;
        for (Expense expense : expenses) {
            expense.setId(i++);
            expense.setCategoryId(expense.getCategoryId());
            expense.setBudgetIds(expense.getBudgetIds());
            expense.setIncludeInBudget(expense.isIncludeInBudget());
            expense.setDate(expense.getDate());
            if (expense.getExpense() != null) {
                expense.getExpense().setId(i);
            }
        }
        return ResponseEntity.ok(expenses);

    }

    @PostMapping("/upload-categories")
    public ResponseEntity<List<ExpenseCategory>> getCategoryFileContent(
            @RequestParam("file") MultipartFile file,
            @RequestHeader(ExpenseConstants.AUTH_HEADER) String jwt) throws IOException {
        IUserServiceClient.getUserProfile(jwt);
        List<ExpenseCategory> categories = excelService.parseCategorySummarySheet(file);
        int i = 0;
        for (ExpenseCategory category : categories) {
            
            
            category.setId(i++);
            
            
        }
        return ResponseEntity.ok(categories);
    }

    
    
    
    
    
    
    
    
    
    
    
    

    @PostMapping("/expenses/fetch-by-ids")
    public ResponseEntity<List<Expense>> getExpensesByIds(@RequestBody List<Integer> ids) {
        List<Expense> expenses = expenseService.getExpensesByIds(ids);
        return ResponseEntity.ok(expenses);
    }

    @PostMapping("/expenses/delete-and-send")
    public ResponseEntity<?> deleteExpenses(
            @RequestBody Map<String, Object> requestBody,
            @RequestHeader(ExpenseConstants.AUTH_HEADER) String jwt) {

        if (requestBody == null) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body("Request body cannot be empty");
        }

        @SuppressWarnings("unchecked")
        List<Integer> ids = (List<Integer>) requestBody.get("deleteid");
        if (ids == null || ids.isEmpty()) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body("No expense IDs provided for deletion");
        }

        @SuppressWarnings("unchecked")
        List<Map<String, Object>> expenses = (List<Map<String, Object>>) requestBody.get("expenses");
        if (expenses == null) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body("Expenses list is required");
        }

        
        UserDTO reqUser = IUserServiceClient.getUserProfile(jwt);
        if (reqUser == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(ExpenseConstants.MSG_INVALID_OR_EXPIRED_TOKEN);
        }
        try {
            expenseService.deleteExpensesByIds(ids, reqUser.getId());
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("Error deleting expenses: " + e.getMessage());
        }

        
        List<Map<String, Object>> filteredExpenses = expenses.stream()
                .filter(expense -> {
                    Integer expenseId = (Integer) expense.get("id");
                    return expenseId != null && !ids.contains(expenseId);
                })
                .collect(Collectors.toList());

        return ResponseEntity.ok(filteredExpenses);

    }

    @PostMapping("/expenses/save")
    public ResponseEntity<List<Expense>> saveExpenses(@RequestBody List<ExpenseDTO> expenseDTOs) {
        List<Expense> expenses = expenseDTOs.stream().map(dto -> {
            Expense expense = new Expense();
            expense.setId(dto.getId());
            expense.setDate(LocalDate.parse(dto.getDate()));

            ExpenseDetails details = new ExpenseDetails();
            details.setId(dto.getExpense().getId());
            details.setExpenseName(dto.getExpense().getExpenseName());
            details.setAmount(dto.getExpense().getAmountAsDouble());
            details.setType(dto.getExpense().getType());
            details.setPaymentMethod(dto.getExpense().getPaymentMethod());
            details.setNetAmount(dto.getExpense().getNetAmountAsDouble());
            details.setComments(dto.getExpense().getComments());
            details.setCreditDue(dto.getExpense().getCreditDueAsDouble());
            details.setExpense(expense);

            expense.setExpense(details);
            return expense;
        }).collect(Collectors.toList());

        List<Expense> savedExpenses = expenseService.saveExpenses(expenses);

        return ResponseEntity.ok(savedExpenses);
    }

    @GetMapping("/groupedByDate")
    public ResponseEntity<?> getGroupedExpenses(
            @RequestHeader(ExpenseConstants.AUTH_HEADER) String jwt,
            @RequestParam(value = "sortOrder", defaultValue = "desc") String sortOrder,
            @RequestParam(required = false) Integer targetId) throws Exception {

        
        if (!sortOrder.equalsIgnoreCase("asc") && !sortOrder.equalsIgnoreCase("desc")) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body("Invalid sortOrder parameter. Must be 'asc' or 'desc'");
        }

        
        UserDTO reqUser = IUserServiceClient.getUserProfile(jwt);
        if (reqUser == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(ExpenseConstants.MSG_INVALID_OR_EXPIRED_TOKEN);
        }

        
        UserDTO targetUser;

        targetUser = permissionHelper.getTargetUserWithPermissionCheck(targetId, reqUser, false);

        
        Map<String, List<Map<String, Object>>> groupedExpenses = expenseService
                .getExpensesGroupedByDate(targetUser.getId(), sortOrder);

        
        if (groupedExpenses.isEmpty()) {
            return ResponseEntity.ok(Collections.emptyMap());
        }

        return ResponseEntity.ok(groupedExpenses);

    }

    @GetMapping("/sorted")
    public ResponseEntity<Map<String, Object>> getExpensesGroupedByDate(
            @RequestHeader(ExpenseConstants.AUTH_HEADER) String jwt,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "date") String sortBy,
            @RequestParam(defaultValue = "asc") String sortOrder,
            @RequestParam(required = false) Integer targetId) throws Exception {

        UserDTO reqUser = IUserServiceClient.getUserProfile(jwt);
        UserDTO targetUser = permissionHelper.getTargetUserWithPermissionCheck(targetId, reqUser, false);

        Map<String, Object> result = expenseService.getExpensesGroupedByDateWithValidation(
                targetUser.getId(), page, size, sortBy, sortOrder);
        return ResponseEntity.ok(result);

    }

    @GetMapping("/before/{expenseName}/{date}")
    public ResponseEntity<?> getExpensesBeforeDate(
            @RequestHeader(ExpenseConstants.AUTH_HEADER) String jwt,
            @PathVariable String expenseName,
            @PathVariable String date,
            @RequestParam(required = false) Integer targetId) throws Exception {

        UserDTO reqUser = IUserServiceClient.getUserProfile(jwt);
        if (reqUser == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(ExpenseConstants.MSG_INVALID_OR_EXPIRED_TOKEN);
        }
        UserDTO targetUser = permissionHelper.getTargetUserWithPermissionCheck(targetId, reqUser, false);
        Expense expense = expenseService.getExpenseBeforeDateValidated(targetUser.getId(), expenseName, date);
        if (expense == null) {
            return ResponseEntity.status(HttpStatus.NO_CONTENT)
                    .body("No expense found with name '" + expenseName + "' before date " + date);
        }
        return ResponseEntity.ok(expense);

    }

    @GetMapping("/current-month-top-expenses")
    public ResponseEntity<?> getTopExpensesForCustomMonth(
            @RequestHeader(ExpenseConstants.AUTH_HEADER) String jwt,
            @RequestParam(required = false) Integer targetId,
            @RequestParam(required = false, defaultValue = "3") Integer topCount,
            @RequestParam(required = false) Integer customStartDay) throws Exception {

        if (topCount <= 0) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body("topCount must be greater than zero");
        }

        UserDTO reqUser = IUserServiceClient.getUserProfile(jwt);
        if (reqUser == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(ExpenseConstants.MSG_INVALID_OR_EXPIRED_TOKEN);
        }

        UserDTO targetUser;

        targetUser = permissionHelper.getTargetUserWithPermissionCheck(targetId, reqUser, false);

        LocalDate now = LocalDate.now();
        int startDay = customStartDay != null ? customStartDay : 17;
        if (startDay < 1 || startDay > 28) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body("customStartDay must be between 1 and 28");
        }

        LocalDate startDate = now.minusMonths(1).withDayOfMonth(startDay);
        LocalDate endDate = (startDay == 1)
                ? now.withDayOfMonth(now.lengthOfMonth())
                : now.withDayOfMonth(startDay - 1);

        List<Expense> expenses = expenseService.getAllExpenses(targetUser.getId());

        List<Map<String, Object>> expenseTrend = new ArrayList<>();
        List<Map<String, Object>> monthlyBreakdown = new ArrayList<>();
        List<Map<String, Object>> expenseDistribution = new ArrayList<>();
        Map<String, Double> categoryTotals = new LinkedHashMap<>();

        for (Expense expense : expenses) {
            LocalDate expenseDate = expense.getDate();
            if ((expenseDate.isAfter(startDate) || expenseDate.isEqual(startDate)) &&
                    (expenseDate.isBefore(endDate) || expenseDate.isEqual(endDate))) {
                ExpenseDetails details = expense.getExpense();
                if (details != null) {
                    String category = details.getExpenseName();
                    double amount = details.getAmount();
                    categoryTotals.merge(category, amount, Double::sum);
                }
            }
        }

        List<Map.Entry<String, Double>> sortedCategories = new ArrayList<>(categoryTotals.entrySet());
        sortedCategories.sort((e1, e2) -> Double.compare(e2.getValue(), e1.getValue()));

        Map<String, Object> trendData = new HashMap<>();
        Map<String, Object> monthlyData = new HashMap<>();
        int count = 0;
        for (Map.Entry<String, Double> entry : sortedCategories) {
            if (count == topCount)
                break;
            String category = entry.getKey();
            Double amount = entry.getValue();
            trendData.put(category.toLowerCase(), amount);
            monthlyData.put(category, amount);
            Map<String, Object> pieData = new HashMap<>();
            pieData.put("name", category);
            pieData.put("value", amount);
            expenseDistribution.add(pieData);
            count++;
        }

        expenseTrend.add(trendData);
        monthlyBreakdown.add(monthlyData);

        Map<String, Object> result = new HashMap<>();
        result.put("expenseTrend", expenseTrend);
        result.put("monthlyBreakdown", monthlyBreakdown);
        result.put("expenseDistribution", expenseDistribution);

        return ResponseEntity.ok(result);

    }

    @GetMapping("/by-name")
    public ResponseEntity<?> getExpenseByName(
            @RequestHeader(ExpenseConstants.AUTH_HEADER) String jwt,
            @RequestParam(value = "year", defaultValue = "0") int year,
            @RequestParam(required = false) Integer targetId,
            @RequestParam(required = false) String flowType) throws Exception {

        
        UserDTO reqUser = IUserServiceClient.getUserProfile(jwt);
        if (reqUser == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(ExpenseConstants.MSG_INVALID_OR_EXPIRED_TOKEN);
        }

        
        UserDTO targetUser;

        targetUser = permissionHelper.getTargetUserWithPermissionCheck(targetId, reqUser, false);

        
        if (year == 0) {
            year = Year.now().getValue();
        }

        
        if (year < 2000 || year > 2100) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body("Year must be between 2000 and 2100");
        }

        
        Map<String, Object> result = expenseService.getExpenseByName(targetUser.getId(), year);

        return ResponseEntity.ok(result);

    }

    @GetMapping("/monthly")
    public ResponseEntity<?> getMonthlyExpenses(
            @RequestHeader(ExpenseConstants.AUTH_HEADER) String jwt,
            @RequestParam(value = "year", defaultValue = "0") int year,
            @RequestParam(required = false) Integer targetId,
            @RequestParam(required = false) String flowType) {

        UserDTO reqUser = IUserServiceClient.getUserProfile(jwt);
        if (reqUser == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(ExpenseConstants.MSG_INVALID_OR_EXPIRED_TOKEN);
        }

        UserDTO targetUser;

        targetUser = permissionHelper.getTargetUserWithPermissionCheck(targetId, reqUser, false);

        if (year == 0) {
            year = Year.now().getValue();
        }

        if (year < 2000 || year > 2100) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body("Year must be between 2000 and 2100");
        }

        Map<String, Object> result = expenseService.getMonthlyExpenses(targetUser.getId(), year);

        return ResponseEntity.ok(result);

    }

    @GetMapping("/trend")
    public ResponseEntity<?> getExpenseTrend(
            @RequestHeader(ExpenseConstants.AUTH_HEADER) String jwt,
            @RequestParam(value = "year", defaultValue = "0") int year,
            @RequestParam(required = false) Integer targetId,
            @RequestParam(required = false) String flowType) throws Exception {

        UserDTO reqUser = IUserServiceClient.getUserProfile(jwt);
        if (reqUser == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(ExpenseConstants.MSG_INVALID_OR_EXPIRED_TOKEN);
        }

        UserDTO targetUser;

        targetUser = permissionHelper.getTargetUserWithPermissionCheck(targetId, reqUser, false);

        if (year == 0) {
            year = Year.now().getValue();
        }
        if (year < 2000 || year > 2100) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body("Year must be between 2000 and 2100");
        }

        Map<String, Object> result = expenseService.getExpenseTrend(targetUser.getId(), year);

        return ResponseEntity.ok(result);

    }

    @GetMapping("/payment-methods")
    public ResponseEntity<?> getPaymentMethodDistribution(
            @RequestHeader(ExpenseConstants.AUTH_HEADER) String jwt,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate fromDate,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate toDate,
            @RequestParam(value = "year", defaultValue = "0") int year,
            @RequestParam(required = false) String flowType,
            @RequestParam(required = false) String type,
            @RequestParam(required = false) Integer targetId) throws Exception {

        UserDTO reqUser = IUserServiceClient.getUserProfile(jwt);

        UserDTO targetUser;

        targetUser = permissionHelper.getTargetUserWithPermissionCheck(targetId, reqUser, false);

        
        if (flowType != null && !flowType.equalsIgnoreCase("inflow") && !flowType.equalsIgnoreCase("outflow")) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body("Invalid flowType. Must be 'inflow' or 'outflow'");
        }

        
        if (type != null && !type.equalsIgnoreCase("loss") && !type.equalsIgnoreCase("gain")) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body("Invalid type. Must be 'loss' or 'gain'");
        }

        Map<String, Object> result;

        
        if (fromDate != null && toDate != null) {
            
            if (toDate.isBefore(fromDate)) {
                return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                        .body("End date cannot be before start date");
            }
            result = expenseService.getPaymentMethodDistributionByDateRange(
                    targetUser.getId(), fromDate, toDate, flowType, type);
        } else {
            
            result = expenseService.getPaymentMethodDistribution(
                    targetUser.getId(), year);
        }

        return ResponseEntity.ok(result);
    }

    
    
    @GetMapping("/payment-methods/filtered")
    public ResponseEntity<?> getPaymentMethodDistributionFiltered(
            @RequestHeader(ExpenseConstants.AUTH_HEADER) String jwt,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate fromDate,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate toDate,
            @RequestParam(required = false) String rangeType,
            @RequestParam(required = false, defaultValue = "0") int offset,
            @RequestParam(required = false) String flowType,
            @RequestParam(required = false) String type,
            @RequestParam(required = false) Integer targetId) throws Exception {

        UserDTO reqUser = IUserServiceClient.getUserProfile(jwt);
        if (reqUser == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("error", ExpenseConstants.MSG_INVALID_OR_EXPIRED_TOKEN));
        }

        UserDTO targetUser = permissionHelper.getTargetUserWithPermissionCheck(targetId, reqUser, false);

        
        if (flowType != null && !flowType.equalsIgnoreCase("inflow") && !flowType.equalsIgnoreCase("outflow")) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(Map.of("error", "Invalid flowType. Must be 'inflow' or 'outflow'"));
        }
        
        if (type != null && !type.equalsIgnoreCase("loss") && !type.equalsIgnoreCase("gain")) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(Map.of("error", "Invalid type. Must be 'loss' or 'gain'"));
        }

        Map<String, Object> result;

        if (fromDate != null && toDate != null) {
            if (toDate.isBefore(fromDate)) {
                return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                        .body(Map.of("error", "End date cannot be before start date"));
            }
            result = expenseService.getPaymentMethodDistributionByDateRange(
                    targetUser.getId(), fromDate, toDate, flowType, type);
        } else if (rangeType != null) {
            LocalDate now = LocalDate.now();
            LocalDate start;
            LocalDate end;
            switch (rangeType.toLowerCase()) {
                case "week":
                    start = now.with(DayOfWeek.MONDAY).plusWeeks(offset);
                    end = start.plusDays(6);
                    break;
                case "month":
                    start = now.withDayOfMonth(1).plusMonths(offset);
                    end = start.plusMonths(1).minusDays(1);
                    break;
                case "year":
                    start = now.withDayOfMonth(1).withMonth(1).plusYears(offset);
                    end = start.plusYears(1).minusDays(1);
                    break;
                default:
                    return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                            .body(Map.of("error", "Invalid rangeType. Use week, month, or year."));
            }
            result = expenseService.getPaymentMethodDistributionByDateRange(
                    targetUser.getId(), start, end, flowType, type);
        } else {
            return ResponseEntity.badRequest().body(
                    Map.of("error", "Provide fromDate & toDate or rangeType"));
        }

        return ResponseEntity.ok(result);
    }

    @GetMapping("/cumulative")
    public ResponseEntity<Map<String, Object>> getCumulativeExpenses(
            @RequestHeader(ExpenseConstants.AUTH_HEADER) String jwt,
            @RequestParam(value = "year", defaultValue = "0") int year,
            @RequestParam(required = false) Integer targetId) throws Exception {

        UserDTO reqUser = IUserServiceClient.getUserProfile(jwt);

        UserDTO targetUser;

        targetUser = permissionHelper.getTargetUserWithPermissionCheck(targetId, reqUser, false);

        Map<String, Object> result = expenseService.getCumulativeExpenses(targetUser.getId(), year);

        return ResponseEntity.ok(result);
    }

    @GetMapping("/name-over-time")
    public ResponseEntity<Map<String, Object>> getExpenseNameOverTime(
            @RequestHeader(ExpenseConstants.AUTH_HEADER) String jwt,
            @RequestParam(value = "year", defaultValue = "0") int year,
            @RequestParam(value = "limit", defaultValue = "5") int limit,
            @RequestParam(required = false) Integer targetId) throws Exception {

        UserDTO reqUser = IUserServiceClient.getUserProfile(jwt);

        UserDTO targetUser;

        targetUser = permissionHelper.getTargetUserWithPermissionCheck(targetId, reqUser, false);

        Map<String, Object> result = expenseService.getExpenseNameOverTime(targetUser.getId(), year, limit);

        return ResponseEntity.ok(result);

    }

    @GetMapping("/daily-spending")
    public ResponseEntity<List<Map<String, Object>>> getDailySpending(
            @RequestHeader(ExpenseConstants.AUTH_HEADER) String jwt,
            @RequestParam(required = false) Integer targetId,
            @RequestParam(required = false) Integer month,
            @RequestParam(required = false) Integer year,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate fromDate,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate toDate,
            @RequestParam(required = false) String type) throws Exception {

        UserDTO reqUser = IUserServiceClient.getUserProfile(jwt);
        UserDTO targetUser = permissionHelper.getTargetUserWithPermissionCheck(targetId, reqUser, false);

        List<Map<String, Object>> result;

        
        if (fromDate != null && toDate != null) {
            result = expenseService.getDailySpendingByDateRange(targetUser.getId(), fromDate, toDate, type);
        }
        
        else if (month != null && year != null) {
            result = expenseService.getDailySpendingByMonth(targetUser.getId(), month, year, type);
        }
        
        else {
            result = expenseService.getDailySpendingCurrentMonth(targetUser.getId(), type);
        }

        return ResponseEntity.ok(result);
    }

    @GetMapping("/current-month/totals")
    public ResponseEntity<List<Map<String, Object>>> getMonthlySpendingAndIncomeCurrentMonth(
            @RequestHeader(ExpenseConstants.AUTH_HEADER) String jwt,
            @RequestParam(required = false) Integer targetId) throws Exception {

        UserDTO reqUser = IUserServiceClient.getUserProfile(jwt);

        UserDTO targetUser;

        targetUser = permissionHelper.getTargetUserWithPermissionCheck(targetId, reqUser, false);

        List<Map<String, Object>> result = expenseService.getMonthlySpendingAndIncomeCurrentMonth(targetUser.getId());

        return ResponseEntity.ok(result);

    }

    @GetMapping("/current-month/distribution")
    public ResponseEntity<List<Map<String, Object>>> getExpenseDistributionCurrentMonth(
            @RequestHeader(ExpenseConstants.AUTH_HEADER) String jwt,
            @RequestParam(required = false) Integer targetId) throws Exception {

        UserDTO reqUser = IUserServiceClient.getUserProfile(jwt);

        UserDTO targetUser;

        targetUser = permissionHelper.getTargetUserWithPermissionCheck(targetId, reqUser, false);

        List<Map<String, Object>> result = expenseService.getExpenseDistributionCurrentMonth(targetUser.getId());

        return ResponseEntity.ok(result);

    }

    @GetMapping("/included-in-BudgetModel/{startDate}/{endDate}")
    public ResponseEntity<?> getIncludeInBudgetExpenses(
            @RequestHeader(ExpenseConstants.AUTH_HEADER) String jwt,
            @PathVariable LocalDate startDate,
            @PathVariable LocalDate endDate,
            @RequestParam(required = false) Integer targetId) throws Exception {

        if (startDate == null || endDate == null) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body("Start date and end date are required");
        }

        if (endDate.isBefore(startDate)) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body("End date cannot be before start date");
        }

        UserDTO reqUser = IUserServiceClient.getUserProfile(jwt);
        if (reqUser == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(ExpenseConstants.MSG_INVALID_OR_EXPIRED_TOKEN);
        }

        UserDTO targetUser;

        targetUser = permissionHelper.getTargetUserWithPermissionCheck(targetId, reqUser, false);

        List<Expense> expenses = expenseService.findByUserIdAndDateBetweenAndIncludeInBudgetTrue(
                startDate, endDate, targetUser.getId());

        return ResponseEntity.ok(expenses);

    }

    @GetMapping("/internal/included-in-budgets/{startDate}/{endDate}")
    public ResponseEntity<List<Expense>> getIncludeInBudgetExpensesWithBudgetService(
            @PathVariable LocalDate startDate,
            @PathVariable LocalDate endDate,
            @RequestParam Integer userId) {

        List<Expense> expenses = expenseService.getExpensesByDateRange(
                startDate, endDate, userId);

        return new ResponseEntity<>(expenses, HttpStatus.OK);

    }

    @PostMapping("/internal/get-expenses-by-ids")
    public ResponseEntity<List<Expense>> getExpensesByIdstest(@RequestParam Integer userId,
            @RequestBody Set<Integer> expenseIds) throws UserException {
        List<Expense> expenses = expenseService.getExpensesByIds(userId, expenseIds);
        return new ResponseEntity<>(expenses, HttpStatus.OK);
    }

    @GetMapping("/{budgetId}/expenses")
    public ResponseEntity<?> getExpensesForBudgetRange(
            @PathVariable Integer budgetId,
            @RequestHeader(ExpenseConstants.AUTH_HEADER) String jwt,
            @RequestParam(required = false) LocalDate startDate,
            @RequestParam(required = false) LocalDate endDate,
            @RequestParam(required = false) Integer targetId) throws Exception {

        if (budgetId == null || budgetId <= 0) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body("Invalid BudgetModel ID");
        }

        if (startDate != null && endDate != null && endDate.isBefore(startDate)) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body("End date cannot be before start date");
        }

        UserDTO reqUser = IUserServiceClient.getUserProfile(jwt);
        if (reqUser == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(ExpenseConstants.MSG_INVALID_OR_EXPIRED_TOKEN);
        }

        UserDTO targetUser;

        targetUser = permissionHelper.getTargetUserWithPermissionCheck(targetId, reqUser, false);

        List<Expense> expenses = expenseService.getExpensesInBudgetRangeWithIncludeFlag(
                startDate,
                endDate,
                budgetId,
                targetUser.getId());

        return ResponseEntity.ok(expenses);

    }

    @GetMapping("/cashflow")
    public ResponseEntity<?> getCashflowExpenses(
            @RequestParam(required = false) String range,
            @RequestParam(required = false, defaultValue = "0") Integer offset,
            @RequestParam(required = false) String flowType,
            @RequestParam(required = false) String category,
            @RequestParam(required = false) String type,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate,
            @RequestParam(required = false, defaultValue = "false") Boolean groupBy,
            @RequestParam(required = false) String search,
            @RequestParam(required = false) Integer targetId,
            @RequestHeader(ExpenseConstants.AUTH_HEADER) String jwt) throws Exception {

        UserDTO reqUser = IUserServiceClient.getUserProfile(jwt);
        UserDTO targetUser = permissionHelper.getTargetUserWithPermissionCheck(targetId, reqUser, false);

        
        if (type != null && !type.equalsIgnoreCase("loss") && !type.equalsIgnoreCase("gain")) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body("Invalid type parameter. Must be 'loss' or 'gain'.");
        }

        LocalDate effectiveStart;
        LocalDate effectiveEnd;

        
        if (startDate != null && endDate != null) {
            if (endDate.isBefore(startDate)) {
                return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                        .body("endDate cannot be before startDate");
            }
            effectiveStart = startDate;
            effectiveEnd = endDate;
        } else if ((startDate != null && endDate == null) || (startDate == null && endDate != null)) {
            
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body("Provide both startDate and endDate, or omit both and use range parameter");
        } else {
            
            if (range == null || range.isBlank()) {
                return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                        .body("Provide either startDate & endDate or a range parameter (week|month|year)");
            }
            LocalDate now = LocalDate.now();
            switch (range.toLowerCase()) {
                case "week":
                    effectiveStart = now.with(DayOfWeek.MONDAY).plusWeeks(offset);
                    effectiveEnd = effectiveStart.plusDays(6);
                    break;
                case "month":
                    effectiveStart = now.withDayOfMonth(1).plusMonths(offset);
                    effectiveEnd = effectiveStart.plusMonths(1).minusDays(1);
                    break;
                case "year":
                    effectiveStart = now.withDayOfMonth(1).withMonth(1).plusYears(offset);
                    effectiveEnd = effectiveStart.plusYears(1).minusDays(1);
                    break;
                default:
                    return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                            .body("Invalid range parameter. Must be one of week, month, year");
            }
        }

        List<Expense> expenses = expenseService.getExpensesWithinRange(
                targetUser.getId(),
                effectiveStart,
                effectiveEnd,
                flowType);

        
        if (category != null && !category.isEmpty()) {
            expenses = expenses.stream()
                    .filter(expense -> {
                        if (expense.getExpense() == null || expense.getExpense().getExpenseName() == null) {
                            return false;
                        }
                        String expenseName = expense.getExpense().getExpenseName();
                        return expenseName.toLowerCase().contains(category.toLowerCase());
                    })
                    .collect(Collectors.toList());
        }

        
        if (type != null) {
            expenses = expenses.stream()
                    .filter(expense -> {
                        if (expense.getExpense() == null || expense.getExpense().getType() == null) {
                            return false;
                        }
                        return expense.getExpense().getType().equalsIgnoreCase(type);
                    })
                    .collect(Collectors.toList());
        }

        
        com.jaya.dto.UserSettingsDTO userSettings = userSettingsService.getUserSettings(targetUser.getId());
        Boolean maskSensitiveData = userSettings != null ? userSettings.getMaskSensitiveData() : false;

        
        
        Map<Integer, ExpenseCategory> categoryMap = expenseMapper.fetchCategoryMapForUser(targetUser.getId());
        Map<String, ExpensePaymentMethod> paymentMethodMap = expenseMapper.fetchPaymentMethodMapForUser(targetUser.getId());

        
        List<ExpenseDTO> expenseDTOs = expenses.stream()
                .map(expense -> expenseMapper.toDTO(expense, maskSensitiveData, categoryMap, paymentMethodMap))
                .collect(Collectors.toList());

        List<ExpenseDTO> filteredExpenseDTOs = cashflowAggregationService.filterExpensesBySearchTerm(expenseDTOs,
                search);

        if (Boolean.TRUE.equals(groupBy)) {
            
            Map<String, List<ExpenseDTO>> grouped = filteredExpenseDTOs.stream()
                    .collect(Collectors.groupingBy(e -> {
                        if (e.getExpense() == null || e.getExpense().getExpenseName() == null
                                || e.getExpense().getExpenseName().isBlank()) {
                            return "unknown";
                        }
                        return e.getExpense().getExpenseName();
                    }));

            
            Map<String, Double> expenseNameTotals = new LinkedHashMap<>();
            grouped.forEach((expenseName, list) -> {
                double total = list.stream()
                        .filter(exp -> exp.getExpense() != null)
                        .mapToDouble(exp -> exp.getExpense().getAmountAsDouble())
                        .sum();
                expenseNameTotals.put(expenseName, total);
            });
            double grandTotal = expenseNameTotals.values().stream().mapToDouble(Double::doubleValue).sum();

            Map<String, Object> summary = new LinkedHashMap<>();
            summary.put("totalAmount", grandTotal);
            Map<String, Object> dateRange = new LinkedHashMap<>();
            dateRange.put("fromDate", effectiveStart.toString());
            dateRange.put("toDate", effectiveEnd.toString());
            dateRange.put("flowType", flowType);
            summary.put("dateRange", dateRange);
            summary.put("totalExpenseNames", expenseNameTotals.size());
            summary.put("totalExpenses", filteredExpenseDTOs.size());
            summary.put("expenseNameTotals", expenseNameTotals);
            summary.put("totalPaymentMethods", expenseNameTotals.size());
            summary.put("paymentMethodTotals", expenseNameTotals);

            Map<String, Object> response = new LinkedHashMap<>();
            response.put("summary", summary);

            grouped.forEach((expenseName, list) -> {
                Map<String, Object> groupBlock = new LinkedHashMap<>();
                groupBlock.put("expenseCount", list.size());
                groupBlock.put("totalAmount", expenseNameTotals.getOrDefault(expenseName, 0.0));
                groupBlock.put("expenseName", expenseName);
                groupBlock.put("paymentMethod", expenseName);

                Set<String> paymentMethods = list.stream()
                        .map(e -> e.getExpense() != null ? e.getExpense().getPaymentMethod() : null)
                        .filter(Objects::nonNull)
                        .collect(Collectors.toCollection(LinkedHashSet::new));
                groupBlock.put("paymentMethods", paymentMethods);

                groupBlock.put("expenses", list);
                response.put(expenseName, groupBlock);
            });

            return ResponseEntity.ok(response);
        }

        CashflowDashboardResponse dashboardResponse = cashflowAggregationService.buildDashboardResponse(
                filteredExpenseDTOs,
                range,
                offset,
                effectiveStart,
                effectiveEnd,
                flowType,
                search);

        return ResponseEntity.ok(dashboardResponse);
    }

    @GetMapping("/range/offset")
    public ResponseEntity<?> getExpensesByRangeOffset(
            @RequestHeader(ExpenseConstants.AUTH_HEADER) String jwt,
            @RequestParam String rangeType,
            @RequestParam(defaultValue = "0") int offset,
            @RequestParam(required = false) String flowType,
            @RequestParam(required = false) Integer targetId) {

        return helper.executeWithErrorHandling(() -> {
            ResponseEntity<Map<String, Object>> rangeValidation = helper.validateRangeType(rangeType);
            if (rangeValidation != null) {
                return rangeValidation.getBody();
            }

            ResponseEntity<?> contextResponse = helper.setupRequestContext(jwt, targetId,
                    "Retrieved expenses for %s (offset: %d)%s", rangeType, offset,
                    flowType != null ? " with flow type: " + flowType : "");

            if (!(contextResponse.getBody() instanceof ExpenseServiceHelper.RequestContext)) {
                return contextResponse.getBody();
            }

            ExpenseServiceHelper.RequestContext context = (ExpenseServiceHelper.RequestContext) contextResponse
                    .getBody();
            Map<String, LocalDate> dateRange = helper.calculateDateRange(rangeType, offset);

            List<Expense> expenses = expenseService.getExpensesWithinRange(
                    context.getTargetUser().getId(),
                    dateRange.get("startDate"),
                    dateRange.get("endDate"),
                    flowType);

            return expenses;
        }, "retrieving expenses by range offset");
    }

    @GetMapping("/by-category/{categoryId}")
    public ResponseEntity<?> getExpensesByCategoryId(
            @PathVariable Integer categoryId,
            @RequestHeader(ExpenseConstants.AUTH_HEADER) String jwt,
            @RequestParam(required = false) Integer targetId) throws Exception {

        
        UserDTO reqUser = IUserServiceClient.getUserProfile(jwt);
        if (reqUser == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(ExpenseConstants.MSG_INVALID_OR_EXPIRED_TOKEN);
        }

        
        UserDTO targetUser;

        targetUser = permissionHelper.getTargetUserWithPermissionCheck(targetId, reqUser, false);
        
        List<Expense> expenses = expenseService.getExpensesByCategoryId(categoryId, targetUser.getId());

        
        if (expenses.isEmpty()) {
            return ResponseEntity.noContent().build();
        }

        return ResponseEntity.ok(expenses);
    }

    @GetMapping("/all-by-categories/detailed")
    public ResponseEntity<?> getAllExpensesByCategoriesDetailed(
            @RequestHeader(ExpenseConstants.AUTH_HEADER) String jwt,
            @RequestParam(required = false) Integer targetId) throws Exception {

        UserDTO reqUser = IUserServiceClient.getUserProfile(jwt);
        if (reqUser == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(ExpenseConstants.MSG_INVALID_OR_EXPIRED_TOKEN);
        }

        
        UserDTO targetUser;

        targetUser = permissionHelper.getTargetUserWithPermissionCheck(targetId, reqUser, false);

        
        Map<ExpenseCategory, List<Expense>> categoryExpensesMap = expenseService
                .getAllExpensesByCategories(targetUser.getId());

        if (categoryExpensesMap.isEmpty()) {
            return ResponseEntity.noContent().build();
        }

        
        Map<String, Object> response = new HashMap<>();

        
        int totalCategories = categoryExpensesMap.size();
        int totalExpenses = 0;
        double totalAmount = 0.0;
        Map<String, Double> categoryTotals = new HashMap<>();

        for (Map.Entry<ExpenseCategory, List<Expense>> entry : categoryExpensesMap.entrySet()) {
            ExpenseCategory category = entry.getKey();
            List<Expense> expenses = entry.getValue();
            totalExpenses += expenses.size();

            
            double categoryTotal = 0.0;
            for (Expense expense : expenses) {
                if (expense.getExpense() != null) {
                    categoryTotal += expense.getExpense().getAmount();
                    totalAmount += expense.getExpense().getAmount();
                }
            }
            categoryTotals.put(category.getName(), categoryTotal);

            
            Map<String, Object> categoryDetails = new HashMap<>();
            categoryDetails.put("id", category.getId());
            categoryDetails.put("name", category.getName());
            categoryDetails.put("description", category.getDescription());
            categoryDetails.put("isGlobal", category.isGlobal());

            
            if (category.getColor() != null) {
                categoryDetails.put("color", category.getColor());
            }
            if (category.getIcon() != null) {
                categoryDetails.put("icon", category.getIcon());
            }

            
            categoryDetails.put("userIds", category.getUserIds());
            categoryDetails.put("editUserIds", category.getEditUserIds());

            
            categoryDetails.put("expenseIds", category.getExpenseIds());

            
            List<Map<String, Object>> formattedExpenses = new ArrayList<>();
            for (Expense expense : expenses) {
                Map<String, Object> expenseMap = new HashMap<>();
                expenseMap.put("id", expense.getId());
                expenseMap.put("date", expense.getDate());

                if (expense.getExpense() != null) {
                    ExpenseDetails details = expense.getExpense();
                    Map<String, Object> detailsMap = new HashMap<>();
                    detailsMap.put("id", details.getId());
                    detailsMap.put("expenseName", details.getExpenseName());
                    detailsMap.put("amount", details.getAmount());
                    detailsMap.put("type", details.getType());
                    detailsMap.put("paymentMethod", details.getPaymentMethod());
                    detailsMap.put("netAmount", details.getNetAmount());
                    detailsMap.put("comments", details.getComments());
                    detailsMap.put("creditDue", details.getCreditDue());

                    expenseMap.put("details", detailsMap);
                }

                formattedExpenses.add(expenseMap);
            }

            categoryDetails.put("expenses", formattedExpenses);
            categoryDetails.put("totalAmount", categoryTotal);
            categoryDetails.put("expenseCount", expenses.size());

            
            response.put(category.getName(), categoryDetails);
        }

        
        Map<String, Object> summary = new HashMap<>();
        summary.put("totalCategories", totalCategories);
        summary.put("totalExpenses", totalExpenses);
        summary.put("totalAmount", totalAmount);
        summary.put("categoryTotals", categoryTotals);
        response.put("summary", summary);

        
        Map<String, Object> metadata = new HashMap<>();
        metadata.put("userId", targetUser.getId());
        metadata.put("username", targetUser.getFirstName() + " " + targetUser.getLastName());
        metadata.put("generatedAt", LocalDateTime.now());
        response.put("metadata", metadata);

        return ResponseEntity.ok(response);

    }

    @GetMapping("/all-by-categories/detailed/filtered")
    public ResponseEntity<Map<String, Object>> getAllExpensesByCategoriesDetailedFiltered(
            @RequestHeader(ExpenseConstants.AUTH_HEADER) String jwt,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate fromDate,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate toDate,
            @RequestParam(required = false) String rangeType,
            @RequestParam(required = false, defaultValue = "0") int offset,
            @RequestParam(required = false) String flowType,
            @RequestParam(required = false) Integer targetId) throws Exception {

        UserDTO reqUser = IUserServiceClient.getUserProfile(jwt);
        if (reqUser == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("error", ExpenseConstants.MSG_INVALID_OR_EXPIRED_TOKEN));
        }

        UserDTO targetUser;

        targetUser = permissionHelper.getTargetUserWithPermissionCheck(targetId, reqUser, false);

        Map<String, Object> response;
        if (fromDate != null && toDate != null) {
            response = expenseService.getFilteredExpensesByDateRange(targetUser.getId(), fromDate, toDate, flowType);
        } else if (rangeType != null) {
            response = expenseService.getFilteredExpensesByCategories(targetUser.getId(), rangeType, offset, flowType);
        } else {
            return ResponseEntity.badRequest().body(Map.of("error",
                    "Either provide fromDate and toDate, or provide rangeType"));
        }

        return ResponseEntity.ok(response);

    }

    @GetMapping("/all-by-payment-method/detailed/filtered")
    public ResponseEntity<Map<String, Object>> getAllExpensesByPaymentMethodDetailedFiltered(
            @RequestHeader(ExpenseConstants.AUTH_HEADER) String jwt,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate fromDate,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate toDate,
            @RequestParam(required = false) String rangeType,
            @RequestParam(required = false, defaultValue = "0") int offset,
            @RequestParam(required = false) String flowType,
            @RequestParam(required = false) Integer targetId) throws Exception {

        UserDTO reqUser = IUserServiceClient.getUserProfile(jwt);
        if (reqUser == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("error", ExpenseConstants.MSG_INVALID_OR_EXPIRED_TOKEN));
        }

        UserDTO targetUser;

        targetUser = permissionHelper.getTargetUserWithPermissionCheck(targetId, reqUser, false);

        Map<String, Object> response;
        if (fromDate != null && toDate != null) {
            response = expenseService.getFilteredExpensesByPaymentMethod(targetUser.getId(), fromDate, toDate,
                    flowType);
        } else if (rangeType != null) {
            response = expenseService.getFilteredExpensesByPaymentMethod(targetUser.getId(), rangeType, offset,
                    flowType);
        } else {
            return ResponseEntity.badRequest().body(Map.of("error",
                    "Either provide fromDate and toDate, or provide rangeType"));
        }

        return ResponseEntity.ok(response);

    }

    @GetMapping("/internal/get-by-id")
    public ResponseEntity<Expense> findByUserIdandExpenseeID(@RequestParam Integer userId,
            @RequestParam Integer expenseId) {

        Expense expense = expenseService.getExpenseById(expenseId, userId);
        return ResponseEntity.ok(expense);

    }

    @PostMapping("/internal/save-single")
    public ResponseEntity<Expense> saveTheExpense(@RequestBody Expense expense) {
        Expense savedExpense = expenseService.save(expense);

        return new ResponseEntity<>(savedExpense, HttpStatus.OK);
    }

    @PostMapping("/internal/add-expense-with-bill-service")
    public ExpenseDTO addExpenseWithBillService(@RequestBody ExpenseDTO expenseDTO, @RequestParam Integer userId)
            throws Exception {
        return expenseService.addExpense(expenseDTO, userId);
    }

    @PostMapping("/internal/update-expense-with-bill-service")
    public Expense updateExpenseWithBillService(@RequestParam Integer expenseId, @RequestBody Expense expense,
            @RequestParam Integer userId) throws Exception {

        return expenseService.updateExpenseWithBillService(expenseId, expense, userId);
    }

    @DeleteMapping("/internal/delete-expenses-with-bill-service")
    public void deleteExpenseWithBillService(@RequestParam List<Integer> expenseIds, @RequestParam Integer userId)
            throws Exception {
        expenseService.deleteExpensesByIdsWithBillService(expenseIds, userId);
    }

    @GetMapping("/internal/get-all-expenses-with-bill-service")
    public List<Expense> getAllExpense(@RequestParam Integer userId) {
        return expenseService.getAllExpenses(userId);
    }

    @GetMapping("/internal/get-all-expenses-sort-with-bill-service")
    public List<Expense> getAllExpensesWithSort(@RequestParam Integer userId, @RequestParam String sort) {
        return expenseService.getAllExpenses(userId, sort);
    }

    



    @GetMapping("/reports/history")
    public ResponseEntity<List<ReportHistory>> getReportHistory(
            @RequestHeader(ExpenseConstants.AUTH_HEADER) String jwt,
            @RequestParam(required = false) Integer targetId) throws Exception {

        UserDTO targetUser = getTargetUserWithPermission(jwt, targetId, false);
        List<ReportHistory> history = reportHistoryService.getReportHistoryByUser(targetUser);
        return ResponseEntity.ok(history);
    }

    @GetMapping("/reports/history/status/{status}")
    public ResponseEntity<List<ReportHistory>> getReportHistoryByStatus(
            @PathVariable String status,
            @RequestHeader(ExpenseConstants.AUTH_HEADER) String jwt,
            @RequestParam(required = false) Integer targetId) throws Exception {

        UserDTO targetUser = getTargetUserWithPermission(jwt, targetId, false);
        List<ReportHistory> history = reportHistoryService.getReportHistoryByStatus(targetUser, status.toUpperCase());
        return ResponseEntity.ok(history);
    }

    @GetMapping("/reports/history/recent")
    public ResponseEntity<List<ReportHistory>> getRecentReportHistory(
            @RequestHeader(ExpenseConstants.AUTH_HEADER) String jwt,
            @RequestParam(required = false) Integer targetId) throws Exception {

        UserDTO targetUser = getTargetUserWithPermission(jwt, targetId, false);
        List<ReportHistory> history = reportHistoryService.getRecentReportHistory(targetUser);
        return ResponseEntity.ok(history);
    }

    @GetMapping("/reports/history/stats")
    public ResponseEntity<Map<String, Object>> getReportStatistics(
            @RequestHeader(ExpenseConstants.AUTH_HEADER) String jwt,
            @RequestParam(required = false) Integer targetId) throws Exception {

        UserDTO targetUser = getTargetUserWithPermission(jwt, targetId, false);
        Map<String, Object> stats = reportHistoryService.getReportStatistics(targetUser);
        return ResponseEntity.ok(stats);
    }

    @GetMapping("/reports/history/range")
    public ResponseEntity<List<ReportHistory>> getReportHistoryByDateRange(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime startDate,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime endDate,
            @RequestHeader(ExpenseConstants.AUTH_HEADER) String jwt,
            @RequestParam(required = false) Integer targetId) throws Exception {

        UserDTO targetUser = getTargetUserWithPermission(jwt, targetId, false);
        List<ReportHistory> history = reportHistoryService.getReportHistoryByDateRange(targetUser, startDate, endDate);
        return ResponseEntity.ok(history);
    }

    // ==========================================================================
    // Consolidated endpoints. These delegate to the existing handler methods so
    // no business logic is duplicated. The superseded handlers are kept and are
    // marked @Deprecated.
    // ==========================================================================

    @PostMapping("/reports/email")
    public ResponseEntity<?> sendReportEmail(
            @RequestBody Map<String, Object> body,
            @RequestHeader(ExpenseConstants.AUTH_HEADER) String jwt) throws Exception {

        if (body == null) {
            return ResponseEntity.badRequest().body("Request body is required");
        }
        String scope = asString(body.get("scope"));
        if (scope == null) {
            return ResponseEntity.badRequest().body("'scope' is required");
        }

        @SuppressWarnings("unchecked")
        Map<String, Object> filters = (body.get("filters") instanceof Map)
                ? (Map<String, Object>) body.get("filters")
                : new HashMap<>();

        Integer targetId = asInteger(filters.get("targetId"));
        String email = firstNonBlank(asString(filters.get("email")), asString(filters.get("toEmail")));

        switch (scope) {
            case "excel":
                if (email == null) return missing("email");
                return sendExcelReport(email, jwt, targetId);
            case "current-month":
                if (email == null) return missing("email");
                return sendCurrentMonthExpensesEmail(email, jwt, targetId);
            case "last-month":
                if (email == null) return missing("email");
                return sendLastMonthExpensesEmail(email, jwt, targetId);
            case "by-month": {
                if (email == null) return missing("email");
                Integer month = asInteger(filters.get("month"));
                Integer year = asInteger(filters.get("year"));
                if (month == null || year == null) return missing("month/year");
                return sendExpensesByMonthAndYearEmail(month, year, jwt, email, targetId);
            }
            case "all":
                if (email == null) return missing("email");
                return sendAllExpensesEmail(email, jwt, targetId);
            case "type-payment": {
                if (email == null) return missing("email");
                String type = asString(filters.get("type"));
                String paymentMethod = asString(filters.get("paymentMethod"));
                if (type == null || paymentMethod == null) return missing("type/paymentMethod");
                return sendExpensesByTypeAndPaymentMethodEmail(type, paymentMethod, email, jwt, targetId);
            }
            case "date-range": {
                if (email == null) return missing("email");
                LocalDate from = asDate(filters.get("from"));
                LocalDate to = asDate(filters.get("to"));
                if (from == null || to == null) return missing("from/to");
                return sendExpensesByDateRangeEmail(from, to, jwt, email, targetId);
            }
            case "gain":
                if (email == null) return missing("email");
                return sendGainExpensesEmail(email, jwt, targetId);
            case "loss":
                if (email == null) return missing("email");
                return sendLossExpensesEmail(email, jwt, targetId);
            case "today":
                if (email == null) return missing("email");
                return sendExpensesForTodayEmail(email, jwt, targetId);
            case "payment-method": {
                if (email == null) return missing("email");
                String paymentMethod = asString(filters.get("paymentMethod"));
                if (paymentMethod == null) return missing("paymentMethod");
                return sendExpensesByPaymentMethodEmail(paymentMethod, jwt, email, targetId);
            }
            case "amount-range": {
                if (email == null) return missing("email");
                Double min = asDouble(getFromRange(filters, "min"));
                Double max = asDouble(getFromRange(filters, "max"));
                if (min == null || max == null) return missing("amountRange.min/amountRange.max");
                return sendExpenseDetailsByAmountRangeEmail(min, max, email, jwt, targetId);
            }
            case "search": {
                if (email == null) return missing("email");
                String expenseName = firstNonBlank(asString(filters.get("expenseName")),
                        asString(filters.get("keyword")));
                if (expenseName == null) return missing("expenseName/keyword");
                return sendSearchExpensesByEmail(expenseName, email, jwt, targetId);
            }
            case "monthly-summary": {
                if (email == null) return missing("email");
                Integer month = asInteger(filters.get("month"));
                Integer year = asInteger(filters.get("year"));
                if (month == null || year == null) return missing("month/year");
                return sendMonthlySummaryByEmail(year, month, email, jwt, targetId);
            }
            case "payment-method-summary":
                if (email == null) return missing("email");
                return sendPaymentMethodSummaryByEmail(email, jwt, targetId);
            case "yearly-summary": {
                if (email == null) return missing("email");
                Integer year = asInteger(filters.get("year"));
                if (year == null) return missing("year");
                return sendYearlySummaryByEmail(year, email, jwt, targetId);
            }
            case "between-dates": {
                if (email == null) return missing("email");
                Integer startYear = asInteger(filters.get("startYear"));
                Integer startMonth = asInteger(filters.get("startMonth"));
                Integer endYear = asInteger(filters.get("endYear"));
                Integer endMonth = asInteger(filters.get("endMonth"));
                if (startYear == null || startMonth == null || endYear == null || endMonth == null) {
                    return missing("startYear/startMonth/endYear/endMonth");
                }
                return sendSummaryBetweenDatesByEmail(startYear, startMonth, endYear, endMonth, email, jwt, targetId);
            }
            case "yesterday":
                if (email == null) return missing("email");
                return sendYesterdayExpensesEmail(email, jwt, targetId);
            case "date": {
                if (email == null) return missing("email");
                String date = asString(filters.get("date"));
                if (date == null) return missing("date");
                return sendDateExpensesEmail(date, email, jwt, targetId);
            }
            case "last-week":
                if (email == null) return missing("email");
                return sendLastWeekExpensesEmail(email, jwt, targetId);
            case "monthly-report":
                return ResponseEntity.badRequest().body(
                        "scope 'monthly-report' is not supported here; use POST /api/expenses/send-monthly-report with a ReportRequest body");
            default:
                return ResponseEntity.badRequest().body("Unknown scope: " + scope);
        }
    }

    @GetMapping("/totals")
    public ResponseEntity<?> getTotals(
            @RequestParam(required = false) String period,
            @RequestParam(required = false) String groupBy,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to,
            @RequestParam(required = false) Integer month,
            @RequestParam(required = false) Integer year,
            @RequestHeader(ExpenseConstants.AUTH_HEADER) String jwt,
            @RequestParam(required = false) Integer targetId) throws Exception {

        String grp = (groupBy == null || groupBy.isBlank()) ? "none" : groupBy;
        String per = (period == null || period.isBlank()) ? "none" : period;

        switch (grp) {
            case "category":
                return getTotalByCategory(jwt, targetId);
            case "date":
                return getTotalByDate(jwt, targetId);
            case "paymentMethod":
                switch (per) {
                    case "current-month":
                        return getPaymentWiseTotalForCurrentMonth(jwt, targetId);
                    case "last-month":
                        return getPaymentWiseTotalForLastMonth(jwt, targetId);
                    case "month":
                        if (month == null || year == null) return missing("month/year");
                        return getPaymentWiseTotalForMonth(month, year, jwt, targetId);
                    case "range":
                        if (from == null || to == null) return missing("from/to");
                        return getPaymentWiseTotalForDateRange(from.toString(), to.toString(), jwt, targetId);
                    default:
                        return ResponseEntity.badRequest()
                                .body("Unsupported period '" + per + "' for groupBy=paymentMethod");
                }
            case "expensePaymentMethod":
                switch (per) {
                    case "month":
                        if (month == null || year == null) return missing("month/year");
                        return getTotalByExpenseNameAndPaymentMethodForMonth(month, year, jwt, targetId);
                    case "range":
                        if (from == null || to == null) return missing("from/to");
                        return getTotalByExpenseNameAndPaymentMethodForDateRange(from.toString(), to.toString(), jwt,
                                targetId);
                    case "none":
                        return getTotalExpensesGroupedByPaymentMethod(jwt, targetId);
                    default:
                        return ResponseEntity.badRequest()
                                .body("Unsupported period '" + per + "' for groupBy=expensePaymentMethod");
                }
            case "none":
                switch (per) {
                    case "today":
                        return getTotalForToday(jwt, targetId);
                    case "current-month":
                        return getTotalForCurrentMonth(jwt, targetId);
                    case "month":
                        if (month == null || year == null) return missing("month/year");
                        return getTotalByMonthAndYear(month, year, jwt, targetId);
                    case "range":
                        if (from == null || to == null) return missing("from/to");
                        return getTotalByDateRange(from, to, jwt, targetId);
                    default:
                        return ResponseEntity.badRequest().body("Unsupported period '" + per + "' for groupBy=none");
                }
            default:
                return ResponseEntity.badRequest().body("Unknown groupBy: " + grp);
        }
    }

    @GetMapping
    public ResponseEntity<?> listExpensesByRange(
            @RequestParam(required = false) String range,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to,
            @RequestParam(required = false) Integer month,
            @RequestParam(required = false) Integer year,
            @RequestParam(required = false) String date,
            @RequestParam(required = false) Integer startYear,
            @RequestParam(required = false) Integer startMonth,
            @RequestParam(required = false) Integer endYear,
            @RequestParam(required = false) Integer endMonth,
            @RequestParam(defaultValue = "desc") String sort,
            @RequestHeader(ExpenseConstants.AUTH_HEADER) String jwt,
            @RequestParam(required = false) Integer targetId) throws Exception {

        String r = (range == null || range.isBlank()) ? "" : range;
        switch (r) {
            case "today":
                return getExpensesForToday(jwt, targetId);
            case "yesterday":
                return getYesterdayExpenses(jwt, targetId);
            case "current-week":
                return ResponseEntity.ok(getCurrentWeekExpenses(jwt));
            case "last-week":
                return ResponseEntity.ok(getLastWeekExpenses(jwt));
            case "current-month":
                return getExpensesForCurrentMonth(jwt, targetId);
            case "last-month":
                return getExpensesForLastMonth(jwt, targetId);
            case "month":
                if (month == null || year == null) return missing("month/year");
                return getExpensesByMonthAndYear(month, year, jwt, targetId);
            case "date":
                if (date == null || date.isBlank()) return missing("date");
                return getParticularDateExpenses(date, jwt, targetId);
            case "custom":
                if (from == null || to == null) return missing("from/to");
                return getExpensesByDateRange(from, to, jwt, targetId);
            case "between-dates":
                if (startYear == null || startMonth == null || endYear == null || endMonth == null) {
                    return missing("startYear/startMonth/endYear/endMonth");
                }
                return getSummaryBetweenDates(startYear, startMonth, endYear, endMonth, jwt, targetId);
            case "":
                return getAllExpenses(jwt, sort, targetId);
            default:
                return ResponseEntity.badRequest().body("Unknown range: " + r);
        }
    }

    @GetMapping("/top")
    public ResponseEntity<?> getTop(
            @RequestParam(required = false) String metric,
            @RequestParam(defaultValue = "10") int n,
            @RequestParam(defaultValue = "false") boolean unique,
            @RequestHeader(ExpenseConstants.AUTH_HEADER) String jwt,
            @RequestParam(required = false) Integer targetId) throws Exception {

        String m = (metric == null || metric.isBlank()) ? "amount" : metric;
        switch (m) {
            case "amount":
                return getTopNExpenses(n, jwt, targetId);
            case "gain":
                if (unique) return getTopGains(n, jwt, targetId);
                return getTopGains(jwt, targetId);
            case "loss":
                if (unique) return getTopLosses(n, jwt, targetId);
                return getTopLosses(jwt, targetId);
            case "paymentMethod":
                return getTopPaymentMethods(jwt, targetId);
            case "name":
                return getTopExpenseNames(n, jwt, targetId);
            default:
                return ResponseEntity.badRequest().body("Unknown metric: " + m);
        }
    }

    private ResponseEntity<String> missing(String field) {
        return ResponseEntity.badRequest().body("Missing required field(s): " + field);
    }

    private String asString(Object value) {
        if (value == null) {
            return null;
        }
        String s = String.valueOf(value).trim();
        return s.isEmpty() ? null : s;
    }

    private String firstNonBlank(String a, String b) {
        if (a != null && !a.isBlank()) {
            return a;
        }
        if (b != null && !b.isBlank()) {
            return b;
        }
        return null;
    }

    private Integer asInteger(Object value) {
        if (value == null) {
            return null;
        }
        if (value instanceof Number) {
            return ((Number) value).intValue();
        }
        try {
            return Integer.parseInt(String.valueOf(value).trim());
        } catch (NumberFormatException e) {
            return null;
        }
    }

    private Double asDouble(Object value) {
        if (value == null) {
            return null;
        }
        if (value instanceof Number) {
            return ((Number) value).doubleValue();
        }
        try {
            return Double.parseDouble(String.valueOf(value).trim());
        } catch (NumberFormatException e) {
            return null;
        }
    }

    private LocalDate asDate(Object value) {
        String s = asString(value);
        if (s == null) {
            return null;
        }
        try {
            return LocalDate.parse(s);
        } catch (DateTimeParseException e) {
            return null;
        }
    }

    private Object getFromRange(Map<String, Object> filters, String key) {
        Object range = filters.get("amountRange");
        if (range instanceof Map) {
            return ((Map<?, ?>) range).get(key);
        }
        return filters.get("min".equals(key) ? "minAmount" : "maxAmount");
    }
}



