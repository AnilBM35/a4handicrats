package com.example.demo.restcontroller;

import com.example.demo.dto.ContactMessageDto;
import com.example.demo.model.ContactMessage;
import com.example.demo.service.ContactMessageService;
import jakarta.validation.Valid;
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
@RequestMapping("/api/contact")
@CrossOrigin(origins = "*")
public class ContactMessageController {
    
    private static final Logger logger = LoggerFactory.getLogger(ContactMessageController.class);
    
    @Autowired
    private ContactMessageService contactMessageService;
    
    /**
     * Submit a new contact message
     * POST /api/contact/submit
     */
    @PostMapping("/submit")
    public ResponseEntity<Map<String, Object>> submitContactMessage(@Valid @RequestBody ContactMessageDto dto) {
        logger.info("Received contact message submission from: {}", dto.getEmail());
        Map<String, Object> response = new HashMap<>();
        
        try {
            ContactMessage message = contactMessageService.createContactMessage(dto);
            response.put("status", "success");
            response.put("message", "Thank you for contacting us! We'll get back to you soon.");
            response.put("data", message.getId());
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            logger.error("Error submitting contact message: ", e);
            response.put("status", "error");
            response.put("message", "Failed to submit contact message: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
        }
    }
    
    /**
     * Get all contact messages (Admin only)
     * GET /api/contact/all
     */
    @GetMapping("/all")
    public ResponseEntity<Map<String, Object>> getAllContactMessages() {
        logger.info("Fetching all contact messages");
        Map<String, Object> response = new HashMap<>();
        
        try {
            List<Map<String, Object>> messages = contactMessageService.getAllContactMessages();
            response.put("status", "success");
            response.put("data", messages);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            logger.error("Error fetching contact messages: ", e);
            response.put("status", "error");
            response.put("message", "Failed to fetch contact messages: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
        }
    }
    
    /**
     * Get unread contact messages (Admin only)
     * GET /api/contact/unread
     */
    @GetMapping("/unread")
    public ResponseEntity<Map<String, Object>> getUnreadContactMessages() {
        logger.info("Fetching unread contact messages");
        Map<String, Object> response = new HashMap<>();
        
        try {
            List<Map<String, Object>> messages = contactMessageService.getUnreadContactMessages();
            response.put("status", "success");
            response.put("data", messages);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            logger.error("Error fetching unread messages: ", e);
            response.put("status", "error");
            response.put("message", "Failed to fetch unread messages: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
        }
    }
    
    /**
     * Mark a message as read (Admin only)
     * PUT /api/contact/{id}/read
     */
    @PutMapping("/{id}/read")
    public ResponseEntity<Map<String, Object>> markAsRead(@PathVariable Long id) {
        logger.info("Marking message {} as read", id);
        Map<String, Object> response = new HashMap<>();
        
        try {
            contactMessageService.markAsRead(id);
            response.put("status", "success");
            response.put("message", "Message marked as read");
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            logger.error("Error marking message as read: ", e);
            response.put("status", "error");
            response.put("message", "Failed to mark message as read: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
        }
    }
    
    /**
     * Delete a contact message (Admin only)
     * DELETE /api/contact/{id}
     */
    @DeleteMapping("/{id}")
    public ResponseEntity<Map<String, Object>> deleteContactMessage(@PathVariable Long id) {
        logger.info("Deleting contact message with ID: {}", id);
        Map<String, Object> response = new HashMap<>();
        
        try {
            contactMessageService.deleteContactMessage(id);
            response.put("status", "success");
            response.put("message", "Contact message deleted successfully");
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            logger.error("Error deleting contact message: ", e);
            response.put("status", "error");
            response.put("message", "Failed to delete contact message: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
        }
    }
    
    /**
     * Get unread message count (Admin only)
     * GET /api/contact/unread/count
     */
    @GetMapping("/unread/count")
    public ResponseEntity<Map<String, Object>> getUnreadCount() {
        Map<String, Object> response = new HashMap<>();
        
        try {
            long count = contactMessageService.getUnreadCount();
            response.put("status", "success");
            response.put("count", count);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            logger.error("Error getting unread count: ", e);
            response.put("status", "error");
            response.put("message", "Failed to get unread count: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
        }
    }
}
