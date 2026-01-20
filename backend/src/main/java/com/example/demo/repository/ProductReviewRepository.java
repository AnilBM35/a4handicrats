package com.example.demo.repository;

import com.example.demo.model.ProductReview;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ProductReviewRepository extends JpaRepository<ProductReview, Long> {
    List<ProductReview> findByProductId(Long productId);
    List<ProductReview> findByUserId(Long userId);
    boolean existsByUserIdAndProductId(Long userId, Long productId);
    
    // For average rating calculation
    default Double getAverageRating(Long productId) {
        List<ProductReview> reviews = findByProductId(productId);
        if (reviews.isEmpty()) return 0.0;
        return reviews.stream()
                .mapToInt(ProductReview::getRating)
                .average()
                .orElse(0.0);
    }
}
