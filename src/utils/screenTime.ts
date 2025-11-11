import { supabase } from './supabaseClient';

export async function getDailyLimit(childId: string) {
  const today = new Date().toISOString().split('T')[0];

  const { data, error} = await supabase
    .from('screen_time_limits')
    .select('*')
    .eq('child_id', childId)
    .eq('limit_type', 'daily')
    .eq('date', today)
    .maybeSingle();

  if (error) {
    console.error('Error fetching daily limit:', error);
    return null;
  }

  return data;
}

export async function setDailyLimit(childId: string, limitMinutes: number) {
  const today = new Date().toISOString().split('T')[0];
  const resetAt = new Date();
  resetAt.setDate(resetAt.getDate() + 1);
  resetAt.setHours(0, 0, 0, 0);

  const { error } = await supabase
    .from('screen_time_limits')
    .upsert({
      child_id: childId,
      limit_type: 'daily',
      limit_minutes: limitMinutes,
      date: today,
      reset_at: resetAt.toISOString(),
    }, {
      onConflict: 'child_id,limit_type,app_name,date'
    });

  if (error) console.error('Error setting daily limit:', error);
}

export async function addScreenTimeUsage(childId: string, minutes: number) {
  const today = new Date().toISOString().split('T')[0];

  const { data: existing } = await supabase
    .from('screen_time_limits')
    .select('*')
    .eq('child_id', childId)
    .eq('limit_type', 'daily')
    .eq('date', today)
    .maybeSingle();

  if (existing) {
    const { error } = await supabase
      .from('screen_time_limits')
      .update({ current_usage_minutes: existing.current_usage_minutes + minutes })
      .eq('id', existing.id);

    if (error) console.error('Error updating usage:', error);
  }
}

export async function getAppLimits(childId: string) {
  const today = new Date().toISOString().split('T')[0];

  const { data, error } = await supabase
    .from('screen_time_limits')
    .select('*')
    .eq('child_id', childId)
    .eq('limit_type', 'app_specific')
    .eq('date', today);

  if (error) {
    console.error('Error fetching app limits:', error);
    return [];
  }

  return data || [];
}

export async function setAppLimit(childId: string, appName: string, limitMinutes: number) {
  const today = new Date().toISOString().split('T')[0];
  const resetAt = new Date();
  resetAt.setDate(resetAt.getDate() + 1);
  resetAt.setHours(0, 0, 0, 0);

  const { error } = await supabase
    .from('screen_time_limits')
    .upsert({
      child_id: childId,
      limit_type: 'app_specific',
      app_name: appName,
      limit_minutes: limitMinutes,
      date: today,
      reset_at: resetAt.toISOString(),
    }, {
      onConflict: 'child_id,limit_type,app_name,date'
    });

  if (error) console.error('Error setting app limit:', error);
}

export async function logScreenTimeSession(
  childId: string,
  appName: string,
  category: string,
  durationMinutes: number
) {
  const startedAt = new Date();
  startedAt.setMinutes(startedAt.getMinutes() - durationMinutes);
  const endedAt = new Date();

  const { error } = await supabase
    .from('screen_time_sessions')
    .insert({
      child_id: childId,
      app_name: appName,
      category,
      started_at: startedAt.toISOString(),
      ended_at: endedAt.toISOString(),
      duration_minutes: durationMinutes,
    });

  if (error) console.error('Error logging session:', error);

  const today = new Date().toISOString().split('T')[0];

  const { data: existing } = await supabase
    .from('screen_time_limits')
    .select('*')
    .eq('child_id', childId)
    .eq('limit_type', 'app_specific')
    .eq('app_name', appName)
    .eq('date', today)
    .maybeSingle();

  if (existing) {
    await supabase
      .from('screen_time_limits')
      .update({ current_usage_minutes: existing.current_usage_minutes + durationMinutes })
      .eq('id', existing.id);
  }
}

export async function getWeeklyUsage(childId: string) {
  const sevenDaysAgo = new Date();
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

  const { data, error } = await supabase
    .from('screen_time_sessions')
    .select('*')
    .eq('child_id', childId)
    .gte('started_at', sevenDaysAgo.toISOString())
    .order('started_at', { ascending: true });

  if (error) {
    console.error('Error fetching weekly usage:', error);
    return [];
  }

  return data || [];
}

export async function getCurrentDeviceLock(childId: string) {
  const { data, error } = await supabase
    .from('device_locks')
    .select('*')
    .eq('child_id', childId)
    .is('unlocked_at', null)
    .order('locked_at', { ascending: false })
    .limit(1)
    .maybeSingle();

  if (error) {
    console.error('Error fetching device lock:', error);
    return null;
  }

  return data;
}

export async function lockDevice(childId: string, guardianId: string, reason?: string) {
  const { error } = await supabase
    .from('device_locks')
    .insert({
      child_id: childId,
      locked_by: guardianId,
      reason,
      is_scheduled: false,
    });

  if (error) console.error('Error locking device:', error);
}

export async function unlockDevice(lockId: string) {
  const { error } = await supabase
    .from('device_locks')
    .update({ unlocked_at: new Date().toISOString() })
    .eq('id', lockId);

  if (error) console.error('Error unlocking device:', error);
}

export async function getLockHistory(childId: string, limit = 20) {
  const { data, error } = await supabase
    .from('device_locks')
    .select('*, locked_by_profile:profiles!device_locks_locked_by_fkey(name)')
    .eq('child_id', childId)
    .order('locked_at', { ascending: false })
    .limit(limit);

  if (error) {
    console.error('Error fetching lock history:', error);
    return [];
  }

  return data || [];
}
