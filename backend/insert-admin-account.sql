-- ============================================================
-- A4 HANDICRAFT - ADMIN/SHOPKEEPER ACCOUNT
-- ============================================================
-- This creates a default admin account with CHEF role
-- CHEF role = Admin/Shopkeeper with full permissions
-- ============================================================

-- Check if admin email already exists and delete if found
DELETE FROM user WHERE email = 'admin@a4handicraft.com';

-- Insert Admin/Shopkeeper Account
INSERT INTO user (username, email, password, role, location, phone_number) 
VALUES (
    'admin',
    'admin@a4handicraft.com',
    'b227bff0d28823d4599a39a5b55725b0811c9c13184087e9a122eb572e6ff139',
    'CHEF',
    'A4 Handicraft Store, Kathmandu',
    '+977-9800000000'
);

-- ============================================================
-- LOGIN CREDENTIALS:
--   Email: admin@a4handicraft.com
--   Password: admin123
-- ============================================================
-- IMPORTANT: Change this password after first login!
-- ============================================================

SELECT 'Admin account created successfully!' as Status;
SELECT * FROM user WHERE email = 'admin@a4handicraft.com';
