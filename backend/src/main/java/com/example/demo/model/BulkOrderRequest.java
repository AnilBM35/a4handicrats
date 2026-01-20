package com.example.demo.model;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "bulk_order_requests")
@JsonIgnoreProperties({"hibernateLazyInitializer", "handler"})
public class BulkOrderRequest {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @ManyToOne
    @JoinColumn(name = "product_id", nullable = false)
    private FoodItem product;

    @Column(nullable = false)
    private Integer quantity;

    @Column(columnDefinition = "TEXT")
    private String customizationDetails;

    @Column(nullable = false)
    private String status = "PENDING"; // PENDING, QUOTED, ACCEPTED, REJECTED

    private Double quotedUnitPrice;

    private Double advancePaymentRequired;

    @Column(columnDefinition = "TEXT")
    private String adminNotes;

    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
        updatedAt = LocalDateTime.now();
    }

    @PreUpdate
    protected void onUpdate() {
        updatedAt = LocalDateTime.now();
    }

    // Constructors
    public BulkOrderRequest() {}

    public BulkOrderRequest(User user, FoodItem product, Integer quantity, String customizationDetails) {
        this.user = user;
        this.product = product;
        this.quantity = quantity;
        this.customizationDetails = customizationDetails;
    }

    // Getters and Setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public User getUser() { return user; }
    public void setUser(User user) { this.user = user; }
    public FoodItem getProduct() { return product; }
    public void setProduct(FoodItem product) { this.product = product; }
    public Integer getQuantity() { return quantity; }
    public void setQuantity(Integer quantity) { this.quantity = quantity; }
    public String getCustomizationDetails() { return customizationDetails; }
    public void setCustomizationDetails(String customizationDetails) { this.customizationDetails = customizationDetails; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
    public Double getQuotedUnitPrice() { return quotedUnitPrice; }
    public void setQuotedUnitPrice(Double quotedUnitPrice) { this.quotedUnitPrice = quotedUnitPrice; }
    public Double getAdvancePaymentRequired() { return advancePaymentRequired; }
    public void setAdvancePaymentRequired(Double advancePaymentRequired) { this.advancePaymentRequired = advancePaymentRequired; }
    public String getAdminNotes() { return adminNotes; }
    public void setAdminNotes(String adminNotes) { this.adminNotes = adminNotes; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
    public LocalDateTime getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }
}
