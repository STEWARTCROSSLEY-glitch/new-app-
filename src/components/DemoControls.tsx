import { useState, useEffect } from 'react';
import { TestTube, RotateCcw, CheckCheck, ChevronDown, ChevronUp, Navigation, Volume2, Shield, Lock, Activity, Database } from 'lucide-react';
import { createAlert, saveAlert, clearAllAlerts, getActiveAlert, acknowledgeAlert, saveLocationUpdate } from '../utils/alertStorage';
import { notifyAllGuardians, resetGuardianStatuses } from '../utils/guardianStorage';
import { getAlarmInstance } from '../utils/alarmSystem';
import { logBlockedAttempt, initializeContentFilters } from '../utils/contentFiltering';
import { lockDevice, unlockDevice, getCurrentDeviceLock } from '../utils/screenTime';
import { logActivity, logWebVisit, logSearch } from '../utils/activityMonitoring';
import { LocationUpdate } from '../types';

const DEMO_CHILD_ID = 'demo-child-1';
const DEMO_GUARDIAN_ID = 'demo-guardian-1';

export default function DemoControls() {
  const [isOpen, setIsOpen] = useState(false);
  const [activeAlertCount, setActiveAlertCount] = useState(0);

  useEffect(() => {
    const checkAlerts = () => {
      const alert = getActiveAlert();
      setActiveAlertCount(alert ? 1 : 0);
    };

    checkAlerts();
    const interval = setInterval(checkAlerts, 1000);

    return () => clearInterval(interval);
  }, []);

  const triggerTestSOS = () => {
    const alert = createAlert('Emma', 40.7128, -74.0060);
    saveAlert(alert);
    notifyAllGuardians();
  };

  const simulateMovement = () => {
    const alert = getActiveAlert();
    if (!alert) {
      window.alert('No active alert. Trigger an SOS first!');
      return;
    }

    let lat = alert.latitude;
    let lng = alert.longitude;

    for (let i = 0; i < 5; i++) {
      lat += (Math.random() - 0.5) * 0.003;
      lng += (Math.random() - 0.5) * 0.003;

      const update: LocationUpdate = {
        sosAlertId: alert.id,
        latitude: lat,
        longitude: lng,
        accuracy: Math.random() * 40 + 10,
        timestamp: Date.now() + i * 1000
      };

      saveLocationUpdate(update);
    }

    window.alert('Added 5 location updates!');
  };

  const testAlarm = () => {
    const alarm = getAlarmInstance();
    alarm.start();
    setTimeout(() => alarm.stop(), 3000);
  };

  const resetAllData = () => {
    if (confirm('Reset all data including history and guardians?')) {
      clearAllAlerts();
      resetGuardianStatuses();
      setActiveAlertCount(0);
    }
  };

  const acknowledgeCurrentAlert = () => {
    const alert = getActiveAlert();
    if (alert) {
      acknowledgeAlert(alert.id, 'Mom');
      setActiveAlertCount(0);
    }
  };

  const testContentFiltering = async () => {
    await initializeContentFilters(DEMO_CHILD_ID);
    await logBlockedAttempt(DEMO_CHILD_ID, 'gambling-site.com', 'gambling', 'Contains blocked keyword: casino');
    await logBlockedAttempt(DEMO_CHILD_ID, 'inappropriate-content.com', 'adult', 'Contains blocked keyword: xxx');
    window.alert('Added sample blocked attempts! Check Protection tab.');
  };

  const testDeviceLock = async () => {
    const currentLock = await getCurrentDeviceLock(DEMO_CHILD_ID);
    if (currentLock) {
      await unlockDevice(currentLock.id);
      window.alert('Device unlocked!');
    } else {
      await lockDevice(DEMO_CHILD_ID, DEMO_GUARDIAN_ID, 'Demo test lock');
      window.alert('Device locked! Check Screen Time tab.');
    }
  };

  const generateActivity = async () => {
    const activities = [
      { type: 'app_opened', app: 'YouTube' },
      { type: 'web_visit', url: 'google.com', title: 'Google Search' },
      { type: 'app_opened', app: 'TikTok' },
      { type: 'message_sent', app: 'WhatsApp' },
      { type: 'photo_taken', app: 'Camera' },
    ];

    for (const activity of activities) {
      await logActivity(
        DEMO_CHILD_ID,
        activity.type,
        activity.app,
        activity.url
      );
    }

    await logWebVisit(DEMO_CHILD_ID, 'youtube.com', 'YouTube - Watch Videos');
    await logWebVisit(DEMO_CHILD_ID, 'reddit.com', 'Reddit - Front Page');

    await logSearch(DEMO_CHILD_ID, 'How to solve math homework');
    await logSearch(DEMO_CHILD_ID, 'Minecraft building tips');

    window.alert('Generated sample activity! Check Activity tab.');
  };

  const loadDemoData = async () => {
    await testContentFiltering();
    await generateActivity();
    window.alert('Demo data loaded! Explore all tabs to see the data.');
  };

  return (
    <div className="fixed bottom-4 right-4 z-50">
      <div className="bg-slate-800 rounded-xl shadow-2xl border border-slate-700 overflow-hidden max-w-xs">
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="w-full px-4 py-3 flex items-center justify-between gap-3 hover:bg-slate-700 transition-colors"
        >
          <div className="flex items-center gap-2">
            <TestTube size={18} className="text-blue-400" />
            <span className="text-white font-semibold">Demo Controls</span>
          </div>
          {isOpen ? (
            <ChevronDown size={18} className="text-slate-400" />
          ) : (
            <ChevronUp size={18} className="text-slate-400" />
          )}
        </button>

        {isOpen && (
          <div className="border-t border-slate-700 p-4 space-y-3 max-h-96 overflow-y-auto">
            <div className="bg-slate-900/50 rounded-lg p-3">
              <p className="text-slate-400 text-sm mb-1">Status</p>
              <p className="text-white font-semibold">
                Active alerts: <span className="text-red-400">{activeAlertCount}</span>
              </p>
            </div>

            <div className="space-y-2">
              <p className="text-xs font-semibold text-slate-400 uppercase">Emergency Features</p>

              <button
                onClick={triggerTestSOS}
                className="w-full bg-red-600 hover:bg-red-700 text-white font-medium py-2 px-4 rounded-lg transition-all duration-200 flex items-center justify-center gap-2 min-h-[44px] text-sm"
              >
                <TestTube size={16} />
                Trigger Test SOS
              </button>

              <button
                onClick={simulateMovement}
                disabled={activeAlertCount === 0}
                className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-slate-700 disabled:text-slate-500 disabled:cursor-not-allowed text-white font-medium py-2 px-4 rounded-lg transition-all duration-200 flex items-center justify-center gap-2 min-h-[44px] text-sm"
              >
                <Navigation size={16} />
                Simulate Movement
              </button>

              <button
                onClick={testAlarm}
                className="w-full bg-orange-600 hover:bg-orange-700 text-white font-medium py-2 px-4 rounded-lg transition-all duration-200 flex items-center justify-center gap-2 min-h-[44px] text-sm"
              >
                <Volume2 size={16} />
                Test Alarm (3s)
              </button>

              <button
                onClick={acknowledgeCurrentAlert}
                disabled={activeAlertCount === 0}
                className="w-full bg-green-600 hover:bg-green-700 disabled:bg-slate-700 disabled:text-slate-500 disabled:cursor-not-allowed text-white font-medium py-2 px-4 rounded-lg transition-all duration-200 flex items-center justify-center gap-2 min-h-[44px] text-sm"
              >
                <CheckCheck size={16} />
                Acknowledge Alert
              </button>
            </div>

            <div className="space-y-2 pt-3 border-t border-slate-700">
              <p className="text-xs font-semibold text-slate-400 uppercase">Phase 3 Features</p>

              <button
                onClick={testContentFiltering}
                className="w-full bg-purple-600 hover:bg-purple-700 text-white font-medium py-2 px-4 rounded-lg transition-all duration-200 flex items-center justify-center gap-2 min-h-[44px] text-sm"
              >
                <Shield size={16} />
                Test Content Filter
              </button>

              <button
                onClick={testDeviceLock}
                className="w-full bg-yellow-600 hover:bg-yellow-700 text-white font-medium py-2 px-4 rounded-lg transition-all duration-200 flex items-center justify-center gap-2 min-h-[44px] text-sm"
              >
                <Lock size={16} />
                Toggle Device Lock
              </button>

              <button
                onClick={generateActivity}
                className="w-full bg-cyan-600 hover:bg-cyan-700 text-white font-medium py-2 px-4 rounded-lg transition-all duration-200 flex items-center justify-center gap-2 min-h-[44px] text-sm"
              >
                <Activity size={16} />
                Generate Activity
              </button>

              <button
                onClick={loadDemoData}
                className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-medium py-2 px-4 rounded-lg transition-all duration-200 flex items-center justify-center gap-2 min-h-[44px] text-sm"
              >
                <Database size={16} />
                Load Demo Data
              </button>
            </div>

            <div className="space-y-2 pt-3 border-t border-slate-700">
              <button
                onClick={resetAllData}
                className="w-full bg-slate-700 hover:bg-slate-600 text-white font-medium py-2 px-4 rounded-lg transition-all duration-200 flex items-center justify-center gap-2 min-h-[44px] text-sm"
              >
                <RotateCcw size={16} />
                Reset All Data
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
