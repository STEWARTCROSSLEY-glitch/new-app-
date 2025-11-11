import { useState, useEffect, useRef } from 'react';
import { ShieldCheck, Phone, Navigation, Clock, Volume2, User, MapPin, Calendar, Star } from 'lucide-react';
import { getActiveAlert, acknowledgeAlert } from '../utils/alertStorage';
import { getGuardians, acknowledgeGuardian } from '../utils/guardianStorage';
import { getAlarmInstance } from '../utils/alarmSystem';
import { EmergencyAlert } from '../types';
import ParentMap from './ParentMap';

export default function ParentView() {
  const [activeAlert, setActiveAlert] = useState<EmergencyAlert | null>(null);
  const [timeElapsed, setTimeElapsed] = useState(0);
  const [isAlarmPlaying, setIsAlarmPlaying] = useState(false);
  const [alarmDuration, setAlarmDuration] = useState(0);
  const [guardians, setGuardians] = useState(getGuardians());
  const alarmRef = useRef(getAlarmInstance());

  useEffect(() => {
    const checkAlerts = () => {
      const alert = getActiveAlert();
      setActiveAlert(alert);
      setGuardians(getGuardians());

      if (alert && !isAlarmPlaying) {
        setIsAlarmPlaying(true);
        alarmRef.current.start();
      }
      if (!alert && isAlarmPlaying) {
        setIsAlarmPlaying(false);
        alarmRef.current.stop();
      }
    };

    checkAlerts();
    const interval = setInterval(checkAlerts, 2000);

    return () => {
      clearInterval(interval);
      alarmRef.current.stop();
    };
  }, [isAlarmPlaying]);

  useEffect(() => {
    if (activeAlert) {
      const updateTimer = () => {
        const elapsed = Math.floor((Date.now() - activeAlert.timestamp) / 1000);
        setTimeElapsed(elapsed);
      };

      updateTimer();
      const interval = setInterval(updateTimer, 1000);

      return () => clearInterval(interval);
    }
  }, [activeAlert]);

  useEffect(() => {
    if (isAlarmPlaying) {
      const updateAlarmDuration = () => {
        setAlarmDuration((prev) => prev + 1);
      };

      const interval = setInterval(updateAlarmDuration, 1000);

      return () => clearInterval(interval);
    } else {
      setAlarmDuration(0);
    }
  }, [isAlarmPlaying]);

  const handleRespond = () => {
    if (activeAlert) {
      const respondingGuardian = guardians[0];
      acknowledgeAlert(activeAlert.id, respondingGuardian.name);
      acknowledgeGuardian(respondingGuardian.id);
      setActiveAlert(null);
      setIsAlarmPlaying(false);
      alarmRef.current.stop();
    }
  };

  const formatTime = (seconds: number) => {
    if (seconds < 60) return `${seconds} seconds`;
    const minutes = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${minutes}m ${secs}s`;
  };

  const formatTimestamp = (timestamp: number) => {
    return new Date(timestamp).toLocaleTimeString();
  };

  if (!activeAlert) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex flex-col items-center justify-center p-6">
        <div className="max-w-2xl w-full">
          <div className="bg-slate-800 rounded-3xl shadow-2xl p-8 text-center border border-slate-700">
            <div className="mb-6 flex justify-center">
              <div className="w-20 h-20 bg-green-900/30 rounded-full flex items-center justify-center">
                <ShieldCheck size={48} className="text-green-400" />
              </div>
            </div>
            <h2 className="text-3xl font-bold text-white mb-3">No Active Emergencies</h2>
            <p className="text-slate-400 text-lg mb-8">Your children are safe</p>

            <div className="bg-slate-900/50 rounded-xl p-6 border border-slate-700">
              <h3 className="text-lg font-semibold text-white mb-4">Linked Children</h3>
              <div className="flex items-center justify-between bg-slate-800/50 rounded-lg p-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-full flex items-center justify-center">
                    <User size={24} className="text-white" />
                  </div>
                  <div className="text-left">
                    <p className="text-white font-semibold">Emma</p>
                    <p className="text-sm text-slate-400">Connected</p>
                  </div>
                </div>
                <div className="w-3 h-3 bg-green-400 rounded-full animate-pulse"></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const acknowledgedGuardians = guardians.filter(g => g.responseStatus === 'acknowledged');
  const firstResponder = acknowledgedGuardians.length > 0 ? acknowledgedGuardians[0] : null;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 p-4 md:p-6">
      <div className="max-w-4xl mx-auto space-y-4">
        <div className="bg-gradient-to-r from-red-600 to-red-700 rounded-2xl shadow-2xl p-6 animate-pulse border-2 border-red-400">
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center animate-bounce">
                <span className="text-2xl">🚨</span>
              </div>
              <div>
                <h2 className="text-2xl font-bold text-white">EMERGENCY ALERT</h2>
                <p className="text-red-100">{activeAlert.childName} needs help!</p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-white font-semibold">Alert started</p>
              <p className="text-red-100 text-lg">{formatTime(timeElapsed)} ago</p>
            </div>
          </div>
        </div>

        {isAlarmPlaying && (
          <div className="bg-slate-800 rounded-xl p-6 border-2 border-red-500 shadow-xl relative overflow-hidden">
            <div className="absolute inset-0 bg-red-500 opacity-10 animate-pulse"></div>
            <div className="relative z-10">
              <div className="flex items-center gap-4 justify-center mb-3">
                <div className="relative">
                  <Volume2 size={32} className="text-red-500 animate-pulse" />
                  <div className="absolute inset-0 bg-red-500 rounded-full opacity-50 animate-ping"></div>
                  <div className="absolute inset-0 bg-red-500 rounded-full opacity-30 animate-ping" style={{ animationDelay: '0.5s' }}></div>
                </div>
                <div>
                  <p className="text-white font-bold text-xl">LOUD ALARM ACTIVE</p>
                  <p className="text-red-300 text-sm">Maximum Volume</p>
                </div>
              </div>
              <div className="flex justify-center gap-2 mb-2">
                {[1, 2, 3, 4, 5].map((i) => (
                  <div
                    key={i}
                    className="w-2 bg-red-500 rounded-full animate-pulse"
                    style={{
                      height: `${20 + Math.random() * 30}px`,
                      animationDelay: `${i * 0.1}s`
                    }}
                  ></div>
                ))}
              </div>
              <p className="text-center text-slate-400 text-sm">
                Alarm playing for {alarmDuration}s
              </p>
            </div>
          </div>
        )}

        <button
          onClick={handleRespond}
          className="w-full bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 text-white font-bold py-6 px-8 rounded-2xl shadow-xl transition-all duration-200 hover:shadow-2xl hover:scale-105 active:scale-95 text-xl"
        >
          I'M RESPONDING
        </button>

        <div className="bg-slate-800 rounded-2xl shadow-xl p-6 border border-slate-700">
          <h3 className="text-lg font-bold text-white mb-4">Guardian Responses</h3>
          <div className="space-y-2 mb-3">
            {guardians.map((guardian) => (
              <div
                key={guardian.id}
                className={`flex items-center justify-between p-3 rounded-lg ${
                  guardian.responseStatus === 'acknowledged'
                    ? 'bg-green-900/30 border border-green-700'
                    : 'bg-yellow-900/20 border border-yellow-700/30'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-full flex items-center justify-center">
                    <User size={20} className="text-white" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="text-white font-semibold">{guardian.name}</p>
                      {guardian === firstResponder && (
                        <Star size={14} className="text-yellow-400 fill-yellow-400" />
                      )}
                    </div>
                    <p className="text-xs text-slate-400">
                      {guardian.responseStatus === 'acknowledged'
                        ? `Responding (${guardian.acknowledgedAt ? formatTime(Math.floor((Date.now() - guardian.acknowledgedAt) / 1000)) : '0s'} ago)`
                        : 'Notified'}
                    </p>
                  </div>
                </div>
                <span className="text-2xl">
                  {guardian.responseStatus === 'acknowledged' ? '✓' : '⏱️'}
                </span>
              </div>
            ))}
          </div>
          <p className="text-sm text-slate-400 text-center">
            {acknowledgedGuardians.length} of {guardians.length} guardians responding
            {firstResponder && <span className="ml-1 text-yellow-400">• {firstResponder.name} is First Responder</span>}
          </p>
        </div>

        <div className="bg-slate-800 rounded-2xl shadow-xl p-6 border border-slate-700">
          <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
            <MapPin size={24} className="text-red-500" />
            Live Location
          </h3>
          <ParentMap
            latitude={activeAlert.latitude}
            longitude={activeAlert.longitude}
            childName={activeAlert.childName}
            alertId={activeAlert.id}
          />
        </div>

        <div className="bg-slate-800 rounded-2xl shadow-xl p-6 border border-slate-700">
          <h3 className="text-xl font-bold text-white mb-4">Location Details</h3>
          <div className="space-y-4">
            <div className="flex items-start gap-4 bg-slate-900/50 rounded-lg p-4">
              <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-full flex items-center justify-center flex-shrink-0">
                <User size={24} className="text-white" />
              </div>
              <div className="flex-grow">
                <p className="text-slate-400 text-sm">Child Name</p>
                <p className="text-white font-semibold text-lg">{activeAlert.childName}</p>
              </div>
            </div>

            <div className="bg-slate-900/50 rounded-lg p-4">
              <p className="text-slate-400 text-sm mb-2">Coordinates</p>
              <p className="text-white font-mono">
                {activeAlert.latitude.toFixed(4)}, {activeAlert.longitude.toFixed(4)}
              </p>
            </div>

            <div className="bg-slate-900/50 rounded-lg p-4">
              <p className="text-slate-400 text-sm mb-2">Simulated Address</p>
              <p className="text-white">123 Main St, New York, NY 10001</p>
            </div>

            <div className="flex items-center gap-2 bg-slate-900/50 rounded-lg p-4">
              <Calendar size={18} className="text-slate-400" />
              <div>
                <p className="text-slate-400 text-sm">Last Updated</p>
                <p className="text-white">{formatTimestamp(activeAlert.timestamp)}</p>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <button className="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-4 px-6 rounded-xl shadow-lg transition-all duration-200 hover:shadow-xl flex items-center justify-center gap-2 min-h-[56px]">
            <Phone size={20} />
            Call {activeAlert.childName}
          </button>
          <button className="bg-green-600 hover:bg-green-700 text-white font-semibold py-4 px-6 rounded-xl shadow-lg transition-all duration-200 hover:shadow-xl flex items-center justify-center gap-2 min-h-[56px]">
            <Navigation size={20} />
            Get Directions
          </button>
          <button className="bg-slate-700 hover:bg-slate-600 text-white font-semibold py-4 px-6 rounded-xl shadow-lg transition-all duration-200 hover:shadow-xl flex items-center justify-center gap-2 min-h-[56px]">
            <Clock size={20} />
            View History
          </button>
        </div>
      </div>
    </div>
  );
}
