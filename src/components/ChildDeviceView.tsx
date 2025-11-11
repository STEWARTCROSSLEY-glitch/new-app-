import { useState, useEffect, useRef } from 'react';
import { User, MapPin, Phone } from 'lucide-react';
import { getAccount, getParentDevices } from '../utils/accountStorage';
import { getActiveAlert, saveAlert, createAlert, saveLocationUpdate } from '../utils/alertStorage';
import { LocationUpdate } from '../types';

interface ChildDeviceViewProps {
  onParentLogin: () => void;
}

const TAP_TIMEOUT = 3000;
const REQUIRED_TAPS = 6;
const LOCATION_UPDATE_INTERVAL = 10000;

export default function ChildDeviceView({ onParentLogin }: ChildDeviceViewProps) {
  const [displayedTaps, setDisplayedTaps] = useState(0);
  const [showSuccess, setShowSuccess] = useState(false);
  const [scale, setScale] = useState(1);
  const [isBroadcasting, setIsBroadcasting] = useState(false);
  const [updateCount, setUpdateCount] = useState(0);
  const [showTooSlow, setShowTooSlow] = useState(false);
  const [pulseAnimation, setPulseAnimation] = useState(false);

  const tapTimestamps = useRef<number[]>([]);
  const resetTimer = useRef<NodeJS.Timeout | null>(null);
  const broadcastIntervalRef = useRef<number | null>(null);
  const activeAlertIdRef = useRef<string | null>(null);
  const isProcessing = useRef(false);

  const accountData = getAccount();
  const parentDevices = getParentDevices();
  const currentDevice = accountData?.linkedDevices.find(
    d => d.deviceId === accountData.currentDevice.id
  );
  const childName = currentDevice?.childProfile?.name || 'Child';

  const childLocation = { lat: 40.7128, lng: -74.0060 };
  const parentLocations = [
    { name: 'Mom', lat: 40.7148, lng: -74.0080, color: 'pink' },
    { name: 'Dad', lat: 40.7108, lng: -74.0040, color: 'blue' }
  ];

  useEffect(() => {
    const alert = getActiveAlert();
    if (alert) {
      setIsBroadcasting(true);
      activeAlertIdRef.current = alert.id;
      startLocationBroadcast(alert.id, childLocation.lat, childLocation.lng);
    }

    return () => {
      if (broadcastIntervalRef.current) {
        clearInterval(broadcastIntervalRef.current);
      }
      if (resetTimer.current) {
        clearTimeout(resetTimer.current);
      }
    };
  }, []);

  const startLocationBroadcast = (alertId: string, startLat: number, startLng: number) => {
    let lat = startLat;
    let lng = startLng;
    let count = 0;

    const broadcast = () => {
      const alert = getActiveAlert();
      if (!alert || alert.id !== alertId) {
        setIsBroadcasting(false);
        if (broadcastIntervalRef.current) {
          clearInterval(broadcastIntervalRef.current);
          broadcastIntervalRef.current = null;
        }
        return;
      }

      const randomOffsetLat = (Math.random() - 0.5) * 0.003;
      const randomOffsetLng = (Math.random() - 0.5) * 0.003;
      lat += randomOffsetLat;
      lng += randomOffsetLng;

      const update: LocationUpdate = {
        sosAlertId: alertId,
        latitude: lat,
        longitude: lng,
        accuracy: Math.random() * 40 + 10,
        timestamp: Date.now()
      };

      saveLocationUpdate(update);
      count++;
      setUpdateCount(count);
    };

    broadcastIntervalRef.current = window.setInterval(broadcast, LOCATION_UPDATE_INTERVAL);
  };

  const resetTapCounter = () => {
    tapTimestamps.current = [];
    setDisplayedTaps(0);
    isProcessing.current = false;
    if (resetTimer.current) {
      clearTimeout(resetTimer.current);
      resetTimer.current = null;
    }
  };

  const handleTap = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (isProcessing.current) return;

    const now = Date.now();

    setPulseAnimation(true);
    setTimeout(() => setPulseAnimation(false), 150);

    setScale(1.15);
    setTimeout(() => setScale(1), 150);

    if (navigator.vibrate) {
      navigator.vibrate(50);
    }

    tapTimestamps.current.push(now);
    tapTimestamps.current = tapTimestamps.current.filter(
      timestamp => now - timestamp < TAP_TIMEOUT
    );

    const currentCount = tapTimestamps.current.length;
    setDisplayedTaps(currentCount);

    if (resetTimer.current) {
      clearTimeout(resetTimer.current);
    }

    if (currentCount >= REQUIRED_TAPS) {
      isProcessing.current = true;
      triggerEmergency();
      setTimeout(() => {
        resetTapCounter();
      }, 2000);
    } else {
      resetTimer.current = setTimeout(() => {
        resetTapCounter();
        setShowTooSlow(true);
        setTimeout(() => setShowTooSlow(false), 2000);
      }, TAP_TIMEOUT);
    }
  };

  const triggerEmergency = () => {
    setShowSuccess(true);

    if (navigator.vibrate) {
      navigator.vibrate([200, 100, 200, 100, 200]);
    }

    const alert = createAlert(childName, childLocation.lat, childLocation.lng);
    saveAlert(alert);
    activeAlertIdRef.current = alert.id;

    setTimeout(() => {
      setShowSuccess(false);
      setIsBroadcasting(true);
      setUpdateCount(0);
      startLocationBroadcast(alert.id, childLocation.lat, childLocation.lng);
    }, 2000);
  };

  const calculateDistance = (lat1: number, lng1: number, lat2: number, lng2: number) => {
    const R = 3959;
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLng = (lng2 - lng1) * Math.PI / 180;
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
      Math.sin(dLng / 2) * Math.sin(dLng / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  };

  const progress = (displayedTaps / REQUIRED_TAPS) * 100;

  return (
    <div className="min-h-screen bg-gray-100 flex flex-col relative">
      <div className="absolute top-4 right-4 z-50">
        <button
          onClick={onParentLogin}
          className="flex items-center gap-2 px-4 py-2 bg-white rounded-lg shadow-lg hover:shadow-xl transition-shadow"
        >
          <User size={20} className="text-gray-700" />
          <span className="text-sm font-semibold text-gray-700">Parent Login</span>
        </button>
      </div>

      {isBroadcasting && (
        <div className="absolute top-20 left-4 right-4 z-40">
          <div className="bg-blue-100 border-2 border-blue-400 rounded-xl p-4 shadow-lg animate-pulse">
            <div className="flex items-center gap-3">
              <div className="relative">
                <MapPin size={24} className="text-blue-600" />
                <div className="absolute inset-0 bg-blue-500 rounded-full opacity-50 animate-ping"></div>
              </div>
              <div>
                <p className="text-blue-900 font-semibold">Emergency Alert Active</p>
                <p className="text-blue-700 text-sm">Update #{updateCount} • Broadcasting location</p>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="flex-1 relative bg-gradient-to-br from-blue-50 to-purple-50">
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="text-center p-8">
            <div className="mb-8">
              <div className="w-32 h-32 bg-purple-500 rounded-full mx-auto flex items-center justify-center shadow-2xl animate-pulse">
                <MapPin size={64} className="text-white" />
              </div>
              <p className="text-2xl font-bold text-gray-800 mt-4">You Are Here</p>
              <p className="text-gray-600">{childName}</p>
            </div>

            <div className="space-y-4 max-w-md mx-auto">
              {parentLocations.map((parent, idx) => (
                <div
                  key={idx}
                  className="bg-white rounded-xl p-4 shadow-lg flex items-center justify-between"
                >
                  <div className="flex items-center gap-3">
                    <div className={`w-12 h-12 rounded-full flex items-center justify-center ${
                      parent.color === 'pink' ? 'bg-pink-500' : 'bg-blue-500'
                    }`}>
                      <MapPin size={24} className="text-white" />
                    </div>
                    <div className="text-left">
                      <p className="font-semibold text-gray-800">{parent.name}</p>
                      <p className="text-sm text-gray-600">
                        {calculateDistance(childLocation.lat, childLocation.lng, parent.lat, parent.lng).toFixed(1)} miles away
                      </p>
                    </div>
                  </div>
                  <button className="p-2 bg-green-500 rounded-lg hover:bg-green-600 transition-colors">
                    <Phone size={20} className="text-white" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 z-50">
        <div className="flex flex-col items-center">
          <div className="relative mb-4">
            <svg className="w-64 h-64 -rotate-90" viewBox="0 0 200 200">
              <circle
                cx="100"
                cy="100"
                r="90"
                fill="none"
                stroke="#e5e7eb"
                strokeWidth="8"
              />
              <circle
                cx="100"
                cy="100"
                r="90"
                fill="none"
                stroke={displayedTaps >= 4 ? "#ef4444" : "#3b82f6"}
                strokeWidth="8"
                strokeDasharray={`${2 * Math.PI * 90}`}
                strokeDashoffset={`${2 * Math.PI * 90 * (1 - progress / 100)}`}
                className="transition-all duration-300"
                strokeLinecap="round"
              />
            </svg>

            <button
              onClick={handleTap}
              disabled={isProcessing.current}
              style={{ transform: `scale(${scale})` }}
              className={`absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-44 h-44 rounded-full bg-gradient-to-br from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 active:scale-95 shadow-2xl flex flex-col items-center justify-center text-white font-bold transition-all duration-150 border-4 border-white disabled:opacity-70 disabled:cursor-not-allowed ${
                pulseAnimation ? 'animate-pulse' : ''
              }`}
            >
              <span className="text-5xl mb-1">SOS</span>
              <span className="text-xl">{displayedTaps}/{REQUIRED_TAPS}</span>
            </button>

            {displayedTaps > 0 && displayedTaps < REQUIRED_TAPS && (
              <div className="absolute inset-0 rounded-full border-4 border-red-400 animate-ping opacity-50"></div>
            )}
          </div>

          {showTooSlow && (
            <div className="mb-4 bg-yellow-100 border-2 border-yellow-400 rounded-lg px-4 py-2 animate-bounce">
              <p className="text-yellow-900 font-medium text-sm">Too slow! Try again</p>
            </div>
          )}

          <p className="text-gray-600 text-sm text-center max-w-xs">
            Tap 6 times quickly in an emergency
          </p>
        </div>
      </div>

      {showSuccess && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-[100] animate-in fade-in duration-300">
          <div className="bg-white rounded-3xl p-8 max-w-sm mx-4 text-center shadow-2xl animate-in zoom-in duration-300">
            <div className="mb-4 flex justify-center">
              <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center animate-in zoom-in duration-500">
                <Phone size={48} className="text-green-600" />
              </div>
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Help Alert Sent!</h2>
            <p className="text-gray-600 text-lg mb-2">
              Your parents are being notified now
            </p>
            <div className="bg-blue-50 rounded-lg p-3 mb-3">
              <p className="text-sm text-blue-900 font-medium">
                ✓ Location sharing started
              </p>
              <p className="text-sm text-blue-700">
                They can see exactly where you are
              </p>
            </div>
            <p className="text-xs text-gray-500">
              Stay safe. Help is on the way.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
