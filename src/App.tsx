import { useState, useEffect, useRef } from 'react';
import { Shield, User, MapPin, Phone, AlertCircle, Settings as SettingsIcon, Home, Users, Bell, Clock, Battery, Activity, X, ChevronLeft, Smartphone, Volume2, Lock, Unlock } from 'lucide-react';
import { supabase } from './utils/supabaseClient';
import { useChildren } from './hooks/useChildren';
import { useAlerts } from './hooks/useAlerts';
import LoginPage from './components/LoginPage';
import SignupPage from './components/SignupPage';
import ForgotPasswordPage from './components/ForgotPasswordPage';

type View = 'welcome' | 'login' | 'signup' | 'forgot-password' | 'parent' | 'child';
type ParentTab = 'home' | 'children' | 'map' | 'alerts' | 'settings';
type ChildDetailView = 'dashboard' | 'settings' | null;

interface Child {
  id: string;
  name: string;
  age: number;
  device: string;
  battery: number;
  protection: 'high' | 'medium' | 'light';
  status: 'online' | 'offline';
  location: { lat: number; lng: number; address: string };
  screenTime: { used: number; limit: number };
  lastActivity: string;
}

function App() {
  const [view, setView] = useState<View>('welcome');
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [parentTab, setParentTab] = useState<ParentTab>('home');
  const [selectedChild, setSelectedChild] = useState<Child | null>(null);
  const [childDetailView, setChildDetailView] = useState<ChildDetailView>(null);
  const [tapCount, setTapCount] = useState(0);
  const [lastTapTime, setLastTapTime] = useState(0);
  const [showSuccess, setShowSuccess] = useState(false);
  const [sosActive, setSosActive] = useState(false);
  const [sosChild, setSosChild] = useState<Child | null>(null);
  const [isAlarmPlaying, setIsAlarmPlaying] = useState(false);
  const [childLocked, setChildLocked] = useState<{[key: string]: boolean}>({});
  const mapRef = useRef<HTMLDivElement>(null);
  const sosMapRef = useRef<HTMLDivElement>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const oscillatorRef = useRef<OscillatorNode | null>(null);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setIsAuthenticated(!!session);
      setCurrentUser(session?.user ?? null);
      if (session) {
        setView('parent');
      }
      setAuthLoading(false);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setIsAuthenticated(!!session);
      setCurrentUser(session?.user ?? null);
      if (session) {
        setView('parent');
      } else {
        setView('welcome');
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  const handleLogin = () => {
    setView('parent');
  };

  const handleSignup = () => {
    setView('parent');
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    setIsAuthenticated(false);
    setCurrentUser(null);
    setView('welcome');
  };

  const { children, loading: childrenLoading, error: childrenError } = useChildren(currentUser?.id);
  const { alerts, loading: alertsLoading, error: alertsError } = useAlerts(currentUser?.id);

  const demoChildren: Child[] = [
    {
      id: 'demo-1',
      name: 'Emma',
      age: 12,
      device: "Emma's iPhone",
      battery: 73,
      protection: 'medium',
      status: 'online',
      location: { lat: 40.7128, lng: -74.0060, address: '123 Home Street, New York, NY' },
      screenTime: { used: 150, limit: 240 },
      lastActivity: '5 min ago'
    },
    {
      id: 'demo-2',
      name: 'Jake',
      age: 9,
      device: "Jake's iPad",
      battery: 45,
      protection: 'high',
      status: 'online',
      location: { lat: 40.7580, lng: -73.9855, address: 'Lincoln School, New York, NY' },
      screenTime: { used: 130, limit: 180 },
      lastActivity: '3 min ago'
    }
  ];

  const demoAlerts = [
    { id: '1', type: 'warning', child: 'Emma', message: 'Screen time limit approaching', time: '10 min ago', priority: 'medium' },
    { id: '2', type: 'info', child: 'Jake', message: 'Arrived at school', time: '2 hours ago', priority: 'low' },
    { id: '3', type: 'success', child: 'Emma', message: 'Homework completed', time: '3 hours ago', priority: 'low' },
  ];

  const displayChildren = isAuthenticated && children.length > 0 ? children : demoChildren;
  const displayAlerts = isAuthenticated && alerts.length > 0 ? alerts : demoAlerts;

  useEffect(() => {
    if (view === 'parent' && parentTab === 'map' && mapRef.current && typeof window !== 'undefined' && (window as any).L) {
      const L = (window as any).L;
      const mapElement = mapRef.current;

      if (!mapElement.querySelector('.leaflet-container')) {
        const map = L.map(mapElement).setView([40.7128, -74.0060], 12);

        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
          attribution: '© OpenStreetMap contributors'
        }).addTo(map);

        displayChildren.forEach(child => {
          const marker = L.marker([child.location.lat, child.location.lng]).addTo(map);
          marker.bindPopup(`
            <div style="text-align: center;">
              <strong>${child.name}</strong><br/>
              ${child.location.address}<br/>
              <span style="color: green;">● ${child.status}</span>
            </div>
          `);
        });
      }
    }
  }, [view, parentTab]);

  const playAlarm = () => {
    try {
      const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
      const audioContext = new AudioContext();
      audioContextRef.current = audioContext;

      const oscillator = audioContext.createOscillator();
      const gainNode = audioContext.createGain();

      oscillator.type = 'sine';
      oscillator.frequency.setValueAtTime(800, audioContext.currentTime);
      oscillator.connect(gainNode);
      gainNode.connect(audioContext.destination);
      gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);

      oscillator.start();
      oscillatorRef.current = oscillator;
      setIsAlarmPlaying(true);

      let frequency = 800;
      const interval = setInterval(() => {
        frequency = frequency === 800 ? 1000 : 800;
        oscillator.frequency.setValueAtTime(frequency, audioContext.currentTime);
      }, 500);

      return () => {
        clearInterval(interval);
        oscillator.stop();
        audioContext.close();
      };
    } catch (error) {
      console.error('Audio not supported', error);
    }
  };

  const stopAlarm = () => {
    if (oscillatorRef.current && audioContextRef.current) {
      oscillatorRef.current.stop();
      audioContextRef.current.close();
      oscillatorRef.current = null;
      audioContextRef.current = null;
      setIsAlarmPlaying(false);
    }
  };

  const handleSOSTap = () => {
    const now = Date.now();
    if (now - lastTapTime > 3000) {
      setTapCount(1);
    } else {
      setTapCount(prev => prev + 1);
    }
    setLastTapTime(now);

    if ((now - lastTapTime < 3000 ? tapCount + 1 : 1) >= 6) {
      setShowSuccess(true);
      setTapCount(0);

      const triggeredChild = displayChildren[0];
      setSosChild(triggeredChild);
      setSosActive(true);
      playAlarm();

      setTimeout(() => setShowSuccess(false), 3000);
    }
  };

  const handleRespondToSOS = () => {
    stopAlarm();
    setSosActive(false);
    alert('Acknowledged! You are responding to the emergency.\n\nChild\'s location has been saved.\nCall Emma now or navigate to location.');
  };

  const toggleDeviceLock = (childId: string) => {
    setChildLocked(prev => ({ ...prev, [childId]: !prev[childId] }));
    const isNowLocked = !childLocked[childId];
    if (isNowLocked) {
      alert('Device locked remotely.\n\nThe child\'s device is now locked and can only be unlocked by parent.');
    } else {
      alert('Device unlocked.\n\nThe child can now use their device normally.');
    }
  };

  const openChildDashboard = (child: Child) => {
    setSelectedChild(child);
    setChildDetailView('dashboard');
  };

  const openChildSettings = (child: Child) => {
    setSelectedChild(child);
    setChildDetailView('settings');
  };

  if (authLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-500 via-blue-600 to-blue-700 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-white border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-white text-xl font-semibold">Loading SafeGuard...</p>
        </div>
      </div>
    );
  }

  if (view === 'login') {
    return <LoginPage onLogin={handleLogin} onSwitchToSignup={() => setView('signup')} onSwitchToForgotPassword={() => setView('forgot-password')} />;
  }

  if (view === 'signup') {
    return <SignupPage onSignup={handleSignup} onSwitchToLogin={() => setView('login')} />;
  }

  if (view === 'forgot-password') {
    return <ForgotPasswordPage onBackToLogin={() => setView('login')} />;
  }

  if (view === 'welcome') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-500 via-blue-600 to-blue-700 flex items-center justify-center p-6">
        <div className="max-w-md w-full">
          <div className="text-center mb-12">
            <div className="flex justify-center mb-6">
              <div className="w-24 h-24 bg-white rounded-full flex items-center justify-center shadow-2xl">
                <Shield size={48} className="text-blue-600" />
              </div>
            </div>
            <h1 className="text-5xl font-bold text-white mb-4">SafeGuard</h1>
            <p className="text-xl text-blue-100 mb-2">Family Safety & Protection</p>
            <p className="text-lg text-blue-200 font-medium">6-Tap Emergency SOS Feature</p>
          </div>

          <div className="space-y-4">
            <button
              onClick={() => setView('login')}
              className="w-full py-4 bg-white text-blue-600 rounded-xl font-semibold text-lg shadow-xl hover:shadow-2xl hover:bg-blue-50 transition-all duration-300 transform hover:scale-105"
            >
              Sign In
            </button>
            <button
              onClick={() => setView('signup')}
              className="w-full py-4 bg-transparent text-white border-2 border-white rounded-xl font-semibold text-lg hover:bg-white hover:text-blue-600 transition-all duration-300"
            >
              Create Account
            </button>
          </div>

          <div className="mt-8 text-center">
            <button
              onClick={() => setView('parent')}
              className="text-blue-100 hover:text-white underline text-sm"
            >
              Continue as Guest (Demo Mode)
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (view === 'child') {
    const progress = (tapCount / 6) * 100;
    return (
      <div className="min-h-screen bg-gray-100 flex flex-col relative">
        <div className="absolute top-4 left-4 z-50">
          <button onClick={() => setView('welcome')} className="px-4 py-2 bg-white rounded-lg shadow-lg hover:shadow-xl transition-shadow flex items-center gap-2">
            <Shield size={20} className="text-blue-600" />
            <span className="text-sm font-semibold text-gray-700">Back to Home</span>
          </button>
        </div>

        <div className="absolute top-4 right-4 z-50">
          <button onClick={() => alert('Parent login modal')} className="flex items-center gap-2 px-4 py-2 bg-white rounded-lg shadow-lg hover:shadow-xl transition-shadow">
            <User size={20} className="text-gray-700" />
            <span className="text-sm font-semibold text-gray-700">Parent Login</span>
          </button>
        </div>

        <div className="flex-1 relative bg-gradient-to-br from-blue-50 to-purple-50 flex items-center justify-center">
          <div className="text-center p-8">
            <div className="mb-8">
              <div className="w-32 h-32 bg-purple-500 rounded-full mx-auto flex items-center justify-center shadow-2xl animate-pulse">
                <MapPin size={64} className="text-white" />
              </div>
              <p className="text-2xl font-bold text-gray-800 mt-4">You Are Here</p>
              <p className="text-gray-600">Child Location</p>
            </div>

            <div className="space-y-4 max-w-md mx-auto">
              <div className="bg-white rounded-xl p-4 shadow-lg flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-full flex items-center justify-center bg-pink-500">
                    <MapPin size={24} className="text-white" />
                  </div>
                  <div className="text-left">
                    <p className="font-semibold text-gray-800">Mom</p>
                    <p className="text-sm text-gray-600">0.5 miles away</p>
                  </div>
                </div>
                <button onClick={() => alert('Calling Mom...')} className="p-2 bg-green-500 rounded-lg hover:bg-green-600 transition-colors">
                  <Phone size={20} className="text-white" />
                </button>
              </div>

              <div className="bg-white rounded-xl p-4 shadow-lg flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-full flex items-center justify-center bg-blue-500">
                    <MapPin size={24} className="text-white" />
                  </div>
                  <div className="text-left">
                    <p className="font-semibold text-gray-800">Dad</p>
                    <p className="text-sm text-gray-600">2.1 miles away</p>
                  </div>
                </div>
                <button onClick={() => alert('Calling Dad...')} className="p-2 bg-green-500 rounded-lg hover:bg-green-600 transition-colors">
                  <Phone size={20} className="text-white" />
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 z-50">
          <div className="flex flex-col items-center">
            <div className="relative mb-4">
              <svg className="w-64 h-64 -rotate-90" viewBox="0 0 200 200">
                <circle cx="100" cy="100" r="90" fill="none" stroke="#e5e7eb" strokeWidth="8" />
                <circle cx="100" cy="100" r="90" fill="none" stroke={tapCount >= 4 ? "#ef4444" : "#3b82f6"} strokeWidth="8"
                  strokeDasharray={`${2 * Math.PI * 90}`} strokeDashoffset={`${2 * Math.PI * 90 * (1 - progress / 100)}`}
                  className="transition-all duration-300" strokeLinecap="round" />
              </svg>
              <button onClick={handleSOSTap}
                className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-44 h-44 rounded-full bg-gradient-to-br from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 active:scale-95 shadow-2xl flex flex-col items-center justify-center text-white font-bold transition-all duration-150 border-4 border-white">
                <span className="text-5xl mb-1">SOS</span>
                <span className="text-xl">{tapCount}/6</span>
              </button>
            </div>
            <p className="text-gray-600 text-sm text-center max-w-xs">Tap 6 times quickly for emergency help</p>
          </div>
        </div>

        {showSuccess && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-[100]">
            <div className="bg-white rounded-3xl p-8 max-w-sm mx-4 text-center shadow-2xl">
              <div className="mb-4 flex justify-center">
                <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center">
                  <AlertCircle size={48} className="text-green-600" />
                </div>
              </div>
              <h2 className="text-2xl font-bold text-gray-900 mb-2">Help Alert Sent!</h2>
              <p className="text-gray-600 text-lg mb-2">Your parents are being notified now</p>
              <div className="bg-blue-50 rounded-lg p-3">
                <p className="text-sm text-blue-900 font-medium">Location sharing started</p>
                <p className="text-sm text-blue-700">They can see exactly where you are</p>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <div className="bg-gradient-to-r from-blue-600 to-blue-700 text-white shadow-xl">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center">
                <Shield className="text-blue-600" size={24} />
              </div>
              <div>
                <h1 className="text-2xl font-bold">SafeGuard</h1>
                <p className="text-blue-100 text-sm">Family Safety Dashboard</p>
              </div>
            </div>
            <div className="flex gap-2">
              {isAuthenticated && (
                <button onClick={handleLogout} className="px-4 py-2 bg-red-500 bg-opacity-90 rounded-lg hover:bg-opacity-100 transition-colors font-semibold">
                  Sign Out
                </button>
              )}
              <button onClick={() => setView('welcome')} className="px-4 py-2 bg-white bg-opacity-20 rounded-lg hover:bg-opacity-30 transition-colors">
                Back to Home
              </button>
            </div>
          </div>
        </div>
      </div>

      {sosActive && sosChild && (
        <div className="fixed inset-0 bg-red-600 z-[200] flex items-center justify-center animate-pulse">
          <div className="absolute inset-0 bg-red-600 opacity-90"></div>
          <div className="relative z-10 max-w-4xl w-full mx-4">
            <div className="bg-white rounded-3xl shadow-2xl overflow-hidden">
              <div className="bg-gradient-to-r from-red-600 to-red-700 p-6 text-white">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-4">
                    <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center animate-bounce">
                      <AlertCircle size={40} className="text-red-600" />
                    </div>
                    <div>
                      <h2 className="text-3xl font-bold">🚨 EMERGENCY ALERT</h2>
                      <p className="text-xl">{sosChild.name} needs help NOW!</p>
                    </div>
                  </div>
                  {isAlarmPlaying && (
                    <div className="flex items-center gap-3 bg-white bg-opacity-20 px-4 py-2 rounded-lg">
                      <Volume2 size={24} className="animate-pulse" />
                      <span className="font-bold">ALARM ACTIVE</span>
                    </div>
                  )}
                </div>
                <button
                  onClick={handleRespondToSOS}
                  className="w-full py-4 bg-white text-red-600 rounded-xl font-bold text-xl hover:bg-red-50 transition-all transform hover:scale-105 shadow-lg"
                >
                  ✓ I'M RESPONDING - STOP ALARM
                </button>
              </div>

              <div className="p-6 bg-gray-50">
                <div className="grid md:grid-cols-2 gap-6 mb-6">
                  <div className="bg-white rounded-xl p-4 shadow-lg border-2 border-red-200">
                    <h3 className="font-bold text-lg text-gray-800 mb-3 flex items-center gap-2">
                      <MapPin className="text-red-600" size={24} />
                      Child's Location
                    </h3>
                    <p className="text-gray-700 font-semibold mb-2">{sosChild.location.address}</p>
                    <p className="text-sm text-gray-600 mb-3">Accuracy: ±15 meters</p>
                    <div className="flex gap-2">
                      <button className="flex-1 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-semibold text-sm">
                        Navigate
                      </button>
                      <button className="flex-1 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors font-semibold text-sm">
                        Call {sosChild.name}
                      </button>
                    </div>
                  </div>

                  <div className="bg-white rounded-xl p-4 shadow-lg border-2 border-red-200">
                    <h3 className="font-bold text-lg text-gray-800 mb-3 flex items-center gap-2">
                      <Smartphone className="text-red-600" size={24} />
                      Device Info
                    </h3>
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span className="text-gray-600">Device:</span>
                        <span className="font-semibold">{sosChild.device}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Battery:</span>
                        <span className="font-semibold">{sosChild.battery}%</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Status:</span>
                        <span className="font-semibold text-green-600">Online</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Time:</span>
                        <span className="font-semibold">Just now</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="bg-white rounded-xl p-4 shadow-lg">
                  <h3 className="font-bold text-lg text-gray-800 mb-3">Live Location Map</h3>
                  <div className="bg-gradient-to-br from-purple-100 to-blue-100 rounded-lg h-64 flex items-center justify-center border-2 border-purple-300">
                    <div className="text-center">
                      <MapPin size={64} className="text-purple-600 mx-auto mb-2 animate-bounce" />
                      <p className="text-lg font-bold text-gray-800">{sosChild.name}'s Location</p>
                      <p className="text-gray-600">{sosChild.location.address}</p>
                      <p className="text-sm text-purple-600 mt-2">● Location updating every 10 seconds</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="flex-1 flex flex-col">
        <div className="bg-white border-b border-gray-200">
          <div className="max-w-7xl mx-auto px-4">
            <div className="flex gap-1 overflow-x-auto">
              {[
                { id: 'home', icon: Home, label: 'Home' },
                { id: 'children', icon: Users, label: 'Children' },
                { id: 'map', icon: MapPin, label: 'Map' },
                { id: 'alerts', icon: Bell, label: 'Alerts' },
                { id: 'settings', icon: SettingsIcon, label: 'Settings' }
              ].map(tab => (
                <button
                  key={tab.id}
                  onClick={() => setParentTab(tab.id as ParentTab)}
                  className={`flex items-center gap-2 px-6 py-4 font-semibold transition-colors border-b-2 whitespace-nowrap ${
                    parentTab === tab.id
                      ? 'border-blue-600 text-blue-600'
                      : 'border-transparent text-gray-600 hover:text-gray-900'
                  }`}
                >
                  <tab.icon size={20} />
                  {tab.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="flex-1 overflow-auto">
          <div className="max-w-7xl mx-auto px-4 py-8">
            {childrenLoading && (
              <div className="flex items-center justify-center py-12">
                <div className="text-center">
                  <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                  <p className="text-gray-600">Loading...</p>
                </div>
              </div>
            )}

            {!childrenLoading && parentTab === 'home' && (
              <div>
                <div className="grid lg:grid-cols-3 gap-6 mb-8">
                  <div className="bg-white rounded-xl shadow-lg p-6">
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="text-lg font-semibold text-gray-800">Active Devices</h3>
                      <span className="text-3xl font-bold text-blue-600">4/5</span>
                    </div>
                    <p className="text-gray-600 text-sm">1 slot available</p>
                  </div>
                  <div className="bg-white rounded-xl shadow-lg p-6">
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="text-lg font-semibold text-gray-800">Total Children</h3>
                      <span className="text-3xl font-bold text-purple-600">{displayChildren.length}</span>
                    </div>
                    <p className="text-gray-600 text-sm">Monitored and protected</p>
                  </div>
                  <div className="bg-white rounded-xl shadow-lg p-6">
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="text-lg font-semibold text-gray-800">Active Alerts</h3>
                      <span className="text-3xl font-bold text-green-600">{displayAlerts.length}</span>
                    </div>
                    <p className="text-gray-600 text-sm">{displayAlerts.length === 0 ? 'All clear' : `${displayAlerts.length} alert${displayAlerts.length > 1 ? 's' : ''}`}</p>
                  </div>
                </div>

                <div className="mb-6 bg-gradient-to-r from-purple-50 to-blue-50 border-2 border-purple-200 rounded-xl p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-lg font-bold text-gray-800 mb-1">Test SOS Emergency Alert</h3>
                      <p className="text-sm text-gray-600">See what happens when a child triggers SOS</p>
                    </div>
                    <button
                      onClick={() => {
                        setSosChild(displayChildren[0]);
                        setSosActive(true);
                        playAlarm();
                      }}
                      className="px-6 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors font-bold flex items-center gap-2"
                    >
                      <AlertCircle size={20} />
                      Trigger Test SOS
                    </button>
                  </div>
                </div>

                <h2 className="text-2xl font-bold text-gray-800 mb-4">Your Children</h2>
                <div className="grid lg:grid-cols-2 gap-6">
                  {displayChildren.map(child => (
                    <div key={child.id} className="bg-white rounded-xl shadow-lg p-6 hover:shadow-xl transition-shadow">
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex items-center gap-4">
                          <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center">
                            <span className="text-3xl">{child.name.charAt(0)}</span>
                          </div>
                          <div>
                            <h3 className="text-xl font-bold text-gray-800">{child.name}</h3>
                            <p className="text-gray-600">Age {child.age}</p>
                            <div className="flex items-center gap-2 mt-1">
                              <div className={`w-2 h-2 rounded-full ${child.status === 'online' ? 'bg-green-500' : 'bg-gray-400'}`}></div>
                              <span className="text-sm text-gray-600 capitalize">{child.status}</span>
                            </div>
                          </div>
                        </div>
                        <div className={`px-3 py-1 rounded-lg text-sm font-semibold ${
                          child.protection === 'high' ? 'bg-red-100 text-red-700' : 'bg-yellow-100 text-yellow-700'
                        }`}>
                          {child.protection.toUpperCase()}
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-4 mb-4">
                        <div className="bg-gray-50 rounded-lg p-3">
                          <p className="text-xs text-gray-600 mb-1">Device</p>
                          <p className="font-semibold text-gray-800 text-sm">{child.device}</p>
                        </div>
                        <div className="bg-gray-50 rounded-lg p-3">
                          <p className="text-xs text-gray-600 mb-1">Battery</p>
                          <p className="font-semibold text-gray-800">{child.battery}%</p>
                        </div>
                      </div>

                      <div className="bg-blue-50 rounded-lg p-4 mb-4">
                        <p className="text-sm font-semibold text-gray-700 mb-2">Current Status</p>
                        <div className="flex items-center gap-2 text-green-700">
                          <Shield size={16} />
                          <span className="text-sm font-medium">All good - No alerts</span>
                        </div>
                      </div>

                      <div className="flex gap-2">
                        <button onClick={() => openChildDashboard(child)}
                          className="flex-1 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium">
                          View Dashboard
                        </button>
                        <button onClick={() => openChildSettings(child)}
                          className="flex-1 py-2 border-2 border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors font-medium">
                          Settings
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {!childrenLoading && parentTab === 'children' && (
              <div>
                <h2 className="text-2xl font-bold text-gray-800 mb-6">All Children</h2>
                <div className="space-y-4">
                  {displayChildren.map(child => (
                    <div key={child.id} className="bg-white rounded-xl shadow-lg p-6">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4">
                          <div className="w-20 h-20 bg-purple-100 rounded-full flex items-center justify-center">
                            <span className="text-4xl">{child.name.charAt(0)}</span>
                          </div>
                          <div>
                            <h3 className="text-2xl font-bold text-gray-800">{child.name}</h3>
                            <p className="text-gray-600">Age {child.age} • {child.device}</p>
                            <div className="flex items-center gap-4 mt-2">
                              <div className="flex items-center gap-2">
                                <Battery size={16} className="text-gray-600" />
                                <span className="text-sm text-gray-600">{child.battery}%</span>
                              </div>
                              <div className="flex items-center gap-2">
                                <Clock size={16} className="text-gray-600" />
                                <span className="text-sm text-gray-600">{child.lastActivity}</span>
                              </div>
                            </div>
                          </div>
                        </div>
                        <div className="flex gap-2">
                          <button onClick={() => openChildDashboard(child)}
                            className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-semibold">
                            View Dashboard
                          </button>
                          <button onClick={() => openChildSettings(child)}
                            className="px-6 py-3 border-2 border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors font-semibold">
                            Settings
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {!childrenLoading && parentTab === 'map' && (
              <div>
                <h2 className="text-2xl font-bold text-gray-800 mb-6">Family Locations</h2>
                <div className="bg-white rounded-xl shadow-lg p-6">
                  <div ref={mapRef} style={{ height: '500px', width: '100%' }} className="rounded-lg"></div>
                  <div className="mt-4 grid md:grid-cols-2 gap-4">
                    {displayChildren.map(child => (
                      <div key={child.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                        <div className="flex items-center gap-3">
                          <MapPin size={24} className="text-purple-600" />
                          <div>
                            <p className="font-semibold text-gray-800">{child.name}</p>
                            <p className="text-sm text-gray-600">{child.location.address}</p>
                          </div>
                        </div>
                        <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm font-semibold">
                          Navigate
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {!childrenLoading && parentTab === 'alerts' && (
              <div>
                <h2 className="text-2xl font-bold text-gray-800 mb-6">Notifications & Alerts</h2>
                <div className="space-y-4">
                  {displayAlerts.map(alert => (
                    <div key={alert.id} className={`bg-white rounded-xl shadow-lg p-6 border-l-4 ${
                      alert.priority === 'high' ? 'border-red-500' : alert.priority === 'medium' ? 'border-yellow-500' : 'border-green-500'
                    }`}>
                      <div className="flex items-start justify-between">
                        <div className="flex items-start gap-4">
                          <div className={`w-12 h-12 rounded-full flex items-center justify-center ${
                            alert.priority === 'high' ? 'bg-red-100' : alert.priority === 'medium' ? 'bg-yellow-100' : 'bg-green-100'
                          }`}>
                            <Bell size={24} className={
                              alert.priority === 'high' ? 'text-red-600' : alert.priority === 'medium' ? 'text-yellow-600' : 'text-green-600'
                            } />
                          </div>
                          <div>
                            <h3 className="font-bold text-gray-800 text-lg">{alert.child}</h3>
                            <p className="text-gray-600">{alert.message}</p>
                            <p className="text-sm text-gray-500 mt-1">{alert.time}</p>
                          </div>
                        </div>
                        <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm font-semibold">
                          View Details
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {!childrenLoading && parentTab === 'settings' && (
              <div>
                <h2 className="text-2xl font-bold text-gray-800 mb-6">Account Settings</h2>
                <div className="space-y-6">
                  <div className="bg-white rounded-xl shadow-lg p-6">
                    <h3 className="text-lg font-bold text-gray-800 mb-4">Account Information</h3>
                    <div className="space-y-3">
                      <div className="flex justify-between">
                        <span className="text-gray-600">Email:</span>
                        <span className="font-semibold">parent@example.com</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Subscription:</span>
                        <span className="font-semibold text-purple-600">Premium</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Devices:</span>
                        <span className="font-semibold">4/5</span>
                      </div>
                    </div>
                  </div>

                  <div className="bg-white rounded-xl shadow-lg p-6">
                    <h3 className="text-lg font-bold text-gray-800 mb-4">Notification Preferences</h3>
                    <div className="space-y-3">
                      {['Emergency alerts', 'Location updates', 'Screen time alerts', 'Content filter alerts'].map(pref => (
                        <div key={pref} className="flex items-center justify-between">
                          <span className="text-gray-700">{pref}</span>
                          <div className="w-12 h-6 bg-blue-600 rounded-full relative cursor-pointer">
                            <div className="absolute right-1 top-1 w-4 h-4 bg-white rounded-full"></div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {childDetailView && selectedChild && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-6 overflow-auto">
          <div className="bg-white rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-auto shadow-2xl my-8">
            <div className="sticky top-0 bg-white border-b border-gray-200 p-6 flex items-center justify-between z-10">
              <div className="flex items-center gap-4">
                <button onClick={() => { setChildDetailView(null); setSelectedChild(null); }}
                  className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
                  <ChevronLeft size={24} className="text-gray-600" />
                </button>
                <div>
                  <h2 className="text-2xl font-bold text-gray-800">{selectedChild.name}</h2>
                  <p className="text-gray-600">{childDetailView === 'dashboard' ? 'Dashboard' : 'Settings'}</p>
                </div>
              </div>
              <button onClick={() => { setChildDetailView(null); setSelectedChild(null); }}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
                <X size={24} className="text-gray-600" />
              </button>
            </div>

            <div className="p-6">
              {childDetailView === 'dashboard' && (
                <div className="space-y-6">
                  <div className="grid md:grid-cols-3 gap-4">
                    <div className="bg-blue-50 rounded-xl p-4">
                      <div className="flex items-center gap-3 mb-2">
                        <MapPin size={24} className="text-blue-600" />
                        <h3 className="font-bold text-gray-800">Location</h3>
                      </div>
                      <p className="text-sm text-gray-600 mb-3">{selectedChild.location.address}</p>
                      <button className="w-full py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm font-semibold">
                        View on Map
                      </button>
                    </div>

                    <div className="bg-green-50 rounded-xl p-4">
                      <div className="flex items-center gap-3 mb-2">
                        <Clock size={24} className="text-green-600" />
                        <h3 className="font-bold text-gray-800">Screen Time</h3>
                      </div>
                      <p className="text-2xl font-bold text-gray-800">{Math.floor(selectedChild.screenTime.used / 60)}h {selectedChild.screenTime.used % 60}m</p>
                      <p className="text-sm text-gray-600 mb-2">of {Math.floor(selectedChild.screenTime.limit / 60)}h limit</p>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div className="bg-green-600 h-2 rounded-full" style={{ width: `${(selectedChild.screenTime.used / selectedChild.screenTime.limit) * 100}%` }}></div>
                      </div>
                    </div>

                    <div className="bg-purple-50 rounded-xl p-4">
                      <div className="flex items-center gap-3 mb-2">
                        <Activity size={24} className="text-purple-600" />
                        <h3 className="font-bold text-gray-800">Activity</h3>
                      </div>
                      <p className="text-sm text-gray-600 mb-2">Last: {selectedChild.lastActivity}</p>
                      <div className={`flex items-center gap-2 ${selectedChild.status === 'online' ? 'text-green-600' : 'text-gray-600'}`}>
                        <div className={`w-3 h-3 rounded-full ${selectedChild.status === 'online' ? 'bg-green-500' : 'bg-gray-400'}`}></div>
                        <span className="text-sm font-semibold capitalize">{selectedChild.status}</span>
                      </div>
                    </div>
                  </div>

                  <div className="bg-white border-2 border-gray-200 rounded-xl p-6">
                    <h3 className="text-lg font-bold text-gray-800 mb-4">Device Information</h3>
                    <div className="grid md:grid-cols-2 gap-4">
                      <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                        <Smartphone size={24} className="text-gray-600" />
                        <div>
                          <p className="text-xs text-gray-600">Device</p>
                          <p className="font-semibold text-gray-800">{selectedChild.device}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                        <Battery size={24} className="text-gray-600" />
                        <div>
                          <p className="text-xs text-gray-600">Battery</p>
                          <p className="font-semibold text-gray-800">{selectedChild.battery}%</p>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="bg-yellow-50 border-2 border-yellow-200 rounded-xl p-6">
                    <h3 className="text-lg font-bold text-gray-800 mb-4">Protection Level: {selectedChild.protection.toUpperCase()}</h3>
                    <p className="text-gray-600 mb-4">
                      {selectedChild.protection === 'high' ? 'Maximum protection with strict content filtering and time limits.' :
                       'Balanced protection suitable for pre-teens with moderate restrictions.'}
                    </p>
                    <button className="px-6 py-2 bg-yellow-600 text-white rounded-lg hover:bg-yellow-700 transition-colors font-semibold">
                      Change Protection Level
                    </button>
                  </div>
                </div>
              )}

              {childDetailView === 'settings' && (
                <div className="space-y-6">
                  <div className="bg-blue-50 border-2 border-blue-200 rounded-xl p-6">
                    <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
                      {childLocked[selectedChild.id] ? <Lock className="text-red-600" size={24} /> : <Unlock className="text-green-600" size={24} />}
                      Remote Device Control
                    </h3>
                    <p className="text-gray-600 mb-4">
                      {childLocked[selectedChild.id]
                        ? `${selectedChild.name}'s device is currently LOCKED. They cannot use it until you unlock it.`
                        : `${selectedChild.name}'s device is currently unlocked and functioning normally.`}
                    </p>
                    <button
                      onClick={() => toggleDeviceLock(selectedChild.id)}
                      className={`w-full py-3 rounded-lg font-bold text-white transition-colors ${
                        childLocked[selectedChild.id]
                          ? 'bg-green-600 hover:bg-green-700'
                          : 'bg-red-600 hover:bg-red-700'
                      }`}
                    >
                      {childLocked[selectedChild.id] ? '🔓 Unlock Device' : '🔒 Lock Device Now'}
                    </button>
                    {childLocked[selectedChild.id] && (
                      <p className="text-sm text-red-600 mt-2 text-center font-semibold">
                        ⚠️ Device is locked - Child cannot access any apps
                      </p>
                    )}
                  </div>

                  <div className="bg-white border-2 border-gray-200 rounded-xl p-6">
                    <h3 className="text-lg font-bold text-gray-800 mb-4">Screen Time Limits</h3>
                    <div className="space-y-4">
                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">Daily Limit</label>
                        <input type="range" min="60" max="480" value={selectedChild.screenTime.limit}
                          className="w-full" readOnly />
                        <p className="text-sm text-gray-600 mt-1">{Math.floor(selectedChild.screenTime.limit / 60)}h {selectedChild.screenTime.limit % 60}m per day</p>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-gray-700">Bedtime mode</span>
                        <div className="w-12 h-6 bg-blue-600 rounded-full relative cursor-pointer">
                          <div className="absolute right-1 top-1 w-4 h-4 bg-white rounded-full"></div>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="bg-white border-2 border-gray-200 rounded-xl p-6">
                    <h3 className="text-lg font-bold text-gray-800 mb-4">Content Filters</h3>
                    <div className="space-y-3">
                      {['Block adult content', 'Safe search enabled', 'YouTube restricted mode', 'App store restrictions'].map(filter => (
                        <div key={filter} className="flex items-center justify-between">
                          <span className="text-gray-700">{filter}</span>
                          <div className="w-12 h-6 bg-blue-600 rounded-full relative cursor-pointer">
                            <div className="absolute right-1 top-1 w-4 h-4 bg-white rounded-full"></div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="bg-white border-2 border-gray-200 rounded-xl p-6">
                    <h3 className="text-lg font-bold text-gray-800 mb-4">Geofences</h3>
                    <div className="space-y-3">
                      <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                        <div>
                          <p className="font-semibold text-gray-800">Home</p>
                          <p className="text-sm text-gray-600">Notify when leaving</p>
                        </div>
                        <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm font-semibold">
                          Edit
                        </button>
                      </div>
                      <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                        <div>
                          <p className="font-semibold text-gray-800">School</p>
                          <p className="text-sm text-gray-600">Notify when arriving/leaving</p>
                        </div>
                        <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm font-semibold">
                          Edit
                        </button>
                      </div>
                    </div>
                    <button className="mt-4 w-full py-3 border-2 border-dashed border-gray-300 text-gray-600 rounded-lg hover:bg-gray-50 transition-colors font-semibold">
                      + Add New Geofence
                    </button>
                  </div>

                  <div className="bg-red-50 border-2 border-red-200 rounded-xl p-6">
                    <h3 className="text-lg font-bold text-red-800 mb-2">Danger Zone</h3>
                    <p className="text-gray-600 mb-4">Irreversible actions that affect this child's account.</p>
                    <div className="space-y-2">
                      <button onClick={() => alert('Remove device confirmation would appear')} className="w-full py-3 bg-white border-2 border-red-300 text-red-700 rounded-lg hover:bg-red-50 transition-colors font-semibold">
                        Remove Device
                      </button>
                      <button onClick={() => alert('Delete all data confirmation would appear')} className="w-full py-3 bg-white border-2 border-red-300 text-red-700 rounded-lg hover:bg-red-50 transition-colors font-semibold">
                        Delete All Data
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
