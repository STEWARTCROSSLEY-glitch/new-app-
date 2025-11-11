/*
  # SafeGuard Child Safety App - Complete Database Schema

  ## Overview
  This migration creates the complete database schema for the SafeGuard child safety application,
  including all features: content filtering, device lock, screen time management,
  activity monitoring, and user profiles.

  ## New Tables

  ### 1. profiles
  Stores child and guardian profile information
  - `id` (uuid, primary key) - User identifier
  - `name` (text) - Display name
  - `email` (text) - Email address
  - `phone` (text) - Phone number
  - `age` (int) - Child's age (null for guardians)
  - `role` (text) - 'child' or 'guardian'
  - `avatar_url` (text) - Profile photo URL
  - `device_name` (text) - Primary device name
  - `created_at` (timestamptz) - Account creation time
  - `updated_at` (timestamptz) - Last profile update

  ### 2. guardians
  Links guardians to children with relationship info
  - `id` (uuid, primary key)
  - `child_id` (uuid, foreign key) - References profiles
  - `guardian_id` (uuid, foreign key) - References profiles
  - `relationship` (text) - Mom, Dad, Grandparent, etc.
  - `status` (text) - 'active' or 'offline'
  - `created_at` (timestamptz)

  ### 3. sos_alerts
  Emergency SOS alert records
  - `id` (uuid, primary key)
  - `child_id` (uuid, foreign key)
  - `latitude` (float)
  - `longitude` (float)
  - `address` (text)
  - `status` (text) - 'active', 'acknowledged', 'resolved'
  - `triggered_at` (timestamptz)
  - `acknowledged_at` (timestamptz)
  - `acknowledged_by` (uuid, foreign key) - Guardian who responded
  - `resolved_at` (timestamptz)
  - `response_time_seconds` (int)

  ### 4. location_updates
  Real-time location tracking during emergencies

  ### 5. guardian_responses
  Tracks which guardians acknowledged alerts

  ### 6. content_filters
  Content filtering settings and blocked categories

  ### 7. blocked_attempts
  Log of blocked content access attempts

  ### 8. custom_filters
  Custom blocked/allowed URLs

  ### 9. device_locks
  Device lock events and schedules

  ### 10. screen_time_limits
  Daily and app-specific screen time limits

  ### 11. screen_time_sessions
  Individual app usage sessions

  ### 12. activity_logs
  Comprehensive device activity tracking

  ### 13. web_history
  Browser history with safety checks

  ### 14. search_history
  Search queries with flagging

  ### 15. app_settings
  Application-wide settings

  ## Security
  - Enable RLS on all tables
  - Add policies for authenticated access with ownership checks
*/

-- Create profiles table
CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  email text UNIQUE,
  phone text,
  age int,
  role text NOT NULL CHECK (role IN ('child', 'guardian')),
  avatar_url text,
  device_name text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create guardians relationship table
CREATE TABLE IF NOT EXISTS guardians (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  child_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  guardian_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  relationship text NOT NULL,
  status text DEFAULT 'active' CHECK (status IN ('active', 'offline')),
  created_at timestamptz DEFAULT now(),
  UNIQUE(child_id, guardian_id)
);

-- Create SOS alerts table
CREATE TABLE IF NOT EXISTS sos_alerts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  child_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  latitude float NOT NULL,
  longitude float NOT NULL,
  address text,
  status text DEFAULT 'active' CHECK (status IN ('active', 'acknowledged', 'resolved')),
  triggered_at timestamptz DEFAULT now(),
  acknowledged_at timestamptz,
  acknowledged_by uuid REFERENCES profiles(id),
  resolved_at timestamptz,
  response_time_seconds int
);

-- Create location updates table
CREATE TABLE IF NOT EXISTS location_updates (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  alert_id uuid NOT NULL REFERENCES sos_alerts(id) ON DELETE CASCADE,
  latitude float NOT NULL,
  longitude float NOT NULL,
  accuracy float DEFAULT 20,
  timestamp timestamptz DEFAULT now()
);

-- Create guardian responses table
CREATE TABLE IF NOT EXISTS guardian_responses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  alert_id uuid NOT NULL REFERENCES sos_alerts(id) ON DELETE CASCADE,
  guardian_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  acknowledged_at timestamptz DEFAULT now(),
  is_first_responder boolean DEFAULT false,
  UNIQUE(alert_id, guardian_id)
);

-- Create content filters table
CREATE TABLE IF NOT EXISTS content_filters (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  child_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  category text NOT NULL,
  enabled boolean DEFAULT true,
  strictness text DEFAULT 'high' CHECK (strictness IN ('low', 'medium', 'high', 'very_high')),
  updated_at timestamptz DEFAULT now(),
  UNIQUE(child_id, category)
);

-- Create blocked attempts table
CREATE TABLE IF NOT EXISTS blocked_attempts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  child_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  url text,
  app_name text,
  category text NOT NULL,
  reason text,
  timestamp timestamptz DEFAULT now()
);

-- Create custom filters table
CREATE TABLE IF NOT EXISTS custom_filters (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  child_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  url text NOT NULL,
  type text NOT NULL CHECK (type IN ('blocked', 'allowed')),
  created_at timestamptz DEFAULT now()
);

-- Create device locks table
CREATE TABLE IF NOT EXISTS device_locks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  child_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  locked_by uuid REFERENCES profiles(id),
  locked_at timestamptz DEFAULT now(),
  unlocked_at timestamptz,
  reason text,
  is_scheduled boolean DEFAULT false,
  schedule_start time,
  schedule_end time,
  schedule_days text[]
);

-- Create screen time limits table
CREATE TABLE IF NOT EXISTS screen_time_limits (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  child_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  limit_type text NOT NULL CHECK (limit_type IN ('daily', 'app_specific')),
  app_name text,
  limit_minutes int NOT NULL DEFAULT 240,
  current_usage_minutes int DEFAULT 0,
  date date DEFAULT CURRENT_DATE,
  reset_at timestamptz DEFAULT (CURRENT_DATE + interval '1 day'),
  UNIQUE(child_id, limit_type, app_name, date)
);

-- Create screen time sessions table
CREATE TABLE IF NOT EXISTS screen_time_sessions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  child_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  app_name text NOT NULL,
  category text DEFAULT 'other',
  started_at timestamptz DEFAULT now(),
  ended_at timestamptz,
  duration_minutes int
);

-- Create activity logs table
CREATE TABLE IF NOT EXISTS activity_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  child_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  activity_type text NOT NULL,
  app_name text,
  url text,
  details jsonb,
  flagged boolean DEFAULT false,
  flag_reason text,
  timestamp timestamptz DEFAULT now()
);

-- Create web history table
CREATE TABLE IF NOT EXISTS web_history (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  child_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  url text NOT NULL,
  title text,
  search_query text,
  safety_status text DEFAULT 'safe' CHECK (safety_status IN ('safe', 'monitored', 'blocked')),
  visited_at timestamptz DEFAULT now()
);

-- Create search history table
CREATE TABLE IF NOT EXISTS search_history (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  child_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  query text NOT NULL,
  search_engine text DEFAULT 'google',
  flagged boolean DEFAULT false,
  flag_category text,
  timestamp timestamptz DEFAULT now()
);

-- Create app settings table
CREATE TABLE IF NOT EXISTS app_settings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  child_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  setting_key text NOT NULL,
  setting_value jsonb NOT NULL,
  updated_at timestamptz DEFAULT now(),
  UNIQUE(child_id, setting_key)
);

-- Enable Row Level Security on all tables
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE guardians ENABLE ROW LEVEL SECURITY;
ALTER TABLE sos_alerts ENABLE ROW LEVEL SECURITY;
ALTER TABLE location_updates ENABLE ROW LEVEL SECURITY;
ALTER TABLE guardian_responses ENABLE ROW LEVEL SECURITY;
ALTER TABLE content_filters ENABLE ROW LEVEL SECURITY;
ALTER TABLE blocked_attempts ENABLE ROW LEVEL SECURITY;
ALTER TABLE custom_filters ENABLE ROW LEVEL SECURITY;
ALTER TABLE device_locks ENABLE ROW LEVEL SECURITY;
ALTER TABLE screen_time_limits ENABLE ROW LEVEL SECURITY;
ALTER TABLE screen_time_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE activity_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE web_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE search_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE app_settings ENABLE ROW LEVEL SECURITY;

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_guardians_child ON guardians(child_id);
CREATE INDEX IF NOT EXISTS idx_guardians_guardian ON guardians(guardian_id);
CREATE INDEX IF NOT EXISTS idx_sos_alerts_child ON sos_alerts(child_id);
CREATE INDEX IF NOT EXISTS idx_sos_alerts_status ON sos_alerts(status);
CREATE INDEX IF NOT EXISTS idx_location_updates_alert ON location_updates(alert_id);
CREATE INDEX IF NOT EXISTS idx_guardian_responses_alert ON guardian_responses(alert_id);
CREATE INDEX IF NOT EXISTS idx_content_filters_child ON content_filters(child_id);
CREATE INDEX IF NOT EXISTS idx_blocked_attempts_child ON blocked_attempts(child_id);
CREATE INDEX IF NOT EXISTS idx_device_locks_child ON device_locks(child_id);
CREATE INDEX IF NOT EXISTS idx_screen_time_limits_child ON screen_time_limits(child_id);
CREATE INDEX IF NOT EXISTS idx_screen_time_sessions_child ON screen_time_sessions(child_id);
CREATE INDEX IF NOT EXISTS idx_activity_logs_child ON activity_logs(child_id);
CREATE INDEX IF NOT EXISTS idx_activity_logs_timestamp ON activity_logs(timestamp DESC);
CREATE INDEX IF NOT EXISTS idx_web_history_child ON web_history(child_id);
CREATE INDEX IF NOT EXISTS idx_search_history_child ON search_history(child_id);
CREATE INDEX IF NOT EXISTS idx_app_settings_child ON app_settings(child_id);

-- RLS Policies for authenticated users
CREATE POLICY "Users can view own profile"
  ON profiles FOR SELECT
  TO authenticated
  USING (auth.uid() = id);

CREATE POLICY "Users can insert own profile"
  ON profiles FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

-- Guardian policies
CREATE POLICY "Guardians can view their children"
  ON guardians FOR SELECT
  TO authenticated
  USING (auth.uid() = guardian_id OR auth.uid() = child_id);

CREATE POLICY "Guardians can create relationships"
  ON guardians FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = guardian_id OR auth.uid() = child_id);

-- SOS alert policies
CREATE POLICY "Children can create SOS alerts"
  ON sos_alerts FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = child_id);

CREATE POLICY "Guardians and children can view SOS alerts"
  ON sos_alerts FOR SELECT
  TO authenticated
  USING (
    auth.uid() = child_id OR 
    EXISTS (
      SELECT 1 FROM guardians 
      WHERE guardians.child_id = sos_alerts.child_id 
      AND guardians.guardian_id = auth.uid()
    )
  );

CREATE POLICY "Guardians can update SOS alerts"
  ON sos_alerts FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM guardians 
      WHERE guardians.child_id = sos_alerts.child_id 
      AND guardians.guardian_id = auth.uid()
    )
  );

-- Location updates policies
CREATE POLICY "Can view location updates for authorized alerts"
  ON location_updates FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM sos_alerts 
      WHERE sos_alerts.id = location_updates.alert_id 
      AND (
        sos_alerts.child_id = auth.uid() OR
        EXISTS (
          SELECT 1 FROM guardians 
          WHERE guardians.child_id = sos_alerts.child_id 
          AND guardians.guardian_id = auth.uid()
        )
      )
    )
  );

CREATE POLICY "Children can insert location updates"
  ON location_updates FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM sos_alerts 
      WHERE sos_alerts.id = location_updates.alert_id 
      AND sos_alerts.child_id = auth.uid()
    )
  );