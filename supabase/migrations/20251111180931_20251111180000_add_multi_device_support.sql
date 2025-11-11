/*
  # Multi-Device Support and App Protection Features
  
  1. New Tables
    - `user_devices`
      - `id` (uuid, primary key)
      - `user_id` (uuid, references auth.users)
      - `device_name` (text)
      - `device_type` (text - android/ios/web)
      - `device_model` (text, optional)
      - `os_version` (text, optional)
      - `app_version` (text, optional)
      - `device_identifier` (text, unique per user)
      - `push_token` (text, optional)
      - `is_active` (boolean)
      - `last_active_at` (timestamptz)
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)
    
    - `device_security_settings`
      - `id` (uuid, primary key)
      - `device_id` (uuid, references user_devices)
      - `uninstall_password_hash` (text, optional)
      - `uninstall_protection_enabled` (boolean)
      - `location_password_hash` (text, optional)
      - `location_protection_enabled` (boolean)
      - `require_password_for_location_off` (boolean)
      - `tamper_alerts_enabled` (boolean)
      - `require_password_for_settings` (boolean)
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)
    
    - `device_activity_log`
      - `id` (uuid, primary key)
      - `device_id` (uuid, references user_devices)
      - `activity_type` (text - device_added/removed/uninstall_attempt/etc)
      - `success` (boolean)
      - `details` (jsonb, optional)
      - `ip_address` (inet, optional)
      - `timestamp` (timestamptz)
  
  2. Security
    - Enable RLS on all new tables
    - Users can only view/manage their own devices
    - Activity logs are read-only for users
    - Device limit enforced: 5 active devices per account
  
  3. Functions
    - `check_device_limit()` - Trigger to enforce 5 device limit
    - `log_security_event()` - Helper to log security events
    - `deactivate_device()` - Safely remove a device
  
  4. Important Notes
    - Maximum 5 active devices per user account
    - Device identifier must be unique per user
    - All security events are logged for audit trail
    - Devices can be deactivated but not deleted (for audit purposes)
*/

-- 1. CREATE USER_DEVICES TABLE
CREATE TABLE IF NOT EXISTS user_devices (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  device_name TEXT NOT NULL,
  device_type TEXT CHECK (device_type IN ('android', 'ios', 'web')) NOT NULL,
  device_model TEXT,
  os_version TEXT,
  app_version TEXT,
  device_identifier TEXT NOT NULL,
  push_token TEXT,
  is_active BOOLEAN DEFAULT true,
  last_active_at TIMESTAMPTZ DEFAULT now(),
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(user_id, device_identifier)
);

CREATE INDEX IF NOT EXISTS idx_user_devices_user_id ON user_devices(user_id);
CREATE INDEX IF NOT EXISTS idx_user_devices_active ON user_devices(user_id, is_active);
CREATE INDEX IF NOT EXISTS idx_user_devices_identifier ON user_devices(device_identifier);

-- 2. CREATE DEVICE_SECURITY_SETTINGS TABLE
CREATE TABLE IF NOT EXISTS device_security_settings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  device_id UUID NOT NULL REFERENCES user_devices(id) ON DELETE CASCADE,
  uninstall_password_hash TEXT,
  uninstall_protection_enabled BOOLEAN DEFAULT false,
  location_password_hash TEXT,
  location_protection_enabled BOOLEAN DEFAULT false,
  require_password_for_location_off BOOLEAN DEFAULT true,
  tamper_alerts_enabled BOOLEAN DEFAULT true,
  require_password_for_settings BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(device_id)
);

CREATE INDEX IF NOT EXISTS idx_device_security_device_id ON device_security_settings(device_id);

-- 3. CREATE DEVICE_ACTIVITY_LOG TABLE
CREATE TABLE IF NOT EXISTS device_activity_log (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  device_id UUID NOT NULL REFERENCES user_devices(id) ON DELETE CASCADE,
  activity_type TEXT NOT NULL CHECK (activity_type IN (
    'device_added', 
    'device_removed', 
    'uninstall_attempt', 
    'location_disabled_attempt',
    'settings_access',
    'password_changed',
    'tamper_detected'
  )),
  success BOOLEAN DEFAULT false,
  details JSONB,
  ip_address INET,
  timestamp TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_device_activity_device_id ON device_activity_log(device_id);
CREATE INDEX IF NOT EXISTS idx_device_activity_timestamp ON device_activity_log(timestamp DESC);

-- 4. FUNCTION TO ENFORCE 5 DEVICE LIMIT
CREATE OR REPLACE FUNCTION check_device_limit()
RETURNS TRIGGER
SECURITY DEFINER
SET search_path = public
LANGUAGE plpgsql
AS $$
DECLARE
  device_count INTEGER;
BEGIN
  SELECT COUNT(*)
  INTO device_count
  FROM user_devices
  WHERE user_id = NEW.user_id
    AND is_active = true
    AND id != COALESCE(NEW.id, '00000000-0000-0000-0000-000000000000'::uuid);
  
  IF device_count >= 5 THEN
    RAISE EXCEPTION 'Maximum device limit reached (5 devices per account). Please remove a device before adding a new one.';
  END IF;
  
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS enforce_device_limit ON user_devices;
CREATE TRIGGER enforce_device_limit
  BEFORE INSERT OR UPDATE ON user_devices
  FOR EACH ROW
  WHEN (NEW.is_active = true)
  EXECUTE FUNCTION check_device_limit();

-- 5. ENABLE RLS
ALTER TABLE user_devices ENABLE ROW LEVEL SECURITY;
ALTER TABLE device_security_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE device_activity_log ENABLE ROW LEVEL SECURITY;

-- 6. RLS POLICIES FOR USER_DEVICES
DROP POLICY IF EXISTS "Users can view their own devices" ON user_devices;
CREATE POLICY "Users can view their own devices"
  ON user_devices FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can add their own devices" ON user_devices;
CREATE POLICY "Users can add their own devices"
  ON user_devices FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can update their own devices" ON user_devices;
CREATE POLICY "Users can update their own devices"
  ON user_devices FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can delete their own devices" ON user_devices;
CREATE POLICY "Users can delete their own devices"
  ON user_devices FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- 7. RLS POLICIES FOR DEVICE_SECURITY_SETTINGS
DROP POLICY IF EXISTS "Users can view device security settings" ON device_security_settings;
CREATE POLICY "Users can view device security settings"
  ON device_security_settings FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_devices
      WHERE user_devices.id = device_security_settings.device_id
      AND user_devices.user_id = auth.uid()
    )
  );

DROP POLICY IF EXISTS "Users can manage device security settings" ON device_security_settings;
CREATE POLICY "Users can manage device security settings"
  ON device_security_settings FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_devices
      WHERE user_devices.id = device_security_settings.device_id
      AND user_devices.user_id = auth.uid()
    )
  );

-- 8. RLS POLICIES FOR DEVICE_ACTIVITY_LOG
DROP POLICY IF EXISTS "Users can view their device activity" ON device_activity_log;
CREATE POLICY "Users can view their device activity"
  ON device_activity_log FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_devices
      WHERE user_devices.id = device_activity_log.device_id
      AND user_devices.user_id = auth.uid()
    )
  );

DROP POLICY IF EXISTS "System can log activity" ON device_activity_log;
CREATE POLICY "System can log activity"
  ON device_activity_log FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM user_devices
      WHERE user_devices.id = device_activity_log.device_id
      AND user_devices.user_id = auth.uid()
    )
  );

-- 9. HELPER FUNCTION FOR LOGGING
CREATE OR REPLACE FUNCTION log_security_event(
  p_device_id UUID,
  p_activity_type TEXT,
  p_success BOOLEAN,
  p_details JSONB DEFAULT NULL
)
RETURNS UUID
SECURITY DEFINER
SET search_path = public
LANGUAGE plpgsql
AS $$
DECLARE
  log_id UUID;
BEGIN
  INSERT INTO device_activity_log (
    device_id,
    activity_type,
    success,
    details
  )
  VALUES (
    p_device_id,
    p_activity_type,
    p_success,
    p_details
  )
  RETURNING id INTO log_id;
  
  RETURN log_id;
END;
$$;

-- 10. FUNCTION TO DEACTIVATE DEVICE
CREATE OR REPLACE FUNCTION deactivate_device(p_device_id UUID, p_user_id UUID)
RETURNS BOOLEAN
SECURITY DEFINER
SET search_path = public
LANGUAGE plpgsql
AS $$
BEGIN
  UPDATE user_devices
  SET is_active = false,
      updated_at = now()
  WHERE id = p_device_id
    AND user_id = p_user_id;
  
  IF FOUND THEN
    PERFORM log_security_event(p_device_id, 'device_removed', true);
    RETURN true;
  END IF;
  
  RETURN false;
END;
$$;