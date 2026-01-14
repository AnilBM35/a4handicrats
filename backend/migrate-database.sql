-- ============================================================
-- DATABASE MIGRATION: gharkoswad -> a4handicraft
-- ============================================================
-- This script renames the database from gharkoswad to a4handicraft
-- Execute this in phpMyAdmin or MySQL command line
-- ============================================================

-- Create new database
CREATE DATABASE IF NOT EXISTS a4handicraft;

-- Copy all tables from gharkoswad to a4handicraft
-- Note: Run this in phpMyAdmin SQL tab or MySQL command line

-- Step 1: Dump the old database (run in terminal)
-- mysqldump -u root -p gharkoswad > gharkoswad_backup.sql

-- Step 2: Import to new database (run in terminal)
-- mysql -u root -p a4handicraft < gharkoswad_backup.sql

-- Alternative: Quick copy using SQL
-- Copy all data from gharkoswad to a4handicraft

-- For each table, run:
-- CREATE TABLE a4handicraft.table_name LIKE gharkoswad.table_name;
-- INSERT INTO a4handicraft.table_name SELECT * FROM gharkoswad.table_name;

-- ============================================================
-- QUICK MIGRATION (Copy tables one by one)
-- ============================================================

-- Copy user table
CREATE TABLE IF NOT EXISTS a4handicraft.user LIKE gharkoswad.user;
INSERT INTO a4handicraft.user SELECT * FROM gharkoswad.user;

-- Copy food_items table (will be renamed to products later)
CREATE TABLE IF NOT EXISTS a4handicraft.food_items LIKE gharkoswad.food_items;
INSERT INTO a4handicraft.food_items SELECT * FROM gharkoswad.food_items;

-- Copy orders table
CREATE TABLE IF NOT EXISTS a4handicraft.orders LIKE gharkoswad.orders;
INSERT INTO a4handicraft.orders SELECT * FROM gharkoswad.orders;

-- Copy order_items table
CREATE TABLE IF NOT EXISTS a4handicraft.order_items LIKE gharkoswad.order_items;
INSERT INTO a4handicraft.order_items SELECT * FROM gharkoswad.order_items;

-- Copy cart table
CREATE TABLE IF NOT EXISTS a4handicraft.cart LIKE gharkoswad.cart;
INSERT INTO a4handicraft.cart SELECT * FROM gharkoswad.cart;

-- Copy cart_items table
CREATE TABLE IF NOT EXISTS a4handicraft.cart_items LIKE gharkoswad.cart_items;
INSERT INTO a4handicraft.cart_items SELECT * FROM gharkoswad.cart_items;

-- Copy otp table
CREATE TABLE IF NOT EXISTS a4handicraft.otp LIKE gharkoswad.otp;
INSERT INTO a4handicraft.otp SELECT * FROM gharkoswad.otp;

-- Copy pending_user table
CREATE TABLE IF NOT EXISTS a4handicraft.pending_user LIKE gharkoswad.pending_user;
INSERT INTO a4handicraft.pending_user SELECT * FROM gharkoswad.pending_user;

-- Copy user_profiles table
CREATE TABLE IF NOT EXISTS a4handicraft.user_profiles LIKE gharkoswad.user_profiles;
INSERT INTO a4handicraft.user_profiles SELECT * FROM gharkoswad.user_profiles;

-- Copy food_item_tags table
CREATE TABLE IF NOT EXISTS a4handicraft.food_item_tags LIKE gharkoswad.food_item_tags;
INSERT INTO a4handicraft.food_item_tags SELECT * FROM gharkoswad.food_item_tags;

-- Copy reviews table
CREATE TABLE IF NOT EXISTS a4handicraft.reviews LIKE gharkoswad.reviews;
INSERT INTO a4handicraft.reviews SELECT * FROM gharkoswad.reviews;

-- Copy feed_posts table
CREATE TABLE IF NOT EXISTS a4handicraft.feed_posts LIKE gharkoswad.feed_posts;
INSERT INTO a4handicraft.feed_posts SELECT * FROM gharkoswad.feed_posts;

-- ============================================================
-- VERIFY DATA
-- ============================================================
SELECT 'Migration Complete! Verifying data...' as Status;
SELECT COUNT(*) as total_users FROM a4handicraft.user;
SELECT COUNT(*) as total_products FROM a4handicraft.food_items;
SELECT COUNT(*) as total_orders FROM a4handicraft.orders;

-- ============================================================
-- CLEANUP (Optional - Only after verifying data)
-- ============================================================
-- DROP DATABASE gharkoswad;  -- Uncomment to delete old database
