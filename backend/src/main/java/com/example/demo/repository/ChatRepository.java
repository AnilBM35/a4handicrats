package com.example.demo.repository;

import com.example.demo.model.BulkOrderRequest;
import com.example.demo.model.ChatMessage;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface ChatRepository extends JpaRepository<ChatMessage, Long> {
    List<ChatMessage> findByBulkOrderRequestOrderByTimestampAsc(BulkOrderRequest bulkOrderRequest);

    long countByBulkOrderRequest_IdAndSender_IdNotAndIsReadFalse(Long bulkOrderId, Long senderId);
    
    List<ChatMessage> findByBulkOrderRequest_IdAndSender_IdNotAndIsReadFalse(Long bulkOrderId, Long senderId);
}
