import { useState, useEffect } from 'react';
import {
  Clock,
  Smartphone,
  TrendingDown,
  TrendingUp,
  Lock,
  Unlock,
  Calendar,
  AlertCircle,
} from 'lucide-react';
import {
  getDailyLimit,
  setDailyLimit,
  getAppLimits,
  setAppLimit,
  getWeeklyUsage,
  getCurrentDeviceLock,
  lockDevice,
  unlockDevice,
  getLockHistory,
} from '../utils/screenTime';

const DEMO_CHILD_ID = 'demo-child-1';
const DEMO_GUARDIAN_ID = 'demo-guardian-1';

const SAMPLE_APPS = [
  { name: 'YouTube', usage: 90, limit: 120, icon: '📺' },
  { name: 'TikTok', usage: 45, limit: 60, icon: '🎵' },
  { name: 'Games', usage: 30, limit: 60, icon: '🎮' },
  { name: 'Educational', usage: 15, limit: 0, icon: '📚' },
];

export default function ScreenTimeView() {
  const [dailyLimit, setDailyLimitState] = useState<any>(null);
  const [appLimits, setAppLimits] = useState<any[]>([]);
  const [weeklyUsage, setWeeklyUsage] = useState<any[]>([]);
  const [deviceLock, setDeviceLock] = useState<any>(null);
  const [lockHistory, setLockHistory] = useState<any[]>([]);
  const [newLimit, setNewLimit] = useState(240);
  const [lockReason, setLockReason] = useState('');
  const [showLockModal, setShowLockModal] = useState(false);

  useEffect(() => {
    loadScreenTimeData();
  }, []);

  async function loadScreenTimeData() {
    const daily = await getDailyLimit(DEMO_CHILD_ID);
    setDailyLimitState(daily || { limit_minutes: 240, current_usage_minutes: 204 });

    const apps = await getAppLimits(DEMO_CHILD_ID);
    setAppLimits(apps);

    const weekly = await getWeeklyUsage(DEMO_CHILD_ID);
    setWeeklyUsage(weekly);

    const lock = await getCurrentDeviceLock(DEMO_CHILD_ID);
    setDeviceLock(lock);

    const history = await getLockHistory(DEMO_CHILD_ID);
    setLockHistory(history);
  }

  async function handleSetDailyLimit() {
    await setDailyLimit(DEMO_CHILD_ID, newLimit);
    loadScreenTimeData();
  }

  async function handleLockDevice() {
    await lockDevice(DEMO_CHILD_ID, DEMO_GUARDIAN_ID, lockReason);
    setShowLockModal(false);
    setLockReason('');
    loadScreenTimeData();
  }

  async function handleUnlockDevice() {
    if (deviceLock) {
      await unlockDevice(deviceLock.id);
      loadScreenTimeData();
    }
  }

  const usedPercentage = dailyLimit
    ? Math.min((dailyLimit.current_usage_minutes / dailyLimit.limit_minutes) * 100, 100)
    : 0;

  const usedHours = Math.floor((dailyLimit?.current_usage_minutes || 0) / 60);
  const usedMinutes = (dailyLimit?.current_usage_minutes || 0) % 60;
  const limitHours = Math.floor((dailyLimit?.limit_minutes || 240) / 60);

  const progressColor =
    usedPercentage < 75
      ? 'text-green-400'
      : usedPercentage < 90
      ? 'text-yellow-400'
      : 'text-red-400';

  return (
    <div className="space-y-6 max-w-6xl mx-auto px-4 py-6">
      <div className="bg-slate-800 rounded-xl p-6">
        <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
          <Clock className="w-7 h-7 text-blue-400" />
          Screen Time Management
        </h2>

        <div className="flex flex-col items-center mb-6">
          <div className="relative w-48 h-48">
            <svg className="w-full h-full transform -rotate-90">
              <circle
                cx="96"
                cy="96"
                r="80"
                stroke="currentColor"
                strokeWidth="12"
                fill="none"
                className="text-slate-700"
              />
              <circle
                cx="96"
                cy="96"
                r="80"
                stroke="currentColor"
                strokeWidth="12"
                fill="none"
                strokeDasharray={`${2 * Math.PI * 80}`}
                strokeDashoffset={`${2 * Math.PI * 80 * (1 - usedPercentage / 100)}`}
                className={progressColor}
                strokeLinecap="round"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <div className={`text-4xl font-bold ${progressColor}`}>
                {Math.round(usedPercentage)}%
              </div>
              <div className="text-sm text-gray-400">used today</div>
            </div>
          </div>

          <div className="mt-4 text-center">
            <div className="text-2xl font-bold">
              {usedHours}h {usedMinutes}m <span className="text-gray-400">of</span> {limitHours}h
            </div>
            <div className="text-sm text-gray-400 mt-1">Daily screen time limit</div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-slate-700/50 rounded-lg p-4">
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Set Daily Limit (hours)
            </label>
            <input
              type="range"
              min="0"
              max="480"
              step="30"
              value={newLimit}
              onChange={(e) => setNewLimit(parseInt(e.target.value))}
              className="w-full"
            />
            <div className="flex justify-between text-sm text-gray-400 mt-2">
              <span>0h</span>
              <span className="font-bold text-white">{Math.floor(newLimit / 60)}h</span>
              <span>8h</span>
            </div>
            <button
              onClick={handleSetDailyLimit}
              className="w-full mt-3 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors"
            >
              Update Limit
            </button>
          </div>

          <div className="bg-slate-700/50 rounded-lg p-4">
            <div className="text-sm font-medium text-gray-300 mb-3">Quick Presets</div>
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => {
                  setNewLimit(120);
                  setTimeout(handleSetDailyLimit, 100);
                }}
                className="px-3 py-2 bg-slate-600 hover:bg-slate-500 rounded-lg text-sm transition-colors"
              >
                School Day<br />
                <span className="text-xs text-gray-400">2 hours</span>
              </button>
              <button
                onClick={() => {
                  setNewLimit(360);
                  setTimeout(handleSetDailyLimit, 100);
                }}
                className="px-3 py-2 bg-slate-600 hover:bg-slate-500 rounded-lg text-sm transition-colors"
              >
                Weekend<br />
                <span className="text-xs text-gray-400">6 hours</span>
              </button>
              <button
                onClick={() => {
                  setNewLimit(0);
                  setTimeout(handleSetDailyLimit, 100);
                }}
                className="px-3 py-2 bg-red-600/20 hover:bg-red-600/30 border border-red-500/30 rounded-lg text-sm transition-colors"
              >
                No Screen Time<br />
                <span className="text-xs text-gray-400">0 hours</span>
              </button>
              <button
                onClick={() => {
                  setNewLimit(480);
                  setTimeout(handleSetDailyLimit, 100);
                }}
                className="px-3 py-2 bg-slate-600 hover:bg-slate-500 rounded-lg text-sm transition-colors"
              >
                Vacation<br />
                <span className="text-xs text-gray-400">Unlimited</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-slate-800 rounded-xl p-6">
        <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
          <Smartphone className="w-5 h-5 text-purple-400" />
          App-Specific Limits
        </h3>

        <div className="space-y-3">
          {SAMPLE_APPS.map((app) => {
            const percentage = app.limit > 0 ? (app.usage / app.limit) * 100 : 0;
            const isUnlimited = app.limit === 0;

            return (
              <div key={app.name} className="bg-slate-700/50 rounded-lg p-4">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-3">
                    <span className="text-2xl">{app.icon}</span>
                    <div>
                      <div className="font-medium">{app.name}</div>
                      <div className="text-sm text-gray-400">
                        {app.usage}m {isUnlimited ? '• Unlimited' : `/ ${app.limit}m limit`}
                      </div>
                    </div>
                  </div>
                  {!isUnlimited && (
                    <div className="text-right">
                      <div className="text-sm font-medium">
                        {Math.round(percentage)}%
                      </div>
                    </div>
                  )}
                </div>

                {!isUnlimited && (
                  <div className="w-full bg-slate-600 rounded-full h-2">
                    <div
                      className={`h-2 rounded-full transition-all ${
                        percentage < 75
                          ? 'bg-green-500'
                          : percentage < 90
                          ? 'bg-yellow-500'
                          : 'bg-red-500'
                      }`}
                      style={{ width: `${Math.min(percentage, 100)}%` }}
                    />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      <div className="bg-slate-800 rounded-xl p-6">
        <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
          {deviceLock ? (
            <Lock className="w-5 h-5 text-red-400" />
          ) : (
            <Unlock className="w-5 h-5 text-green-400" />
          )}
          Remote Device Control
        </h3>

        {deviceLock ? (
          <div className="space-y-4">
            <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-4">
              <div className="flex items-center gap-3 mb-2">
                <Lock className="w-6 h-6 text-red-400" />
                <div>
                  <div className="font-bold text-lg">Device is Locked</div>
                  <div className="text-sm text-gray-400">
                    Locked {new Date(deviceLock.locked_at).toLocaleString()}
                  </div>
                </div>
              </div>
              {deviceLock.reason && (
                <div className="mt-3 text-sm">
                  <span className="text-gray-400">Reason:</span> {deviceLock.reason}
                </div>
              )}
            </div>

            <button
              onClick={handleUnlockDevice}
              className="w-full px-4 py-3 bg-green-600 hover:bg-green-700 text-white rounded-lg font-medium transition-colors flex items-center justify-center gap-2"
            >
              <Unlock className="w-5 h-5" />
              Unlock Device
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="bg-green-500/10 border border-green-500/30 rounded-lg p-4">
              <div className="flex items-center gap-3">
                <Unlock className="w-6 h-6 text-green-400" />
                <div>
                  <div className="font-bold text-lg">Device is Unlocked</div>
                  <div className="text-sm text-gray-400">Child has full access</div>
                </div>
              </div>
            </div>

            <button
              onClick={() => setShowLockModal(true)}
              className="w-full px-4 py-3 bg-red-600 hover:bg-red-700 text-white rounded-lg font-medium transition-colors flex items-center justify-center gap-2"
            >
              <Lock className="w-5 h-5" />
              Lock Device Now
            </button>
          </div>
        )}
      </div>

      {lockHistory.length > 0 && (
        <div className="bg-slate-800 rounded-xl p-6">
          <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <Calendar className="w-5 h-5 text-blue-400" />
            Lock History
          </h3>

          <div className="space-y-2">
            {lockHistory.slice(0, 5).map((lock) => {
              const lockedDate = new Date(lock.locked_at);
              const unlockedDate = lock.unlocked_at ? new Date(lock.unlocked_at) : null;
              const duration = unlockedDate
                ? Math.round((unlockedDate.getTime() - lockedDate.getTime()) / 60000)
                : null;

              return (
                <div
                  key={lock.id}
                  className="flex items-center justify-between p-3 bg-slate-700/50 rounded-lg text-sm"
                >
                  <div className="flex items-center gap-3">
                    <Lock className="w-4 h-4 text-gray-400" />
                    <div>
                      <div className="font-medium">
                        Locked {lockedDate.toLocaleDateString()}
                      </div>
                      <div className="text-xs text-gray-400">
                        {lock.reason || 'No reason provided'}
                      </div>
                    </div>
                  </div>
                  <div className="text-gray-400">
                    {duration ? `${duration} minutes` : 'Currently locked'}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {showLockModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-slate-800 rounded-xl p-6 max-w-md w-full">
            <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
              <Lock className="w-6 h-6 text-red-400" />
              Lock Device
            </h3>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Reason (optional)
                </label>
                <input
                  type="text"
                  value={lockReason}
                  onChange={(e) => setLockReason(e.target.value)}
                  placeholder="e.g., Bedtime, Homework time"
                  className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-red-500"
                />
              </div>

              <div className="bg-yellow-500/10 border border-yellow-500/30 rounded-lg p-3">
                <div className="flex items-start gap-2">
                  <AlertCircle className="w-5 h-5 text-yellow-400 flex-shrink-0 mt-0.5" />
                  <div className="text-sm text-yellow-100">
                    This will immediately lock the device. Only you can unlock it.
                  </div>
                </div>
              </div>

              <div className="flex gap-3">
                <button
                  onClick={() => {
                    setShowLockModal(false);
                    setLockReason('');
                  }}
                  className="flex-1 px-4 py-2 bg-slate-700 hover:bg-slate-600 text-white rounded-lg font-medium transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleLockDevice}
                  className="flex-1 px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg font-medium transition-colors"
                >
                  Lock Now
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
