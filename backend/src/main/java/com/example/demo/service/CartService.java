package com.example.demo.service;

import com.example.demo.dto.CartItemDto;
import com.example.demo.model.AddToCart;
import com.example.demo.model.FoodItem;
import com.example.demo.repository.AddToCartRepository;
import com.example.demo.repository.FoodItemRepository;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
public class CartService {

    @Autowired
    private AddToCartRepository addToCartRepository;

    @Autowired
    private FoodItemRepository foodItemRepository;
    
    private final ObjectMapper objectMapper = new ObjectMapper();

    @Transactional
    public AddToCart addToCart(Long userId, Long foodId, Integer quantity, String size) {
        FoodItem foodItem = foodItemRepository.findById(foodId)
            .orElseThrow(() -> new RuntimeException("Food item not found: " + foodId));

        if (!foodItem.getAvailable()) {
            throw new RuntimeException("Food item is not available: " + foodId);
        }

        // Validate stock availability for the selected size
        Integer availableStock = getAvailableStock(foodItem, size);
        if (availableStock == null || availableStock <= 0) {
            throw new RuntimeException("Selected size is out of stock");
        }

        // Check if cart item with same food ID and size already exists
        List<AddToCart> existingCartItems = addToCartRepository.findByUserId(userId);
        Optional<AddToCart> existingCartItem = existingCartItems.stream()
            .filter(item -> item.getFoodId().equals(foodId) && 
                           ((item.getSize() == null && size == null) || 
                            (item.getSize() != null && item.getSize().equals(size))))
            .findFirst();

        if (existingCartItem.isPresent()) {
            AddToCart cartItem = existingCartItem.get();
            int newQuantity = cartItem.getQuantity() + quantity;
            
            // Check if new quantity exceeds available stock
            if (newQuantity > availableStock) {
                throw new RuntimeException("Cannot add to cart. Only " + availableStock + " items available in stock");
            }
            
            cartItem.setQuantity(newQuantity);
            return addToCartRepository.save(cartItem);
        }

        // Check if requested quantity exceeds available stock for new item
        if (quantity > availableStock) {
            throw new RuntimeException("Cannot add to cart. Only " + availableStock + " items available in stock");
        }

        AddToCart newCartItem = new AddToCart(foodId, userId, quantity);
        newCartItem.setSize(size);
        return addToCartRepository.save(newCartItem);
    }
    
    // Helper method to get available stock for a specific size
    private Integer getAvailableStock(FoodItem foodItem, String size) {
        if (size == null || foodItem.getSizes() == null || foodItem.getSizes().trim().isEmpty()) {
            System.out.println("⚠️ Size validation failed - size: " + size + ", foodItem.getSizes(): " + foodItem.getSizes());
            return 999; // Return a high number if sizes are not properly configured
        }
        
        try {
            String sizesJson = foodItem.getSizes().trim();
            System.out.println("📦 Parsing sizes JSON: " + sizesJson + " for size: " + size);
            
            // Parse the JSON using ObjectMapper
            JsonNode rootNode = objectMapper.readTree(sizesJson);
            
            // Get the specific size node
            JsonNode sizeNode = rootNode.get(size);
            if (sizeNode == null) {
                System.out.println("⚠️ Size '" + size + "' not found in JSON");
                return 999; // Return high number if size not found
            }
            
            // Check if the size is available
            JsonNode availableNode = sizeNode.get("available");
            if (availableNode != null && !availableNode.asBoolean()) {
                System.out.println("❌ Size '" + size + "' is marked as not available");
                return 0;
            }
            
            // Get the stock value
            JsonNode stockNode = sizeNode.get("stock");
            if (stockNode == null) {
                System.out.println("⚠️ Stock value not found for size '" + size + "'");
                return 999;
            }
            
            int stock = stockNode.asInt();
            System.out.println("✅ Available stock for size '" + size + "': " + stock);
            return stock;
            
        } catch (Exception e) {
            System.err.println("❌ Error parsing sizes JSON: " + e.getMessage());
            e.printStackTrace();
            return 999; // Return high number on error to avoid blocking legitimate purchases
        }
    }

    public List<CartItemDto> getCartItemsByUser(Long userId) {
        List<AddToCart> cartItems = addToCartRepository.findByUserId(userId);
        return cartItems.stream().map(this::convertToDto).collect(Collectors.toList());
    }

    @Transactional
    public CartItemDto increaseQuantity(Long userId, Long foodId) {
        AddToCart cartItem = addToCartRepository.findByUserIdAndFoodId(userId, foodId)
            .orElseThrow(() -> new RuntimeException("Cart item not found"));
        cartItem.setQuantity(cartItem.getQuantity() + 1);
        addToCartRepository.save(cartItem);
        return convertToDto(cartItem);
    }

    @Transactional
    public CartItemDto increaseQuantityById(Long cartItemId) {
        AddToCart cartItem = addToCartRepository.findById(cartItemId)
            .orElseThrow(() -> new RuntimeException("Cart item not found"));
        
        // Validate stock availability
        FoodItem foodItem = foodItemRepository.findById(cartItem.getFoodId())
            .orElseThrow(() -> new RuntimeException("Food item not found"));
        
        Integer availableStock = getAvailableStock(foodItem, cartItem.getSize());
        if (availableStock != null && cartItem.getQuantity() + 1 > availableStock) {
            throw new RuntimeException("Cannot increase quantity. Only " + availableStock + " items available in stock");
        }
        
        cartItem.setQuantity(cartItem.getQuantity() + 1);
        addToCartRepository.save(cartItem);
        return convertToDto(cartItem);
    }

    @Transactional
    public CartItemDto decreaseQuantity(Long userId, Long foodId) {
        AddToCart cartItem = addToCartRepository.findByUserIdAndFoodId(userId, foodId)
            .orElseThrow(() -> new RuntimeException("Cart item not found"));
        if (cartItem.getQuantity() <= 1) {
            throw new RuntimeException("Quantity cannot be less than 1");
        }
        cartItem.setQuantity(cartItem.getQuantity() - 1);
        addToCartRepository.save(cartItem);
        return convertToDto(cartItem);
    }

    @Transactional
    public CartItemDto decreaseQuantityById(Long cartItemId) {
        AddToCart cartItem = addToCartRepository.findById(cartItemId)
            .orElseThrow(() -> new RuntimeException("Cart item not found"));
        if (cartItem.getQuantity() <= 1) {
            throw new RuntimeException("Quantity cannot be less than 1");
        }
        cartItem.setQuantity(cartItem.getQuantity() - 1);
        addToCartRepository.save(cartItem);
        return convertToDto(cartItem);
    }

    @Transactional
    public void deleteCartItem(Long userId, Long foodId) {
        addToCartRepository.deleteByUserIdAndFoodId(userId, foodId);
    }

    @Transactional
    public void deleteCartItemById(Long cartItemId) {
        addToCartRepository.deleteById(cartItemId);
    }

    @Transactional
    public void clearCart(Long userId) {
        List<AddToCart> cartItems = addToCartRepository.findByUserId(userId);
        addToCartRepository.deleteAll(cartItems);
    }

    public CartItemDto convertToDto(AddToCart cartItem) {
        FoodItem foodItem = foodItemRepository.findById(cartItem.getFoodId())
            .orElseThrow(() -> new RuntimeException("Food item not found: " + cartItem.getFoodId()));

        CartItemDto dto = new CartItemDto();
        dto.setId(cartItem.getId());
        dto.setFoodId(cartItem.getFoodId());
        dto.setUserId(cartItem.getUserId());
        dto.setQuantity(cartItem.getQuantity());
        dto.setName(foodItem.getName());
        dto.setPrice(foodItem.getPrice() != null ? foodItem.getPrice() :
                     foodItem.getOriginalPrice() * (1 - (foodItem.getDiscountPercentage() != null ? foodItem.getDiscountPercentage() / 100 : 0)));
        // Use imagePath directly from the database
        dto.setImageUrl(foodItem.getImagePath() != null ? foodItem.getImagePath() : "");
        dto.setDescription(foodItem.getDescription());
        dto.setPreparationTime(foodItem.getPreparationTime());
        dto.setTags(foodItem.getTags());
        dto.setDiscountPercentage(foodItem.getDiscountPercentage());
        dto.setSize(cartItem.getSize()); // Add size from cart item
        return dto;
    }
}