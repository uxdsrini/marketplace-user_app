/*
  # Grocery Marketplace Database Schema

  ## Overview
  This migration creates the complete database schema for a grocery marketplace application.

  ## New Tables

  ### 1. `profiles`
  User profile information for customers
  - `id` (uuid, primary key) - References auth.users
  - `email` (text) - User email
  - `full_name` (text) - User's full name
  - `phone` (text) - Phone number
  - `address` (text) - Delivery address
  - `city` (text) - City
  - `pincode` (text) - Postal code
  - `created_at` (timestamptz) - Account creation timestamp
  - `updated_at` (timestamptz) - Last update timestamp

  ### 2. `shops`
  Grocery shop information (from Google Places API)
  - `id` (uuid, primary key)
  - `google_place_id` (text, unique) - Google Places API ID
  - `name` (text) - Shop name
  - `address` (text) - Shop address
  - `phone` (text) - Shop phone
  - `latitude` (numeric) - Latitude coordinate
  - `longitude` (numeric) - Longitude coordinate
  - `image_url` (text) - Shop image
  - `rating` (numeric) - Shop rating
  - `is_active` (boolean) - Whether shop is accepting orders
  - `created_at` (timestamptz)
  - `updated_at` (timestamptz)

  ### 3. `products`
  Products available at shops
  - `id` (uuid, primary key)
  - `shop_id` (uuid, foreign key) - References shops table
  - `name` (text) - Product name
  - `description` (text) - Product description
  - `category` (text) - Product category (Fruits, Vegetables, Dairy, etc.)
  - `image_url` (text) - Product image
  - `mrp` (numeric) - Maximum retail price
  - `discount_percentage` (numeric) - Discount percentage
  - `selling_price` (numeric) - Final selling price
  - `unit` (text) - Unit of measurement (kg, piece, liter, etc.)
  - `stock_quantity` (integer) - Available stock
  - `is_available` (boolean) - Product availability
  - `created_at` (timestamptz)
  - `updated_at` (timestamptz)

  ### 4. `orders`
  Customer orders
  - `id` (uuid, primary key)
  - `user_id` (uuid, foreign key) - References auth.users
  - `shop_id` (uuid, foreign key) - References shops table
  - `order_number` (text, unique) - Human-readable order number
  - `total_amount` (numeric) - Total order amount
  - `discount_amount` (numeric) - Total discount applied
  - `final_amount` (numeric) - Final payable amount
  - `payment_method` (text) - COD or UPI
  - `payment_status` (text) - pending, completed, failed
  - `order_status` (text) - placed, confirmed, preparing, out_for_delivery, delivered, cancelled
  - `delivery_address` (text) - Delivery address
  - `delivery_phone` (text) - Delivery contact number
  - `customer_notes` (text) - Special instructions
  - `created_at` (timestamptz) - Order placement time
  - `updated_at` (timestamptz)

  ### 5. `order_items`
  Individual items in each order
  - `id` (uuid, primary key)
  - `order_id` (uuid, foreign key) - References orders table
  - `product_id` (uuid, foreign key) - References products table
  - `product_name` (text) - Product name snapshot
  - `quantity` (integer) - Quantity ordered
  - `unit_price` (numeric) - Price per unit
  - `total_price` (numeric) - Total for this item
  - `created_at` (timestamptz)

  ## Security
  - Enable RLS on all tables
  - Profiles: Users can read/update their own profile
  - Shops: Public read access, authenticated users only
  - Products: Public read access
  - Orders: Users can create and read their own orders
  - Order Items: Users can read their own order items
*/

-- Create profiles table
CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email text,
  full_name text,
  phone text,
  address text,
  city text,
  pincode text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own profile"
  ON profiles FOR SELECT
  TO authenticated
  USING (auth.uid() = id);

CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can insert own profile"
  ON profiles FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = id);

-- Create shops table
CREATE TABLE IF NOT EXISTS shops (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  google_place_id text UNIQUE,
  name text NOT NULL,
  address text,
  phone text,
  latitude numeric,
  longitude numeric,
  image_url text,
  rating numeric DEFAULT 0,
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE shops ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view active shops"
  ON shops FOR SELECT
  TO authenticated
  USING (is_active = true);

-- Create products table
CREATE TABLE IF NOT EXISTS products (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  shop_id uuid NOT NULL REFERENCES shops(id) ON DELETE CASCADE,
  name text NOT NULL,
  description text,
  category text DEFAULT 'General',
  image_url text,
  mrp numeric NOT NULL,
  discount_percentage numeric DEFAULT 0,
  selling_price numeric NOT NULL,
  unit text DEFAULT 'piece',
  stock_quantity integer DEFAULT 0,
  is_available boolean DEFAULT true,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE products ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view available products"
  ON products FOR SELECT
  TO authenticated
  USING (is_available = true);

-- Create orders table
CREATE TABLE IF NOT EXISTS orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  shop_id uuid NOT NULL REFERENCES shops(id) ON DELETE CASCADE,
  order_number text UNIQUE NOT NULL,
  total_amount numeric NOT NULL,
  discount_amount numeric DEFAULT 0,
  final_amount numeric NOT NULL,
  payment_method text NOT NULL,
  payment_status text DEFAULT 'pending',
  order_status text DEFAULT 'placed',
  delivery_address text NOT NULL,
  delivery_phone text NOT NULL,
  customer_notes text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE orders ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own orders"
  ON orders FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create own orders"
  ON orders FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

-- Create order_items table
CREATE TABLE IF NOT EXISTS order_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id uuid NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  product_id uuid NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  product_name text NOT NULL,
  quantity integer NOT NULL,
  unit_price numeric NOT NULL,
  total_price numeric NOT NULL,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE order_items ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own order items"
  ON order_items FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM orders
      WHERE orders.id = order_items.order_id
      AND orders.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can create order items"
  ON order_items FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM orders
      WHERE orders.id = order_items.order_id
      AND orders.user_id = auth.uid()
    )
  );

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_products_shop_id ON products(shop_id);
CREATE INDEX IF NOT EXISTS idx_orders_user_id ON orders(user_id);
CREATE INDEX IF NOT EXISTS idx_orders_shop_id ON orders(shop_id);
CREATE INDEX IF NOT EXISTS idx_order_items_order_id ON order_items(order_id);
CREATE INDEX IF NOT EXISTS idx_order_items_product_id ON order_items(product_id);