import { supabase } from './supabaseClient';

export interface GeolocationData {
  latitude: number;
  longitude: number;
  accuracy: number;
  timestamp: number;
  address?: string;
}

export interface LocationPermissionStatus {
  granted: boolean;
  error?: string;
}

export async function requestLocationPermission(): Promise<LocationPermissionStatus> {
  if (!navigator.geolocation) {
    return {
      granted: false,
      error: 'Geolocation is not supported by this browser'
    };
  }

  try {
    const permission = await navigator.permissions.query({ name: 'geolocation' });
    return {
      granted: permission.state === 'granted' || permission.state === 'prompt'
    };
  } catch (error) {
    return {
      granted: true
    };
  }
}

export function getCurrentLocation(): Promise<GeolocationData> {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error('Geolocation is not supported'));
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const data: GeolocationData = {
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
          accuracy: position.coords.accuracy,
          timestamp: position.timestamp
        };

        try {
          const address = await reverseGeocode(data.latitude, data.longitude);
          data.address = address;
        } catch (error) {
          console.error('Reverse geocoding failed:', error);
        }

        resolve(data);
      },
      (error) => {
        reject(error);
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 0
      }
    );
  });
}

export function watchLocation(
  onLocationUpdate: (location: GeolocationData) => void,
  onError: (error: GeolocationPositionError) => void
): number {
  if (!navigator.geolocation) {
    throw new Error('Geolocation is not supported');
  }

  return navigator.geolocation.watchPosition(
    async (position) => {
      const data: GeolocationData = {
        latitude: position.coords.latitude,
        longitude: position.coords.longitude,
        accuracy: position.coords.accuracy,
        timestamp: position.timestamp
      };

      try {
        const address = await reverseGeocode(data.latitude, data.longitude);
        data.address = address;
      } catch (error) {
        console.error('Reverse geocoding failed:', error);
      }

      onLocationUpdate(data);
    },
    onError,
    {
      enableHighAccuracy: true,
      timeout: 10000,
      maximumAge: 30000
    }
  );
}

export function stopWatchingLocation(watchId: number): void {
  if (navigator.geolocation) {
    navigator.geolocation.clearWatch(watchId);
  }
}

async function reverseGeocode(lat: number, lng: number): Promise<string> {
  try {
    const response = await fetch(
      `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&zoom=18&addressdetails=1`,
      {
        headers: {
          'User-Agent': 'SafeGuard Family Safety App'
        }
      }
    );

    if (!response.ok) {
      throw new Error('Geocoding failed');
    }

    const data = await response.json();
    return data.display_name || `${lat.toFixed(4)}, ${lng.toFixed(4)}`;
  } catch (error) {
    return `${lat.toFixed(4)}, ${lng.toFixed(4)}`;
  }
}

export async function saveLocationToDatabase(
  childId: string,
  location: GeolocationData
): Promise<void> {
  try {
    const { error } = await supabase
      .from('location_history')
      .insert({
        child_id: childId,
        latitude: location.latitude,
        longitude: location.longitude,
        accuracy: location.accuracy,
        address: location.address || null,
        recorded_at: new Date(location.timestamp).toISOString()
      });

    if (error) throw error;
  } catch (error) {
    console.error('Failed to save location:', error);
    throw error;
  }
}

export async function getLocationHistory(
  childId: string,
  limit: number = 50
): Promise<GeolocationData[]> {
  try {
    const { data, error } = await supabase
      .from('location_history')
      .select('*')
      .eq('child_id', childId)
      .order('recorded_at', { ascending: false })
      .limit(limit);

    if (error) throw error;

    return (data || []).map(record => ({
      latitude: record.latitude,
      longitude: record.longitude,
      accuracy: record.accuracy,
      timestamp: new Date(record.recorded_at).getTime(),
      address: record.address
    }));
  } catch (error) {
    console.error('Failed to fetch location history:', error);
    return [];
  }
}
