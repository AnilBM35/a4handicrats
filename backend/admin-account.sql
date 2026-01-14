-- Default Admin/Shopkeeper Account for A4 Handicraft
-- This account has CHEF role which acts as Admin/Shopkeeper
-- Username: admin
-- Password: admin123 (You should change this after first login)

-- Note: The password is hashed. The plain text password is: admin123
-- Make sure to change this password after first login for security!

INSERT INTO user (username, email, password, role, location, phone_number) 
VALUES (
    'admin',
    'admin@a4handicraft.com',
    'admin123',  -- This should be hashed in your actual implementation
    'CHEF',       -- CHEF role serves as Admin/Shopkeeper
    'A4 Handicraft Store',
    '+977-9800000000'
);

-- To use this:
-- 1. Make sure your database 'gharkoswad' exists
-- 2. Run this SQL in MySQL:
--    mysql -u root -p gharkoswad < admin-account.sql
-- 
-- Or execute in MySQL Workbench/phpMyAdmin
-- 
-- Login Credentials:
-- Email: admin@a4handicraft.com
-- Password: admin123
-- 
-- IMPORTANT: Change the password immediately after first login!
