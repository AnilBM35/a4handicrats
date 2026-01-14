package com.example.demo.repository;

import com.example.demo.model.ProductComment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface CommentRepository extends JpaRepository<ProductComment, Long> {
    
    // Find all comments for a specific product (only parent comments, no replies)
    @Query("SELECT c FROM ProductComment c WHERE c.product.id = :productId AND c.parentComment IS NULL ORDER BY c.createdAt DESC")
    List<ProductComment> findByProductIdAndParentCommentIsNull(@Param("productId") Long productId);
    
    // Find all replies for a specific comment
    @Query("SELECT c FROM ProductComment c WHERE c.parentComment.id = :parentId ORDER BY c.createdAt ASC")
    List<ProductComment> findByParentCommentId(@Param("parentId") Long parentId);
    
    // Find all comments by a specific user
    List<ProductComment> findByUserIdOrderByCreatedAtDesc(Long userId);
    
    // Count comments for a product
    long countByProductId(Long productId);
    
    // Get all comments (for admin)
    @Query("SELECT c FROM ProductComment c ORDER BY c.createdAt DESC")
    List<ProductComment> findAllOrderByCreatedAtDesc();
}
