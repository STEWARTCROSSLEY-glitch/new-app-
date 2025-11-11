/*
  # Add Linking Codes for Parent-Child Account Connection

  1. Changes
    - Add `linking_code` column to profiles table
    - Add unique constraint on linking_code
    - Add function to generate unique linking codes
    - Add index for fast code lookups

  2. Purpose
    - Allow parents to have unique codes
    - Children can link to parents using these codes
    - Secure and easy account linking system
*/

-- Add linking_code column to profiles
ALTER TABLE profiles
ADD COLUMN IF NOT EXISTS linking_code TEXT UNIQUE;

-- Create index for fast linking code lookups
CREATE INDEX IF NOT EXISTS idx_profiles_linking_code
ON profiles(linking_code) WHERE linking_code IS NOT NULL;

-- Function to generate a random 6-character alphanumeric code
CREATE OR REPLACE FUNCTION generate_linking_code()
RETURNS TEXT AS $$
DECLARE
  code TEXT;
  exists BOOLEAN;
BEGIN
  LOOP
    -- Generate random 6-character code (uppercase letters and numbers)
    code := UPPER(SUBSTRING(MD5(RANDOM()::TEXT) FROM 1 FOR 6));
    
    -- Check if code already exists
    SELECT EXISTS(SELECT 1 FROM profiles WHERE linking_code = code) INTO exists;
    
    -- Exit loop if code is unique
    EXIT WHEN NOT exists;
  END LOOP;
  
  RETURN code;
END;
$$ LANGUAGE plpgsql;

-- Auto-generate linking codes for guardian profiles that don't have one
UPDATE profiles
SET linking_code = generate_linking_code()
WHERE role = 'guardian' AND linking_code IS NULL;

-- Create trigger to auto-generate linking code for new guardian accounts
CREATE OR REPLACE FUNCTION auto_generate_linking_code()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.role = 'guardian' AND NEW.linking_code IS NULL THEN
    NEW.linking_code := generate_linking_code();
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_auto_generate_linking_code
BEFORE INSERT ON profiles
FOR EACH ROW
EXECUTE FUNCTION auto_generate_linking_code();
