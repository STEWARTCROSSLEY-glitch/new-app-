import { supabase } from './supabaseClient';

export interface DeviceInfo {
  id: string;
  name: string;
  type: 'ios' | 'android' | 'web';
  model?: string;
  osVersion?: string;
  appVersion?: string;
  lastSeen: Date;
  battery?: number;
  isOnline: boolean;
}

export interface DeviceCommand {
  id: string;
  type: 'lock' | 'unlock' | 'locate' | 'wipe' | 'alarm' | 'screenshot';
  status: 'pending' | 'executing' | 'completed' | 'failed';
  sentAt: Date;
  completedAt?: Date;
  result?: any;
  error?: string;
}

export interface DeviceLockState {
  locked: boolean;
  lockedAt?: Date;
  lockedBy?: string;
  reason?: string;
}

export async function getDeviceInfo(): Promise<Partial<DeviceInfo>> {
  const userAgent = navigator.userAgent;
  const platform = navigator.platform;

  let deviceType: 'ios' | 'android' | 'web' = 'web';
  let osVersion: string | undefined;

  if (/iPhone|iPad|iPod/.test(userAgent)) {
    deviceType = 'ios';
    const match = userAgent.match(/OS (\d+)_(\d+)/);
    if (match) {
      osVersion = `${match[1]}.${match[2]}`;
    }
  } else if (/Android/.test(userAgent)) {
    deviceType = 'android';
    const match = userAgent.match(/Android (\d+\.?\d*)/);
    if (match) {
      osVersion = match[1];
    }
  }

  const battery = await getBatteryLevel();

  return {
    type: deviceType,
    model: platform,
    osVersion,
    battery,
    isOnline: navigator.onLine,
    lastSeen: new Date()
  };
}

export async function getBatteryLevel(): Promise<number | undefined> {
  if ('getBattery' in navigator) {
    try {
      const battery: any = await (navigator as any).getBattery();
      return Math.round(battery.level * 100);
    } catch (error) {
      console.error('Failed to get battery level:', error);
    }
  }
  return undefined;
}

export async function updateDeviceStatus(childId: string): Promise<void> {
  const deviceInfo = await getDeviceInfo();

  try {
    const { error } = await supabase
      .from('device_status')
      .upsert({
        child_id: childId,
        device_type: deviceInfo.type,
        device_model: deviceInfo.model,
        os_version: deviceInfo.osVersion,
        battery_level: deviceInfo.battery,
        is_online: deviceInfo.isOnline,
        last_seen: new Date().toISOString(),
        updated_at: new Date().toISOString()
      }, {
        onConflict: 'child_id'
      });

    if (error) throw error;
  } catch (error) {
    console.error('Failed to update device status:', error);
  }
}

export async function sendDeviceCommand(
  childId: string,
  commandType: DeviceCommand['type'],
  params?: any
): Promise<string | null> {
  try {
    const { data, error } = await supabase
      .from('device_commands')
      .insert({
        child_id: childId,
        command_type: commandType,
        status: 'pending',
        params: params || {},
        sent_at: new Date().toISOString()
      })
      .select('id')
      .single();

    if (error) throw error;

    return data.id;
  } catch (error) {
    console.error('Failed to send device command:', error);
    return null;
  }
}

export async function getPendingCommands(childId: string): Promise<DeviceCommand[]> {
  try {
    const { data, error } = await supabase
      .from('device_commands')
      .select('*')
      .eq('child_id', childId)
      .eq('status', 'pending')
      .order('sent_at', { ascending: true });

    if (error) throw error;

    return (data || []).map(cmd => ({
      id: cmd.id,
      type: cmd.command_type,
      status: cmd.status,
      sentAt: new Date(cmd.sent_at),
      completedAt: cmd.completed_at ? new Date(cmd.completed_at) : undefined,
      result: cmd.result,
      error: cmd.error
    }));
  } catch (error) {
    console.error('Failed to get pending commands:', error);
    return [];
  }
}

export async function updateCommandStatus(
  commandId: string,
  status: DeviceCommand['status'],
  result?: any,
  error?: string
): Promise<void> {
  try {
    const updateData: any = {
      status,
      updated_at: new Date().toISOString()
    };

    if (status === 'completed' || status === 'failed') {
      updateData.completed_at = new Date().toISOString();
    }

    if (result) {
      updateData.result = result;
    }

    if (error) {
      updateData.error = error;
    }

    const { error: updateError } = await supabase
      .from('device_commands')
      .update(updateData)
      .eq('id', commandId);

    if (updateError) throw updateError;
  } catch (error) {
    console.error('Failed to update command status:', error);
  }
}

export async function lockDevice(childId: string, reason?: string): Promise<boolean> {
  const commandId = await sendDeviceCommand(childId, 'lock', { reason });
  return commandId !== null;
}

export async function unlockDevice(childId: string): Promise<boolean> {
  const commandId = await sendDeviceCommand(childId, 'unlock');
  return commandId !== null;
}

export async function locateDevice(childId: string): Promise<boolean> {
  const commandId = await sendDeviceCommand(childId, 'locate');
  return commandId !== null;
}

export async function triggerAlarm(childId: string, duration: number = 60): Promise<boolean> {
  const commandId = await sendDeviceCommand(childId, 'alarm', { duration });
  return commandId !== null;
}

export async function getDeviceLockState(childId: string): Promise<DeviceLockState> {
  try {
    const { data, error } = await supabase
      .from('device_lock_state')
      .select('*')
      .eq('child_id', childId)
      .maybeSingle();

    if (error) throw error;

    if (!data) {
      return { locked: false };
    }

    return {
      locked: data.locked,
      lockedAt: data.locked_at ? new Date(data.locked_at) : undefined,
      lockedBy: data.locked_by,
      reason: data.reason
    };
  } catch (error) {
    console.error('Failed to get device lock state:', error);
    return { locked: false };
  }
}

export async function setDeviceLockState(
  childId: string,
  locked: boolean,
  lockedBy?: string,
  reason?: string
): Promise<void> {
  try {
    const { error } = await supabase
      .from('device_lock_state')
      .upsert({
        child_id: childId,
        locked,
        locked_at: locked ? new Date().toISOString() : null,
        locked_by: locked ? lockedBy : null,
        reason: locked ? reason : null,
        updated_at: new Date().toISOString()
      }, {
        onConflict: 'child_id'
      });

    if (error) throw error;
  } catch (error) {
    console.error('Failed to set device lock state:', error);
  }
}

export function isNativeApp(): boolean {
  return !!(window as any).ReactNativeWebView || !!(window as any).webkit?.messageHandlers;
}

export function sendNativeCommand(command: string, params?: any): void {
  if ((window as any).ReactNativeWebView) {
    (window as any).ReactNativeWebView.postMessage(JSON.stringify({ command, params }));
  } else if ((window as any).webkit?.messageHandlers?.nativeApp) {
    (window as any).webkit.messageHandlers.nativeApp.postMessage({ command, params });
  } else {
    console.warn('Native app interface not available');
  }
}

export async function executeDeviceCommand(command: DeviceCommand): Promise<void> {
  await updateCommandStatus(command.id, 'executing');

  try {
    if (isNativeApp()) {
      sendNativeCommand(command.type, command);
      await updateCommandStatus(command.id, 'completed', { message: 'Command sent to native app' });
    } else {
      switch (command.type) {
        case 'lock':
          console.warn('Device lock only available in native app');
          break;
        case 'alarm':
          if ('vibrate' in navigator) {
            navigator.vibrate([1000, 500, 1000, 500, 1000]);
          }
          break;
        case 'locate':
          console.log('Location tracking active');
          break;
        default:
          console.warn(`Command ${command.type} not supported in web version`);
      }
      await updateCommandStatus(command.id, 'completed', { message: 'Command executed (web limited)' });
    }
  } catch (error: any) {
    await updateCommandStatus(command.id, 'failed', undefined, error.message);
  }
}

export function startDeviceCommandListener(childId: string): () => void {
  const channel = supabase
    .channel('device_commands')
    .on(
      'postgres_changes',
      {
        event: 'INSERT',
        schema: 'public',
        table: 'device_commands',
        filter: `child_id=eq.${childId}`
      },
      async (payload) => {
        const command: DeviceCommand = {
          id: payload.new.id,
          type: payload.new.command_type,
          status: payload.new.status,
          sentAt: new Date(payload.new.sent_at)
        };

        await executeDeviceCommand(command);
      }
    )
    .subscribe();

  return () => {
    channel.unsubscribe();
  };
}
