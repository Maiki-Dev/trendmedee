-- Supabase RLS Policies Setup Script
-- Copy and run this in your Supabase SQL Editor (https://supabase.com/dashboard/project/_/sql)

-- 1. Enable RLS on articles table (if not already enabled)
ALTER TABLE articles ENABLE ROW LEVEL SECURITY;

-- 2. Allow Public Read Access (Everyone can view articles)
CREATE POLICY "Public articles are viewable by everyone" 
ON articles FOR SELECT 
USING (true);

-- 3. Allow Authenticated Users to Insert Articles
-- This ensures the user is logged in and sets themselves as author
CREATE POLICY "Users can insert their own articles" 
ON articles FOR INSERT 
TO authenticated 
WITH CHECK (auth.uid()::text = author_id);

-- 4. Allow Users to Update their own articles
CREATE POLICY "Users can update their own articles" 
ON articles FOR UPDATE 
TO authenticated 
USING (auth.uid()::text = author_id)
WITH CHECK (auth.uid()::text = author_id);

-- 5. Allow Users to Delete their own articles
CREATE POLICY "Users can delete their own articles" 
ON articles FOR DELETE 
TO authenticated 
USING (auth.uid()::text = author_id);

-- 6. EMERGENCY FIX for "admin-id" legacy data
-- This allows any authenticated user to claim/edit articles that have 'admin-id' as author
-- Useful if you migrated data with a placeholder ID
CREATE POLICY "Allow update on legacy admin articles" 
ON articles FOR UPDATE 
TO authenticated 
USING (author_id = 'admin-id' OR auth.uid()::text = author_id)
WITH CHECK (author_id = 'admin-id' OR auth.uid()::text = author_id);

CREATE POLICY "Allow delete on legacy admin articles" 
ON articles FOR DELETE 
TO authenticated 
USING (author_id = 'admin-id' OR auth.uid()::text = author_id);

-- OPTIONAL: If you are the only admin and want to bypass all checks easily:
-- Uncomment the line below to disable RLS temporarily (Not recommended for production)
-- ALTER TABLE articles DISABLE ROW LEVEL SECURITY;
