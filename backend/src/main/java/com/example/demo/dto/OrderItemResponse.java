package com.example.demo.dto;

public class OrderItemResponse {
    private Long orderItemId; // Added orderItemId field
    private FoodItemDto product; // Changed from foodItem to product for frontend consistency
    private Integer quantity;
    private Double price; // Added price field for convenience

    public OrderItemResponse() {
    }

    public OrderItemResponse(Long orderItemId, FoodItemDto product, Integer quantity) {
        this.orderItemId = orderItemId;
        this.product = product;
        this.quantity = quantity != null ? quantity : 0;
        this.price = product != null ? product.getPrice() : 0.0; // Set price from product
    }

    public Long getOrderItemId() {
        return orderItemId;
    }

    public void setOrderItemId(Long orderItemId) {
        this.orderItemId = orderItemId;
    }

    public FoodItemDto getProduct() {
        return product;
    }

    public void setProduct(FoodItemDto product) {
        this.product = product;
        this.price = product != null ? product.getPrice() : 0.0; // Update price when product is set
    }

    public Integer getQuantity() {
        return quantity;
    }

    public void setQuantity(Integer quantity) {
        this.quantity = quantity != null ? quantity : 0;
    }

    public Double getPrice() {
        return price;
    }

    public void setPrice(Double price) {
        this.price = price;
    }

    @Override
    public String toString() {
        return "OrderItemResponse{" +
                "orderItemId=" + orderItemId +
                ", product=" + product +
                ", quantity=" + quantity +
                ", price=" + price +
                '}';
    }
}