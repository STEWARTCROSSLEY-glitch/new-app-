import { useState, useEffect, useCallback } from 'react';
import {
  getCurrentLocation,
  watchLocation,
  stopWatchingLocation,
  requestLocationPermission,
  saveLocationToDatabase,
  GeolocationData
} from '../utils/geolocation';

interface UseGeolocationOptions {
  enableHighAccuracy?: boolean;
  watch?: boolean;
  saveToDatabase?: boolean;
  childId?: string;
  updateInterval?: number;
}

interface UseGeolocationReturn {
  location: GeolocationData | null;
  error: string | null;
  loading: boolean;
  permissionGranted: boolean;
  refreshLocation: () => Promise<void>;
}

export function useGeolocation(options: UseGeolocationOptions = {}): UseGeolocationReturn {
  const {
    watch = false,
    saveToDatabase = false,
    childId,
    updateInterval = 60000
  } = options;

  const [location, setLocation] = useState<GeolocationData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [permissionGranted, setPermissionGranted] = useState(false);

  const handleLocationUpdate = useCallback(async (newLocation: GeolocationData) => {
    setLocation(newLocation);
    setError(null);
    setLoading(false);

    if (saveToDatabase && childId) {
      try {
        await saveLocationToDatabase(childId, newLocation);
      } catch (err) {
        console.error('Failed to save location to database:', err);
      }
    }
  }, [saveToDatabase, childId]);

  const handleError = useCallback((err: GeolocationPositionError) => {
    let errorMessage = 'Failed to get location';

    switch (err.code) {
      case err.PERMISSION_DENIED:
        errorMessage = 'Location permission denied';
        break;
      case err.POSITION_UNAVAILABLE:
        errorMessage = 'Location unavailable';
        break;
      case err.TIMEOUT:
        errorMessage = 'Location request timeout';
        break;
    }

    setError(errorMessage);
    setLoading(false);
  }, []);

  const refreshLocation = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const newLocation = await getCurrentLocation();
      await handleLocationUpdate(newLocation);
    } catch (err: any) {
      handleError(err);
    }
  }, [handleLocationUpdate, handleError]);

  useEffect(() => {
    let watchId: number | null = null;
    let intervalId: NodeJS.Timeout | null = null;

    async function initialize() {
      const permissionStatus = await requestLocationPermission();
      setPermissionGranted(permissionStatus.granted);

      if (!permissionStatus.granted) {
        setError(permissionStatus.error || 'Location permission not granted');
        setLoading(false);
        return;
      }

      if (watch) {
        watchId = watchLocation(handleLocationUpdate, handleError);
      } else {
        await refreshLocation();

        if (updateInterval > 0) {
          intervalId = setInterval(refreshLocation, updateInterval);
        }
      }
    }

    initialize();

    return () => {
      if (watchId !== null) {
        stopWatchingLocation(watchId);
      }
      if (intervalId !== null) {
        clearInterval(intervalId);
      }
    };
  }, [watch, updateInterval, handleLocationUpdate, handleError, refreshLocation]);

  return {
    location,
    error,
    loading,
    permissionGranted,
    refreshLocation
  };
}
