export type DeviceType = 'android' | 'ios' | 'web';

export type ActivityType =
  | 'device_added'
  | 'device_removed'
  | 'uninstall_attempt'
  | 'location_disabled_attempt'
  | 'settings_access'
  | 'password_changed'
  | 'tamper_detected';

export interface UserDevice {
  id: string;
  user_id: string;
  device_name: string;
  device_type: DeviceType;
  device_model?: string;
  os_version?: string;
  app_version?: string;
  device_identifier: string;
  push_token?: string;
  is_active: boolean;
  last_active_at: string;
  created_at: string;
  updated_at: string;
}

export interface DeviceSecuritySettings {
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
}

export interface DeviceActivityLog {
  id: string;
  device_id: string;
  activity_type: ActivityType;
  success: boolean;
  details?: Record<string, any>;
  ip_address?: string;
  timestamp: string;
}

export interface DeviceInfo {
  deviceId: string;
  deviceName: string;
  deviceType: DeviceType;
  deviceModel?: string;
  osVersion?: string;
  appVersion?: string;
}

export interface SecurityPassword {
  password: string;
  confirmPassword: string;
}
