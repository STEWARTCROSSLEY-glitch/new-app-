export interface EmergencyAlert {
  id: string;
  childName: string;
  latitude: number;
  longitude: number;
  timestamp: number;
  status: 'active' | 'acknowledged' | 'resolved';
  acknowledgedBy?: string;
  acknowledgedAt?: number;
  resolvedAt?: number;
  duration?: number;
  responseTime?: number;
}

export interface LocationUpdate {
  sosAlertId: string;
  latitude: number;
  longitude: number;
  accuracy: number;
  timestamp: number;
}

export interface Guardian {
  id: string;
  name: string;
  relationship: 'Mom' | 'Dad' | 'Grandparent' | 'Aunt' | 'Uncle' | 'Other';
  phone: string;
  email: string;
  status: 'active' | 'offline';
  responseStatus?: 'notified' | 'acknowledged';
  acknowledgedAt?: number;
}

export interface HistoryEvent {
  id: string;
  childName: string;
  startTime: number;
  endTime?: number;
  status: 'resolved' | 'acknowledged';
  startLocation: {
    latitude: number;
    longitude: number;
    address: string;
  };
  duration: number;
  responseTime: number;
  respondedBy: string;
  locationUpdates: number;
  distanceTraveled: number;
}

export interface TapHistory {
  count: number;
  lastTapTime: number;
}

export interface AlarmState {
  isPlaying: boolean;
  duration: number;
  enabled: boolean;
}
