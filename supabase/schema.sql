-- Full schema for new projects (includes auth user_id + RLS)
-- Enable Email in: Authentication → Providers → Email

CREATE TABLE IF NOT EXISTS generated_contents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  topic TEXT NOT NULL,
  content_type TEXT NOT NULL,
  tone TEXT NOT NULL,
  length TEXT NOT NULL,
  generated_text TEXT NOT NULL,
  word_count INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_generated_contents_created_at
  ON generated_contents (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_generated_contents_user_id
  ON generated_contents (user_id);

CREATE TABLE IF NOT EXISTS generated_posters (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  style TEXT NOT NULL,
  color_scheme TEXT NOT NULL,
  size TEXT NOT NULL,
  image_url TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_generated_posters_created_at
  ON generated_posters (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_generated_posters_user_id
  ON generated_posters (user_id);

ALTER TABLE generated_contents ENABLE ROW LEVEL SECURITY;
ALTER TABLE generated_posters ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users select own generated_contents"
  ON generated_contents FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users insert own generated_contents"
  ON generated_contents FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users delete own generated_contents"
  ON generated_contents FOR DELETE USING (auth.uid() = user_id);

CREATE POLICY "Users select own generated_posters"
  ON generated_posters FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users insert own generated_posters"
  ON generated_posters FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users delete own generated_posters"
  ON generated_posters FOR DELETE USING (auth.uid() = user_id);
