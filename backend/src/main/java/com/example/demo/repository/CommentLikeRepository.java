package com.example.demo.repository;

import com.example.demo.model.CommentLike;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface CommentLikeRepository extends JpaRepository<CommentLike, Long> {
    
    // Check if a user has liked a specific comment
    boolean existsByCommentIdAndUserId(Long commentId, Long userId);
    
    // Find a specific like by comment and user
    Optional<CommentLike> findByCommentIdAndUserId(Long commentId, Long userId);
    
    // Find all likes for a comment
    List<CommentLike> findByCommentId(Long commentId);
    
    // Find all likes by a user
    List<CommentLike> findByUserId(Long userId);
    
    // Count likes for a comment
    long countByCommentId(Long commentId);
}
