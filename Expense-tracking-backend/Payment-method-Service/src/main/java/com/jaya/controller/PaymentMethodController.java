package com.jaya.controller;

import com.jaya.dto.ErrorDetails;
import com.jaya.dto.PaymentMethodSearchDTO;
import com.jaya.models.PaymentMethod;
import com.jaya.common.dto.UserDTO;
import com.jaya.service.FriendShipService;
import com.jaya.service.PaymentMethodService;
import com.jaya.dto.ProgressStatus;
import com.jaya.service.PaymentMethodBulkImportService;
import com.jaya.service.excel.PaymentMethodExcelParser;
import com.jaya.util.BulkProgressTracker;
import org.springframework.http.MediaType;
import org.springframework.web.multipart.MultipartFile;
import com.jaya.common.service.client.IUserServiceClient;
import com.jaya.kafka.service.UnifiedActivityService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/payment-methods")
@Slf4j
public class PaymentMethodController {

    @Autowired
    private PaymentMethodService paymentMethodService;
    @Autowired
    private IUserServiceClient userClient;
    @Autowired
    private FriendShipService friendshipService;
    @Autowired
    private UnifiedActivityService unifiedActivityService;

    @Autowired
    private PaymentMethodExcelParser paymentMethodExcelParser;
    @Autowired
    private PaymentMethodBulkImportService paymentMethodBulkImportService;
    @Autowired
    private BulkProgressTracker bulkProgressTracker;

    private UserDTO getTargetUserWithPermissionCheck(Integer targetId, UserDTO reqUser, boolean needWriteAccess)
            throws Exception {
        if (targetId == null)
            return reqUser;
        UserDTO targetUser = userClient.getUserById(targetId);
        if (targetUser == null)
            throw new RuntimeException("Target user not found");
        boolean hasAccess = needWriteAccess ? friendshipService.canUserModifyExpenses(targetId, reqUser.getId())
                : friendshipService.canUserAccessExpenses(targetId, reqUser.getId());
        if (!hasAccess) {
            String action = needWriteAccess ? "modify" : "access";
            throw new RuntimeException("You don't have permission to " + action + " this user's payment methods");
        }
        return targetUser;
    }

    private ResponseEntity<?> handleTargetUserException(RuntimeException e) {
        if (e.getMessage().contains("not found")) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body("Target user not found");
        } else if (e.getMessage().contains("permission")) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body(e.getMessage());
        } else {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(e.getMessage());
        }
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> getPaymentMethodById(
            @PathVariable Integer id,
            @RequestHeader("Authorization") String jwt,
            @RequestParam(required = false) Integer targetId) {
        try {
            UserDTO reqUser = userClient.getUserProfile(jwt);
            if (reqUser == null)
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("Invalid or expired token");
            UserDTO targetUser = getTargetUserWithPermissionCheck(targetId, reqUser, false);
            PaymentMethod pm = paymentMethodService.getById(targetUser.getId(), id);
            return ResponseEntity.ok(pm);
        } catch (RuntimeException e) {
            return handleTargetUserException(e);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("Error fetching payment method: " + e.getMessage());
        }
    }

    @GetMapping
    public ResponseEntity<?> getAllPaymentMethods(
            @RequestHeader("Authorization") String jwt,
            @RequestParam(required = false) Integer targetId) {
        try {
            UserDTO reqUser = userClient.getUserProfile(jwt);
            if (reqUser == null)
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("Invalid or expired token");
            UserDTO targetUser = getTargetUserWithPermissionCheck(targetId, reqUser, false);
            List<PaymentMethod> list = paymentMethodService.getAllPaymentMethods(targetUser.getId());
            return ResponseEntity.ok(list);
        } catch (RuntimeException e) {
            return handleTargetUserException(e);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("Error fetching payment methods: " + e.getMessage());
        }
    }

    @GetMapping("/internal/get-all-payment-methods")
    public List<PaymentMethod> getAllPaymentMethodsByService(
            @RequestParam Integer userId) {

        List<PaymentMethod> list = paymentMethodService.getAllPaymentMethods(userId);
        return list;
    }

    @GetMapping("/name")
    public ResponseEntity<?> getByName(
            @RequestHeader("Authorization") String jwt,
            @RequestParam String name,
            @RequestParam(required = false) Integer targetId) {
        try {
            UserDTO reqUser = userClient.getUserProfile(jwt);
            if (reqUser == null)
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("Invalid or expired token");
            UserDTO targetUser = getTargetUserWithPermissionCheck(targetId, reqUser, false);
            PaymentMethod paymentMethod = paymentMethodService.getByName(targetUser.getId(), name);
            return ResponseEntity.ok(paymentMethod);
        } catch (RuntimeException e) {
            return handleTargetUserException(e);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("Error fetching payment method: " + e.getMessage());
        }
    }

    @GetMapping("/internal/name-and-type")
    public PaymentMethod getByNameAndType(
            @RequestParam Integer userId,
            @RequestParam String name,
            @RequestParam String type) {

        return paymentMethodService.getByName(userId, name, type);

    }

    @PostMapping("/internal/save")
    public PaymentMethod save(
            @RequestBody PaymentMethod paymentMethod) {
        try {
            if (paymentMethod == null) {
                throw new RuntimeException("Payment method cannot be null");
            }

            
            System.out.println("Saving payment method: " + paymentMethod.getName() +
                    ", userId: " + paymentMethod.getUserId() +
                    ", type: " + paymentMethod.getType());

            return paymentMethodService.save(paymentMethod);
        } catch (Exception e) {
            System.err.println("Error in save endpoint: " + e.getMessage());
            e.printStackTrace();
            throw new RuntimeException("Error saving payment method: " + e.getMessage(), e);
        }
    }

    @GetMapping("/internal/names")
    public PaymentMethod getByNameWithService(
            @RequestParam Integer userId,
            @RequestParam String name) {

        return paymentMethodService.getByName(userId, name);

    }

    @PostMapping()
    public ResponseEntity<?> createPaymentMethod(
            @RequestHeader("Authorization") String jwt,
            @RequestBody PaymentMethod paymentMethod,
            @RequestParam(required = false) Integer targetId) {
        try {
            UserDTO reqUser = userClient.getUserProfile(jwt);
            if (reqUser == null)
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("Invalid or expired token");
            UserDTO targetUser = getTargetUserWithPermissionCheck(targetId, reqUser, true);
            PaymentMethod created = paymentMethodService.createPaymentMethod(targetUser.getId(), paymentMethod);

            try {
                unifiedActivityService.sendPaymentMethodCreatedEvent(created, reqUser, targetUser);
            } catch (NoSuchMethodError | Exception e) {
                log.warn("Failed to send payment method created event: {}", e.getMessage());
            }

            return new ResponseEntity<>(created, HttpStatus.CREATED);
        } catch (RuntimeException e) {
            return handleTargetUserException(e);
        } catch (Exception e) {
            ErrorDetails errorDetails = new ErrorDetails();
            errorDetails.setMessage(e.getMessage());
            return ResponseEntity.status(HttpStatus.CONFLICT).body(errorDetails);
        }
    }

    /**
     * Reads payment methods from an uploaded workbook for preview. Nothing is saved until the client posts them to
     * {@code /add-multiple/tracked}.
     */
    @PostMapping(value = "/import/excel", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<?> importPaymentMethodsFromExcel(
            @RequestParam("file") MultipartFile file,
            @RequestHeader("Authorization") String jwt,
            @RequestParam(required = false) Integer targetId) throws Exception {
        UserDTO reqUser = userClient.getUserProfile(jwt);
        if (reqUser == null)
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("Invalid or expired token");
        try {
            getTargetUserWithPermissionCheck(targetId, reqUser, true);
            PaymentMethodExcelParser.ParseResult result = paymentMethodExcelParser.parse(file);
            return ResponseEntity.ok(Map.of(
                    "message", "Payment methods imported successfully from Excel file",
                    "totalPaymentMethods", result.paymentMethods().size(),
                    "skippedRows", result.skippedRows(),
                    "paymentMethods", result.paymentMethods()));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        } catch (RuntimeException e) {
            return handleTargetUserException(e);
        }
    }

    /**
     * Starts a tracked bulk save. Returns 202 with a job id; poll {@code /add-multiple/progress/{jobId}} for status.
     */
    @PostMapping("/add-multiple/tracked")
    public ResponseEntity<?> createMultiplePaymentMethodsTracked(
            @RequestBody List<PaymentMethod> paymentMethods,
            @RequestHeader("Authorization") String jwt,
            @RequestParam(required = false) Integer targetId) throws Exception {
        UserDTO reqUser = userClient.getUserProfile(jwt);
        if (reqUser == null)
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("Invalid or expired token");
        try {
            UserDTO targetUser = getTargetUserWithPermissionCheck(targetId, reqUser, true);
            if (paymentMethods == null || paymentMethods.isEmpty()) {
                return ResponseEntity.badRequest().body(Map.of("message", "No payment methods to import"));
            }
            if (paymentMethods.size() > PaymentMethodExcelParser.MAX_PAYMENT_METHOD_ROWS) {
                return ResponseEntity.badRequest().body(Map.of("message",
                        "Import at most " + PaymentMethodExcelParser.MAX_PAYMENT_METHOD_ROWS
                                + " payment methods at a time."));
            }
            String jobId = paymentMethodBulkImportService.startImport(paymentMethods, targetUser.getId(), jwt);
            return ResponseEntity.accepted().body(Map.of("jobId", jobId));
        } catch (IllegalStateException e) {
            return ResponseEntity.status(HttpStatus.SERVICE_UNAVAILABLE).body(Map.of("message", e.getMessage()));
        } catch (RuntimeException e) {
            return handleTargetUserException(e);
        }
    }

    @GetMapping("/add-multiple/progress/{jobId}")
    public ResponseEntity<?> getPaymentMethodImportProgress(
            @PathVariable String jobId,
            @RequestHeader("Authorization") String jwt) {
        UserDTO reqUser = userClient.getUserProfile(jwt);
        if (reqUser == null)
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("Invalid or expired token");
        ProgressStatus status = bulkProgressTracker.get(jobId);
        if (status == null) {
            return ResponseEntity.notFound().build();
        }
        return ResponseEntity.ok(status);
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> updatePaymentMethod(
            @PathVariable Integer id,
            @RequestHeader("Authorization") String jwt,
            @RequestBody PaymentMethod paymentMethod,
            @RequestParam(required = false) Integer targetId) {
        try {
            UserDTO reqUser = userClient.getUserProfile(jwt);
            if (reqUser == null)
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("Invalid or expired token");
            UserDTO targetUser = getTargetUserWithPermissionCheck(targetId, reqUser, true);

            
            PaymentMethod oldPaymentMethod = paymentMethodService.getById(targetUser.getId(), id);

            PaymentMethod updated = paymentMethodService.updatePaymentMethod(targetUser.getId(), id, paymentMethod);

            try {
                unifiedActivityService.sendPaymentMethodUpdatedEvent(updated, oldPaymentMethod, reqUser, targetUser);
            } catch (NoSuchMethodError | Exception e) {
                log.warn("Failed to send payment method updated event: {}", e.getMessage());
            }

            return ResponseEntity.ok(updated);
        } catch (RuntimeException e) {
            return handleTargetUserException(e);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("Error updating payment method: " + e.getMessage());
        }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deletePaymentMethod(
            @PathVariable Integer id,
            @RequestHeader("Authorization") String jwt,
            @RequestParam(required = false) Integer targetId) {
        try {
            UserDTO reqUser = userClient.getUserProfile(jwt);
            if (reqUser == null)
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("Invalid or expired token");
            UserDTO targetUser = getTargetUserWithPermissionCheck(targetId, reqUser, true);
            
            PaymentMethod pm = paymentMethodService.getById(targetUser.getId(), id);
            String pmName = pm != null ? pm.getName() : null;
            String pmType = pm != null ? pm.getType() : null;
            paymentMethodService.deletePaymentMethod(targetUser.getId(), id);

            
            if (pmName != null) {
                try {
                    unifiedActivityService.sendPaymentMethodDeletedEvent(id, pmName, pmType, reqUser, targetUser);
                } catch (NoSuchMethodError | Exception e) {
                    log.warn("Failed to send payment method deleted event: {}", e.getMessage());
                }
            }

            return ResponseEntity.noContent().build();
        } catch (RuntimeException e) {
            return handleTargetUserException(e);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("Error deleting payment method: " + e.getMessage());
        }
    }

    @DeleteMapping("/all")
    public ResponseEntity<?> deleteAllUserPaymentMethods(
            @RequestHeader("Authorization") String jwt,
            @RequestParam(required = false) Integer targetId) {
        try {
            UserDTO reqUser = userClient.getUserProfile(jwt);
            if (reqUser == null)
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("Invalid or expired token");
            UserDTO targetUser = getTargetUserWithPermissionCheck(targetId, reqUser, true);
            
            int count = paymentMethodService.getAllPaymentMethods(targetUser.getId()).size();
            paymentMethodService.deleteAllUserPaymentMethods(targetUser.getId());

            try {
                unifiedActivityService.sendAllPaymentMethodsDeletedEvent(count, reqUser, targetUser);
            } catch (NoSuchMethodError | Exception e) {
                log.warn("Failed to send all payment methods deleted event: {}", e.getMessage());
            }

            return ResponseEntity.noContent().build();
        } catch (RuntimeException e) {
            return handleTargetUserException(e);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("Error deleting payment methods: " + e.getMessage());
        }
    }

    
    @GetMapping("/unused")
    public ResponseEntity<?> getUnusedPaymentMethods(
            @RequestHeader("Authorization") String jwt,
            @RequestParam(required = false) Integer targetId) {
        try {
            UserDTO reqUser = userClient.getUserProfile(jwt);
            if (reqUser == null) {
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("Invalid or expired token");
            }
            UserDTO targetUser = getTargetUserWithPermissionCheck(targetId, reqUser, false);
            List<PaymentMethod> unusedMethods = paymentMethodService
                    .getOthersAndUnusedPaymentMethods(targetUser.getId());
            return ResponseEntity.ok(unusedMethods);
        } catch (RuntimeException e) {
            return handleTargetUserException(e);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("Error fetching unused payment methods: " + e.getMessage());
        }
    }

    





    @GetMapping("/search")
    public ResponseEntity<?> searchPaymentMethods(
            @RequestParam String query,
            @RequestParam(defaultValue = "20") int limit,
            @RequestHeader("Authorization") String jwt,
            @RequestParam(required = false) Integer targetId) {
        try {
            UserDTO reqUser = userClient.getUserProfile(jwt);
            if (reqUser == null) {
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("Invalid or expired token");
            }
            UserDTO targetUser = getTargetUserWithPermissionCheck(targetId, reqUser, false);
            List<PaymentMethodSearchDTO> paymentMethods = paymentMethodService.searchPaymentMethods(targetUser.getId(),
                    query,
                    limit);
            return ResponseEntity.ok(paymentMethods);
        } catch (RuntimeException e) {
            return handleTargetUserException(e);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("Error searching payment methods: " + e.getMessage());
        }
    }
}