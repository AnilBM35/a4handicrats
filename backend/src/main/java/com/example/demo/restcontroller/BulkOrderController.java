package com.example.demo.restcontroller;

import com.example.demo.model.BulkOrderRequest;
import com.example.demo.model.FoodItem;
import com.example.demo.model.User;
import com.example.demo.repository.BulkOrderRequestRepository;
import com.example.demo.repository.FoodItemRepository;
import com.example.demo.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api")
@CrossOrigin(origins = "http://localhost:3000")
public class BulkOrderController {

    @Autowired
    private BulkOrderRequestRepository bulkOrderRepo;

    @Autowired
    private UserRepository userRepo;

    @Autowired
    private FoodItemRepository itemRepo;

    @PostMapping("/bulk-orders/request")
    @Transactional
    public ResponseEntity<Map<String, Object>> submitBulkRequest(@RequestBody Map<String, Object> requestData) {
        Map<String, Object> response = new HashMap<>();
        try {
            Long userId = Long.valueOf(requestData.get("userId").toString());
            Long productId = Long.valueOf(requestData.get("productId").toString());
            Integer quantity = Integer.valueOf(requestData.get("quantity").toString());
            String customizationDetails = (String) requestData.get("customizationDetails");

            Optional<User> userOpt = userRepo.findById(userId);
            Optional<FoodItem> productOpt = itemRepo.findById(productId);

            if (!userOpt.isPresent() || !productOpt.isPresent()) {
                response.put("status", "error");
                response.put("message", "User or Product not found");
                return ResponseEntity.status(HttpStatus.NOT_FOUND).body(response);
            }

            BulkOrderRequest bulkRequest = new BulkOrderRequest(
                userOpt.get(),
                productOpt.get(),
                quantity,
                customizationDetails
            );

            bulkOrderRepo.save(bulkRequest);

            response.put("status", "success");
            response.put("message", "Bulk inquiry submitted successfully!");
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            response.put("status", "error");
            response.put("message", "Failed to submit inquiry: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
        }
    }

    @GetMapping("/bulk-orders/my-requests/{userId}")
    public ResponseEntity<Map<String, Object>> getMyBulkRequests(@PathVariable Long userId) {
        Map<String, Object> response = new HashMap<>();
        try {
            Optional<User> userOpt = userRepo.findById(userId);
            if (!userOpt.isPresent()) {
                response.put("status", "error");
                response.put("message", "User not found");
                return ResponseEntity.status(HttpStatus.NOT_FOUND).body(response);
            }

            List<BulkOrderRequest> requests = bulkOrderRepo.findByUserOrderByCreatedAtDesc(userOpt.get());
            response.put("status", "success");
            response.put("data", requests);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            response.put("status", "error");
            response.put("message", "Failed to fetch inquiries: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
        }
    }

    @GetMapping("/admin/bulk-orders")
    public ResponseEntity<Map<String, Object>> getAllBulkRequests() {
        Map<String, Object> response = new HashMap<>();
        try {
            List<BulkOrderRequest> requests = bulkOrderRepo.findAllByOrderByCreatedAtDesc();
            response.put("status", "success");
            response.put("data", requests);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            response.put("status", "error");
            response.put("message", "Failed to fetch inquiry list: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
        }
    }

    @PutMapping("/admin/bulk-orders/{id}/quote")
    @Transactional
    public ResponseEntity<Map<String, Object>> provideQuote(
            @PathVariable Long id,
            @RequestBody Map<String, Object> quoteData) {
        Map<String, Object> response = new HashMap<>();
        try {
            Optional<BulkOrderRequest> requestOpt = bulkOrderRepo.findById(id);
            if (!requestOpt.isPresent()) {
                response.put("status", "error");
                response.put("message", "Inquiry not found");
                return ResponseEntity.status(HttpStatus.NOT_FOUND).body(response);
            }

            BulkOrderRequest bulkRequest = requestOpt.get();
            
            if (quoteData.containsKey("quotedUnitPrice")) {
                Double price = Double.valueOf(quoteData.get("quotedUnitPrice").toString());
                if (price < 0) {
                    response.put("status", "error");
                    response.put("message", "Quoted unit price cannot be negative");
                    return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(response);
                }
                bulkRequest.setQuotedUnitPrice(price);
            }
            if (quoteData.containsKey("advancePaymentRequired")) {
                 Double advance = Double.valueOf(quoteData.get("advancePaymentRequired").toString());
                 if (advance < 0) {
                    response.put("status", "error");
                    response.put("message", "Advance payment cannot be negative");
                    return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(response);
                 }
                 bulkRequest.setAdvancePaymentRequired(advance);
            }
            if (quoteData.containsKey("adminNotes")) {
                bulkRequest.setAdminNotes((String) quoteData.get("adminNotes"));
            }
            if (quoteData.containsKey("status")) {
                bulkRequest.setStatus((String) quoteData.get("status"));
            }

            bulkOrderRepo.save(bulkRequest);

            response.put("status", "success");
            response.put("message", "Quote updated successfully!");
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            response.put("status", "error");
            response.put("message", "Failed to update quote: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
        }
    }
}
