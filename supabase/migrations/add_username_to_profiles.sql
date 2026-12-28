-- Add username column to profiles table
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS username TEXT UNIQUE;

-- For existing users without username, generate from their ID
UPDATE profiles SET username = SUBSTRING(id::TEXT, 1, 8) WHERE username IS NULL;
