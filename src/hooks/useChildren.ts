import { useState, useEffect } from 'react';
import { supabase } from '../utils/supabaseClient';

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

export function useChildren(userId: string | undefined) {
  const [children, setChildren] = useState<Child[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!userId) {
      setLoading(false);
      return;
    }

    async function fetchChildren() {
      try {
        const { data: guardianData, error: guardianError } = await supabase
          .from('guardians')
          .select(`
            child_id,
            profiles!guardians_child_id_fkey (
              id,
              name,
              age,
              device_name,
              created_at
            )
          `)
          .eq('guardian_id', userId);

        if (guardianError) throw guardianError;

        if (guardianData && guardianData.length > 0) {
          const childrenData = await Promise.all(
            guardianData.map(async (g: any) => {
              const profile = g.profiles;

              const { data: screenTimeData } = await supabase
                .from('screen_time_limits')
                .select('current_usage_minutes, limit_minutes')
                .eq('child_id', profile.id)
                .eq('limit_type', 'daily')
                .eq('date', new Date().toISOString().split('T')[0])
                .maybeSingle();

              return {
                id: profile.id,
                name: profile.name,
                age: profile.age || 10,
                device: profile.device_name || 'Device',
                battery: 85,
                protection: 'medium' as const,
                status: 'online' as const,
                location: {
                  lat: 40.7128,
                  lng: -74.0060,
                  address: 'Location not available'
                },
                screenTime: {
                  used: screenTimeData?.current_usage_minutes || 0,
                  limit: screenTimeData?.limit_minutes || 240
                },
                lastActivity: '5 min ago'
              };
            })
          );

          setChildren(childrenData);
        } else {
          setChildren([]);
        }
      } catch (err: any) {
        if (import.meta.env.DEV) {
          console.error('Error fetching children:', err);
        }
        setError(err.message || 'Failed to load children');
      } finally {
        setLoading(false);
      }
    }

    fetchChildren();
  }, [userId]);

  return { children, loading, error };
}
