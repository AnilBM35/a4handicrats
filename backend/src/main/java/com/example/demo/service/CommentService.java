package com.example.demo.service;

import com.example.demo.dto.CommentDto;
import com.example.demo.model.ProductComment;
import com.example.demo.model.CommentLike;
import com.example.demo.model.FoodItem;
import com.example.demo.model.User;
import com.example.demo.model.UserProfile;
import com.example.demo.repository.CommentLikeRepository;
import com.example.demo.repository.CommentRepository;
import com.example.demo.repository.FoodItemRepository;
import com.example.demo.repository.UserRepository;
import com.example.demo.repository.UserProfileRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class CommentService {
    
    @Autowired
    private CommentRepository commentRepository;
    
    @Autowired
    private CommentLikeRepository commentLikeRepository;
    
    @Autowired
    private UserRepository userRepository;
    
    @Autowired
    private FoodItemRepository foodItemRepository;
    
    @Autowired
    private UserProfileRepository userProfileRepository;
    
    // Get all comments for a product
    @Transactional(readOnly = true)
    public List<CommentDto> getCommentsByProductId(Long productId, Long currentUserId) {
        List<ProductComment> parentComments = commentRepository.findByProductIdAndParentCommentIsNull(productId);
        return parentComments.stream()
                .map(comment -> convertToDto(comment, currentUserId, true))
                .collect(Collectors.toList());
    }
    
    // Add a new comment
    @Transactional
    public CommentDto addComment(Long productId, Long userId, String content, Long parentCommentId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));
        FoodItem product = foodItemRepository.findById(productId)
                .orElseThrow(() -> new RuntimeException("Product not found"));
        
        ProductComment comment = new ProductComment(content, user, product);
        
        if (parentCommentId != null) {
            ProductComment parentComment = commentRepository.findById(parentCommentId)
                    .orElseThrow(() -> new RuntimeException("Parent comment not found"));
            comment.setParentComment(parentComment);
        }
        
        comment = commentRepository.save(comment);
        return convertToDto(comment, userId, false);
    }
    
    // Update a comment
    @Transactional
    public CommentDto updateComment(Long commentId, Long userId, String content) {
        ProductComment comment = commentRepository.findById(commentId)
                .orElseThrow(() -> new RuntimeException("Comment not found"));
        
        if (!comment.getUser().getId().equals(userId)) {
            throw new RuntimeException("You can only edit your own comments");
        }
        
        comment.setContent(content);
        comment = commentRepository.save(comment);
        return convertToDto(comment, userId, false);
    }
    
    // Delete a comment
    @Transactional
    public void deleteComment(Long commentId, Long userId, boolean isAdmin) {
        ProductComment comment = commentRepository.findById(commentId)
                .orElseThrow(() -> new RuntimeException("Comment not found"));
        
        if (!isAdmin && !comment.getUser().getId().equals(userId)) {
            throw new RuntimeException("You can only delete your own comments");
        }
        
        commentRepository.delete(comment);
    }
    
    // Toggle like on a comment
    @Transactional
    public CommentDto toggleLike(Long commentId, Long userId) {
        ProductComment comment = commentRepository.findById(commentId)
                .orElseThrow(() -> new RuntimeException("Comment not found"));
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));
        
        boolean alreadyLiked = commentLikeRepository.existsByCommentIdAndUserId(commentId, userId);
        
        if (alreadyLiked) {
            // Unlike
            CommentLike like = commentLikeRepository.findByCommentIdAndUserId(commentId, userId)
                    .orElseThrow(() -> new RuntimeException("Like not found"));
            commentLikeRepository.delete(like);
            comment.decrementLikeCount();
        } else {
            // Like
            CommentLike like = new CommentLike(comment, user);
            commentLikeRepository.save(like);
            comment.incrementLikeCount();
        }
        
        comment = commentRepository.save(comment);
        return convertToDto(comment, userId, false);
    }
    
    // Get all comments (for admin)
    @Transactional(readOnly = true)
    public List<CommentDto> getAllComments() {
        List<ProductComment> comments = commentRepository.findAllOrderByCreatedAtDesc();
        return comments.stream()
                .map(comment -> convertToDto(comment, null, false))
                .collect(Collectors.toList());
    }
    
    // Convert ProductComment entity to DTO
    private CommentDto convertToDto(ProductComment comment, Long currentUserId, boolean includeReplies) {
        CommentDto dto = new CommentDto();
        dto.setId(comment.getId());
        dto.setContent(comment.getContent());
        dto.setUserId(comment.getUser().getId());
        dto.setUsername(comment.getUser().getUsername());
        
        // Get user profile picture
        UserProfile profile = userProfileRepository.findByUserId(comment.getUser().getId());
        if (profile != null && profile.getProfilePicture() != null) {
            dto.setUserProfilePicture(profile.getProfilePicture());
        } else {
            dto.setUserProfilePicture(null);
        }
        
        if (comment.getProduct() != null) {
            dto.setProductId(comment.getProduct().getId());
            dto.setProductName(comment.getProduct().getName());
        } else {
            dto.setProductId(-1L);
            dto.setProductName("Deleted/Archived Product");
        }
        
        dto.setParentCommentId(comment.getParentComment() != null ? comment.getParentComment().getId() : null);
        dto.setLikeCount(comment.getLikeCount());
        dto.setCreatedAt(comment.getCreatedAt());
        dto.setUpdatedAt(comment.getUpdatedAt());
        
        // Check if current user has liked this comment
        if (currentUserId != null) {
            boolean isLiked = commentLikeRepository.existsByCommentIdAndUserId(comment.getId(), currentUserId);
            dto.setIsLikedByCurrentUser(isLiked);
        } else {
            dto.setIsLikedByCurrentUser(false);
        }
        
        // Include replies if requested
        if (includeReplies && comment.getParentComment() == null) {
            List<ProductComment> replies = commentRepository.findByParentCommentId(comment.getId());
            dto.setReplies(replies.stream()
                    .map(reply -> convertToDto(reply, currentUserId, false))
                    .collect(Collectors.toList()));
        } else {
            dto.setReplies(new ArrayList<>());
        }
        
        return dto;
    }
}
