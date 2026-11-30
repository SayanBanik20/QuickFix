
import { useCallback, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useFocusEffect } from 'expo-router';

import {
  NotificationItem,
  getNotifications,
  markNotificationRead,
  markAllNotificationsRead,
} from '../utils/notificationsStorage';

const getIcon = (type: NotificationItem['type']) => {
  switch (type) {
    case 'booking':
      return '✓';
    case 'reminder':
      return '◷';
    case 'payment':
      return '₹';
    case 'cancel':
      return '×';
    default:
      return '•';
  }
};

const getIconColor = (type: NotificationItem['type']) => {
  switch (type) {
    case 'booking':
      return '#247451';
    case 'reminder':
      return '#D58A37';
    case 'payment':
      return '#5379B8';
    case 'cancel':
      return '#D15B5B';
    default:
      return '#247451';
  }
};

const formatTime = (time: string) => {
  const date = new Date(time);
  if (isNaN(date.getTime())) return time;

  const diff = Math.max(0, Date.now() - date.getTime());
  const minutes = Math.floor(diff / 60000);

  if (minutes < 1) return 'Just now';
  if (minutes < 60) return `${minutes} min ago`;

  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} hour${hours > 1 ? 's' : ''} ago`;

  const days = Math.floor(hours / 24);
  if (days === 1) return 'Yesterday';
  if (days < 7) return `${days} days ago`;

  return date.toLocaleDateString();
};

export default function NotificationsScreen() {
  const router = useRouter();

  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [loading, setLoading] = useState(true);

  // Load notifications whenever this screen becomes active
  useFocusEffect(
    useCallback(() => {
      let active = true;

      const loadData = async () => {
        setLoading(true);

        const data = await getNotifications();

        if (active) {
          setNotifications(data);
          setLoading(false);
        }
      };

      loadData();

      return () => {
        active = false;
      };
    }, [])
  );

  const unreadCount = notifications.filter(item => !item.read).length;

  const markAllRead = async () => {
    await markAllNotificationsRead();

    setNotifications(prev =>
      prev.map(item => ({ ...item, read: true }))
    );
  };

  const markRead = async (id: string) => {
    const item = notifications.find(n => n.id === id);

    if (!item || item.read) return;

    await markNotificationRead(id);

    setNotifications(prev =>
      prev.map(n => n.id === id ? { ...n, read: true } : n)
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} style={styles.backButton}>
          <Text style={styles.backText}>‹</Text>
        </Pressable>

        <View style={styles.headerTitleContainer}>
          <Text style={styles.headerTitle}>Notifications</Text>
          {unreadCount > 0 && (
            <View style={styles.countBadge}>
              <Text style={styles.countText}>{unreadCount}</Text>
            </View>
          )}
        </View>

        {unreadCount > 0 ? (
          <Pressable onPress={markAllRead}>
            <Text style={styles.markAllText}>Mark all read</Text>
          </Pressable>
        ) : (
          <View style={{ width: 70 }} />
        )}
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
      >
        <Text style={styles.subtitle}>
          Stay updated on your QuickFix services.
        </Text>

        {loading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#247451" />
            <Text style={styles.loadingText}>Loading notifications...</Text>
          </View>
        ) : notifications.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyIcon}>🔔</Text>
            <Text style={styles.emptyTitle}>All caught up!</Text>
            <Text style={styles.emptyText}>
              You don't have any notifications right now.
            </Text>
          </View>
        ) : (
          notifications.map(item => (
            <Pressable
              key={item.id}
              onPress={() => markRead(item.id)}
              style={[
                styles.notificationCard,
                !item.read && styles.unreadCard,
              ]}
            >
              <View
                style={[
                  styles.iconContainer,
                  { backgroundColor: `${getIconColor(item.type)}15` },
                ]}
              >
                <Text
                  style={[
                    styles.notificationIcon,
                    { color: getIconColor(item.type) },
                  ]}
                >
                  {getIcon(item.type)}
                </Text>
              </View>

              <View style={styles.notificationContent}>
                <View style={styles.titleRow}>
                  <Text style={styles.notificationTitle}>{item.title}</Text>
                  {!item.read && <View style={styles.unreadDot} />}
                </View>

                <Text style={styles.notificationMessage}>
                  {item.message}
                </Text>

                <Text style={styles.notificationTime}>
                  {formatTime(item.time)}
                </Text>
              </View>
            </Pressable>
          ))
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F7F8F3',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 14,
    backgroundColor: '#FFFFFF',
  },
  backButton: {
    width: 36,
    height: 36,
    justifyContent: 'center',
  },
  backText: {
    fontSize: 32,
    color: '#245C42',
  },
  headerTitleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  headerTitle: {
    fontSize: 21,
    fontWeight: 'bold',
    color: '#245C42',
  },
  countBadge: {
    backgroundColor: '#D58A37',
    borderRadius: 12,
    minWidth: 22,
    height: 22,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 6,
  },
  countText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: 'bold',
  },
  markAllText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#247451',
  },
  content: {
    padding: 20,
    paddingBottom: 40,
  },
  subtitle: {
    color: '#78847C',
    fontSize: 14,
    marginBottom: 20,
  },
  notificationCard: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#EEF1ED',
  },
  unreadCard: {
    backgroundColor: '#F0F7F2',
    borderColor: '#D8E9DE',
  },
  iconContainer: {
    width: 44,
    height: 44,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  notificationIcon: {
    fontSize: 22,
    fontWeight: 'bold',
  },
  notificationContent: {
    flex: 1,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  notificationTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#245C42',
    flex: 1,
  },
  unreadDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#247451',
    marginLeft: 8,
  },
  notificationMessage: {
    color: '#606D64',
    fontSize: 13,
    lineHeight: 20,
    marginTop: 6,
  },
  notificationTime: {
    color: '#9AA49D',
    fontSize: 11,
    marginTop: 8,
  },
  emptyContainer: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 32,
    alignItems: 'center',
    marginTop: 30,
  },
  emptyIcon: {
    fontSize: 48,
    marginBottom: 12,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#245C42',
  },
  emptyText: {
    fontSize: 13,
    color: '#7B877F',
    textAlign: 'center',
    marginTop: 8,
    lineHeight: 20,
  },
  loadingContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  loadingText: {
    marginTop: 12,
    color: '#78847C',
    fontSize: 13,
  },
});
