-- ================================================
-- QUICK DATABASE SETUP FOR A4 HANDICRAFT
-- Just copy and paste this entire file into phpMyAdmin SQL tab
-- ================================================

USE a4handicraft;

-- Add new columns
ALTER TABLE food_items ADD COLUMN IF NOT EXISTS sizes TEXT AFTER preparation_time;
ALTER TABLE food_items ADD COLUMN IF NOT EXISTS category VARCHAR(50) DEFAULT 'mixed' AFTER sizes;

-- Create table for multiple images
CREATE TABLE IF NOT EXISTS food_items_image_paths (
    food_item_id BIGINT NOT NULL,
    image_path VARCHAR(500),
    FOREIGN KEY (food_item_id) REFERENCES food_items(id) ON DELETE CASCADE
);

-- Set defaults for existing products
UPDATE food_items SET category = 'mixed' WHERE category IS NULL;
UPDATE food_items SET sizes = '{"S":{"available":true,"stock":10},"M":{"available":true,"stock":10},"L":{"available":true,"stock":10}}' WHERE sizes IS NULL;

-- Add indexes
ALTER TABLE food_items ADD INDEX IF NOT EXISTS idx_category (category);

-- Done!
SELECT '✅ Database updated successfully! You can now use the new features.' as status;
