-- FIX RLS FINAL SCRIPT
-- Copy and run this in Supabase SQL Editor to allow ALL authenticated users full access.
-- This bypasses complex checks and is the most robust fix for admin panels.

-- 1. Temporarily disable RLS to clear any blocking state
ALTER TABLE articles DISABLE ROW LEVEL SECURITY;

-- 2. Drop ALL existing policies to avoid conflicts
DROP POLICY IF EXISTS "Public articles are viewable by everyone" ON articles;
DROP POLICY IF EXISTS "Public Read" ON articles;
DROP POLICY IF EXISTS "Users can insert their own articles" ON articles;
DROP POLICY IF EXISTS "Users can update their own articles" ON articles;
DROP POLICY IF EXISTS "Users can delete their own articles" ON articles;
DROP POLICY IF EXISTS "Allow update on legacy admin articles" ON articles;
DROP POLICY IF EXISTS "Allow delete on legacy admin articles" ON articles;
DROP POLICY IF EXISTS "Enable all access for authenticated users" ON articles;
DROP POLICY IF EXISTS "Authenticated Full Access" ON articles;

-- 3. Re-enable RLS
ALTER TABLE articles ENABLE ROW LEVEL SECURITY;

-- 4. Create SIMPLE, ROBUST policies
-- Policy 1: Everyone (public) can READ articles
CREATE POLICY "Public Read Access"
ON articles FOR SELECT
USING (true);

-- Policy 2: Authenticated users (Admins) can do EVERYTHING
-- This allows Insert, Update, Delete without checking author_id
-- This solves the "admin-id" vs "user-id" conflict permanently for logged-in users
CREATE POLICY "Admin Full Access"
ON articles FOR ALL
TO authenticated
USING (true)
WITH CHECK (true);
