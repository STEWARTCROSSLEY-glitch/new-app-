import { EmergencyAlert, LocationUpdate, HistoryEvent } from '../types';

const STORAGE_KEY = 'emergency_alerts';

export const saveAlert = (alert: EmergencyAlert): void => {
  const alerts = getAlerts();
  const existingIndex = alerts.findIndex(a => a.id === alert.id);

  if (existingIndex >= 0) {
    alerts[existingIndex] = alert;
  } else {
    alerts.push(alert);
  }

  localStorage.setItem(STORAGE_KEY, JSON.stringify(alerts));
};

export const getAlerts = (): EmergencyAlert[] => {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
};

export const getActiveAlert = (): EmergencyAlert | null => {
  const alerts = getAlerts();
  return alerts.find(a => a.status === 'active') || null;
};

export const acknowledgeAlert = (alertId: string, guardianName: string = 'Guardian'): void => {
  const alerts = getAlerts();
  const alert = alerts.find(a => a.id === alertId);

  if (alert) {
    alert.status = 'acknowledged';
    alert.acknowledgedBy = guardianName;
    alert.acknowledgedAt = Date.now();
    alert.responseTime = Math.floor((Date.now() - alert.timestamp) / 1000);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(alerts));
  }
};

export const resolveAlert = (alertId: string): void => {
  const alerts = getAlerts();
  const alert = alerts.find(a => a.id === alertId);

  if (alert) {
    alert.status = 'resolved';
    alert.resolvedAt = Date.now();
    alert.duration = Math.floor((Date.now() - alert.timestamp) / 1000);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(alerts));

    addToHistory(alert);
  }
};

export const clearAllAlerts = (): void => {
  localStorage.removeItem(STORAGE_KEY);
  localStorage.removeItem('sos_history');
  const keys = Object.keys(localStorage).filter(key => key.startsWith('location_updates_'));
  keys.forEach(key => localStorage.removeItem(key));
};

export const createAlert = (childName: string, latitude: number, longitude: number): EmergencyAlert => {
  return {
    id: Date.now().toString(),
    childName,
    latitude,
    longitude,
    timestamp: Date.now(),
    status: 'active'
  };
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

export const calculateDistance = (lat1: number, lon1: number, lat2: number, lon2: number): number => {
  const R = 6371e3;
  const φ1 = lat1 * Math.PI / 180;
  const φ2 = lat2 * Math.PI / 180;
  const Δφ = (lat2 - lat1) * Math.PI / 180;
  const Δλ = (lon2 - lon1) * Math.PI / 180;

  const a = Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
    Math.cos(φ1) * Math.cos(φ2) *
    Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return R * c;
};

export const getTotalDistance = (updates: LocationUpdate[]): number => {
  if (updates.length < 2) return 0;

  let total = 0;
  for (let i = 1; i < updates.length; i++) {
    total += calculateDistance(
      updates[i - 1].latitude,
      updates[i - 1].longitude,
      updates[i].latitude,
      updates[i].longitude
    );
  }
  return Math.round(total);
};

export const addToHistory = (alert: EmergencyAlert): void => {
  const history = getHistory();
  const updates = getLocationUpdates(alert.id);

  const historyEvent: HistoryEvent = {
    id: alert.id,
    childName: alert.childName,
    startTime: alert.timestamp,
    endTime: alert.resolvedAt || alert.acknowledgedAt,
    status: alert.status === 'resolved' ? 'resolved' : 'acknowledged',
    startLocation: {
      latitude: alert.latitude,
      longitude: alert.longitude,
      address: '123 Main St, New York, NY'
    },
    duration: alert.duration || 0,
    responseTime: alert.responseTime || 0,
    respondedBy: alert.acknowledgedBy || 'Unknown',
    locationUpdates: updates.length,
    distanceTraveled: getTotalDistance(updates)
  };

  history.unshift(historyEvent);
  localStorage.setItem('sos_history', JSON.stringify(history));
};

export const getHistory = (): HistoryEvent[] => {
  try {
    const data = localStorage.getItem('sos_history');
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
};

export const deleteHistoryEvent = (eventId: string): void => {
  const history = getHistory();
  const filtered = history.filter(e => e.id !== eventId);
  localStorage.setItem('sos_history', JSON.stringify(filtered));
  localStorage.removeItem(`location_updates_${eventId}`);
};

export const clearOldHistory = (daysOld: number = 30): void => {
  const history = getHistory();
  const cutoffTime = Date.now() - (daysOld * 24 * 60 * 60 * 1000);
  const filtered = history.filter(e => e.startTime > cutoffTime);
  localStorage.setItem('sos_history', JSON.stringify(filtered));
};
