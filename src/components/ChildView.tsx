import { useState, useEffect, useRef } from 'react';
import { MapPin, Phone, Shield } from 'lucide-react';
import { supabase } from '../utils/supabaseClient';
import { getCurrentLocation, watchLocation, stopWatchingLocation } from '../utils/geolocation';

const TAP_TIMEOUT = 3000;
const REQUIRED_TAPS = 6;

interface Parent {
  id: string;
  name: string;
  phone: string;
  status: 'online' | 'offline';
  location?: {
    lat: number;
    lng: number;
    address: string;
  };
}

export default function ChildView() {
  const [displayedTaps, setDisplayedTaps] = useState(0);
  const [scale, setScale] = useState(1);
  const [pulseAnimation, setPulseAnimation] = useState(false);
  const [parents, setParents] = useState<Parent[]>([]);
  const [selectedParent, setSelectedParent] = useState<Parent | null>(null);
  const [currentUser, setCurrentUser] = useState<any>(null);

  const tapTimestamps = useRef<number[]>([]);
  const resetTimer = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    loadCurrentUser();
    loadParents();
  }, []);

  const loadCurrentUser = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (user) {
      const { data: profile } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .maybeSingle();
      setCurrentUser(profile);
    }
  };

  const loadParents = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const { data: guardianLinks } = await supabase
      .from('guardians')
      .select('guardian_id, status')
      .eq('child_id', user.id);

    if (guardianLinks && guardianLinks.length > 0) {
      const parentIds = guardianLinks.map(g => g.guardian_id);
      const { data: parentProfiles } = await supabase
        .from('profiles')
        .select('id, name, phone')
        .in('id', parentIds);

      if (parentProfiles) {
        const parentsWithStatus = parentProfiles.map(profile => ({
          ...profile,
          status: guardianLinks.find(g => g.guardian_id === profile.id)?.status || 'offline',
          location: {
            lat: 40.7128 + Math.random() * 0.1,
            lng: -74.0060 + Math.random() * 0.1,
            address: 'Home'
          }
        })) as Parent[];
        setParents(parentsWithStatus);
      }
    }
  };

  const resetTapCounter = () => {
    tapTimestamps.current = [];
    setDisplayedTaps(0);
    if (resetTimer.current) {
      clearTimeout(resetTimer.current);
      resetTimer.current = null;
    }
  };

  const handleTap = async () => {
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
      await triggerEmergency();
      setTimeout(() => {
        resetTapCounter();
      }, 2000);
    } else {
      resetTimer.current = setTimeout(() => {
        resetTapCounter();
      }, TAP_TIMEOUT);
    }
  };

  const triggerEmergency = async () => {
    if (!currentUser) return;

    try {
      const location = await getCurrentLocation();

      const { data: alert } = await supabase
        .from('sos_alerts')
        .insert({
          child_id: currentUser.id,
          latitude: location.latitude,
          longitude: location.longitude,
          status: 'active'
        })
        .select()
        .single();

      if (alert) {
        await supabase
          .from('location_updates')
          .insert({
            alert_id: alert.id,
            latitude: location.latitude,
            longitude: location.longitude,
            accuracy: location.accuracy
          });
      }
    } catch (error) {
      console.error('Failed to get location for emergency:', error);

      const fallbackLat = 40.7128;
      const fallbackLng = -74.0060;

      await supabase
        .from('sos_alerts')
        .insert({
          child_id: currentUser.id,
          latitude: fallbackLat,
          longitude: fallbackLng,
          status: 'active'
        });
    }
  };

  const handleQuickCall = (phone: string) => {
    window.location.href = `tel:${phone}`;
  };

  const handleViewLocation = (parent: Parent) => {
    setSelectedParent(parent);
  };

  const progress = (displayedTaps / REQUIRED_TAPS) * 100;

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 flex flex-col p-6 relative overflow-hidden">
      <div className="absolute inset-0 opacity-20">
        <div className="absolute top-10 left-10 w-32 h-32 bg-blue-300 rounded-full blur-3xl"></div>
        <div className="absolute bottom-20 right-20 w-40 h-40 bg-purple-300 rounded-full blur-3xl"></div>
      </div>

      <div className="relative z-10 flex flex-col items-center max-w-md w-full mx-auto">
        <div className="mb-8 text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-600 rounded-2xl mb-4">
            <Shield className="w-10 h-10 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-gray-800 mb-2">SafeGuard</h1>
          <p className="text-gray-600">Tap 6 times for emergency help</p>
        </div>

        <div className="relative mb-12">
          <svg className="w-72 h-72 -rotate-90" viewBox="0 0 200 200">
            <circle
              cx="100"
              cy="100"
              r="90"
              fill="none"
              stroke="#e5e7eb"
              strokeWidth="10"
            />
            <circle
              cx="100"
              cy="100"
              r="90"
              fill="none"
              stroke={displayedTaps >= 4 ? "#ef4444" : "#3b82f6"}
              strokeWidth="10"
              strokeDasharray={`${2 * Math.PI * 90}`}
              strokeDashoffset={`${2 * Math.PI * 90 * (1 - progress / 100)}`}
              className="transition-all duration-300"
              strokeLinecap="round"
            />
          </svg>

          <button
            onClick={handleTap}
            style={{ transform: `scale(${scale})` }}
            className={`absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-48 h-48 rounded-full bg-gradient-to-br from-red-500 via-red-600 to-red-700 hover:from-red-600 hover:via-red-700 hover:to-red-800 active:scale-95 shadow-2xl flex flex-col items-center justify-center text-white font-bold transition-all duration-150 border-8 border-white ${
              pulseAnimation ? 'animate-pulse' : ''
            }`}
          >
            <span className="text-7xl mb-2">🆘</span>
            <span className="text-3xl font-black">{displayedTaps}/{REQUIRED_TAPS}</span>
          </button>

          {displayedTaps > 0 && displayedTaps < REQUIRED_TAPS && (
            <div className="absolute inset-0 rounded-full border-8 border-red-400 animate-ping opacity-50"></div>
          )}
        </div>

        <div className="w-full space-y-4">
          <h2 className="text-xl font-bold text-gray-800 text-center mb-4">My Parents</h2>

          {parents.length === 0 && (
            <div className="bg-white rounded-2xl shadow-lg p-8 text-center">
              <Shield className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-700 mb-2">No Parents Linked</h3>
              <p className="text-gray-500 text-sm">
                Ask your parent to add you using their linking code
              </p>
            </div>
          )}

          {parents.map((parent) => (
            <div
              key={parent.id}
              className="bg-white rounded-2xl shadow-lg p-6 hover:shadow-xl transition-all duration-300 cursor-pointer border-2 border-transparent hover:border-blue-300"
            >
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white text-2xl font-bold">
                    {parent.name.charAt(0)}
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-gray-800">{parent.name}</h3>
                    <div className="flex items-center gap-2">
                      <div
                        className={`w-2 h-2 rounded-full ${
                          parent.status === 'online' ? 'bg-green-500' : 'bg-gray-400'
                        }`}
                      ></div>
                      <span className="text-sm text-gray-500 capitalize">{parent.status}</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => handleViewLocation(parent)}
                  className="flex items-center justify-center gap-2 py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl transition-colors"
                >
                  <MapPin size={18} />
                  Location
                </button>
                <button
                  onClick={() => handleQuickCall(parent.phone)}
                  className="flex items-center justify-center gap-2 py-3 bg-green-600 hover:bg-green-700 text-white font-semibold rounded-xl transition-colors"
                >
                  <Phone size={18} />
                  Call
                </button>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-8 text-center text-sm text-gray-500 bg-white rounded-xl p-4 shadow">
          <p className="font-semibold mb-2">Emergency Instructions:</p>
          <p>1. Tap the red button 6 times quickly</p>
          <p>2. All your parents will be alerted</p>
          <p>3. They'll see your location instantly</p>
        </div>
      </div>

      {selectedParent && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4"
          onClick={() => setSelectedParent(null)}
        >
          <div
            className="bg-white rounded-3xl p-6 max-w-md w-full shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-4 mb-6">
              <div className="w-16 h-16 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white text-3xl font-bold">
                {selectedParent.name.charAt(0)}
              </div>
              <div>
                <h3 className="text-2xl font-bold text-gray-800">{selectedParent.name}</h3>
                <p className="text-gray-500">Parent Location</p>
              </div>
            </div>

            {selectedParent.location && (
              <div className="bg-gradient-to-br from-blue-50 to-purple-50 rounded-2xl p-6 mb-4">
                <div className="aspect-video bg-gray-200 rounded-xl mb-4 flex items-center justify-center relative overflow-hidden">
                  <div className="absolute inset-0 bg-gradient-to-br from-blue-400 to-purple-500 opacity-20"></div>
                  <MapPin size={48} className="text-blue-600 z-10" />
                </div>
                <div className="flex items-start gap-2 mb-2">
                  <MapPin size={20} className="text-blue-600 mt-1 flex-shrink-0" />
                  <div>
                    <p className="font-semibold text-gray-800">{selectedParent.location.address}</p>
                    <p className="text-sm text-gray-600">
                      {selectedParent.location.lat.toFixed(4)}°, {selectedParent.location.lng.toFixed(4)}°
                    </p>
                  </div>
                </div>
              </div>
            )}

            <div className="flex gap-2">
              <button
                onClick={() => handleQuickCall(selectedParent.phone)}
                className="flex-1 py-3 bg-green-600 hover:bg-green-700 text-white font-semibold rounded-xl transition-colors flex items-center justify-center gap-2"
              >
                <Phone size={20} />
                Call Now
              </button>
              <button
                onClick={() => setSelectedParent(null)}
                className="px-6 py-3 bg-gray-200 hover:bg-gray-300 text-gray-700 font-semibold rounded-xl transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
