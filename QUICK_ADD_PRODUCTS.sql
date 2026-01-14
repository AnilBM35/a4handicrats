-- ============================================================
-- QUICK ADD SAMPLE PRODUCTS
-- ============================================================
-- Just run this entire SQL in phpMyAdmin!
-- It will automatically use the first CHEF user it finds
-- ============================================================

-- Add sample handicraft products
-- Note: This uses user_id = 3, change if needed
INSERT INTO food_items (name, description, price, original_price, available, preparation_time, user_id, discount_percentage)
SELECT 
    'Traditional Dhaka Topi',
    'Authentic Nepali traditional hat made from premium Dhaka fabric',
    899.00,
    1200.00,
    1,
    '2-3 days',
    id,
    25
FROM user WHERE role = 'CHEF' LIMIT 1;

INSERT INTO food_items (name, description, price, original_price, available, preparation_time, user_id, discount_percentage)
SELECT 
    'Woolen Winter Cap',
    'Handmade warm woolen cap ideal for cold weather',
    599.00,
    799.00,
    1,
    '1-2 days',
    id,
    25
FROM user WHERE role = 'CHEF' LIMIT 1;

INSERT INTO food_items (name, description, price, original_price, available, preparation_time, user_id, discount_percentage)
SELECT 
    'Hemp Summer Hat',
    'Eco-friendly hemp hat perfect for summer',
    749.00,
    999.00,
    1,
    '2-3 days',
    id,
    25
FROM user WHERE role = 'CHEF' LIMIT 1;

INSERT INTO food_items (name, description, price, original_price, available, preparation_time, user_id, discount_percentage)
SELECT 
    'Silk Festival Hat',
    'Luxurious silk hat with intricate embroidery',
    1499.00,
    1999.00,
    1,
    '3-5 days',
    id,
    25
FROM user WHERE role = 'CHEF' LIMIT 1;

INSERT INTO food_items (name, description, price, original_price, available, preparation_time, user_id, discount_percentage)
SELECT 
    'Cotton Baseball Cap',
    'Comfortable cotton cap with A4 Handicraft logo',
    399.00,
    499.00,
    1,
    '1 day',
    id,
    20
FROM user WHERE role = 'CHEF' LIMIT 1;

-- Verify
SELECT 'Products added!' as Status;
SELECT id, name, price, user_id FROM food_items ORDER BY id DESC LIMIT 5;
