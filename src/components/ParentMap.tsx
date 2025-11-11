import { useEffect, useRef, useState } from 'react';
import { Target, Trash2 } from 'lucide-react';
import { getLocationUpdates, getTotalDistance } from '../utils/alertStorage';
import { LocationUpdate } from '../types';

interface ParentMapProps {
  latitude: number;
  longitude: number;
  childName: string;
  alertId: string;
}

declare global {
  interface Window {
    L: any;
  }
}

export default function ParentMap({ latitude, longitude, childName, alertId }: ParentMapProps) {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<any>(null);
  const markerRef = useRef<any>(null);
  const polylineRef = useRef<any>(null);
  const trailMarkersRef = useRef<any[]>([]);
  const [locationUpdates, setLocationUpdates] = useState<LocationUpdate[]>([]);
  const [distance, setDistance] = useState<number>(0);
  const [lastUpdate, setLastUpdate] = useState<number>(0);

  useEffect(() => {
    const checkForUpdates = () => {
      const updates = getLocationUpdates(alertId);
      if (updates.length > 0) {
        setLocationUpdates(updates);
        const totalDist = getTotalDistance(updates);
        setDistance(totalDist);

        const latest = updates[updates.length - 1];
        setLastUpdate(latest.timestamp);
      }
    };

    checkForUpdates();
    const interval = setInterval(checkForUpdates, 2000);

    return () => clearInterval(interval);
  }, [alertId]);

  useEffect(() => {
    if (!mapRef.current || !window.L) return;

    if (!mapInstanceRef.current) {
      mapInstanceRef.current = window.L.map(mapRef.current).setView([latitude, longitude], 15);

      window.L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
      }).addTo(mapInstanceRef.current);

      const pulsingIcon = window.L.divIcon({
        className: 'custom-pulsing-marker',
        html: `
          <div style="position: relative; width: 40px; height: 40px;">
            <div style="position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%); width: 20px; height: 20px; background: #ef4444; border-radius: 50%; border: 3px solid white; box-shadow: 0 0 10px rgba(239, 68, 68, 0.5); z-index: 10;"></div>
            <div style="position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%); width: 40px; height: 40px; background: rgba(239, 68, 68, 0.3); border-radius: 50%; animation: pulse-ring 2s ease-out infinite;"></div>
          </div>
        `,
        iconSize: [40, 40],
        iconAnchor: [20, 20]
      });

      markerRef.current = window.L.marker([latitude, longitude], { icon: pulsingIcon })
        .addTo(mapInstanceRef.current)
        .bindPopup(`<strong>${childName}</strong><br/>Current Location`);
    }

    const style = document.createElement('style');
    style.innerHTML = `
      @keyframes pulse-ring {
        0% {
          opacity: 1;
          transform: translate(-50%, -50%) scale(0.5);
        }
        100% {
          opacity: 0;
          transform: translate(-50%, -50%) scale(1.5);
        }
      }
    `;
    if (!document.head.contains(style)) {
      document.head.appendChild(style);
    }

    return () => {
      if (document.head.contains(style)) {
        document.head.removeChild(style);
      }
    };
  }, [latitude, longitude, childName]);

  useEffect(() => {
    if (!mapInstanceRef.current || !window.L || locationUpdates.length === 0) return;

    trailMarkersRef.current.forEach(marker => marker.remove());
    trailMarkersRef.current = [];

    if (polylineRef.current) {
      polylineRef.current.remove();
    }

    const allPoints: [number, number][] = [[latitude, longitude]];
    locationUpdates.forEach(update => {
      allPoints.push([update.latitude, update.longitude]);
    });

    if (allPoints.length > 1) {
      polylineRef.current = window.L.polyline(allPoints, {
        color: '#3b82f6',
        weight: 3,
        dashArray: '10, 10',
        opacity: 0.7
      }).addTo(mapInstanceRef.current);
    }

    locationUpdates.forEach((update, index) => {
      const numberedIcon = window.L.divIcon({
        className: 'trail-marker',
        html: `
          <div style="
            width: 28px;
            height: 28px;
            background: white;
            border: 3px solid #3b82f6;
            border-radius: 50%;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 12px;
            font-weight: bold;
            color: #1e40af;
            box-shadow: 0 2px 6px rgba(0,0,0,0.3);
          ">
            ${index + 1}
          </div>
        `,
        iconSize: [28, 28],
        iconAnchor: [14, 14]
      });

      const marker = window.L.marker([update.latitude, update.longitude], { icon: numberedIcon })
        .addTo(mapInstanceRef.current)
        .bindPopup(`
          <strong>Update ${index + 1}</strong><br/>
          Time: ${new Date(update.timestamp).toLocaleTimeString()}<br/>
          Accuracy: ±${Math.round(update.accuracy)}m
        `);

      trailMarkersRef.current.push(marker);
    });

    if (locationUpdates.length > 0) {
      const latest = locationUpdates[locationUpdates.length - 1];
      markerRef.current.setLatLng([latest.latitude, latest.longitude]);
      mapInstanceRef.current.setView([latest.latitude, latest.longitude], mapInstanceRef.current.getZoom());
    }
  }, [locationUpdates, latitude, longitude]);

  const centerOnChild = () => {
    if (mapInstanceRef.current && markerRef.current) {
      const currentPos = markerRef.current.getLatLng();
      mapInstanceRef.current.setView(currentPos, 15);
      markerRef.current.openPopup();
    }
  };

  const clearTrail = () => {
    trailMarkersRef.current.forEach(marker => marker.remove());
    trailMarkersRef.current = [];

    if (polylineRef.current) {
      polylineRef.current.remove();
      polylineRef.current = null;
    }
  };

  const timeSinceUpdate = lastUpdate ? Math.floor((Date.now() - lastUpdate) / 1000) : 0;

  return (
    <div className="relative">
      <div ref={mapRef} className="w-full h-96 rounded-xl overflow-hidden shadow-lg" />

      {locationUpdates.length > 0 && (
        <div className="absolute top-4 left-4 bg-white rounded-lg shadow-lg p-3 max-w-xs">
          <p className="text-xs font-semibold text-blue-900 mb-1">Child's Path (last {locationUpdates.length} updates)</p>
          <p className="text-xs text-gray-600">Distance traveled: ~{distance}m</p>
          {timeSinceUpdate > 0 && (
            <p className="text-xs text-gray-500">Updated {timeSinceUpdate}s ago</p>
          )}
        </div>
      )}

      <div className="absolute bottom-4 right-4 flex flex-col gap-2">
        <button
          onClick={centerOnChild}
          className="bg-white hover:bg-gray-50 text-gray-800 font-medium py-2 px-4 rounded-lg shadow-lg flex items-center gap-2 transition-all duration-200 hover:shadow-xl"
        >
          <Target size={18} />
          Center on Child
        </button>

        {locationUpdates.length > 0 && (
          <button
            onClick={clearTrail}
            className="bg-white hover:bg-gray-50 text-gray-800 font-medium py-2 px-4 rounded-lg shadow-lg flex items-center gap-2 transition-all duration-200 hover:shadow-xl"
          >
            <Trash2 size={18} />
            Clear Trail
          </button>
        )}
      </div>
    </div>
  );
}
