package com.example.demo.restcontroller;

import com.example.demo.model.ProductReview;
import com.example.demo.service.ProductReviewService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/reviews")
public class ProductReviewRestController {

    @Autowired
    private ProductReviewService reviewService;

    @PostMapping("/add")
    public ResponseEntity<Map<String, Object>> addReview(@RequestBody Map<String, Object> request) {
        try {
            Long userId = Long.valueOf(request.get("userId").toString());
            Long productId = Long.valueOf(request.get("productId").toString());
            Integer rating = Integer.valueOf(request.get("rating").toString());
            String content = (String) request.get("content");

            ProductReview review = reviewService.addReview(userId, productId, rating, content);
            
            Map<String, Object> response = new HashMap<>();
            response.put("status", "success");
            response.put("message", "Review added successfully");
            response.put("data", review);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, Object> errorResponse = new HashMap<>();
            errorResponse.put("status", "error");
            errorResponse.put("message", e.getMessage());
            return ResponseEntity.badRequest().body(errorResponse);
        }
    }

    @GetMapping("/all")
    public ResponseEntity<Map<String, Object>> getAllReviews() {
        List<ProductReview> reviews = reviewService.getAllReviews();
        Map<String, Object> response = new HashMap<>();
        response.put("status", "success");
        response.put("data", reviews);
        return ResponseEntity.ok(response);
    }

    @GetMapping("/status")
    public ResponseEntity<Map<String, Object>> checkReviewStatus(
            @RequestParam Long userId,
            @RequestParam Long productId) {
        boolean hasReviewed = reviewService.hasUserReviewedProduct(userId, productId);
        Map<String, Object> response = new HashMap<>();
        response.put("status", "success");
        response.put("hasReviewed", hasReviewed);
        return ResponseEntity.ok(response);
    }

    @GetMapping("/product/{productId}")
    public ResponseEntity<Map<String, Object>> getProductReviews(@PathVariable Long productId) {
        List<ProductReview> reviews = reviewService.getReviewsByProduct(productId);
        Double averageRating = reviewService.getAverageRating(productId);

        Map<String, Object> response = new HashMap<>();
        response.put("status", "success");
        response.put("data", reviews);
        response.put("averageRating", averageRating);
        response.put("reviewCount", reviews.size());
        return ResponseEntity.ok(response);
    }
}
