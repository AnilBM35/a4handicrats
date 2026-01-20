package com.example.demo.restcontroller;

import com.example.demo.model.BulkOrderRequest;
import com.example.demo.model.ChatMessage;
import com.example.demo.model.User;
import com.example.demo.repository.BulkOrderRequestRepository;
import com.example.demo.repository.ChatRepository;
import com.example.demo.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.messaging.handler.annotation.DestinationVariable;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.handler.annotation.Payload;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@RestController
@CrossOrigin(origins = "http://localhost:3000")
public class ChatController {

    @Autowired
    private SimpMessagingTemplate messagingTemplate;

    @Autowired
    private ChatRepository chatRepo;

    @Autowired
    private BulkOrderRequestRepository bulkOrderRepo;

    @Autowired
    private UserRepository userRepo;

    @MessageMapping("/chat.sendMessage/{bulkOrderId}")
    public void sendMessage(@DestinationVariable Long bulkOrderId, @Payload Map<String, Object> chatMessageData) {
        try {
            Long senderId = Long.valueOf(chatMessageData.get("senderId").toString());
            String content = (String) chatMessageData.get("content");

            Optional<BulkOrderRequest> orderOpt = bulkOrderRepo.findById(bulkOrderId);
            Optional<User> userOpt = userRepo.findById(senderId);

            if (orderOpt.isPresent() && userOpt.isPresent()) {
                ChatMessage chatMessage = new ChatMessage(orderOpt.get(), userOpt.get(), content);
                chatRepo.save(chatMessage);

                // Broadcast to all subscribers of this bulk order
                messagingTemplate.convertAndSend("/topic/bulk-order-" + bulkOrderId, chatMessage);
            }
        } catch (Exception e) {
            System.err.println("Error in sendMessage: " + e.getMessage());
        }
    }

    @GetMapping("/api/chat/history/{bulkOrderId}")
    public Map<String, Object> getChatHistory(@PathVariable Long bulkOrderId) {
        Map<String, Object> response = new HashMap<>();
        try {
            Optional<BulkOrderRequest> orderOpt = bulkOrderRepo.findById(bulkOrderId);
            if (orderOpt.isPresent()) {
                List<ChatMessage> history = chatRepo.findByBulkOrderRequestOrderByTimestampAsc(orderOpt.get());
                response.put("status", "success");
                response.put("data", history);
            } else {
                response.put("status", "error");
                response.put("message", "Bulk order not found");
            }
        } catch (Exception e) {
            response.put("status", "error");
            response.put("message", "Failed to fetch chat history: " + e.getMessage());
        }
        return response;
    }
    @GetMapping("/api/chat/unread/{bulkOrderId}")
    public Map<String, Object> getUnreadCount(@PathVariable Long bulkOrderId, @RequestParam Long userId) {
        Map<String, Object> response = new HashMap<>();
        try {
            long count = chatRepo.countByBulkOrderRequest_IdAndSender_IdNotAndIsReadFalse(bulkOrderId, userId);
            response.put("status", "success");
            response.put("count", count);
        } catch (Exception e) {
            response.put("status", "error");
            response.put("message", e.getMessage());
        }
        return response;
    }

    @PostMapping("/api/chat/mark-read/{bulkOrderId}")
    public Map<String, Object> markAsRead(@PathVariable Long bulkOrderId, @RequestParam Long userId) {
        Map<String, Object> response = new HashMap<>();
        try {
            List<ChatMessage> unreadMessages = chatRepo.findByBulkOrderRequest_IdAndSender_IdNotAndIsReadFalse(bulkOrderId, userId);
            if (!unreadMessages.isEmpty()) {
                unreadMessages.forEach(msg -> msg.setRead(true));
                chatRepo.saveAll(unreadMessages);
            }
            response.put("status", "success");
        } catch (Exception e) {
            response.put("status", "error");
            response.put("message", e.getMessage());
        }
        return response;
    }
}
