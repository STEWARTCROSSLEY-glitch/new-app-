import { supabase } from './supabaseClient';

export interface NotificationPayload {
  title: string;
  body: string;
  tag?: string;
  requireInteraction?: boolean;
  actions?: Array<{
    action: string;
    title: string;
  }>;
  data?: any;
}

export interface PushSubscriptionData {
  endpoint: string;
  keys: {
    p256dh: string;
    auth: string;
  };
}

export async function requestNotificationPermission(): Promise<NotificationPermission> {
  if (!('Notification' in window)) {
    throw new Error('This browser does not support notifications');
  }

  if (Notification.permission === 'granted') {
    return 'granted';
  }

  if (Notification.permission !== 'denied') {
    const permission = await Notification.requestPermission();
    return permission;
  }

  return Notification.permission;
}

export async function registerServiceWorker(): Promise<ServiceWorkerRegistration | null> {
  if (!('serviceWorker' in navigator)) {
    console.warn('Service workers are not supported');
    return null;
  }

  try {
    const registration = await navigator.serviceWorker.register('/sw.js', {
      scope: '/'
    });

    await navigator.serviceWorker.ready;

    return registration;
  } catch (error) {
    console.error('Service worker registration failed:', error);
    return null;
  }
}

export async function subscribeToPushNotifications(
  userId: string
): Promise<PushSubscription | null> {
  try {
    const registration = await registerServiceWorker();

    if (!registration) {
      throw new Error('Service worker registration failed');
    }

    const permission = await requestNotificationPermission();

    if (permission !== 'granted') {
      throw new Error('Notification permission not granted');
    }

    let subscription = await registration.pushManager.getSubscription();

    if (!subscription) {
      const applicationServerKey = await getVapidPublicKey();

      subscription = await registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: applicationServerKey
      });
    }

    await savePushSubscription(userId, subscription);

    return subscription;
  } catch (error) {
    console.error('Failed to subscribe to push notifications:', error);
    return null;
  }
}

export async function unsubscribeFromPushNotifications(userId: string): Promise<void> {
  try {
    const registration = await navigator.serviceWorker.getRegistration();

    if (!registration) {
      return;
    }

    const subscription = await registration.pushManager.getSubscription();

    if (subscription) {
      await subscription.unsubscribe();
      await removePushSubscription(userId);
    }
  } catch (error) {
    console.error('Failed to unsubscribe from push notifications:', error);
  }
}

async function getVapidPublicKey(): Promise<Uint8Array> {
  const base64Key = 'BEl62iUYgUivxIkv69yViEuiBIa-Ib27SDbVJ5m5BXJf7SvLPbXJ1_IxLx-OPMqvXQGZ7IvvWiJ7k9qBhQyPLMY';

  const padding = '='.repeat((4 - base64Key.length % 4) % 4);
  const base64 = (base64Key + padding)
    .replace(/\-/g, '+')
    .replace(/_/g, '/');

  const rawData = window.atob(base64);
  const outputArray = new Uint8Array(rawData.length);

  for (let i = 0; i < rawData.length; ++i) {
    outputArray[i] = rawData.charCodeAt(i);
  }

  return outputArray;
}

async function savePushSubscription(
  userId: string,
  subscription: PushSubscription
): Promise<void> {
  const subscriptionJson = subscription.toJSON();

  const subscriptionData: PushSubscriptionData = {
    endpoint: subscriptionJson.endpoint || '',
    keys: {
      p256dh: subscriptionJson.keys?.p256dh || '',
      auth: subscriptionJson.keys?.auth || ''
    }
  };

  try {
    const { error } = await supabase
      .from('push_subscriptions')
      .upsert({
        user_id: userId,
        subscription: subscriptionData,
        updated_at: new Date().toISOString()
      }, {
        onConflict: 'user_id'
      });

    if (error) throw error;
  } catch (error) {
    console.error('Failed to save push subscription:', error);
    throw error;
  }
}

async function removePushSubscription(userId: string): Promise<void> {
  try {
    const { error } = await supabase
      .from('push_subscriptions')
      .delete()
      .eq('user_id', userId);

    if (error) throw error;
  } catch (error) {
    console.error('Failed to remove push subscription:', error);
    throw error;
  }
}

export async function showLocalNotification(payload: NotificationPayload): Promise<void> {
  const permission = await requestNotificationPermission();

  if (permission !== 'granted') {
    console.warn('Notification permission not granted');
    return;
  }

  const registration = await navigator.serviceWorker.getRegistration();

  if (registration) {
    await registration.showNotification(payload.title, {
      body: payload.body,
      icon: '/icon-192.png',
      badge: '/icon-192.png',
      tag: payload.tag || 'safeguard-notification',
      requireInteraction: payload.requireInteraction || false,
      actions: payload.actions || [],
      data: payload.data || {},
      vibrate: [200, 100, 200]
    });
  } else {
    new Notification(payload.title, {
      body: payload.body,
      icon: '/icon-192.png',
      tag: payload.tag || 'safeguard-notification',
      requireInteraction: payload.requireInteraction || false,
      data: payload.data || {}
    });
  }
}

export function isNotificationSupported(): boolean {
  return 'Notification' in window && 'serviceWorker' in navigator;
}

export function getNotificationPermissionStatus(): NotificationPermission {
  if (!('Notification' in window)) {
    return 'denied';
  }
  return Notification.permission;
}
