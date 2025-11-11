import { useState, useEffect } from 'react';
import {
  Activity,
  Smartphone,
  Globe,
  Search,
  AlertTriangle,
  CheckCircle,
  Eye,
  Clock,
  BarChart3,
} from 'lucide-react';
import {
  getRecentActivity,
  getFlaggedActivities,
  getWebHistory,
  getSearchHistory,
  getAppUsageStats,
} from '../utils/activityMonitoring';

const DEMO_CHILD_ID = 'demo-child-1';

const SAMPLE_ACTIVITIES = [
  {
    id: '1',
    activity_type: 'app_opened',
    app_name: 'YouTube',
    timestamp: new Date(Date.now() - 2 * 60000).toISOString(),
    icon: '📱',
  },
  {
    id: '2',
    activity_type: 'web_visit',
    url: 'google.com',
    details: { title: 'homework help' },
    timestamp: new Date(Date.now() - 5 * 60000).toISOString(),
    icon: '🌐',
  },
  {
    id: '3',
    activity_type: 'message_sent',
    app_name: 'WhatsApp',
    timestamp: new Date(Date.now() - 8 * 60000).toISOString(),
    icon: '💬',
  },
  {
    id: '4',
    activity_type: 'photo_taken',
    timestamp: new Date(Date.now() - 15 * 60000).toISOString(),
    icon: '📸',
  },
  {
    id: '5',
    activity_type: 'app_opened',
    app_name: 'Minecraft',
    timestamp: new Date(Date.now() - 22 * 60000).toISOString(),
    icon: '🎮',
  },
];

const SAMPLE_APP_USAGE = [
  { app: 'YouTube', duration: '1h 45m', sessions: 12, icon: '📺' },
  { app: 'TikTok', duration: '58m', sessions: 8, icon: '🎵' },
  { app: 'Instagram', duration: '42m', sessions: 15, icon: '📷' },
  { app: 'Messages', duration: '35m', sessions: 22, icon: '💬' },
  { app: 'Chrome', duration: '28m', sessions: 6, icon: '🌐' },
];

const SAMPLE_WEB_HISTORY = [
  {
    id: '1',
    url: 'google.com',
    title: 'homework help',
    safety_status: 'safe',
    visited_at: new Date(Date.now() - 15 * 60000).toISOString(),
  },
  {
    id: '2',
    url: 'youtube.com',
    title: 'Math Tutorial',
    safety_status: 'safe',
    visited_at: new Date(Date.now() - 20 * 60000).toISOString(),
  },
  {
    id: '3',
    url: 'reddit.com/r/teenagers',
    title: 'Reddit - Teenagers',
    safety_status: 'monitored',
    visited_at: new Date(Date.now() - 45 * 60000).toISOString(),
  },
];

const SAMPLE_SEARCHES = [
  {
    id: '1',
    query: 'How to solve algebra equations',
    flagged: false,
    timestamp: new Date(Date.now() - 30 * 60000).toISOString(),
  },
  {
    id: '2',
    query: 'Minecraft building tips',
    flagged: false,
    timestamp: new Date(Date.now() - 60 * 60000).toISOString(),
  },
  {
    id: '3',
    query: 'Depression symptoms',
    flagged: true,
    flag_category: 'mental_health',
    timestamp: new Date(Date.now() - 90 * 60000).toISOString(),
  },
];

export default function ActivityView() {
  const [activities, setActivities] = useState<any[]>(SAMPLE_ACTIVITIES);
  const [webHistory, setWebHistory] = useState<any[]>(SAMPLE_WEB_HISTORY);
  const [searchHistory, setSearchHistory] = useState<any[]>(SAMPLE_SEARCHES);
  const [appUsage, setAppUsage] = useState<any[]>(SAMPLE_APP_USAGE);
  const [flaggedItems, setFlaggedItems] = useState<any[]>([]);
  const [activeTab, setActiveTab] = useState<'feed' | 'apps' | 'web' | 'searches'>('feed');

  useEffect(() => {
    loadActivityData();
    const interval = setInterval(loadActivityData, 5000);
    return () => clearInterval(interval);
  }, []);

  async function loadActivityData() {
    const recentActivity = await getRecentActivity(DEMO_CHILD_ID);
    if (recentActivity.length > 0) setActivities(recentActivity);

    const web = await getWebHistory(DEMO_CHILD_ID);
    if (web.length > 0) setWebHistory(web);

    const searches = await getSearchHistory(DEMO_CHILD_ID);
    if (searches.length > 0) setSearchHistory(searches);

    const apps = await getAppUsageStats(DEMO_CHILD_ID);
    if (apps.length > 0) {
      setAppUsage(
        apps.map((app) => ({
          ...app,
          duration: `${Math.floor(app.count * 5)}m`,
          sessions: app.count,
          icon: getAppIcon(app.app),
        }))
      );
    }

    const flagged = await getFlaggedActivities(DEMO_CHILD_ID);
    setFlaggedItems(flagged);
  }

  function getAppIcon(appName: string): string {
    const icons: Record<string, string> = {
      YouTube: '📺',
      TikTok: '🎵',
      Instagram: '📷',
      Snapchat: '👻',
      Messages: '💬',
      Chrome: '🌐',
      Safari: '🧭',
      Games: '🎮',
      Minecraft: '🎮',
    };
    return icons[appName] || '📱';
  }

  function getTimeSince(timestamp: string): string {
    const now = new Date();
    const then = new Date(timestamp);
    const diffMs = now.getTime() - then.getTime();
    const diffMins = Math.floor(diffMs / 60000);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins} minute${diffMins > 1 ? 's' : ''} ago`;

    const diffHours = Math.floor(diffMins / 60);
    if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;

    const diffDays = Math.floor(diffHours / 24);
    return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`;
  }

  function getSafetyIcon(status: string) {
    switch (status) {
      case 'safe':
        return <CheckCircle className="w-4 h-4 text-green-400" />;
      case 'monitored':
        return <Eye className="w-4 h-4 text-yellow-400" />;
      case 'blocked':
        return <AlertTriangle className="w-4 h-4 text-red-400" />;
      default:
        return null;
    }
  }

  const flaggedSearches = searchHistory.filter((s) => s.flagged);

  return (
    <div className="space-y-6 max-w-7xl mx-auto px-4 py-6">
      <div className="bg-slate-800 rounded-xl p-6">
        <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
          <Activity className="w-7 h-7 text-blue-400" />
          Activity Monitoring
        </h2>

        <div className="flex gap-2 overflow-x-auto pb-2">
          <button
            onClick={() => setActiveTab('feed')}
            className={`px-4 py-2 rounded-lg font-medium whitespace-nowrap transition-colors ${
              activeTab === 'feed'
                ? 'bg-blue-600 text-white'
                : 'bg-slate-700 text-gray-300 hover:bg-slate-600'
            }`}
          >
            Live Feed
          </button>
          <button
            onClick={() => setActiveTab('apps')}
            className={`px-4 py-2 rounded-lg font-medium whitespace-nowrap transition-colors ${
              activeTab === 'apps'
                ? 'bg-blue-600 text-white'
                : 'bg-slate-700 text-gray-300 hover:bg-slate-600'
            }`}
          >
            App Usage
          </button>
          <button
            onClick={() => setActiveTab('web')}
            className={`px-4 py-2 rounded-lg font-medium whitespace-nowrap transition-colors ${
              activeTab === 'web'
                ? 'bg-blue-600 text-white'
                : 'bg-slate-700 text-gray-300 hover:bg-slate-600'
            }`}
          >
            Web History
          </button>
          <button
            onClick={() => setActiveTab('searches')}
            className={`px-4 py-2 rounded-lg font-medium whitespace-nowrap transition-colors relative ${
              activeTab === 'searches'
                ? 'bg-blue-600 text-white'
                : 'bg-slate-700 text-gray-300 hover:bg-slate-600'
            }`}
          >
            Searches
            {flaggedSearches.length > 0 && (
              <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 rounded-full text-xs flex items-center justify-center">
                {flaggedSearches.length}
              </span>
            )}
          </button>
        </div>
      </div>

      {flaggedItems.length > 0 && (
        <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-4">
          <div className="flex items-center gap-3 mb-3">
            <AlertTriangle className="w-6 h-6 text-red-400" />
            <div>
              <div className="font-bold text-lg">Urgent Alerts</div>
              <div className="text-sm text-gray-400">{flaggedItems.length} items need attention</div>
            </div>
          </div>
          <div className="space-y-2">
            {flaggedItems.slice(0, 3).map((item) => (
              <div key={item.id} className="bg-slate-800 rounded-lg p-3">
                <div className="flex items-center justify-between">
                  <div className="font-medium">{item.flag_reason}</div>
                  <div className="text-sm text-gray-400">{getTimeSince(item.timestamp)}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'feed' && (
        <div className="bg-slate-800 rounded-xl p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold flex items-center gap-2">
              <Activity className="w-5 h-5 text-green-400" />
              Real-Time Activity Feed
              <span className="text-xs text-gray-400">(Auto-refreshes every 5s)</span>
            </h3>
          </div>

          <div className="space-y-2">
            {activities.map((activity) => (
              <div
                key={activity.id}
                className="flex items-center justify-between p-3 bg-slate-700/50 rounded-lg hover:bg-slate-700 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <span className="text-2xl">{activity.icon || '📱'}</span>
                  <div>
                    <div className="font-medium">
                      {activity.activity_type === 'app_opened' && `Opened ${activity.app_name}`}
                      {activity.activity_type === 'web_visit' &&
                        `Visited ${activity.url || activity.details?.title || 'website'}`}
                      {activity.activity_type === 'message_sent' && `Sent message on ${activity.app_name}`}
                      {activity.activity_type === 'photo_taken' && 'Took photo'}
                      {!['app_opened', 'web_visit', 'message_sent', 'photo_taken'].includes(
                        activity.activity_type
                      ) && activity.activity_type}
                    </div>
                    <div className="text-sm text-gray-400">{getTimeSince(activity.timestamp)}</div>
                  </div>
                </div>
                {activity.flagged && (
                  <AlertTriangle className="w-5 h-5 text-yellow-400" />
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'apps' && (
        <div className="bg-slate-800 rounded-xl p-6">
          <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <Smartphone className="w-5 h-5 text-purple-400" />
            App Usage Today
          </h3>

          <div className="space-y-3">
            {appUsage.map((app, index) => (
              <div key={index} className="bg-slate-700/50 rounded-lg p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span className="text-2xl">{app.icon}</span>
                    <div>
                      <div className="font-bold text-lg">{app.app}</div>
                      <div className="text-sm text-gray-400">{app.sessions} sessions</div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-2xl font-bold">{app.duration}</div>
                    <div className="text-xs text-gray-400">total time</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'web' && (
        <div className="bg-slate-800 rounded-xl p-6">
          <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <Globe className="w-5 h-5 text-blue-400" />
            Web History
          </h3>

          <div className="space-y-2">
            {webHistory.map((visit) => (
              <div
                key={visit.id}
                className="flex items-center justify-between p-3 bg-slate-700/50 rounded-lg"
              >
                <div className="flex items-center gap-3 flex-1 min-w-0">
                  <Globe className="w-5 h-5 text-gray-400 flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <div className="font-medium truncate">{visit.url}</div>
                    <div className="text-sm text-gray-400 truncate">
                      {visit.title || visit.search_query || 'No title'}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-3 flex-shrink-0">
                  {getSafetyIcon(visit.safety_status)}
                  <div className="text-xs text-gray-400 w-16 text-right">
                    {new Date(visit.visited_at).toLocaleTimeString([], {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'searches' && (
        <div className="bg-slate-800 rounded-xl p-6">
          <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <Search className="w-5 h-5 text-yellow-400" />
            Search History
          </h3>

          <div className="space-y-2">
            {searchHistory.map((search) => (
              <div
                key={search.id}
                className={`p-3 rounded-lg ${
                  search.flagged
                    ? 'bg-red-500/10 border border-red-500/30'
                    : 'bg-slate-700/50'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3 flex-1">
                    <Search className="w-5 h-5 text-gray-400" />
                    <div>
                      <div className="font-medium">{search.query}</div>
                      {search.flagged && (
                        <div className="text-sm text-red-400 mt-1 flex items-center gap-2">
                          <AlertTriangle className="w-4 h-4" />
                          Flagged: {search.flag_category?.replace('_', ' ')}
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="text-xs text-gray-400">
                    {getTimeSince(search.timestamp)}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {flaggedSearches.length > 0 && (
            <div className="mt-6 bg-yellow-500/10 border border-yellow-500/30 rounded-lg p-4">
              <div className="flex items-start gap-3">
                <AlertTriangle className="w-6 h-6 text-yellow-400 flex-shrink-0 mt-0.5" />
                <div className="text-sm">
                  <div className="font-bold text-yellow-100 mb-2">
                    {flaggedSearches.length} Concerning Search{flaggedSearches.length > 1 ? 'es' : ''}
                  </div>
                  <div className="text-yellow-200/80">
                    AI has detected searches that may indicate mental health concerns or suspicious behavior.
                    Please review these searches and consider having a conversation with your child.
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      <div className="bg-blue-500/10 border border-blue-500/30 rounded-xl p-4">
        <div className="flex items-start gap-3">
          <BarChart3 className="w-5 h-5 text-blue-400 flex-shrink-0 mt-0.5" />
          <div className="text-sm text-blue-100">
            <div className="font-medium mb-1">Weekly Report Available</div>
            <div className="text-blue-200/80">
              View comprehensive weekly activity report including screen time, app usage, and flagged content.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
