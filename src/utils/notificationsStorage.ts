
import AsyncStorage from '@react-native-async-storage/async-storage';

export type NotificationItem = {
  id: string;
  type: 'booking' | 'reminder' | 'payment' | 'cancel';
  title: string;
  message: string;
  time: string;
  read: boolean;
  bookingId?: string;
};

const STORAGE_KEY = 'quickfix_notifications';

export async function getNotifications(): Promise<NotificationItem[]> {
  try {
    const data = await AsyncStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.error('Failed to load notifications:', error);
    return [];
  }
}

export async function addNotification(
  notification: Omit<NotificationItem, 'id' | 'read' | 'time'>,
): Promise<void> {
  try {
    const notifications = await getNotifications();

    const newNotification: NotificationItem = {
      ...notification,
      id: Date.now().toString(),
      time: new Date().toISOString(),
      read: false,
    };

    await AsyncStorage.setItem(
      STORAGE_KEY,
      JSON.stringify([newNotification, ...notifications]),
    );
  } catch (error) {
    console.error('Failed to save notification:', error);
  }
}

export async function markNotificationRead(id: string): Promise<void> {
  const notifications = await getNotifications();

  const updated = notifications.map(item =>
    item.id === id ? { ...item, read: true } : item,
  );

  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
}

export async function markAllNotificationsRead(): Promise<void> {
  const notifications = await getNotifications();

  const updated = notifications.map(item => ({
    ...item,
    read: true,
  }));

  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
}

export async function getUnreadNotificationCount(): Promise<number> {
  const notifications = await getNotifications();
  return notifications.filter(item => !item.read).length;
}
