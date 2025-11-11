import { useState, useEffect } from 'react';
import { Smartphone, Trash2, AlertCircle } from 'lucide-react';
import { supabase } from '../utils/supabaseClient';
import type { UserDevice } from '../types/device';

interface DeviceManagementProps {
  userId: string;
}

export default function DeviceManagement({ userId }: DeviceManagementProps) {
  const [devices, setDevices] = useState<UserDevice[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchDevices();
  }, [userId]);

  async function fetchDevices() {
    try {
      const { data, error } = await supabase
        .from('user_devices')
        .select('*')
        .eq('user_id', userId)
        .eq('is_active', true)
        .order('last_active_at', { ascending: false });

      if (error) throw error;
      setDevices(data || []);
    } catch (err: any) {
      if (import.meta.env.DEV) {
        console.error('Error fetching devices:', err);
      }
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function removeDevice(deviceId: string) {
    if (!confirm('Remove this device? It will need to re-register to access the app.')) {
      return;
    }

    try {
      const { error } = await supabase.rpc('deactivate_device', {
        p_device_id: deviceId,
        p_user_id: userId
      });

      if (error) throw error;

      setDevices(devices.filter(d => d.id !== deviceId));
    } catch (err: any) {
      if (import.meta.env.DEV) {
        console.error('Error removing device:', err);
      }
      alert('Failed to remove device: ' + err.message);
    }
  }

  if (loading) {
    return <div className="text-center py-8">Loading devices...</div>;
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold">Connected Devices</h2>
        <span className="text-sm text-gray-600">{devices.length}/5 devices</span>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 flex items-start gap-3">
          <AlertCircle className="text-red-600 flex-shrink-0" size={20} />
          <p className="text-red-800 text-sm">{error}</p>
        </div>
      )}

      {devices.length === 0 ? (
        <div className="text-center py-8 text-gray-500">
          No devices connected yet
        </div>
      ) : (
        <div className="space-y-3">
          {devices.map(device => (
            <div
              key={device.id}
              className="bg-white border rounded-lg p-4 flex items-center justify-between"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                  <Smartphone className="text-blue-600" size={20} />
                </div>
                <div>
                  <p className="font-medium">{device.device_name}</p>
                  <p className="text-sm text-gray-600">
                    {device.device_type} • {device.device_model || 'Unknown model'}
                  </p>
                  <p className="text-xs text-gray-500">
                    Last active: {new Date(device.last_active_at).toLocaleDateString()}
                  </p>
                </div>
              </div>
              <button
                onClick={() => removeDevice(device.id)}
                className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                title="Remove device"
              >
                <Trash2 size={18} />
              </button>
            </div>
          ))}
        </div>
      )}

      {devices.length >= 5 && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
          <p className="text-sm text-yellow-800">
            You've reached the maximum of 5 devices. Remove a device to add a new one.
          </p>
        </div>
      )}
    </div>
  );
}
