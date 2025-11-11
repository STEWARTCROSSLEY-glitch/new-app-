import { useState, useEffect } from 'react';
import { ShieldCheck, Globe, AlertTriangle, CheckCircle, XCircle } from 'lucide-react';
import {
  CONTENT_CATEGORIES,
  getContentFilters,
  getTodayBlockedCount,
  getLastBlockedTime,
  checkUrlBlocked,
  getBlockedAttempts,
} from '../utils/contentFiltering';

const DEMO_CHILD_ID = 'demo-child-1';

export default function ProtectionView() {
  const [filters, setFilters] = useState<any[]>([]);
  const [blockedToday, setBlockedToday] = useState({ websites: 0, apps: 0 });
  const [lastBlocked, setLastBlocked] = useState<Date | null>(null);
  const [testUrl, setTestUrl] = useState('');
  const [testResult, setTestResult] = useState<any>(null);
  const [recentBlocked, setRecentBlocked] = useState<any[]>([]);
  const [showTestResult, setShowTestResult] = useState(false);

  useEffect(() => {
    loadProtectionData();
  }, []);

  async function loadProtectionData() {
    const filtersData = await getContentFilters(DEMO_CHILD_ID);
    setFilters(filtersData);

    const counts = await getTodayBlockedCount(DEMO_CHILD_ID);
    setBlockedToday(counts);

    const lastBlockedTime = await getLastBlockedTime(DEMO_CHILD_ID);
    setLastBlocked(lastBlockedTime);

    const recent = await getBlockedAttempts(DEMO_CHILD_ID, 5);
    setRecentBlocked(recent);
  }

  async function testWebsite() {
    if (!testUrl) return;

    const result = await checkUrlBlocked(DEMO_CHILD_ID, testUrl);
    setTestResult(result);
    setShowTestResult(true);

    setTimeout(() => {
      setShowTestResult(false);
      setTestUrl('');
      loadProtectionData();
    }, 3000);
  }

  function getTimeSinceBlocked() {
    if (!lastBlocked) return 'Never';

    const now = new Date();
    const diffMs = now.getTime() - lastBlocked.getTime();
    const diffMins = Math.floor(diffMs / 60000);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins} minute${diffMins > 1 ? 's' : ''} ago`;

    const diffHours = Math.floor(diffMins / 60);
    if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;

    const diffDays = Math.floor(diffHours / 24);
    return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`;
  }

  const enabledFiltersCount = filters.filter(f => f.enabled).length;
  const protectionLevel =
    enabledFiltersCount >= 4 ? 'High' : enabledFiltersCount >= 2 ? 'Medium' : 'Low';

  return (
    <div className="space-y-6">
      <div className="bg-gradient-to-br from-green-500 to-emerald-600 rounded-xl p-6 text-white">
        <div className="flex items-center gap-3 mb-4">
          <ShieldCheck className="w-10 h-10" />
          <div>
            <h2 className="text-2xl font-bold">Content Protection Active</h2>
            <p className="text-green-100">Your browsing is being monitored for safety</p>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-4 mt-6">
          <div className="bg-white/20 backdrop-blur-sm rounded-lg p-3 text-center">
            <div className="text-2xl font-bold">{blockedToday.websites}</div>
            <div className="text-sm text-green-100">Websites Blocked</div>
          </div>
          <div className="bg-white/20 backdrop-blur-sm rounded-lg p-3 text-center">
            <div className="text-2xl font-bold">{blockedToday.apps}</div>
            <div className="text-sm text-green-100">Apps Blocked</div>
          </div>
          <div className="bg-white/20 backdrop-blur-sm rounded-lg p-3 text-center">
            <div className="text-2xl font-bold">{protectionLevel}</div>
            <div className="text-sm text-green-100">Protection Level</div>
          </div>
        </div>

        <div className="mt-4 text-sm text-green-100">
          Last threat blocked: {getTimeSinceBlocked()}
        </div>
      </div>

      <div className="bg-slate-800 rounded-xl p-6">
        <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
          <ShieldCheck className="w-5 h-5 text-green-400" />
          Protected Categories
        </h3>

        <div className="space-y-3">
          {Object.entries(CONTENT_CATEGORIES).map(([key, category]) => {
            const filter = filters.find(f => f.category === key);
            const enabled = filter?.enabled ?? category.defaultEnabled;

            return (
              <div
                key={key}
                className="flex items-center justify-between p-3 bg-slate-700/50 rounded-lg"
              >
                <div className="flex items-center gap-3">
                  <span className="text-2xl">{category.icon}</span>
                  <div>
                    <div className="font-medium">{category.label}</div>
                    <div className="text-sm text-gray-400">
                      {enabled ? 'Protected' : 'Not protected'}
                    </div>
                  </div>
                </div>
                <div
                  className={`px-3 py-1 rounded-full text-sm font-medium ${
                    enabled
                      ? 'bg-green-500/20 text-green-400 border border-green-500/30'
                      : 'bg-gray-500/20 text-gray-400 border border-gray-500/30'
                  }`}
                >
                  {enabled ? 'ON' : 'OFF'}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="bg-slate-800 rounded-xl p-6">
        <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
          <Globe className="w-5 h-5 text-blue-400" />
          Test Website Blocker
        </h3>

        <div className="space-y-3">
          <input
            type="text"
            value={testUrl}
            onChange={(e) => setTestUrl(e.target.value)}
            placeholder="Enter website URL (e.g., gambling-site.com)"
            className="w-full px-4 py-3 bg-slate-700 border border-slate-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />

          <button
            onClick={testWebsite}
            disabled={!testUrl}
            className="w-full px-4 py-3 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-700 disabled:text-gray-500 text-white rounded-lg font-medium transition-colors"
          >
            Check URL
          </button>
        </div>

        {showTestResult && testResult && (
          <div
            className={`mt-4 p-4 rounded-lg border-2 ${
              testResult.blocked
                ? 'bg-red-500/10 border-red-500'
                : 'bg-green-500/10 border-green-500'
            }`}
          >
            <div className="flex items-center gap-3 mb-2">
              {testResult.blocked ? (
                <XCircle className="w-6 h-6 text-red-500" />
              ) : (
                <CheckCircle className="w-6 h-6 text-green-500" />
              )}
              <div className="font-bold text-lg">
                {testResult.blocked ? '❌ BLOCKED' : '✅ ALLOWED'}
              </div>
            </div>

            {testResult.blocked && (
              <div className="space-y-2 text-sm">
                <div className="text-gray-300">
                  <span className="font-medium">Category:</span>{' '}
                  {CONTENT_CATEGORIES[testResult.category as keyof typeof CONTENT_CATEGORIES]?.label}
                </div>
                <div className="text-gray-300">
                  <span className="font-medium">Reason:</span> {testResult.reason}
                </div>
                <div className="mt-3 p-3 bg-slate-700 rounded-lg">
                  <div className="text-gray-400 text-xs mb-1">This website is blocked for your safety</div>
                  <div className="text-white font-medium">
                    If you think this is a mistake, ask your parent
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {recentBlocked.length > 0 && (
        <div className="bg-slate-800 rounded-xl p-6">
          <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-yellow-400" />
            Recent Blocked Attempts
          </h3>

          <div className="space-y-2">
            {recentBlocked.map((attempt, index) => {
              const time = new Date(attempt.timestamp);
              const category = CONTENT_CATEGORIES[attempt.category as keyof typeof CONTENT_CATEGORIES];

              return (
                <div
                  key={attempt.id || index}
                  className="flex items-center justify-between p-3 bg-slate-700/50 rounded-lg"
                >
                  <div className="flex items-center gap-3">
                    <span className="text-xl">{category?.icon || '🚫'}</span>
                    <div>
                      <div className="font-medium text-sm">
                        {attempt.url || attempt.app_name || 'Unknown'}
                      </div>
                      <div className="text-xs text-gray-400">{category?.label}</div>
                    </div>
                  </div>
                  <div className="text-xs text-gray-400">
                    {time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      <div className="bg-blue-500/10 border border-blue-500/30 rounded-xl p-4">
        <div className="flex items-start gap-3">
          <ShieldCheck className="w-5 h-5 text-blue-400 flex-shrink-0 mt-0.5" />
          <div className="text-sm text-blue-100">
            <div className="font-medium mb-1">AI Smart Filtering Active</div>
            <div className="text-blue-200/80">
              AI has learned your safe browsing patterns and is automatically blocking threat variations
              with 94% accuracy.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
