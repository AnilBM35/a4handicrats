-- ============================================================
-- ADD SAMPLE HANDICRAFT PRODUCTS FOR TESTING
-- ============================================================
-- Run this in phpMyAdmin SQL tab
-- Select 'a4handicraft' database first!
-- ============================================================

-- First, get your admin user ID (CHEF role)
-- Replace the user_id value below with your actual admin user ID

-- Sample products for A4 Handicraft
INSERT INTO food_items (name, description, price, original_price, available, preparation_time, user_id, discount_percentage, image_path)
VALUES
('Traditional Dhaka Topi', 'Authentic Nepali traditional hat made from premium Dhaka fabric. Perfect for cultural ceremonies and festivals.', 899.00, 1200.00, 1, '2-3 days', 3, 25, 'dhaka-topi.jpg'),

('Woolen Winter Cap', 'Handmade warm woolen cap ideal for cold weather. Made from pure wool with beautiful patterns.', 599.00, 799.00, 1, '1-2 days', 3, 25, 'woolen-cap.jpg'),

('Hemp Summer Hat', 'Eco-friendly hemp hat perfect for summer. Lightweight and breathable with UV protection.', 749.00, 999.00, 1, '2-3 days', 3, 25, 'hemp-hat.jpg'),

('Silk Festival Hat', 'Luxurious silk hat with intricate embroidery. Ideal for weddings and special occasions.', 1499.00, 1999.00, 1, '3-5 days', 3, 25, 'silk-hat.jpg'),

('Cotton Baseball Cap', 'Comfortable cotton cap with A4 Handicraft logo. Casual everyday wear.', 399.00, 499.00, 1, '1 day', 3, 20, 'cotton-cap.jpg'),

('Mixed Material Beanie', 'Trendy beanie made from blend of cotton and wool. Stylish and warm.', 549.00, 699.00, 1, '1-2 days', 3, 21, 'beanie-hat.jpg');

-- Add tags for products
INSERT INTO food_item_tags (food_item_id, tags)
VALUES
(1, 'Dhaka'),
(1, 'Traditional'),
(1, 'Festival'),
(2, 'Woolen'),
(2, 'Winter'),
(3, 'Hemp'),
(3, 'Summer'),
(3, 'Eco-friendly'),
(4, 'Silk'),
(4, 'Wedding'),
(4, 'Premium'),
(5, 'Cotton'),
(5, 'Casual'),
(6, 'Mixed'),
(6, 'Trendy');

-- Verify products were added
SELECT 'Products added successfully!' as Status;
SELECT id, name, price, available FROM food_items;

-- ============================================================
-- IMPORTANT NOTES:
-- 1. Make sure you replace 'user_id' value (3) with your actual admin user ID
-- 2. To find your user ID, run: SELECT id, username, email FROM user;
-- 3. The image_path values are placeholders - images won't show unless uploaded
-- ============================================================

-- To find your user ID:
-- SELECT id, username, email, role FROM user WHERE role = 'CHEF';
