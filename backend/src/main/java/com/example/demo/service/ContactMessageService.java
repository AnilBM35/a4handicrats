package com.example.demo.service;

import com.example.demo.dto.ContactMessageDto;
import com.example.demo.model.ContactMessage;
import com.example.demo.model.UserProfile;
import com.example.demo.repository.ContactMessageRepository;
import com.example.demo.repository.UserProfileRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
public class ContactMessageService {
    
    private static final Logger logger = LoggerFactory.getLogger(ContactMessageService.class);
    
    @Autowired
    private ContactMessageRepository contactMessageRepository;
    
    @Autowired
    private UserProfileRepository userProfileRepository;
    
    /**
     * Create a new contact message
     */
    @Transactional
    public ContactMessage createContactMessage(ContactMessageDto dto) {
        logger.info("Creating contact message from: {}", dto.getEmail());
        
        ContactMessage contactMessage = new ContactMessage();
        contactMessage.setName(dto.getName());
        contactMessage.setEmail(dto.getEmail());
        contactMessage.setPhone(dto.getPhone());
        contactMessage.setSubject(dto.getSubject());
        contactMessage.setMessage(dto.getMessage());
        contactMessage.setUserId(dto.getUserId());
        
        // If user is logged in, get their profile picture
        if (dto.getUserId() != null) {
            UserProfile profile = userProfileRepository.findByUserId(dto.getUserId());
            if (profile != null && profile.getProfilePicture() != null) {
                contactMessage.setUserProfilePicture(profile.getProfilePicture());
            }
        }
        
        ContactMessage saved = contactMessageRepository.save(contactMessage);
        logger.info("Contact message created with ID: {}", saved.getId());
        return saved;
    }
    
    /**
     * Get all contact messages (ordered by newest first)
     */
    public List<Map<String, Object>> getAllContactMessages() {
        logger.info("Fetching all contact messages");
        List<ContactMessage> messages = contactMessageRepository.findAllByOrderByCreatedAtDesc();
        return messages.stream().map(this::convertToMap).collect(Collectors.toList());
    }
    
    /**
     * Get unread contact messages
     */
    public List<Map<String, Object>> getUnreadContactMessages() {
        logger.info("Fetching unread contact messages");
        List<ContactMessage> messages = contactMessageRepository.findByIsReadFalseOrderByCreatedAtDesc();
        return messages.stream().map(this::convertToMap).collect(Collectors.toList());
    }
    
    /**
     * Mark a message as read
     */
    @Transactional
    public void markAsRead(Long messageId) {
        logger.info("Marking message {} as read", messageId);
        Optional<ContactMessage> messageOpt = contactMessageRepository.findById(messageId);
        if (messageOpt.isPresent()) {
            ContactMessage message = messageOpt.get();
            message.setIsRead(true);
            contactMessageRepository.save(message);
        }
    }
    
    /**
     * Delete a contact message
     */
    @Transactional
    public void deleteContactMessage(Long messageId) {
        logger.info("Deleting contact message with ID: {}", messageId);
        contactMessageRepository.deleteById(messageId);
    }
    
    /**
     * Get count of unread messages
     */
    public long getUnreadCount() {
        return contactMessageRepository.countByIsReadFalse();
    }
    
    /**
     * Convert ContactMessage to Map for API response
     */
    private Map<String, Object> convertToMap(ContactMessage message) {
        Map<String, Object> map = new HashMap<>();
        map.put("id", message.getId());
        map.put("name", message.getName() != null ? message.getName() : "N/A");
        map.put("email", message.getEmail() != null ? message.getEmail() : "N/A");
        map.put("phone", message.getPhone() != null ? message.getPhone() : "N/A");
        map.put("subject", message.getSubject() != null ? message.getSubject() : "N/A");
        map.put("message", message.getMessage() != null ? message.getMessage() : "N/A");
        map.put("userId", message.getUserId());
        map.put("userProfilePicture", message.getUserProfilePicture());
        map.put("createdAt", message.getCreatedAt());
        map.put("isRead", message.getIsRead());
        return map;
    }
}
