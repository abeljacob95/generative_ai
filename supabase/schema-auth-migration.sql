-- Run AFTER the initial schema.sql (Phase 6) in Supabase SQL Editor
-- Adds user_id columns and per-user Row Level Security

-- 1. Enable Email provider in Dashboard: Authentication → Providers → Email (enabled)

-- 2. Add user_id columns
ALTER TABLE generated_contents
  ADD COLUMN IF NOT EXISTS user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE;

ALTER TABLE generated_posters
  ADD COLUMN IF NOT EXISTS user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE;

CREATE INDEX IF NOT EXISTS idx_generated_contents_user_id
  ON generated_contents (user_id);

CREATE INDEX IF NOT EXISTS idx_generated_posters_user_id
  ON generated_posters (user_id);

-- 3. Remove old public policies
DROP POLICY IF EXISTS "Allow public read generated_contents" ON generated_contents;
DROP POLICY IF EXISTS "Allow public insert generated_contents" ON generated_contents;
DROP POLICY IF EXISTS "Allow public delete generated_contents" ON generated_contents;
DROP POLICY IF EXISTS "Allow public read generated_posters" ON generated_posters;
DROP POLICY IF EXISTS "Allow public insert generated_posters" ON generated_posters;
DROP POLICY IF EXISTS "Allow public delete generated_posters" ON generated_posters;

-- 4. Per-user policies (auth.uid() must match user_id)
CREATE POLICY "Users select own generated_contents"
  ON generated_contents FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users insert own generated_contents"
  ON generated_contents FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users delete own generated_contents"
  ON generated_contents FOR DELETE
  USING (auth.uid() = user_id);

CREATE POLICY "Users select own generated_posters"
  ON generated_posters FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users insert own generated_posters"
  ON generated_posters FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users delete own generated_posters"
  ON generated_posters FOR DELETE
  USING (auth.uid() = user_id);
