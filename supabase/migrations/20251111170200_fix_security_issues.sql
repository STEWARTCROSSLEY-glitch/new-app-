/*
  # Fix Security Issues

  ## Changes
  
  1. Add Missing Indexes
     - Add indexes for all foreign keys that were missing coverage
     - Improves query performance for foreign key lookups
  
  2. Optimize RLS Policies
     - Replace auth.uid() with (SELECT auth.uid()) to prevent re-evaluation
     - Significantly improves performance at scale
  
  3. Add Missing RLS Policies
     - Add comprehensive policies for all tables missing them
     - Ensures proper data access control
*/

-- ============================================
-- 1. ADD MISSING FOREIGN KEY INDEXES
-- ============================================

-- custom_filters missing index
CREATE INDEX IF NOT EXISTS idx_custom_filters_child ON custom_filters(child_id);

-- device_locks missing index for locked_by
CREATE INDEX IF NOT EXISTS idx_device_locks_locked_by ON device_locks(locked_by);

-- guardian_responses missing index for guardian_id
CREATE INDEX IF NOT EXISTS idx_guardian_responses_guardian ON guardian_responses(guardian_id);

-- sos_alerts missing index for acknowledged_by
CREATE INDEX IF NOT EXISTS idx_sos_alerts_acknowledged_by ON sos_alerts(acknowledged_by);

-- ============================================
-- 2. DROP AND RECREATE RLS POLICIES WITH OPTIMIZATION
-- ============================================

-- PROFILES TABLE
DROP POLICY IF EXISTS "Users can view own profile" ON profiles;
DROP POLICY IF EXISTS "Users can insert own profile" ON profiles;
DROP POLICY IF EXISTS "Users can update own profile" ON profiles;

CREATE POLICY "Users can view own profile"
  ON profiles FOR SELECT
  TO authenticated
  USING ((SELECT auth.uid()) = id);

CREATE POLICY "Users can insert own profile"
  ON profiles FOR INSERT
  TO authenticated
  WITH CHECK ((SELECT auth.uid()) = id);

CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE
  TO authenticated
  USING ((SELECT auth.uid()) = id)
  WITH CHECK ((SELECT auth.uid()) = id);

-- GUARDIANS TABLE
DROP POLICY IF EXISTS "Guardians can view their children" ON guardians;
DROP POLICY IF EXISTS "Guardians can create relationships" ON guardians;

CREATE POLICY "Guardians can view their children"
  ON guardians FOR SELECT
  TO authenticated
  USING ((SELECT auth.uid()) = guardian_id OR (SELECT auth.uid()) = child_id);

CREATE POLICY "Guardians can create relationships"
  ON guardians FOR INSERT
  TO authenticated
  WITH CHECK ((SELECT auth.uid()) = guardian_id OR (SELECT auth.uid()) = child_id);

CREATE POLICY "Guardians can update relationships"
  ON guardians FOR UPDATE
  TO authenticated
  USING ((SELECT auth.uid()) = guardian_id OR (SELECT auth.uid()) = child_id);

CREATE POLICY "Guardians can delete relationships"
  ON guardians FOR DELETE
  TO authenticated
  USING ((SELECT auth.uid()) = guardian_id OR (SELECT auth.uid()) = child_id);

-- SOS_ALERTS TABLE
DROP POLICY IF EXISTS "Children can create SOS alerts" ON sos_alerts;
DROP POLICY IF EXISTS "Guardians and children can view SOS alerts" ON sos_alerts;
DROP POLICY IF EXISTS "Guardians can update SOS alerts" ON sos_alerts;

CREATE POLICY "Children can create SOS alerts"
  ON sos_alerts FOR INSERT
  TO authenticated
  WITH CHECK ((SELECT auth.uid()) = child_id);

CREATE POLICY "Guardians and children can view SOS alerts"
  ON sos_alerts FOR SELECT
  TO authenticated
  USING (
    (SELECT auth.uid()) = child_id OR 
    EXISTS (
      SELECT 1 FROM guardians 
      WHERE guardians.child_id = sos_alerts.child_id 
      AND guardians.guardian_id = (SELECT auth.uid())
    )
  );

CREATE POLICY "Guardians can update SOS alerts"
  ON sos_alerts FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM guardians 
      WHERE guardians.child_id = sos_alerts.child_id 
      AND guardians.guardian_id = (SELECT auth.uid())
    )
  );

-- LOCATION_UPDATES TABLE
DROP POLICY IF EXISTS "Can view location updates for authorized alerts" ON location_updates;
DROP POLICY IF EXISTS "Children can insert location updates" ON location_updates;

CREATE POLICY "Can view location updates for authorized alerts"
  ON location_updates FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM sos_alerts 
      WHERE sos_alerts.id = location_updates.alert_id 
      AND (
        sos_alerts.child_id = (SELECT auth.uid()) OR
        EXISTS (
          SELECT 1 FROM guardians 
          WHERE guardians.child_id = sos_alerts.child_id 
          AND guardians.guardian_id = (SELECT auth.uid())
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
      AND sos_alerts.child_id = (SELECT auth.uid())
    )
  );

-- ============================================
-- 3. ADD MISSING RLS POLICIES
-- ============================================

-- GUARDIAN_RESPONSES TABLE
CREATE POLICY "Guardians can view their responses"
  ON guardian_responses FOR SELECT
  TO authenticated
  USING ((SELECT auth.uid()) = guardian_id);

CREATE POLICY "Guardians can insert responses"
  ON guardian_responses FOR INSERT
  TO authenticated
  WITH CHECK ((SELECT auth.uid()) = guardian_id);

-- CONTENT_FILTERS TABLE
CREATE POLICY "Guardians can view child filters"
  ON content_filters FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM guardians 
      WHERE guardians.child_id = content_filters.child_id 
      AND guardians.guardian_id = (SELECT auth.uid())
    )
  );

CREATE POLICY "Guardians can manage child filters"
  ON content_filters FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM guardians 
      WHERE guardians.child_id = content_filters.child_id 
      AND guardians.guardian_id = (SELECT auth.uid())
    )
  );

CREATE POLICY "Guardians can update child filters"
  ON content_filters FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM guardians 
      WHERE guardians.child_id = content_filters.child_id 
      AND guardians.guardian_id = (SELECT auth.uid())
    )
  );

-- BLOCKED_ATTEMPTS TABLE
CREATE POLICY "Guardians can view blocked attempts"
  ON blocked_attempts FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM guardians 
      WHERE guardians.child_id = blocked_attempts.child_id 
      AND guardians.guardian_id = (SELECT auth.uid())
    )
  );

CREATE POLICY "System can log blocked attempts"
  ON blocked_attempts FOR INSERT
  TO authenticated
  WITH CHECK ((SELECT auth.uid()) = child_id);

-- CUSTOM_FILTERS TABLE
CREATE POLICY "Guardians can view custom filters"
  ON custom_filters FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM guardians 
      WHERE guardians.child_id = custom_filters.child_id 
      AND guardians.guardian_id = (SELECT auth.uid())
    )
  );

CREATE POLICY "Guardians can create custom filters"
  ON custom_filters FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM guardians 
      WHERE guardians.child_id = custom_filters.child_id 
      AND guardians.guardian_id = (SELECT auth.uid())
    )
  );

CREATE POLICY "Guardians can delete custom filters"
  ON custom_filters FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM guardians 
      WHERE guardians.child_id = custom_filters.child_id 
      AND guardians.guardian_id = (SELECT auth.uid())
    )
  );

-- DEVICE_LOCKS TABLE
CREATE POLICY "Guardians can view device locks"
  ON device_locks FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM guardians 
      WHERE guardians.child_id = device_locks.child_id 
      AND guardians.guardian_id = (SELECT auth.uid())
    )
  );

CREATE POLICY "Guardians can create device locks"
  ON device_locks FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM guardians 
      WHERE guardians.child_id = device_locks.child_id 
      AND guardians.guardian_id = (SELECT auth.uid())
    )
  );

CREATE POLICY "Guardians can update device locks"
  ON device_locks FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM guardians 
      WHERE guardians.child_id = device_locks.child_id 
      AND guardians.guardian_id = (SELECT auth.uid())
    )
  );

-- SCREEN_TIME_LIMITS TABLE
CREATE POLICY "Guardians can view screen time limits"
  ON screen_time_limits FOR SELECT
  TO authenticated
  USING (
    (SELECT auth.uid()) = child_id OR
    EXISTS (
      SELECT 1 FROM guardians 
      WHERE guardians.child_id = screen_time_limits.child_id 
      AND guardians.guardian_id = (SELECT auth.uid())
    )
  );

CREATE POLICY "Guardians can set screen time limits"
  ON screen_time_limits FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM guardians 
      WHERE guardians.child_id = screen_time_limits.child_id 
      AND guardians.guardian_id = (SELECT auth.uid())
    )
  );

CREATE POLICY "Guardians can update screen time limits"
  ON screen_time_limits FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM guardians 
      WHERE guardians.child_id = screen_time_limits.child_id 
      AND guardians.guardian_id = (SELECT auth.uid())
    )
  );

CREATE POLICY "Children can update own usage"
  ON screen_time_limits FOR UPDATE
  TO authenticated
  USING ((SELECT auth.uid()) = child_id);

-- SCREEN_TIME_SESSIONS TABLE
CREATE POLICY "Guardians can view screen time sessions"
  ON screen_time_sessions FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM guardians 
      WHERE guardians.child_id = screen_time_sessions.child_id 
      AND guardians.guardian_id = (SELECT auth.uid())
    )
  );

CREATE POLICY "Children can log sessions"
  ON screen_time_sessions FOR INSERT
  TO authenticated
  WITH CHECK ((SELECT auth.uid()) = child_id);

CREATE POLICY "Children can update sessions"
  ON screen_time_sessions FOR UPDATE
  TO authenticated
  USING ((SELECT auth.uid()) = child_id);

-- ACTIVITY_LOGS TABLE
CREATE POLICY "Guardians can view activity logs"
  ON activity_logs FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM guardians 
      WHERE guardians.child_id = activity_logs.child_id 
      AND guardians.guardian_id = (SELECT auth.uid())
    )
  );

CREATE POLICY "Children can log activities"
  ON activity_logs FOR INSERT
  TO authenticated
  WITH CHECK ((SELECT auth.uid()) = child_id);

-- WEB_HISTORY TABLE
CREATE POLICY "Guardians can view web history"
  ON web_history FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM guardians 
      WHERE guardians.child_id = web_history.child_id 
      AND guardians.guardian_id = (SELECT auth.uid())
    )
  );

CREATE POLICY "Children can log web history"
  ON web_history FOR INSERT
  TO authenticated
  WITH CHECK ((SELECT auth.uid()) = child_id);

-- SEARCH_HISTORY TABLE
CREATE POLICY "Guardians can view search history"
  ON search_history FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM guardians 
      WHERE guardians.child_id = search_history.child_id 
      AND guardians.guardian_id = (SELECT auth.uid())
    )
  );

CREATE POLICY "Children can log search history"
  ON search_history FOR INSERT
  TO authenticated
  WITH CHECK ((SELECT auth.uid()) = child_id);

-- APP_SETTINGS TABLE
CREATE POLICY "Guardians can view app settings"
  ON app_settings FOR SELECT
  TO authenticated
  USING (
    (SELECT auth.uid()) = child_id OR
    EXISTS (
      SELECT 1 FROM guardians 
      WHERE guardians.child_id = app_settings.child_id 
      AND guardians.guardian_id = (SELECT auth.uid())
    )
  );

CREATE POLICY "Guardians can manage app settings"
  ON app_settings FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM guardians 
      WHERE guardians.child_id = app_settings.child_id 
      AND guardians.guardian_id = (SELECT auth.uid())
    )
  );

CREATE POLICY "Guardians can update app settings"
  ON app_settings FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM guardians 
      WHERE guardians.child_id = app_settings.child_id 
      AND guardians.guardian_id = (SELECT auth.uid())
    )
  );