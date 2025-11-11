/*
  # Add Missing Foreign Key Indexes for Performance

  1. Performance Improvements
    - Add index on `custom_filters.child_id` for foreign key lookups
    - Add index on `device_locks.locked_by` for foreign key lookups
    - Add index on `guardian_responses.guardian_id` for foreign key lookups
    - Add index on `sos_alerts.acknowledged_by` for foreign key lookups

  2. Purpose
    - These indexes improve query performance when joining tables
    - Foreign keys without indexes can cause table scans
    - Essential for optimal JOIN performance
    - Improves performance for queries filtering by these columns

  3. Impact
    - Faster queries when looking up data by these foreign keys
    - Better performance for parent-child relationship queries
    - Improved SOS alert acknowledgment lookups
    - Better device lock tracking performance

  Note: These indexes were missing from the original schema and are critical for production performance.
*/

-- Index for custom_filters foreign key
CREATE INDEX IF NOT EXISTS idx_custom_filters_child_id 
ON custom_filters(child_id);

-- Index for device_locks foreign key  
CREATE INDEX IF NOT EXISTS idx_device_locks_locked_by
ON device_locks(locked_by);

-- Index for guardian_responses foreign key
CREATE INDEX IF NOT EXISTS idx_guardian_responses_guardian_id
ON guardian_responses(guardian_id);

-- Index for sos_alerts foreign key
CREATE INDEX IF NOT EXISTS idx_sos_alerts_acknowledged_by
ON sos_alerts(acknowledged_by);

-- Add composite index for device_locks to improve lock status queries
CREATE INDEX IF NOT EXISTS idx_device_locks_child_status
ON device_locks(child_id, unlocked_at) 
WHERE unlocked_at IS NULL;

-- Add index for active SOS alerts (commonly queried)
CREATE INDEX IF NOT EXISTS idx_sos_alerts_active
ON sos_alerts(child_id, status, triggered_at DESC)
WHERE status = 'active';

-- Add index for recent activity logs (performance optimization)
CREATE INDEX IF NOT EXISTS idx_activity_logs_recent
ON activity_logs(child_id, timestamp DESC);

-- Add index for screen time date queries
CREATE INDEX IF NOT EXISTS idx_screen_time_limits_date
ON screen_time_limits(child_id, date DESC);
