package com.jaya.controller;

import com.jaya.dto.BudgetReport;
import com.jaya.dto.BudgetSearchDTO;
import com.jaya.dto.ExpenseDTO;
import com.jaya.models.Budget;
import com.jaya.common.dto.UserDTO;
import com.jaya.client.BudgetFriendshipClient;
import com.jaya.service.BudgetService;
import com.jaya.dto.ProgressStatus;
import com.jaya.service.BudgetBulkImportService;
import com.jaya.service.excel.BudgetExcelParser;
import com.jaya.util.BulkProgressTracker;
import org.springframework.http.MediaType;
import org.springframework.web.multipart.MultipartFile;
import com.jaya.common.service.client.IUserServiceClient;
import com.jaya.kafka.service.UnifiedActivityService;
import jakarta.validation.Valid;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/budgets")
@Slf4j
public class BudgetController {

    /**
     * Aggregate totals across the caller's budgets (count, allocated, spent, remaining).
     * Literal path, so it is matched before {@code /{budgetId}}.
     */
    @GetMapping("/overview")
    public ResponseEntity<?> getBudgetOverview(@RequestHeader("Authorization") String jwt) throws Exception {
        UserDTO reqUser = authenticate(jwt);
        List<Budget> budgets = budgetService.getAllBudgetForUser(reqUser.getId());
        double allocated = 0;
        double remaining = 0;
        for (Budget b : budgets) {
            allocated += b.getAmount();
            remaining += b.getRemainingAmount();
        }
        return ResponseEntity.ok(Map.of(
                "count", budgets.size(),
                "totalAllocated", allocated,
                "totalSpent", allocated - remaining,
                "totalRemaining", remaining));
    }

    @Autowired
    private BudgetService budgetService;

    @Autowired
    private IUserServiceClient userService;

    @Autowired
    private UnifiedActivityService unifiedActivityService;

    @Autowired
    private BudgetFriendshipClient friendshipService;

    @Autowired
    private BudgetExcelParser budgetExcelParser;

    @Autowired
    private BudgetBulkImportService budgetBulkImportService;

    @Autowired
    private BulkProgressTracker bulkProgressTracker;

    private UserDTO getTargetUserWithPermissionCheck(Integer targetId, UserDTO reqUser, boolean needWriteAccess)
            throws Exception {
        if (targetId == null)
            return reqUser;
        UserDTO targetUser = userService.getUserById(targetId);
        if (targetUser == null) {
            throw new com.jaya.exceptions.UserNotFoundException("Target user not found");
        }
        boolean hasAccess = needWriteAccess
                ? friendshipService.canUserModifyExpenses(targetId, reqUser.getId())
                : friendshipService.canUserAccessExpenses(targetId, reqUser.getId());
        if (!hasAccess) {
            String action = needWriteAccess ? "modify" : "access";
            throw new com.jaya.exceptions.AccessDeniedException(
                    "You don't have permission to " + action + " this user's expenses");
        }
        return targetUser;
    }

    private UserDTO authenticate(String jwt) {
        UserDTO reqUser = userService.getUserProfile(jwt);
        if (reqUser == null) {
            throw new com.jaya.exceptions.UnauthorizedException("Invalid or expired token");
        }
        return reqUser;
    }

    @PostMapping("")
    public ResponseEntity<?> createBudget(
            @RequestBody @Valid Budget budget,
            @RequestHeader("Authorization") String jwt,
            @RequestParam(required = false) Integer targetId) throws Exception {
        UserDTO reqUser = authenticate(jwt);
        UserDTO targetUser = getTargetUserWithPermissionCheck(targetId, reqUser, true);
        Budget createdBudget;
        if (targetId != null && !targetId.equals(reqUser.getId())) {
            createdBudget = budgetService.createBudgetForFriend(budget, reqUser.getId(), targetId);
        } else {
            createdBudget = budgetService.createBudget(budget, reqUser.getId());
        }

        try {
            unifiedActivityService.sendBudgetCreatedEvent(createdBudget, reqUser, targetUser);
        } catch (NoSuchMethodError | Exception e) {
            log.warn("Failed to send budget created event (classpath conflict in monolithic mode?): {}", e.getMessage());
        }

        return ResponseEntity.status(HttpStatus.CREATED).body(createdBudget);
    }

    @PostMapping(value = "/import/excel", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<?> importBudgetsFromExcel(
            @RequestParam("file") MultipartFile file,
            @RequestHeader("Authorization") String jwt,
            @RequestParam(required = false) Integer targetId) throws Exception {
        UserDTO reqUser = authenticate(jwt);
        getTargetUserWithPermissionCheck(targetId, reqUser, true);
        try {
            BudgetExcelParser.ParseResult result = budgetExcelParser.parse(file);
            return ResponseEntity.ok(Map.of(
                    "message", "Budgets imported successfully from Excel file",
                    "totalBudgets", result.budgets().size(),
                    "skippedRows", result.skippedRows(),
                    "budgets", result.budgets()));
        } catch (IllegalArgumentException ex) {
            return ResponseEntity.badRequest().body(Map.of("message", ex.getMessage()));
        }
    }

    @PostMapping("/add-multiple/tracked")
    public ResponseEntity<?> createMultipleBudgetsTracked(
            @RequestBody List<Budget> budgets,
            @RequestHeader("Authorization") String jwt,
            @RequestParam(required = false) Integer targetId) throws Exception {
        UserDTO reqUser = authenticate(jwt);
        UserDTO targetUser = getTargetUserWithPermissionCheck(targetId, reqUser, true);
        if (budgets == null || budgets.isEmpty()) {
            return ResponseEntity.badRequest().body(Map.of("message", "No budgets to import"));
        }
        if (budgets.size() > BudgetExcelParser.MAX_BUDGET_ROWS) {
            return ResponseEntity.badRequest().body(Map.of("message",
                    "Import at most " + BudgetExcelParser.MAX_BUDGET_ROWS + " budgets at a time."));
        }
        try {
            String jobId = budgetBulkImportService.startImport(budgets, targetUser.getId(), jwt);
            return ResponseEntity.accepted().body(Map.of("jobId", jobId));
        } catch (IllegalStateException ex) {
            return ResponseEntity.status(HttpStatus.SERVICE_UNAVAILABLE).body(Map.of("message", ex.getMessage()));
        }
    }

    @GetMapping("/add-multiple/progress/{jobId}")
    public ResponseEntity<?> getBudgetImportProgress(
            @PathVariable String jobId,
            @RequestHeader("Authorization") String jwt) {
        authenticate(jwt);
        ProgressStatus status = bulkProgressTracker.get(jobId);
        if (status == null) {
            return ResponseEntity.notFound().build();
        }
        return ResponseEntity.ok(status);
    }

    @PutMapping("/{budgetId}")
    public ResponseEntity<?> editBudget(
            @PathVariable Integer budgetId,
            @RequestBody @Valid Budget budget,
            @RequestHeader("Authorization") String jwt,
            @RequestParam(required = false) Integer targetId) throws Exception {
        UserDTO reqUser = authenticate(jwt);
        UserDTO targetUser = getTargetUserWithPermissionCheck(targetId, reqUser, true);

        Budget oldBudget = budgetService.getBudgetById(budgetId, targetUser.getId());

        Budget updatedBudget = budgetService.editBudget(budgetId, budget, targetUser.getId());

        try {
            unifiedActivityService.sendBudgetUpdatedEvent(updatedBudget, oldBudget, reqUser, targetUser);
        } catch (NoSuchMethodError | Exception e) {
            log.warn("Failed to send budget updated event: {}", e.getMessage());
        }

        return ResponseEntity.ok(updatedBudget);
    }

    @DeleteMapping("/{budgetId}")
    public ResponseEntity<?> deleteBudget(
            @PathVariable Integer budgetId,
            @RequestHeader("Authorization") String jwt,
            @RequestParam(required = false) Integer targetId) throws Exception {
        UserDTO reqUser = authenticate(jwt);
        UserDTO targetUser = getTargetUserWithPermissionCheck(targetId, reqUser, true);
        Budget budget = budgetService.getBudgetById(budgetId, targetUser.getId());
        String budgetName = budget.getName();
        Double budgetAmount = budget.getAmount();
        budgetService.deleteBudget(budgetId, targetUser.getId());

        try {
            unifiedActivityService.sendBudgetDeletedEvent(budgetId, budgetName, budgetAmount, reqUser, targetUser);
        } catch (NoSuchMethodError | Exception e) {
            log.warn("Failed to send budget deleted event: {}", e.getMessage());
        }

        return ResponseEntity.noContent().build();
    }

    @DeleteMapping("")
    public ResponseEntity<?> deleteAllBudget(
            @RequestHeader("Authorization") String jwt,
            @RequestParam(required = false) Integer targetId) throws Exception {
        UserDTO reqUser = authenticate(jwt);
        UserDTO targetUser = getTargetUserWithPermissionCheck(targetId, reqUser, true);
        List<Budget> budgets = budgetService.getAllBudgetForUser(targetUser.getId());
        int count = budgets != null ? budgets.size() : 0;
        budgetService.deleteAllBudget(targetUser.getId());

        try {
            unifiedActivityService.sendAllBudgetsDeletedEvent(count, reqUser, targetUser);
        } catch (NoSuchMethodError | Exception e) {
            log.warn("Failed to send all budgets deleted event: {}", e.getMessage());
        }

        return ResponseEntity.noContent().build();
    }

    @GetMapping("/{budgetId}")
    public ResponseEntity<?> getBudgetById(
            @RequestHeader("Authorization") String jwt,
            @PathVariable Integer budgetId,
            @RequestParam(required = false) Integer targetId) throws Exception {

        UserDTO reqUser = userService.getUserProfile(jwt);
        if (reqUser == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body("Invalid or expired token");
        }

        UserDTO targetUser;

        targetUser = getTargetUserWithPermissionCheck(targetId, reqUser, false);
        Budget budget = budgetService.getBudgetById(budgetId, targetUser.getId());
        return ResponseEntity.ok(budget);

    }

    @GetMapping("/internal/get-by-id")
    public Budget getBudgetByBudgetID(
            @RequestParam Integer budgetId,
            @RequestParam Integer userId) throws Exception {

        return budgetService.getBudgetById(budgetId, userId);

    }

    @PostMapping("/internal/save")
    public Budget save(
            @RequestBody Budget budget) throws Exception {

        return budgetService.save(budget);

    }

    @GetMapping("/internal/user")
    public List<Budget> getAllBudgetForUser(
            @RequestParam Integer userId) throws Exception {
        return budgetService.getBudgetsForUser(userId);

    }

    @GetMapping("")
    public ResponseEntity<?> getAllBudgetsForUser(
            @RequestHeader("Authorization") String jwt,
            @RequestParam(required = false) Integer targetId) throws Exception {
        UserDTO reqUser = authenticate(jwt);
        UserDTO targetUser = getTargetUserWithPermissionCheck(targetId, reqUser, false);
        List<Budget> budgets = budgetService.getAllBudgetForUser(targetUser.getId());
        return ResponseEntity.ok(budgets);
    }

    @GetMapping("/{budgetId}/expenses")
    public ResponseEntity<?> getExpensesWithinBudgetDates(
            @RequestHeader("Authorization") String jwt,
            @PathVariable Integer budgetId,
            @RequestParam(required = false) Integer targetId) throws Exception {
        UserDTO reqUser = authenticate(jwt);
        UserDTO targetUser = getTargetUserWithPermissionCheck(targetId, reqUser, false);
        List<ExpenseDTO> expenses = budgetService.getExpensesForUserByBudgetId(targetUser.getId(), budgetId);
        return ResponseEntity.ok(expenses);
    }

    @GetMapping("/report/{budgetId}")
    public ResponseEntity<?> getBudgetReport(
            @RequestHeader("Authorization") String jwt,
            @PathVariable Integer budgetId,
            @RequestParam(required = false) Integer targetId) throws Exception {
        UserDTO reqUser = authenticate(jwt);
        UserDTO targetUser = getTargetUserWithPermissionCheck(targetId, reqUser, false);
        BudgetReport budgetReport = budgetService.calculateBudgetReport(targetUser.getId(), budgetId);
        return ResponseEntity.ok(budgetReport);
    }

    @GetMapping("/reports")
    public ResponseEntity<?> getAllBudgetReportsForUser(
            @RequestHeader("Authorization") String jwt,
            @RequestParam(required = false) Integer targetId) throws Exception {
        UserDTO reqUser = authenticate(jwt);
        UserDTO targetUser = getTargetUserWithPermissionCheck(targetId, reqUser, false);
        List<BudgetReport> budgetReports = budgetService.getAllBudgetReportsForUser(targetUser.getId());
        return ResponseEntity.ok(budgetReports);
    }

    @GetMapping("/detailed-report/{budgetId}")
    public ResponseEntity<?> getDetailedBudgetReport(
            @PathVariable Integer budgetId,
            @RequestHeader("Authorization") String jwt,
            @RequestParam(required = false) Integer targetId,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate fromDate,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate toDate,
            @RequestParam(required = false, defaultValue = "all") String rangeType,
            @RequestParam(required = false, defaultValue = "0") int offset,
            @RequestParam(required = false, defaultValue = "all") String flowType) throws Exception {
        UserDTO reqUser = authenticate(jwt);
        UserDTO targetUser = getTargetUserWithPermissionCheck(targetId, reqUser, false);
        Map<String, Object> groupedBudget = budgetService.getSingleBudgetDetailedReport(
                targetUser.getId(), budgetId, fromDate, toDate, rangeType, offset, flowType);
        return ResponseEntity.ok(groupedBudget);
    }

    @GetMapping("/filter-by-date")
    public ResponseEntity<?> getBudgetsByDate(
            @RequestParam("date") @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date,
            @RequestHeader("Authorization") String jwt,
            @RequestParam(required = false) Integer targetId) throws Exception {
        UserDTO reqUser = authenticate(jwt);
        UserDTO targetUser = getTargetUserWithPermissionCheck(targetId, reqUser, false);
        List<Budget> budgets = budgetService.getBudgetsByDate(date, targetUser.getId());
        return ResponseEntity.ok(budgets);
    }

    @GetMapping("/expenses")
    public ResponseEntity<?> getBudgetsForExpense(
            @RequestParam Integer expenseId,
            @RequestParam String date,
            @RequestHeader("Authorization") String jwt,
            @RequestParam(required = false) Integer targetId) throws Exception {
        UserDTO reqUser = authenticate(jwt);
        UserDTO targetUser = getTargetUserWithPermissionCheck(targetId, reqUser, false);
        LocalDate expenseDate;
        try {
            expenseDate = LocalDate.parse(date);
        } catch (Exception ex) {
            throw new IllegalArgumentException("Invalid date format: " + date);
        }
        List<Budget> budgets = budgetService.getBudgetsByExpenseId(expenseId, targetUser.getId(), expenseDate);
        return ResponseEntity.ok(budgets);
    }

    @GetMapping("/all-with-expenses/detailed/filtered")
    public ResponseEntity<?> getAllBudgetsWithExpensesDetailedFiltered(
            @RequestHeader("Authorization") String jwt,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate fromDate,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate toDate,
            @RequestParam(required = false) String rangeType,
            @RequestParam(required = false, defaultValue = "0") int offset,
            @RequestParam(required = false) String flowType,
            @RequestParam(required = false) String type,
            @RequestParam(required = false) Integer targetId) throws Exception {
        UserDTO reqUser = authenticate(jwt);
        UserDTO targetUser = getTargetUserWithPermissionCheck(targetId, reqUser, false);
        String effectiveFlowType = (type != null && !type.isBlank()) ? type : flowType;
        Map<String, Object> response = budgetService.getFilteredBudgetsWithExpenses(targetUser.getId(), fromDate,
                toDate, rangeType, offset, effectiveFlowType);
        return ResponseEntity.ok(response);
    }

    @GetMapping("/search")
    public ResponseEntity<?> searchBudgets(
            @RequestParam String query,
            @RequestParam(defaultValue = "20") int limit,
            @RequestHeader("Authorization") String jwt,
            @RequestParam(required = false) Integer targetId) throws Exception {
        UserDTO reqUser = authenticate(jwt);
        UserDTO targetUser = getTargetUserWithPermissionCheck(targetId, reqUser, false);
        List<BudgetSearchDTO> budgets = budgetService.searchBudgets(targetUser.getId(), query, limit);
        return ResponseEntity.ok(budgets);
    }

    @PostMapping("/reconcile-expense-links")
    public ResponseEntity<?> reconcileBudgetExpenseLinks(
            @RequestHeader("Authorization") String jwt,
            @RequestParam(required = false) Integer targetId) throws Exception {
        UserDTO reqUser = authenticate(jwt);
        UserDTO targetUser = getTargetUserWithPermissionCheck(targetId, reqUser, true);

        log.info("Reconciliation requested by userId={} for targetUserId={}", reqUser.getId(), targetUser.getId());
        Map<String, Object> result = budgetService.reconcileBudgetExpenseLinks(targetUser.getId());
        return ResponseEntity.ok(result);
    }

}
