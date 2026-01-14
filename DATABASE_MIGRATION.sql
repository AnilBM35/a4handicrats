-- ================================================
-- DATABASE MIGRATION FOR A4 HANDICRAFT
-- Adds support for multiple images, sizes, and categories
-- ================================================

USE a4handicraft;

-- ================================================
-- STEP 1: Add new columns to food_items table
-- ================================================

-- Add sizes column to store JSON data
ALTER TABLE food_items 
ADD COLUMN IF NOT EXISTS sizes TEXT 
COMMENT 'JSON string storing size availability and stock: {"S":{"available":true,"stock":10},...}'
AFTER preparation_time;

-- Add category column
ALTER TABLE food_items 
ADD COLUMN IF NOT EXISTS category VARCHAR(50) 
DEFAULT 'mixed' 
COMMENT 'Product category: silk, hemp, cotton, mixed'
AFTER sizes;

-- ================================================
-- STEP 2: Create table for multiple image paths
-- ================================================

CREATE TABLE IF NOT EXISTS food_items_image_paths (
    food_item_id BIGINT NOT NULL,
    image_path VARCHAR(500),
    FOREIGN KEY (food_item_id) REFERENCES food_items(id) ON DELETE CASCADE,
    INDEX idx_food_item_id (food_item_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
COMMENT='Stores multiple image paths for each food item';

-- ================================================
-- STEP 3: Set default values for existing records
-- ================================================

-- Set default category for existing products
UPDATE food_items 
SET category = 'mixed' 
WHERE category IS NULL OR category = '';

-- Set default sizes for existing products (all sizes available with 10 stock each)
UPDATE food_items 
SET sizes = '{"S":{"available":true,"stock":10},"M":{"available":true,"stock":10},"L":{"available":true,"stock":10}}'
WHERE sizes IS NULL OR sizes = '';

-- Migrate existing imagePath to image_paths table
INSERT INTO food_items_image_paths (food_item_id, image_path)
SELECT id, image_path 
FROM food_items 
WHERE image_path IS NOT NULL 
AND image_path != ''
AND NOT EXISTS (
    SELECT 1 FROM food_items_image_paths 
    WHERE food_item_id = food_items.id
);

-- ================================================
-- STEP 4: Add indexes for better performance
-- ================================================

-- Index on category for faster filtering
ALTER TABLE food_items 
ADD INDEX IF NOT EXISTS idx_category (category);

-- Index on available for faster queries
ALTER TABLE food_items 
ADD INDEX IF NOT EXISTS idx_available (available);

-- ================================================
-- STEP 5: Verify the changes
-- ================================================

-- Check table structure
DESCRIBE food_items;

-- Check if image_paths table was created
DESCRIBE food_items_image_paths;

-- Count products by category
SELECT 
    category,
    COUNT(*) as product_count
FROM food_items
GROUP BY category;

-- Show sample data
SELECT 
    id,
    name,
    category,
    sizes,
    image_path,
    (SELECT COUNT(*) FROM food_items_image_paths WHERE food_item_id = food_items.id) as image_count
FROM food_items
LIMIT 5;

SELECT '✅ Database migration completed successfully!' as status;
