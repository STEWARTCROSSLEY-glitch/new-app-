import { supabase } from './supabaseClient';

export async function logActivity(
  childId: string,
  activityType: string,
  appName?: string,
  url?: string,
  details?: Record<string, any>
) {
  const { error } = await supabase
    .from('activity_logs')
    .insert({
      child_id: childId,
      activity_type: activityType,
      app_name: appName,
      url,
      details,
      timestamp: new Date().toISOString(),
    });

  if (error) console.error('Error logging activity:', error);
}

export async function getRecentActivity(childId: string, limit = 50) {
  const { data, error } = await supabase
    .from('activity_logs')
    .select('*')
    .eq('child_id', childId)
    .order('timestamp', { ascending: false })
    .limit(limit);

  if (error) {
    console.error('Error fetching activity:', error);
    return [];
  }

  return data || [];
}

export async function flagActivity(activityId: string, reason: string) {
  const { error } = await supabase
    .from('activity_logs')
    .update({ flagged: true, flag_reason: reason })
    .eq('id', activityId);

  if (error) console.error('Error flagging activity:', error);
}

export async function getFlaggedActivities(childId: string) {
  const { data, error } = await supabase
    .from('activity_logs')
    .select('*')
    .eq('child_id', childId)
    .eq('flagged', true)
    .order('timestamp', { ascending: false });

  if (error) {
    console.error('Error fetching flagged activities:', error);
    return [];
  }

  return data || [];
}

export async function logWebVisit(
  childId: string,
  url: string,
  title: string,
  searchQuery?: string
) {
  const safetyStatus = await checkUrlSafety(url);

  const { error } = await supabase
    .from('web_history')
    .insert({
      child_id: childId,
      url,
      title,
      search_query: searchQuery,
      safety_status: safetyStatus,
      visited_at: new Date().toISOString(),
    });

  if (error) console.error('Error logging web visit:', error);
}

async function checkUrlSafety(url: string): Promise<'safe' | 'monitored' | 'blocked'> {
  const urlLower = url.toLowerCase();

  const blockedKeywords = ['porn', 'xxx', 'casino', 'gambling', 'drugs'];
  for (const keyword of blockedKeywords) {
    if (urlLower.includes(keyword)) return 'blocked';
  }

  const monitoredKeywords = ['reddit', 'twitter', 'instagram', 'tiktok'];
  for (const keyword of monitoredKeywords) {
    if (urlLower.includes(keyword)) return 'monitored';
  }

  return 'safe';
}

export async function getWebHistory(childId: string, limit = 100) {
  const { data, error } = await supabase
    .from('web_history')
    .select('*')
    .eq('child_id', childId)
    .order('visited_at', { ascending: false })
    .limit(limit);

  if (error) {
    console.error('Error fetching web history:', error);
    return [];
  }

  return data || [];
}

export async function logSearch(
  childId: string,
  query: string,
  searchEngine = 'google'
) {
  const flagResult = checkSearchForConcerns(query);

  const { error } = await supabase
    .from('search_history')
    .insert({
      child_id: childId,
      query,
      search_engine: searchEngine,
      flagged: flagResult.flagged,
      flag_category: flagResult.category,
      timestamp: new Date().toISOString(),
    });

  if (error) console.error('Error logging search:', error);

  return flagResult;
}

function checkSearchForConcerns(query: string): {
  flagged: boolean;
  category?: string;
} {
  const queryLower = query.toLowerCase();

  const mentalHealthKeywords = [
    'depression',
    'suicide',
    'self harm',
    'self-harm',
    'kill myself',
    'want to die',
  ];
  for (const keyword of mentalHealthKeywords) {
    if (queryLower.includes(keyword)) {
      return { flagged: true, category: 'mental_health' };
    }
  }

  const inappropriateKeywords = ['how to hide', 'bypass parent', 'delete history'];
  for (const keyword of inappropriateKeywords) {
    if (queryLower.includes(keyword)) {
      return { flagged: true, category: 'suspicious_behavior' };
    }
  }

  return { flagged: false };
}

export async function getSearchHistory(childId: string, limit = 100) {
  const { data, error } = await supabase
    .from('search_history')
    .select('*')
    .eq('child_id', childId)
    .order('timestamp', { ascending: false })
    .limit(limit);

  if (error) {
    console.error('Error fetching search history:', error);
    return [];
  }

  return data || [];
}

export async function getAppUsageStats(childId: string) {
  const oneDayAgo = new Date();
  oneDayAgo.setDate(oneDayAgo.getDate() - 1);

  const { data, error } = await supabase
    .from('activity_logs')
    .select('app_name, timestamp')
    .eq('child_id', childId)
    .eq('activity_type', 'app_opened')
    .gte('timestamp', oneDayAgo.toISOString());

  if (error) {
    console.error('Error fetching app usage:', error);
    return [];
  }

  const appCounts: Record<string, { count: number; lastUsed: string }> = {};

  data?.forEach((log) => {
    if (log.app_name) {
      if (!appCounts[log.app_name]) {
        appCounts[log.app_name] = { count: 0, lastUsed: log.timestamp };
      }
      appCounts[log.app_name].count++;
      if (new Date(log.timestamp) > new Date(appCounts[log.app_name].lastUsed)) {
        appCounts[log.app_name].lastUsed = log.timestamp;
      }
    }
  });

  return Object.entries(appCounts)
    .map(([app, stats]) => ({ app, ...stats }))
    .sort((a, b) => b.count - a.count);
}
