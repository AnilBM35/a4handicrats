package com.example.demo.repository;

import com.example.demo.model.ContactMessage;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ContactMessageRepository extends JpaRepository<ContactMessage, Long> {
    
    // Find all messages ordered by creation date (newest first)
    List<ContactMessage> findAllByOrderByCreatedAtDesc();
    
    // Find unread messages
    List<ContactMessage> findByIsReadFalseOrderByCreatedAtDesc();
    
    // Find messages by user ID
    List<ContactMessage> findByUserIdOrderByCreatedAtDesc(Long userId);
    
    // Count unread messages
    long countByIsReadFalse();
}
