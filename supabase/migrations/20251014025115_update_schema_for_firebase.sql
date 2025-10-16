/*
  # Update Schema for Firebase Integration

  ## Overview
  Update the database schema to work with Firebase for shop and product data.
  - Remove shops and products tables (now managed in Firebase)
  - Update orders table to use shop_id as text instead of foreign key
  - Update order_items to use product_id as text instead of foreign key
  - Keep profiles, orders, and order_items tables in Supabase

  ## Changes
  1. Drop foreign key constraints
  2. Alter shop_id and product_id columns to text type
  3. Drop shops and products tables

  ## Security
  - Maintain existing RLS policies for profiles, orders, and order_items
*/

-- Drop foreign key constraints and indexes
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.table_constraints
    WHERE constraint_name = 'order_items_product_id_fkey'
  ) THEN
    ALTER TABLE order_items DROP CONSTRAINT order_items_product_id_fkey;
  END IF;

  IF EXISTS (
    SELECT 1 FROM information_schema.table_constraints
    WHERE constraint_name = 'order_items_order_id_fkey'
  ) THEN
    ALTER TABLE order_items DROP CONSTRAINT order_items_order_id_fkey;
  END IF;

  IF EXISTS (
    SELECT 1 FROM information_schema.table_constraints
    WHERE constraint_name = 'orders_shop_id_fkey'
  ) THEN
    ALTER TABLE orders DROP CONSTRAINT orders_shop_id_fkey;
  END IF;
END $$;

-- Update orders table: change shop_id to text
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'orders' AND column_name = 'shop_id'
  ) THEN
    ALTER TABLE orders ALTER COLUMN shop_id TYPE text;
  END IF;
END $$;

-- Update order_items table: change product_id to text
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'order_items' AND column_name = 'product_id'
  ) THEN
    ALTER TABLE order_items ALTER COLUMN product_id TYPE text;
  END IF;
END $$;

-- Re-add foreign key for order_items to orders
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.table_constraints
    WHERE constraint_name = 'order_items_order_id_fkey'
  ) THEN
    ALTER TABLE order_items ADD CONSTRAINT order_items_order_id_fkey
      FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE;
  END IF;
END $$;

-- Drop products and shops tables if they exist
DROP TABLE IF EXISTS products CASCADE;
DROP TABLE IF EXISTS shops CASCADE;