-- ============================================================
-- INSERT ADMIN ACCOUNT FOR A4 HANDICRAFT
-- ============================================================
-- Run this in phpMyAdmin SQL tab
-- ============================================================

-- First, delete any existing admin account (if any)
DELETE FROM user WHERE email = 'admin@a4handicraft.com';

-- Insert the admin/shopkeeper account
INSERT INTO user (username, email, password, role, location, phone_number) 
VALUES (
    'admin',
    'admin@a4handicraft.com',
    'b227bff0d28823d4599a39a5b55725b0811c9c13184087e9a122eb572e6ff139',
    'CHEF',
    'A4 Handicraft Store, Kathmandu',
    '+977-9800000000'
);

-- Verify the account was created
SELECT 'Admin account created!' as Status;
SELECT id, username, email, role FROM user WHERE email = 'admin@a4handicraft.com';

-- ============================================================
-- LOGIN CREDENTIALS:
--   Email: admin@a4handicraft.com
--   Password: admin123
-- ============================================================
