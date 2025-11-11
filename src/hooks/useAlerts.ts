import { useState, useEffect } from 'react';
import { supabase } from '../utils/supabaseClient';

interface Alert {
  id: string;
  type: string;
  child: string;
  message: string;
  time: string;
  priority: string;
}

export function useAlerts(userId: string | undefined) {
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!userId) {
      setLoading(false);
      return;
    }

    async function fetchAlerts() {
      try {
        const { data: guardianData } = await supabase
          .from('guardians')
          .select('child_id')
          .eq('guardian_id', userId);

        if (!guardianData || guardianData.length === 0) {
          setAlerts([]);
          setLoading(false);
          return;
        }

        const childIds = guardianData.map(g => g.child_id);

        const { data: sosAlerts, error: sosError } = await supabase
          .from('sos_alerts')
          .select(`
            id,
            status,
            triggered_at,
            profiles!sos_alerts_child_id_fkey (name)
          `)
          .in('child_id', childIds)
          .eq('status', 'active')
          .order('triggered_at', { ascending: false })
          .limit(10);

        if (sosError) throw sosError;

        const formattedAlerts: Alert[] = (sosAlerts || []).map((alert: any) => ({
          id: alert.id,
          type: 'warning',
          child: alert.profiles?.name || 'Child',
          message: 'SOS alert triggered',
          time: formatTimeAgo(new Date(alert.triggered_at)),
          priority: 'high'
        }));

        setAlerts(formattedAlerts);
      } catch (err: any) {
        if (import.meta.env.DEV) {
          console.error('Error fetching alerts:', err);
        }
        setError(err.message || 'Failed to load alerts');
      } finally {
        setLoading(false);
      }
    }

    fetchAlerts();

    const subscription = supabase
      .channel('alerts')
      .on('postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'sos_alerts' },
        () => {
          fetchAlerts();
        }
      )
      .subscribe();

    return () => {
      subscription.unsubscribe();
    };
  }, [userId]);

  return { alerts, loading, error };
}

function formatTimeAgo(date: Date): string {
  const seconds = Math.floor((new Date().getTime() - date.getTime()) / 1000);

  if (seconds < 60) return 'Just now';
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} hour${hours > 1 ? 's' : ''} ago`;
  const days = Math.floor(hours / 24);
  return `${days} day${days > 1 ? 's' : ''} ago`;
}
