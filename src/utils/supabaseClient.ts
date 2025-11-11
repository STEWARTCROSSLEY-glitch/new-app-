import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error(
    '❌ Missing Supabase environment variables!\n\n' +
    'Please ensure your .env file contains:\n' +
    '  VITE_SUPABASE_URL=your_supabase_url\n' +
    '  VITE_SUPABASE_ANON_KEY=your_anon_key\n\n' +
    'Get these from: https://supabase.com/dashboard → Settings → API'
  );
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export type Profile = {
  id: string;
  name: string;
  email?: string;
  phone?: string;
  age?: number;
  role: 'child' | 'guardian';
  avatar_url?: string;
  device_name?: string;
  created_at: string;
  updated_at: string;
};

export type Guardian = {
  id: string;
  child_id: string;
  guardian_id: string;
  relationship: string;
  status: 'active' | 'offline';
  created_at: string;
};

export type SOSAlert = {
  id: string;
  child_id: string;
  latitude: number;
  longitude: number;
  address?: string;
  status: 'active' | 'acknowledged' | 'resolved';
  triggered_at: string;
  acknowledged_at?: string;
  acknowledged_by?: string;
  resolved_at?: string;
  response_time_seconds?: number;
};

export type ContentFilter = {
  id: string;
  child_id: string;
  category: string;
  enabled: boolean;
  strictness: 'low' | 'medium' | 'high' | 'very_high';
  updated_at: string;
};

export type BlockedAttempt = {
  id: string;
  child_id: string;
  url?: string;
  app_name?: string;
  category: string;
  reason?: string;
  timestamp: string;
};

export type DeviceLock = {
  id: string;
  child_id: string;
  locked_by?: string;
  locked_at: string;
  unlocked_at?: string;
  reason?: string;
  is_scheduled: boolean;
  schedule_start?: string;
  schedule_end?: string;
  schedule_days?: string[];
};

export type ScreenTimeLimit = {
  id: string;
  child_id: string;
  limit_type: 'daily' | 'app_specific';
  app_name?: string;
  limit_minutes: number;
  current_usage_minutes: number;
  date: string;
  reset_at: string;
};

export type ActivityLog = {
  id: string;
  child_id: string;
  activity_type: string;
  app_name?: string;
  url?: string;
  details?: Record<string, any>;
  flagged: boolean;
  flag_reason?: string;
  timestamp: string;
};

export type UserDevice = {
  id: string;
  user_id: string;
  device_name: string;
  device_type: 'android' | 'ios' | 'web';
  device_model?: string;
  os_version?: string;
  app_version?: string;
  device_identifier: string;
  push_token?: string;
  is_active: boolean;
  last_active_at: string;
  created_at: string;
  updated_at: string;
};

export type DeviceSecuritySettings = {
  id: string;
  device_id: string;
  uninstall_password_hash?: string;
  uninstall_protection_enabled: boolean;
  location_password_hash?: string;
  location_protection_enabled: boolean;
  require_password_for_location_off: boolean;
  tamper_alerts_enabled: boolean;
  require_password_for_settings: boolean;
  created_at: string;
  updated_at: string;
};
