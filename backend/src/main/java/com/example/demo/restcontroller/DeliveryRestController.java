package com.example.demo.restcontroller;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.example.demo.service.UserService;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/delivery")
public class DeliveryRestController {

    private static final Logger logger = LoggerFactory.getLogger(DeliveryRestController.class);

    @Autowired
    private UserService userService;

    @PutMapping("/{deliveryId}/location")
    public ResponseEntity<Map<String, Object>> updateDeliveryLocation(
            @PathVariable Long deliveryId,
            @RequestBody Map<String, Object> locationData) {
        logger.info("Received request to update location for delivery userId={}", deliveryId);
        Map<String, Object> response = new HashMap<>();
        
        try {
            if (deliveryId == null) {
                throw new IllegalArgumentException("deliveryId is required");
            }
            
            Double latitude = locationData.get("latitude") != null 
                ? ((Number) locationData.get("latitude")).doubleValue() 
                : null;
            Double longitude = locationData.get("longitude") != null 
                ? ((Number) locationData.get("longitude")).doubleValue() 
                : null;
            
            if (latitude == null || longitude == null) {
                throw new IllegalArgumentException("latitude and longitude are required");
            }
            
            // Format the coordinate string
            String coordinate = String.format("%.6f, %.6f", latitude, longitude);
            logger.info("Updating delivery location to: {}", coordinate);
            
            // Update the user profile with new coordinates
            userService.updateDeliveryPersonLocation(deliveryId, coordinate);
            
            response.put("status", "success");
            response.put("message", "Delivery location updated successfully");
            response.put("data", Map.of(
                "deliveryId", deliveryId,
                "latitude", latitude,
                "longitude", longitude,
                "coordinate", coordinate
            ));
            return ResponseEntity.ok(response);
            
        } catch (IllegalArgumentException e) {
            logger.warn("Error updating delivery location: {}", e.getMessage());
            response.put("status", "error");
            response.put("message", e.getMessage());
            response.put("data", null);
            return ResponseEntity.badRequest().body(response);
        } catch (Exception e) {
            logger.error("Unexpected error updating delivery location: {}", e.getMessage(), e);
            response.put("status", "error");
            response.put("message", "Failed to update delivery location: " + e.getMessage());
            response.put("data", null);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
        }
    }

    @GetMapping("/{deliveryId}/location")
    public ResponseEntity<Map<String, Object>> getDeliveryLocation(@PathVariable Long deliveryId) {
        logger.info("Received request to get location for delivery userId={}", deliveryId);
        Map<String, Object> response = new HashMap<>();
        
        try {
            if (deliveryId == null) {
                throw new IllegalArgumentException("deliveryId is required");
            }
            
            String coordinate = userService.getDeliveryPersonLocation(deliveryId);
            
            if (coordinate == null || coordinate.trim().isEmpty()) {
                response.put("status", "success");
                response.put("message", "No location found for delivery person");
                response.put("data", null);
                return ResponseEntity.ok(response);
            }
            
            // Parse coordinate string "lat, lon" to separate values
            String[] parts = coordinate.split(",");
            Double latitude = parts.length > 0 ? Double.parseDouble(parts[0].trim()) : null;
            Double longitude = parts.length > 1 ? Double.parseDouble(parts[1].trim()) : null;
            
            response.put("status", "success");
            response.put("message", "Delivery location retrieved successfully");
            response.put("data", Map.of(
                "deliveryId", deliveryId,
                "latitude", latitude,
                "longitude", longitude,
                "coordinate", coordinate
            ));
            return ResponseEntity.ok(response);
            
        } catch (IllegalArgumentException e) {
            logger.warn("Error getting delivery location: {}", e.getMessage());
            response.put("status", "error");
            response.put("message", e.getMessage());
            response.put("data", null);
            return ResponseEntity.badRequest().body(response);
        } catch (Exception e) {
            logger.error("Unexpected error getting delivery location: {}", e.getMessage(), e);
            response.put("status", "error");
            response.put("message", "Failed to get delivery location: " + e.getMessage());
            response.put("data", null);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
        }
    }
}
