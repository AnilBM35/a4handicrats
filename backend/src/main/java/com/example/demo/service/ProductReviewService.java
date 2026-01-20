package com.example.demo.service;

import com.example.demo.model.FoodItem;
import com.example.demo.model.ProductReview;
import com.example.demo.model.User;
import com.example.demo.repository.FoodItemRepository;
import com.example.demo.repository.ProductReviewRepository;
import com.example.demo.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;
import org.springframework.data.domain.Sort;

@Service
public class ProductReviewService {

    @Autowired
    private ProductReviewRepository reviewRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private FoodItemRepository foodItemRepository;

    @Transactional
    public ProductReview addReview(Long userId, Long productId, Integer rating, String content) {
        if (reviewRepository.existsByUserIdAndProductId(userId, productId)) {
            throw new IllegalStateException("User has already reviewed this product");
        }
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new IllegalArgumentException("User not found"));
        FoodItem product = foodItemRepository.findById(productId)
                .orElseThrow(() -> new IllegalArgumentException("Product not found"));

        ProductReview review = new ProductReview(rating, content, user, product);
        return reviewRepository.save(review);
    }

    public List<ProductReview> getReviewsByProduct(Long productId) {
        return reviewRepository.findByProductId(productId);
    }

    public Double getAverageRating(Long productId) {
        List<ProductReview> reviews = reviewRepository.findByProductId(productId);
        if (reviews.isEmpty()) return 0.0;
        return reviews.stream()
                .mapToInt(ProductReview::getRating)
                .average()
                .orElse(0.0);
    }

    public Map<Long, Double> getAverageRatingsForProducts(List<Long> productIds) {
        return productIds.stream()
                .collect(Collectors.toMap(
                        id -> id,
                        this::getAverageRating
                ));
    }

    public List<ProductReview> getAllReviews() {
        return reviewRepository.findAll(Sort.by(Sort.Direction.DESC, "createdAt"));
    }

    public boolean hasUserReviewedProduct(Long userId, Long productId) {
        return reviewRepository.existsByUserIdAndProductId(userId, productId);
    }
}
