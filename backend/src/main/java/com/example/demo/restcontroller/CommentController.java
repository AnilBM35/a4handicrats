package com.example.demo.restcontroller;

import com.example.demo.dto.CommentDto;
import com.example.demo.service.CommentService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/comments")
@CrossOrigin(origins = "*")
public class CommentController {
    
    private static final Logger logger = LoggerFactory.getLogger(CommentController.class);
    
    @Autowired
    private CommentService commentService;
    
    // Get all comments for a product
    @GetMapping("/product/{productId}")
    public ResponseEntity<Map<String, Object>> getCommentsByProduct(
            @PathVariable Long productId,
            @RequestParam(required = false) Long userId) {
        Map<String, Object> response = new HashMap<>();
        try {
            logger.info("Fetching comments for product: {} by user: {}", productId, userId);
            List<CommentDto> comments = commentService.getCommentsByProductId(productId, userId);
            response.put("status", "success");
            response.put("message", "Comments retrieved successfully");
            response.put("data", comments);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            logger.error("Error fetching comments: {}", e.getMessage());
            response.put("status", "error");
            response.put("message", "Failed to fetch comments: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
        }
    }
    
    // Add a new comment
    @PostMapping
    public ResponseEntity<Map<String, Object>> addComment(@RequestBody Map<String, Object> payload) {
        Map<String, Object> response = new HashMap<>();
        try {
            Long productId = Long.valueOf(payload.get("productId").toString());
            Long userId = Long.valueOf(payload.get("userId").toString());
            String content = payload.get("content").toString();
            Long parentCommentId = payload.get("parentCommentId") != null 
                ? Long.valueOf(payload.get("parentCommentId").toString()) 
                : null;
            
            logger.info("Adding comment for product: {} by user: {}", productId, userId);
            CommentDto comment = commentService.addComment(productId, userId, content, parentCommentId);
            response.put("status", "success");
            response.put("message", "Comment added successfully");
            response.put("data", comment);
            return ResponseEntity.status(HttpStatus.CREATED).body(response);
        } catch (Exception e) {
            logger.error("Error adding comment: {}", e.getMessage());
            response.put("status", "error");
            response.put("message", "Failed to add comment: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
        }
    }
    
    // Update a comment
    @PutMapping("/{commentId}")
    public ResponseEntity<Map<String, Object>> updateComment(
            @PathVariable Long commentId,
            @RequestBody Map<String, Object> payload) {
        Map<String, Object> response = new HashMap<>();
        try {
            Long userId = Long.valueOf(payload.get("userId").toString());
            String content = payload.get("content").toString();
            
            logger.info("Updating comment: {} by user: {}", commentId, userId);
            CommentDto comment = commentService.updateComment(commentId, userId, content);
            response.put("status", "success");
            response.put("message", "Comment updated successfully");
            response.put("data", comment);
            return ResponseEntity.ok(response);
        } catch (RuntimeException e) {
            logger.error("Error updating comment: {}", e.getMessage());
            response.put("status", "error");
            response.put("message", e.getMessage());
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body(response);
        } catch (Exception e) {
            logger.error("Error updating comment: {}", e.getMessage());
            response.put("status", "error");
            response.put("message", "Failed to update comment: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
        }
    }
    
    // Delete a comment
    @DeleteMapping("/{commentId}")
    public ResponseEntity<Map<String, Object>> deleteComment(
            @PathVariable Long commentId,
            @RequestParam Long userId,
            @RequestParam(defaultValue = "false") boolean isAdmin) {
        Map<String, Object> response = new HashMap<>();
        try {
            logger.info("Deleting comment: {} by user: {} (admin: {})", commentId, userId, isAdmin);
            commentService.deleteComment(commentId, userId, isAdmin);
            response.put("status", "success");
            response.put("message", "Comment deleted successfully");
            return ResponseEntity.ok(response);
        } catch (RuntimeException e) {
            logger.error("Error deleting comment: {}", e.getMessage());
            response.put("status", "error");
            response.put("message", e.getMessage());
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body(response);
        } catch (Exception e) {
            logger.error("Error deleting comment: {}", e.getMessage());
            response.put("status", "error");
            response.put("message", "Failed to delete comment: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
        }
    }
    
    // Toggle like on a comment
    @PostMapping("/{commentId}/like")
    public ResponseEntity<Map<String, Object>> toggleLike(
            @PathVariable Long commentId,
            @RequestBody Map<String, Object> payload) {
        Map<String, Object> response = new HashMap<>();
        try {
            Long userId = Long.valueOf(payload.get("userId").toString());
            logger.info("Toggling like for comment: {} by user: {}", commentId, userId);
            CommentDto comment = commentService.toggleLike(commentId, userId);
            response.put("status", "success");
            response.put("message", "Like toggled successfully");
            response.put("data", comment);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            logger.error("Error toggling like: {}", e.getMessage());
            response.put("status", "error");
            response.put("message", "Failed to toggle like: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
        }
    }
    
    // Get all comments (for admin)
    @GetMapping("/all")
    public ResponseEntity<Map<String, Object>> getAllComments() {
        Map<String, Object> response = new HashMap<>();
        try {
            logger.info("Fetching all comments for admin");
            List<CommentDto> comments = commentService.getAllComments();
            response.put("status", "success");
            response.put("message", "All comments retrieved successfully");
            response.put("data", comments);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            logger.error("Error fetching all comments: {}", e.getMessage());
            response.put("status", "error");
            response.put("message", "Failed to fetch comments: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
        }
    }
}
