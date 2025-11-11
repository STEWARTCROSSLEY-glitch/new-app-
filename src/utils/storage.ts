export interface Account {
  email: string;
  password: string;
  accountId: string;
  subscriptionTier: string;
  maxDevices: number;
  ownerName: string;
}

export interface ChildProfile {
  name: string;
  age: number;
  photo: string | null;
}

export interface Device {
  deviceId: string;
  deviceName: string;
  role: 'parent' | 'child';
  childProfile?: ChildProfile;
  linkedAt: number;
  lastActive: number;
  status: 'online' | 'offline';
  batteryLevel?: number;
  protectionLevel?: 'high' | 'medium' | 'light';
}

export interface CurrentDevice {
  id: string;
  role: 'parent' | 'child';
}

export interface AccountData {
  account: Account;
  linkedDevices: Device[];
  currentDevice: CurrentDevice;
}

export interface SOSAlert {
  id: string;
  childId: string;
  childName: string;
  latitude: number;
  longitude: number;
  timestamp: number;
  status: 'active' | 'acknowledged' | 'resolved';
  deviceId: string;
  batteryLevel: number;
  acknowledgedBy?: string;
  acknowledgedAt?: number;
  resolvedAt?: number;
}

export interface LocationUpdate {
  sosAlertId: string;
  latitude: number;
  longitude: number;
  accuracy: number;
  timestamp: number;
}

const STORAGE_KEY = 'safeguard_account';
const SOS_ALERTS_KEY = 'safeguard_sos_alerts';

export const getAccountData = (): AccountData | null => {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : null;
  } catch {
    return null;
  }
};

export const saveAccountData = (data: AccountData): void => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
};

export const clearAccountData = (): void => {
  localStorage.removeItem(STORAGE_KEY);
  localStorage.removeItem(SOS_ALERTS_KEY);
  const keys = Object.keys(localStorage).filter(key =>
    key.startsWith('location_updates_') || key.startsWith('safeguard_')
  );
  keys.forEach(key => localStorage.removeItem(key));
};

export const createDemoData = (): AccountData => {
  const now = Date.now();
  return {
    account: {
      email: 'parent@example.com',
      password: 'hashed_password_123',
      accountId: `acc_${now}`,
      subscriptionTier: 'premium',
      maxDevices: 5,
      ownerName: 'John Doe'
    },
    linkedDevices: [
      {
        deviceId: 'device_001',
        deviceName: "Mom's iPhone",
        role: 'parent',
        linkedAt: now - 86400000 * 30,
        lastActive: now - 120000,
        status: 'online'
      },
      {
        deviceId: 'device_002',
        deviceName: "Dad's iPhone",
        role: 'parent',
        linkedAt: now - 86400000 * 30,
        lastActive: now - 300000,
        status: 'online'
      },
      {
        deviceId: 'device_003',
        deviceName: "Emma's iPhone",
        role: 'child',
        childProfile: {
          name: 'Emma',
          age: 12,
          photo: null
        },
        linkedAt: now - 86400000 * 25,
        lastActive: now - 60000,
        status: 'online',
        batteryLevel: 73,
        protectionLevel: 'medium'
      },
      {
        deviceId: 'device_004',
        deviceName: "Jake's iPad",
        role: 'child',
        childProfile: {
          name: 'Jake',
          age: 9,
          photo: null
        },
        linkedAt: now - 86400000 * 20,
        lastActive: now - 180000,
        status: 'online',
        batteryLevel: 45,
        protectionLevel: 'high'
      }
    ],
    currentDevice: {
      id: 'device_001',
      role: 'parent'
    }
  };
};

export const getSOSAlerts = (): SOSAlert[] => {
  try {
    const data = localStorage.getItem(SOS_ALERTS_KEY);
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
};

export const saveSOSAlert = (alert: SOSAlert): void => {
  const alerts = getSOSAlerts();
  const existingIndex = alerts.findIndex(a => a.id === alert.id);

  if (existingIndex >= 0) {
    alerts[existingIndex] = alert;
  } else {
    alerts.push(alert);
  }

  localStorage.setItem(SOS_ALERTS_KEY, JSON.stringify(alerts));
};

export const getActiveSOSAlert = (): SOSAlert | null => {
  const alerts = getSOSAlerts();
  return alerts.find(a => a.status === 'active') || null;
};

export const saveLocationUpdate = (update: LocationUpdate): void => {
  const key = `location_updates_${update.sosAlertId}`;
  const updates = getLocationUpdates(update.sosAlertId);
  updates.push(update);
  localStorage.setItem(key, JSON.stringify(updates));
};

export const getLocationUpdates = (alertId: string): LocationUpdate[] => {
  try {
    const key = `location_updates_${alertId}`;
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
};

export const generateDeviceId = (): string => {
  return `device_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
};

export const generateAccountId = (): string => {
  return `acc_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
};
