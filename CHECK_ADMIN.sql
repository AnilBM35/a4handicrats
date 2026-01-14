-- ============================================================
-- CHECK IF ADMIN ACCOUNT EXISTS
-- ============================================================
-- Run this in phpMyAdmin to verify admin account
-- ============================================================

-- Check if admin exists
SELECT 
    id,
    username,
    email,
    role,
    location,
    phone_number,
    SUBSTRING(password, 1, 20) as password_preview,
    LENGTH(password) as password_length
FROM user 
WHERE email = 'admin@a4handicraft.com';

-- If no results above, admin account DOESN'T EXIST!
-- If you see results, admin account EXISTS!

-- Count all users
SELECT COUNT(*) as total_users FROM user;

-- Show all emails in database
SELECT id, username, email, role FROM user ORDER BY id DESC LIMIT 10;

-- ============================================================
-- WHAT TO DO:
-- 
-- IF ADMIN EXISTS (you see a row with admin@a4handicraft.com):
--   - Check if password_length = 64 (should be 64 characters)
--   - If not 64, the password is wrong!
--
-- IF ADMIN DOESN'T EXIST (no rows found):
--   - Run the INSERT_ADMIN.sql script again!
-- ============================================================
