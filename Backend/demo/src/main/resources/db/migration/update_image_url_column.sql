-- Migration: Update image_url column to LONGTEXT to support base64 images
-- Run this in Laragon HeidiSQL or MySQL console

USE bookstore;

-- Check current column type
SHOW COLUMNS FROM books LIKE 'image_url';

-- Update column to LONGTEXT (can store up to 4GB)
ALTER TABLE books MODIFY COLUMN image_url LONGTEXT;

-- Verify the change
SHOW COLUMNS FROM books LIKE 'image_url';

-- Expected result: Type should be 'longtext'
