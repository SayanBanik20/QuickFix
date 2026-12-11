
import AsyncStorage from '@react-native-async-storage/async-storage';

export type NotificationType =
  | 'booking'
  | 'reminder'
  | 'payment'
  | 'cancel'
  | 'job_request'
  | 'job_update'
  | 'system';

export type NotificationItem = {
  id: string;
  type: NotificationType;
  title: string;
  message: string;
  time: string;
  read: boolean;
  bookingId?: string;
};

const CUSTOMER_STORAGE_KEY = 'quickfix_notifications';
const WORKER_STORAGE_KEY = 'quickfix_worker_notifications';

async function getStoredNotifications(
  storageKey: string,
): Promise<NotificationItem[]> {
  try {
    const data = await AsyncStorage.getItem(storageKey);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.error('Failed to load notifications:', error);
    return [];
  }
}

async function addStoredNotification(
  storageKey: string,
  notification: Omit<NotificationItem, 'id' | 'read' | 'time'>,
): Promise<void> {
  try {
    const notifications = await getStoredNotifications(storageKey);

    const newNotification: NotificationItem = {
      ...notification,
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      time: new Date().toISOString(),
      read: false,
    };

    await AsyncStorage.setItem(
      storageKey,
      JSON.stringify([newNotification, ...notifications]),
    );
  } catch (error) {
    console.error('Failed to save notification:', error);
    throw error;
  }
}

async function markStoredNotificationRead(
  storageKey: string,
  id: string,
): Promise<void> {
  const notifications = await getStoredNotifications(storageKey);

  const updated = notifications.map(item =>
    item.id === id ? { ...item, read: true } : item,
  );

  await AsyncStorage.setItem(storageKey, JSON.stringify(updated));
}

async function markAllStoredNotificationsRead(
  storageKey: string,
): Promise<void> {
  const notifications = await getStoredNotifications(storageKey);

  const updated = notifications.map(item => ({
    ...item,
    read: true,
  }));

  await AsyncStorage.setItem(storageKey, JSON.stringify(updated));
}

async function getStoredUnreadCount(storageKey: string): Promise<number> {
  const notifications = await getStoredNotifications(storageKey);
  return notifications.filter(item => !item.read).length;
}

// Customer notifications — existing functionality preserved.

export async function getNotifications(): Promise<NotificationItem[]> {
  return getStoredNotifications(CUSTOMER_STORAGE_KEY);
}

export async function addNotification(
  notification: Omit<NotificationItem, 'id' | 'read' | 'time'>,
): Promise<void> {
  return addStoredNotification(CUSTOMER_STORAGE_KEY, notification);
}

export async function markNotificationRead(id: string): Promise<void> {
  return markStoredNotificationRead(CUSTOMER_STORAGE_KEY, id);
}

export async function markAllNotificationsRead(): Promise<void> {
  return markAllStoredNotificationsRead(CUSTOMER_STORAGE_KEY);
}

export async function getUnreadNotificationCount(): Promise<number> {
  return getStoredUnreadCount(CUSTOMER_STORAGE_KEY);
}

// Worker notifications — separate storage.

export async function getWorkerNotifications(): Promise<NotificationItem[]> {
  return getStoredNotifications(WORKER_STORAGE_KEY);
}

export async function addWorkerNotification(
  notification: Omit<NotificationItem, 'id' | 'read' | 'time'>,
): Promise<void> {
  return addStoredNotification(WORKER_STORAGE_KEY, notification);
}

export async function markWorkerNotificationRead(id: string): Promise<void> {
  return markStoredNotificationRead(WORKER_STORAGE_KEY, id);
}

export async function markAllWorkerNotificationsRead(): Promise<void> {
  return markAllStoredNotificationsRead(WORKER_STORAGE_KEY);
}

export async function getWorkerUnreadNotificationCount(): Promise<number> {
  return getStoredUnreadCount(WORKER_STORAGE_KEY);
}
