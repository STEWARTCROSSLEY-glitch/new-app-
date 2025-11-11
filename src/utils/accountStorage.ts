export interface Account {
  email: string;
  password: string;
  accountId: string;
  subscriptionTier: 'free' | 'premium' | 'family_plus';
  maxDevices: number;
  ownerName: string;
  phone: string;
  createdAt: string;
}

export interface ChildProfile {
  name: string;
  age: number;
  birthday?: string;
  gender?: string;
  grade?: string;
  photo?: string;
}

export interface LinkedDevice {
  deviceId: string;
  deviceName: string;
  role: 'parent' | 'child';
  userId: string;
  childProfile?: ChildProfile;
  linkedAt: string;
  lastActive: string;
  status: 'online' | 'offline' | 'idle';
  batteryLevel?: number;
  protectionLevel?: 'high' | 'medium' | 'light';
}

export interface CurrentDevice {
  id: string;
  role: 'parent' | 'child';
}

export interface AccountData {
  account: Account;
  linkedDevices: LinkedDevice[];
  currentDevice: CurrentDevice;
}

const STORAGE_KEY = 'safeguard_account';

export function getAccount(): AccountData | null {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    if (!data) return null;
    return JSON.parse(data);
  } catch (error) {
    console.error('Error getting account:', error);
    return null;
  }
}

export function saveAccount(accountData: AccountData): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(accountData));
  } catch (error) {
    console.error('Error saving account:', error);
  }
}

export function createAccount(
  email: string,
  password: string,
  ownerName: string,
  phone: string
): AccountData {
  const accountId = `acc_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  const deviceId = `device_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

  const accountData: AccountData = {
    account: {
      email,
      password,
      accountId,
      subscriptionTier: 'premium',
      maxDevices: 5,
      ownerName,
      phone,
      createdAt: new Date().toISOString()
    },
    linkedDevices: [],
    currentDevice: {
      id: '',
      role: 'parent'
    }
  };

  return accountData;
}

export function addDevice(
  deviceName: string,
  role: 'parent' | 'child',
  childProfile?: ChildProfile
): LinkedDevice | null {
  const accountData = getAccount();
  if (!accountData) return null;

  if (accountData.linkedDevices.length >= accountData.account.maxDevices) {
    return null;
  }

  const deviceId = `device_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  const userId = `user_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

  const newDevice: LinkedDevice = {
    deviceId,
    deviceName,
    role,
    userId,
    childProfile,
    linkedAt: new Date().toISOString(),
    lastActive: new Date().toISOString(),
    status: 'online',
    batteryLevel: 100,
    protectionLevel: childProfile ? (childProfile.age <= 10 ? 'high' : 'medium') : undefined
  };

  accountData.linkedDevices.push(newDevice);
  saveAccount(accountData);

  return newDevice;
}

export function setCurrentDevice(deviceId: string, role: 'parent' | 'child'): void {
  const accountData = getAccount();
  if (!accountData) return;

  accountData.currentDevice = { id: deviceId, role };
  saveAccount(accountData);
}

export function getCurrentDevice(): CurrentDevice | null {
  const accountData = getAccount();
  return accountData?.currentDevice || null;
}

export function removeDevice(deviceId: string): boolean {
  const accountData = getAccount();
  if (!accountData) return false;

  accountData.linkedDevices = accountData.linkedDevices.filter(
    d => d.deviceId !== deviceId
  );
  saveAccount(accountData);
  return true;
}

export function updateDeviceStatus(deviceId: string, status: 'online' | 'offline' | 'idle'): void {
  const accountData = getAccount();
  if (!accountData) return;

  const device = accountData.linkedDevices.find(d => d.deviceId === deviceId);
  if (device) {
    device.status = status;
    device.lastActive = new Date().toISOString();
    saveAccount(accountData);
  }
}

export function getDevicesByRole(role: 'parent' | 'child'): LinkedDevice[] {
  const accountData = getAccount();
  if (!accountData) return [];
  return accountData.linkedDevices.filter(d => d.role === role);
}

export function getChildDevices(): LinkedDevice[] {
  return getDevicesByRole('child');
}

export function getParentDevices(): LinkedDevice[] {
  return getDevicesByRole('parent');
}

export function clearAccount(): void {
  localStorage.removeItem(STORAGE_KEY);
}

export function generatePairingCode(): string {
  return Math.floor(1000 + Math.random() * 9000).toString();
}

export function validatePassword(password: string): {
  valid: boolean;
  strength: 'weak' | 'medium' | 'strong';
  errors: string[];
} {
  const errors: string[] = [];

  if (password.length < 8) {
    errors.push('At least 8 characters');
  }
  if (!/[A-Z]/.test(password)) {
    errors.push('One uppercase letter');
  }
  if (!/[0-9]/.test(password)) {
    errors.push('One number');
  }
  if (!/[!@#$%^&*]/.test(password)) {
    errors.push('One special character');
  }

  let strength: 'weak' | 'medium' | 'strong' = 'weak';
  if (errors.length === 0) {
    strength = password.length >= 12 ? 'strong' : 'medium';
  } else if (errors.length <= 1) {
    strength = 'medium';
  }

  return {
    valid: errors.length === 0,
    strength,
    errors
  };
}

export function createDemoAccount(): AccountData {
  const deviceId1 = 'device_001';
  const deviceId2 = 'device_002';
  const deviceId3 = 'device_003';
  const deviceId4 = 'device_004';

  const accountData: AccountData = {
    account: {
      email: 'parent@demo.com',
      password: 'Demo123!',
      accountId: 'acc_demo_12345',
      subscriptionTier: 'premium',
      maxDevices: 5,
      ownerName: 'Sarah Doe',
      phone: '+1 (555) 123-4567',
      createdAt: '2025-10-01T10:00:00.000Z'
    },
    linkedDevices: [
      {
        deviceId: deviceId1,
        deviceName: "Mom's iPhone 13",
        role: 'parent',
        userId: 'parent_001',
        linkedAt: '2025-10-01T10:00:00.000Z',
        lastActive: new Date().toISOString(),
        status: 'online',
        batteryLevel: 87
      },
      {
        deviceId: deviceId2,
        deviceName: "Emma's iPhone 12",
        role: 'child',
        userId: 'child_001',
        childProfile: {
          name: 'Emma',
          age: 12,
          birthday: '2013-03-15',
          gender: 'Female',
          grade: '7th Grade'
        },
        linkedAt: '2025-10-01T10:30:00.000Z',
        lastActive: new Date().toISOString(),
        status: 'online',
        batteryLevel: 73,
        protectionLevel: 'medium'
      },
      {
        deviceId: deviceId3,
        deviceName: "Dad's Samsung S21",
        role: 'parent',
        userId: 'parent_002',
        linkedAt: '2025-10-02T14:00:00.000Z',
        lastActive: new Date(Date.now() - 15 * 60000).toISOString(),
        status: 'online',
        batteryLevel: 92
      },
      {
        deviceId: deviceId4,
        deviceName: "Jake's iPad",
        role: 'child',
        userId: 'child_002',
        childProfile: {
          name: 'Jake',
          age: 9,
          birthday: '2016-08-22',
          gender: 'Male',
          grade: '4th Grade'
        },
        linkedAt: '2025-10-15T09:00:00.000Z',
        lastActive: new Date(Date.now() - 10 * 60000).toISOString(),
        status: 'online',
        batteryLevel: 45,
        protectionLevel: 'high'
      }
    ],
    currentDevice: {
      id: deviceId1,
      role: 'parent'
    }
  };

  saveAccount(accountData);
  return accountData;
}
