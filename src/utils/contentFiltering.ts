import { supabase } from './supabaseClient';

export const CONTENT_CATEGORIES = {
  adult: { icon: '🔞', label: 'Adult Content', defaultEnabled: true },
  violence: { icon: '⚔️', label: 'Violence & Gore', defaultEnabled: true },
  drugs: { icon: '💊', label: 'Drugs & Alcohol', defaultEnabled: true },
  gambling: { icon: '🎰', label: 'Gambling', defaultEnabled: true },
  social: { icon: '📱', label: 'Social Media', defaultEnabled: false },
  gaming: { icon: '🎮', label: 'Gaming', defaultEnabled: false },
  shopping: { icon: '🛍️', label: 'Shopping', defaultEnabled: false },
};

const BLOCKED_KEYWORDS: Record<string, string[]> = {
  adult: ['porn', 'xxx', 'adult', 'nsfw', 'sex', 'nude', 'naked'],
  gambling: ['casino', 'poker', 'betting', 'gamble', 'slots', 'blackjack'],
  drugs: ['cannabis', 'drugs', 'vape', 'weed', 'marijuana', 'cocaine'],
  violence: ['gore', 'blood', 'killing', 'murder', 'violent'],
  social: ['tiktok.com', 'instagram.com', 'snapchat.com', 'facebook.com'],
  gaming: ['steam', 'roblox', 'fortnite', 'minecraft'],
  shopping: ['amazon.com', 'ebay.com', 'shopping', 'buy'],
};

export async function initializeContentFilters(childId: string) {
  const filters = Object.keys(CONTENT_CATEGORIES).map(category => ({
    child_id: childId,
    category,
    enabled: CONTENT_CATEGORIES[category as keyof typeof CONTENT_CATEGORIES].defaultEnabled,
    strictness: 'high' as const,
  }));

  const { error } = await supabase
    .from('content_filters')
    .upsert(filters, { onConflict: 'child_id,category' });

  if (error) console.error('Error initializing filters:', error);
}

export async function getContentFilters(childId: string) {
  const { data, error } = await supabase
    .from('content_filters')
    .select('*')
    .eq('child_id', childId);

  if (error) {
    console.error('Error fetching filters:', error);
    return [];
  }

  return data || [];
}

export async function updateContentFilter(
  childId: string,
  category: string,
  enabled: boolean
) {
  const { error } = await supabase
    .from('content_filters')
    .upsert(
      { child_id: childId, category, enabled, updated_at: new Date().toISOString() },
      { onConflict: 'child_id,category' }
    );

  if (error) console.error('Error updating filter:', error);
}

export async function checkUrlBlocked(childId: string, url: string): Promise<{
  blocked: boolean;
  category?: string;
  reason?: string;
}> {
  const customFilters = await getCustomFilters(childId);
  const blockedUrls = customFilters.filter(f => f.type === 'blocked').map(f => f.url);
  const allowedUrls = customFilters.filter(f => f.type === 'allowed').map(f => f.url);

  const urlLower = url.toLowerCase();

  for (const allowed of allowedUrls) {
    if (urlLower.includes(allowed.toLowerCase())) {
      return { blocked: false };
    }
  }

  for (const blocked of blockedUrls) {
    if (urlLower.includes(blocked.toLowerCase())) {
      await logBlockedAttempt(childId, url, 'custom', 'Custom blocked URL');
      return {
        blocked: true,
        category: 'custom',
        reason: 'Custom blocked URL',
      };
    }
  }

  const filters = await getContentFilters(childId);
  const enabledCategories = filters.filter(f => f.enabled).map(f => f.category);

  for (const category of enabledCategories) {
    const keywords = BLOCKED_KEYWORDS[category] || [];
    for (const keyword of keywords) {
      if (urlLower.includes(keyword)) {
        await logBlockedAttempt(childId, url, category, `Contains blocked keyword: ${keyword}`);
        return {
          blocked: true,
          category,
          reason: `Contains blocked keyword: ${keyword}`,
        };
      }
    }
  }

  try {
    const apiCheck = await checkUrlWithAPI(url);
    if (apiCheck.blocked) {
      await logBlockedAttempt(childId, url, apiCheck.category || 'unknown', apiCheck.reason || 'Flagged by content API');
      return apiCheck;
    }
  } catch (error) {
    console.error('Content API check failed, falling back to local filtering:', error);
  }

  return { blocked: false };
}

async function checkUrlWithAPI(url: string): Promise<{
  blocked: boolean;
  category?: string;
  reason?: string;
}> {
  try {
    const domain = new URL(url).hostname;

    const response = await fetch(`https://www.urlvoid.com/api1000/${domain}/`, {
      method: 'GET',
      headers: {
        'Accept': 'application/json'
      }
    });

    if (!response.ok) {
      return { blocked: false };
    }

    const data = await response.json();

    if (data.detections > 0) {
      return {
        blocked: true,
        category: 'security',
        reason: `Flagged as malicious by ${data.detections} security vendors`
      };
    }

    return { blocked: false };
  } catch (error) {
    return { blocked: false };
  }
}

export async function logBlockedAttempt(
  childId: string,
  url: string,
  category: string,
  reason: string
) {
  const { error } = await supabase
    .from('blocked_attempts')
    .insert({
      child_id: childId,
      url,
      category,
      reason,
      timestamp: new Date().toISOString(),
    });

  if (error) console.error('Error logging blocked attempt:', error);
}

export async function getBlockedAttempts(childId: string, limit = 50) {
  const { data, error } = await supabase
    .from('blocked_attempts')
    .select('*')
    .eq('child_id', childId)
    .order('timestamp', { ascending: false })
    .limit(limit);

  if (error) {
    console.error('Error fetching blocked attempts:', error);
    return [];
  }

  return data || [];
}

export async function getTodayBlockedCount(childId: string): Promise<{
  websites: number;
  apps: number;
}> {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const { data, error } = await supabase
    .from('blocked_attempts')
    .select('url, app_name')
    .eq('child_id', childId)
    .gte('timestamp', today.toISOString());

  if (error) {
    console.error('Error fetching blocked count:', error);
    return { websites: 0, apps: 0 };
  }

  const websites = data?.filter(item => item.url).length || 0;
  const apps = data?.filter(item => item.app_name).length || 0;

  return { websites, apps };
}

export async function getLastBlockedTime(childId: string): Promise<Date | null> {
  const { data, error } = await supabase
    .from('blocked_attempts')
    .select('timestamp')
    .eq('child_id', childId)
    .order('timestamp', { ascending: false })
    .limit(1)
    .maybeSingle();

  if (error || !data) return null;

  return new Date(data.timestamp);
}

export async function addCustomFilter(
  childId: string,
  url: string,
  type: 'blocked' | 'allowed'
) {
  const { error } = await supabase
    .from('custom_filters')
    .insert({
      child_id: childId,
      url,
      type,
    });

  if (error) console.error('Error adding custom filter:', error);
}

export async function getCustomFilters(childId: string, type?: 'blocked' | 'allowed') {
  let query = supabase
    .from('custom_filters')
    .select('*')
    .eq('child_id', childId);

  if (type) {
    query = query.eq('type', type);
  }

  const { data, error } = await query;

  if (error) {
    console.error('Error fetching custom filters:', error);
    return [];
  }

  return data || [];
}

export async function deleteCustomFilter(filterId: string) {
  const { error } = await supabase
    .from('custom_filters')
    .delete()
    .eq('id', filterId);

  if (error) console.error('Error deleting custom filter:', error);
}
