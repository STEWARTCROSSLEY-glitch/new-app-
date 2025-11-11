/*
  # Fix Function Search Path Security Issue

  1. Security Fix
    - Set immutable search_path on functions
    - Prevents search_path manipulation attacks
    - Ensures functions execute with predictable schema resolution

  2. Changes
    - Drop trigger first, then functions
    - Recreate functions with SECURITY DEFINER and fixed search_path
    - Recreate trigger
    - Add schema qualification for extra safety

  3. Security Impact
    - Prevents privilege escalation via search_path manipulation
    - Functions now execute with known, fixed schema context
    - Best practice for PostgreSQL security
*/

-- Drop trigger first
DROP TRIGGER IF EXISTS trigger_auto_generate_linking_code ON public.profiles;

-- Drop existing functions
DROP FUNCTION IF EXISTS auto_generate_linking_code();
DROP FUNCTION IF EXISTS generate_linking_code();

-- Recreate generate_linking_code with secure search_path
CREATE OR REPLACE FUNCTION public.generate_linking_code()
RETURNS TEXT
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  code TEXT;
  code_exists BOOLEAN;
BEGIN
  LOOP
    -- Generate random 6-character code (uppercase letters and numbers)
    code := UPPER(SUBSTRING(MD5(RANDOM()::TEXT) FROM 1 FOR 6));
    
    -- Check if code already exists (fully qualified table reference)
    SELECT EXISTS(SELECT 1 FROM public.profiles WHERE linking_code = code) INTO code_exists;
    
    -- Exit loop if code is unique
    EXIT WHEN NOT code_exists;
  END LOOP;
  
  RETURN code;
END;
$$;

-- Recreate auto_generate_linking_code with secure search_path
CREATE OR REPLACE FUNCTION public.auto_generate_linking_code()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
BEGIN
  IF NEW.role = 'guardian' AND NEW.linking_code IS NULL THEN
    NEW.linking_code := public.generate_linking_code();
  END IF;
  RETURN NEW;
END;
$$;

-- Recreate trigger
CREATE TRIGGER trigger_auto_generate_linking_code
BEFORE INSERT ON public.profiles
FOR EACH ROW
EXECUTE FUNCTION public.auto_generate_linking_code();

-- Add helpful comments
COMMENT ON FUNCTION public.generate_linking_code() IS 
'Generates unique 6-character linking codes for guardian accounts. Uses SECURITY DEFINER with fixed search_path to prevent search_path manipulation attacks.';

COMMENT ON FUNCTION public.auto_generate_linking_code() IS 
'Trigger function that auto-generates linking codes for new guardian profiles. Uses SECURITY DEFINER with fixed search_path for security.';
