-- Migration script to add size column to add_to_cart table
-- Database: a4handicraft

USE a4handicraft;

-- Add size column to add_to_cart table
ALTER TABLE add_to_cart ADD COLUMN IF NOT EXISTS size VARCHAR(10);

-- Verify the column was added
DESCRIBE add_to_cart;

-- Check existing cart items (optional)
SELECT * FROM add_to_cart;
