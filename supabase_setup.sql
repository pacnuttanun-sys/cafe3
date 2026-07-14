-- Supabase Database Setup for Coffee Shop POS

-- 1. Products Table
CREATE TABLE IF NOT EXISTS public.products (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    price NUMERIC(10, 2) NOT NULL,
    category TEXT NOT NULL CHECK (category IN ('coffee', 'bakery')),
    image_url TEXT,
    created_at TIMESTAMPTZ DEFAULT now()
);

-- Enable RLS (Row Level Security) on products
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;

-- Allow public read and write access for POS system staff
CREATE POLICY "Allow public read access for products" ON public.products
    FOR SELECT USING (true);
CREATE POLICY "Allow all access for products to authenticated users" ON public.products
    ALL TO authenticated USING (true);

-- 2. Customers (Loyalty Members) Table
CREATE TABLE IF NOT EXISTS public.customers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    phone TEXT UNIQUE NOT NULL,
    points INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT now()
);

-- Enable RLS on customers
ALTER TABLE public.customers ENABLE ROW LEVEL SECURITY;

-- Allow read/write access to customers
CREATE POLICY "Allow read/write access for customers" ON public.customers
    ALL USING (true);

-- 3. Orders Table
CREATE TABLE IF NOT EXISTS public.orders (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    customer_id UUID REFERENCES public.customers(id) ON DELETE SET NULL,
    total_amount NUMERIC(10, 2) NOT NULL,
    points_earned INTEGER NOT NULL DEFAULT 0,
    points_redeemed INTEGER NOT NULL DEFAULT 0,
    items JSONB NOT NULL, -- Array of items: [{id, name, price, quantity}]
    created_at TIMESTAMPTZ DEFAULT now()
);

-- Enable RLS on orders
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;

-- Allow read/write access to orders
CREATE POLICY "Allow read/write access for orders" ON public.orders
    ALL USING (true);


-- 4. Seed Products Data (Coffee and Bakery Catalog)
INSERT INTO public.products (name, price, category, image_url) VALUES
('Espresso (Hot)', 50.00, 'coffee', 'https://images.unsplash.com/photo-1510707577719-0d859e0a89cd?auto=format&fit=crop&q=80&w=200'),
('Espresso (Iced)', 60.00, 'coffee', 'https://images.unsplash.com/photo-1517701604599-bb29b565090c?auto=format&fit=crop&q=80&w=200'),
('Americano (Hot)', 55.00, 'coffee', 'https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&q=80&w=200'),
('Americano (Iced)', 65.00, 'coffee', 'https://images.unsplash.com/photo-1497515114629-f71d768fd07c?auto=format&fit=crop&q=80&w=200'),
('Latte (Hot)', 60.00, 'coffee', 'https://images.unsplash.com/photo-1570968915860-54d5c301fc9f?auto=format&fit=crop&q=80&w=200'),
('Latte (Iced)', 70.00, 'coffee', 'https://images.unsplash.com/photo-1461023058943-07fcbe16d735?auto=format&fit=crop&q=80&w=200'),
('Cappuccino (Hot)', 60.00, 'coffee', 'https://images.unsplash.com/photo-1572442388796-11668a67e53d?auto=format&fit=crop&q=80&w=200'),
('Cappuccino (Iced)', 70.00, 'coffee', 'https://images.unsplash.com/photo-1553909489-cd47e0907980?auto=format&fit=crop&q=80&w=200'),
('Mocha (Iced)', 75.00, 'coffee', 'https://images.unsplash.com/photo-1541167760496-1628856ab772?auto=format&fit=crop&q=80&w=200'),
('Caramel Macchiato (Iced)', 80.00, 'coffee', 'https://images.unsplash.com/photo-1485808191679-5f86510681a2?auto=format&fit=crop&q=80&w=200'),
('Butter Croissant', 65.00, 'bakery', 'https://images.unsplash.com/photo-1555507036-ab1f4038808a?auto=format&fit=crop&q=80&w=200'),
('Chocolate Croissant', 75.00, 'bakery', 'https://images.unsplash.com/photo-1549889943-3a4b4f083eab?auto=format&fit=crop&q=80&w=200'),
('Blueberry Cheesecake', 120.00, 'bakery', 'https://images.unsplash.com/photo-1524351199679-46cddf530c04?auto=format&fit=crop&q=80&w=200'),
('Strawberry Tart', 110.00, 'bakery', 'https://images.unsplash.com/photo-1519869325930-281384150729?auto=format&fit=crop&q=80&w=200'),
('Brownie', 50.00, 'bakery', 'https://images.unsplash.com/photo-1606313564200-e75d5e30476c?auto=format&fit=crop&q=80&w=200'),
('Chocolate Chip Cookie', 40.00, 'bakery', 'https://images.unsplash.com/photo-1499636136210-6f4ee915583e?auto=format&fit=crop&q=80&w=200')
ON CONFLICT DO NOTHING;
