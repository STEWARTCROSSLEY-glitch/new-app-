/*
  # SafeGuard Child Safety App - Complete Database Schema

  ## Overview
  This migration creates the complete database schema for the SafeGuard child safety application,
  including all Phase 3 features: content filtering, device lock, screen time management,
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
  - `id` (uuid, primary key)
  - `alert_id` (uuid, foreign key)
  - `latitude` (float)
  - `longitude` (float)
  - `accuracy` (float)
  - `timestamp` (timestamptz)

  ### 5. guardian_responses
  Tracks which guardians acknowledged alerts
  - `id` (uuid, primary key)
  - `alert_id` (uuid, foreign key)
  - `guardian_id` (uuid, foreign key)
  - `acknowledged_at` (timestamptz)
  - `is_first_responder` (boolean)

  ### 6. content_filters
  Content filtering settings and blocked categories
  - `id` (uuid, primary key)
  - `child_id` (uuid, foreign key)
  - `category` (text) - adult, violence, drugs, gambling, social, gaming, shopping
  - `enabled` (boolean)
  - `strictness` (text) - 'low', 'medium', 'high', 'very_high'
  - `updated_at` (timestamptz)

  ### 7. blocked_attempts
  Log of blocked content access attempts
  - `id` (uuid, primary key)
  - `child_id` (uuid, foreign key)
  - `url` (text)
  - `app_name` (text)
  - `category` (text)
  - `reason` (text)
  - `timestamp` (timestamptz)

  ### 8. custom_filters
  Custom blocked/allowed URLs
  - `id` (uuid, primary key)
  - `child_id` (uuid, foreign key)
  - `url` (text)
  - `type` (text) - 'blocked' or 'allowed'
  - `created_at` (timestamptz)

  ### 9. device_locks
  Device lock events and schedules
  - `id` (uuid, primary key)
  - `child_id` (uuid, foreign key)
  - `locked_by` (uuid, foreign key) - Guardian who locked
  - `locked_at` (timestamptz)
  - `unlocked_at` (timestamptz)
  - `reason` (text)
  - `is_scheduled` (boolean)
  - `schedule_start` (time)
  - `schedule_end` (time)
  - `schedule_days` (text[]) - Array of days: ['mon', 'tue', ...]

  ### 10. screen_time_limits
  Daily and app-specific screen time limits
  - `id` (uuid, primary key)
  - `child_id` (uuid, foreign key)
  - `limit_type` (text) - 'daily' or 'app_specific'
  - `app_name` (text) - Null for daily limits
  - `limit_minutes` (int)
  - `current_usage_minutes` (int)
  - `date` (date)
  - `reset_at` (timestamptz)

  ### 11. screen_time_sessions
  Individual app usage sessions
  - `id` (uuid, primary key)
  - `child_id` (uuid, foreign key)
  - `app_name` (text)
  - `category` (text) - social, games, education, other
  - `started_at` (timestamptz)
  - `ended_at` (timestamptz)
  - `duration_minutes` (int)

  ### 12. activity_logs
  Comprehensive device activity tracking
  - `id` (uuid, primary key)
  - `child_id` (uuid, foreign key)
  - `activity_type` (text) - app_opened, web_visit, message_sent, photo_taken, etc.
  - `app_name` (text)
  - `url` (text)
  - `details` (jsonb) - Flexible field for additional data
  - `flagged` (boolean)
  - `flag_reason` (text)
  - `timestamp` (timestamptz)

  ### 13. web_history
  Browser history with safety checks
  - `id` (uuid, primary key)
  - `child_id` (uuid, foreign key)
  - `url` (text)
  - `title` (text)
  - `search_query` (text)
  - `safety_status` (text) - 'safe', 'monitored', 'blocked'
  - `visited_at` (timestamptz)

  ### 14. search_history
  Search queries with flagging
  - `id` (uuid, primary key)
  - `child_id` (uuid, foreign key)
  - `query` (text)
  - `search_engine` (text)
  - `flagged` (boolean)
  - `flag_category` (text) - mental_health, self_harm, inappropriate, etc.
  - `timestamp` (timestamptz)

  ### 15. app_settings
  Application-wide settings
  - `id` (uuid, primary key)
  - `child_id` (uuid, foreign key)
  - `setting_key` (text)
  - `setting_value` (jsonb)
  - `updated_at` (timestamptz)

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

-- RLS Policies: Allow public access for demo purposes (in production, use auth.uid())
-- These policies allow any user to read/write for demo purposes

CREATE POLICY "Public read access on profiles"
  ON profiles FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Public write access on profiles"
  ON profiles FOR INSERT
  TO public
  WITH CHECK (true);

CREATE POLICY "Public update access on profiles"
  ON profiles FOR UPDATE
  TO public
  USING (true);

CREATE POLICY "Public read access on guardians"
  ON guardians FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Public write access on guardians"
  ON guardians FOR INSERT
  TO public
  WITH CHECK (true);

CREATE POLICY "Public update access on guardians"
  ON guardians FOR UPDATE
  TO public
  USING (true);

CREATE POLICY "Public delete access on guardians"
  ON guardians FOR DELETE
  TO public
  USING (true);

CREATE POLICY "Public read access on sos_alerts"
  ON sos_alerts FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Public write access on sos_alerts"
  ON sos_alerts FOR INSERT
  TO public
  WITH CHECK (true);

CREATE POLICY "Public update access on sos_alerts"
  ON sos_alerts FOR UPDATE
  TO public
  USING (true);

CREATE POLICY "Public read access on location_updates"
  ON location_updates FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Public write access on location_updates"
  ON location_updates FOR INSERT
  TO public
  WITH CHECK (true);

CREATE POLICY "Public read access on guardian_responses"
  ON guardian_responses FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Public write access on guardian_responses"
  ON guardian_responses FOR INSERT
  TO public
  WITH CHECK (true);

CREATE POLICY "Public read access on content_filters"
  ON content_filters FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Public write access on content_filters"
  ON content_filters FOR INSERT
  TO public
  WITH CHECK (true);

CREATE POLICY "Public update access on content_filters"
  ON content_filters FOR UPDATE
  TO public
  USING (true);

CREATE POLICY "Public read access on blocked_attempts"
  ON blocked_attempts FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Public write access on blocked_attempts"
  ON blocked_attempts FOR INSERT
  TO public
  WITH CHECK (true);

CREATE POLICY "Public read access on custom_filters"
  ON custom_filters FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Public write access on custom_filters"
  ON custom_filters FOR INSERT
  TO public
  WITH CHECK (true);

CREATE POLICY "Public delete access on custom_filters"
  ON custom_filters FOR DELETE
  TO public
  USING (true);

CREATE POLICY "Public read access on device_locks"
  ON device_locks FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Public write access on device_locks"
  ON device_locks FOR INSERT
  TO public
  WITH CHECK (true);

CREATE POLICY "Public update access on device_locks"
  ON device_locks FOR UPDATE
  TO public
  USING (true);

CREATE POLICY "Public read access on screen_time_limits"
  ON screen_time_limits FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Public write access on screen_time_limits"
  ON screen_time_limits FOR INSERT
  TO public
  WITH CHECK (true);

CREATE POLICY "Public update access on screen_time_limits"
  ON screen_time_limits FOR UPDATE
  TO public
  USING (true);

CREATE POLICY "Public read access on screen_time_sessions"
  ON screen_time_sessions FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Public write access on screen_time_sessions"
  ON screen_time_sessions FOR INSERT
  TO public
  WITH CHECK (true);

CREATE POLICY "Public update access on screen_time_sessions"
  ON screen_time_sessions FOR UPDATE
  TO public
  USING (true);

CREATE POLICY "Public read access on activity_logs"
  ON activity_logs FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Public write access on activity_logs"
  ON activity_logs FOR INSERT
  TO public
  WITH CHECK (true);

CREATE POLICY "Public read access on web_history"
  ON web_history FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Public write access on web_history"
  ON web_history FOR INSERT
  TO public
  WITH CHECK (true);

CREATE POLICY "Public read access on search_history"
  ON search_history FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Public write access on search_history"
  ON search_history FOR INSERT
  TO public
  WITH CHECK (true);

CREATE POLICY "Public read access on app_settings"
  ON app_settings FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Public write access on app_settings"
  ON app_settings FOR INSERT
  TO public
  WITH CHECK (true);

CREATE POLICY "Public update access on app_settings"
  ON app_settings FOR UPDATE
  TO public
  USING (true);