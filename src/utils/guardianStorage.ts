import { Guardian } from '../types';

const STORAGE_KEY = 'guardians';

export const getGuardians = (): Guardian[] => {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    if (data) {
      return JSON.parse(data);
    } else {
      const defaultGuardians = initializeDefaultGuardians();
      return defaultGuardians;
    }
  } catch {
    return initializeDefaultGuardians();
  }
};

const initializeDefaultGuardians = (): Guardian[] => {
  const defaultGuardians: Guardian[] = [
    {
      id: '1',
      name: 'Mom',
      relationship: 'Mom',
      phone: '(555) 123-4567',
      email: 'mom@example.com',
      status: 'active',
      responseStatus: 'notified'
    },
    {
      id: '2',
      name: 'Dad',
      relationship: 'Dad',
      phone: '(555) 987-6543',
      email: 'dad@example.com',
      status: 'active',
      responseStatus: 'notified'
    }
  ];
  saveGuardians(defaultGuardians);
  return defaultGuardians;
};

export const saveGuardians = (guardians: Guardian[]): void => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(guardians));
};

export const addGuardian = (guardian: Omit<Guardian, 'id'>): Guardian => {
  const guardians = getGuardians();
  const newGuardian: Guardian = {
    ...guardian,
    id: Date.now().toString()
  };
  guardians.push(newGuardian);
  saveGuardians(guardians);
  return newGuardian;
};

export const removeGuardian = (guardianId: string): void => {
  const guardians = getGuardians();
  const filtered = guardians.filter(g => g.id !== guardianId);
  saveGuardians(filtered);
};

export const updateGuardian = (guardianId: string, updates: Partial<Guardian>): void => {
  const guardians = getGuardians();
  const guardian = guardians.find(g => g.id === guardianId);
  if (guardian) {
    Object.assign(guardian, updates);
    saveGuardians(guardians);
  }
};

export const notifyAllGuardians = (): void => {
  const guardians = getGuardians();
  guardians.forEach(g => {
    g.responseStatus = 'notified';
    delete g.acknowledgedAt;
  });
  saveGuardians(guardians);
};

export const acknowledgeGuardian = (guardianId: string): void => {
  const guardians = getGuardians();
  const guardian = guardians.find(g => g.id === guardianId);
  if (guardian) {
    guardian.responseStatus = 'acknowledged';
    guardian.acknowledgedAt = Date.now();
    saveGuardians(guardians);
  }
};

export const resetGuardianStatuses = (): void => {
  const guardians = getGuardians();
  guardians.forEach(g => {
    g.responseStatus = 'notified';
    delete g.acknowledgedAt;
  });
  saveGuardians(guardians);
};
