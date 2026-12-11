import React, { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect, useRouter } from 'expo-router';

import {
  getWorkerNotifications,
  markAllWorkerNotificationsRead,
  markWorkerNotificationRead,
  NotificationItem,
} from '@/utils/notificationsStorage';

import {
  QuickFixColors,
  Radius,
  Typography,
} from '@/constants/theme';

function formatNotificationTime(value: string): string {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return '';

  const now = Date.now();
  const difference = Math.max(0, now - date.getTime());
  const minutes = Math.floor(difference / 60000);

  if (minutes < 1) return 'Just now';
  if (minutes < 60) return `${minutes} min ago`;

  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} hr ago`;

  const days = Math.floor(hours / 24);
  if (days < 7) return `${days} day${days === 1 ? '' : 's'} ago`;

  return date.toLocaleDateString();
}

function getNotificationIcon(type: NotificationItem['type']) {
  switch (type) {
    case 'job_request':
      return 'briefcase-outline';
    case 'job_update':
      return 'refresh-circle-outline';
    case 'payment':
      return 'wallet-outline';
    case 'reminder':
      return 'time-outline';
    case 'cancel':
      return 'close-circle-outline';
    case 'booking':
      return 'calendar-outline';
    default:
      return 'notifications-outline';
  }
}

export default function WorkerNotificationsScreen() {
  const router = useRouter();

  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isUpdating, setIsUpdating] = useState(false);

  useFocusEffect(
    useCallback(() => {
      let isActive = true;

      const load = async () => {
        try {
          const items = await getWorkerNotifications();

          if (isActive) {
            setNotifications(items);
          }
        } catch (error) {
          console.error('Failed to load worker notifications:', error);
        } finally {
          if (isActive) {
            setIsLoading(false);
          }
        }
      };

      load();

      return () => {
        isActive = false;
      };
    }, [])
  );

  const handleMarkAllRead = async () => {
    if (isUpdating) return;

    setIsUpdating(true);

    try {
      await markAllWorkerNotificationsRead();

      setNotifications((current) =>
        current.map((item) => ({
          ...item,
          read: true,
        }))
      );
    } catch (error) {
      console.error('Failed to mark notifications as read:', error);
    } finally {
      setIsUpdating(false);
    }
  };

  const handleNotificationPress = async (item: NotificationItem) => {
    if (!item.read) {
      try {
        await markWorkerNotificationRead(item.id);

        setNotifications((current) =>
          current.map((notification) =>
            notification.id === item.id
              ? { ...notification, read: true }
              : notification
          )
        );
      } catch (error) {
        console.error('Failed to mark notification as read:', error);
      }
    }

    // Open the linked job on the worker dashboard.
    if (item.bookingId) {
      router.replace({
        pathname: '/(worker)',
        params: {
          notificationJobId: item.bookingId,
        },
      } as any);
    } else {
      router.back();
    }
  };

  const unreadCount = notifications.filter(
    (item) => !item.read
  ).length;

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.header}>
        <Pressable
          style={styles.backButton}
          onPress={() => router.back()}
          accessibilityRole="button"
          accessibilityLabel="Go back"
        >
          <Ionicons
            name="arrow-back"
            size={22}
            color={QuickFixColors.text}
          />
        </Pressable>

        <View style={styles.headerText}>
          <Text style={styles.title}>Notifications</Text>

          <Text style={styles.subtitle}>
            {unreadCount > 0
              ? `${unreadCount} unread notification${unreadCount === 1 ? '' : 's'}`
              : "You're all caught up"}
          </Text>
        </View>

        {unreadCount > 0 && (
          <Pressable
            onPress={handleMarkAllRead}
            disabled={isUpdating}
            style={styles.markAllButton}
          >
            <Text style={styles.markAllText}>
              {isUpdating ? 'Saving...' : 'Mark all read'}
            </Text>
          </Pressable>
        )}
      </View>

      {isLoading ? (
        <View style={styles.centerState}>
          <ActivityIndicator
            size="large"
            color={QuickFixColors.primary}
          />

          <Text style={styles.stateText}>
            Loading notifications...
          </Text>
        </View>
      ) : notifications.length === 0 ? (
        <View style={styles.centerState}>
          <View style={styles.emptyIcon}>
            <Ionicons
              name="notifications-off-outline"
              size={34}
              color={QuickFixColors.primary}
            />
          </View>

          <Text style={styles.emptyTitle}>
            No notifications yet
          </Text>

          <Text style={styles.emptyDescription}>
            New job requests and important updates will appear here.
          </Text>
        </View>
      ) : (
        <ScrollView
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
        >
          {notifications.map((item) => (
            <Pressable
              key={item.id}
              onPress={() => handleNotificationPress(item)}
              style={[
                styles.notificationCard,
                !item.read && styles.unreadCard,
              ]}
            >
              <View style={styles.iconContainer}>
                <Ionicons
                  name={getNotificationIcon(item.type) as any}
                  size={22}
                  color={QuickFixColors.primary}
                />
              </View>

              <View style={styles.notificationContent}>
                <View style={styles.notificationTitleRow}>
                  <Text style={styles.notificationTitle}>
                    {item.title}
                  </Text>

                  {!item.read && (
                    <View style={styles.unreadDot} />
                  )}
                </View>

                <Text style={styles.message}>
                  {item.message}
                </Text>

                <Text style={styles.time}>
                  {formatNotificationTime(item.time)}
                </Text>
              </View>

              <Ionicons
                name="chevron-forward"
                size={18}
                color={QuickFixColors.textMuted}
              />
            </Pressable>
          ))}
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: QuickFixColors.background,
  },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 18,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: QuickFixColors.border,
    gap: 12,
  },

  backButton: {
    width: 40,
    height: 40,
    borderRadius: Radius.medium,
    backgroundColor: QuickFixColors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },

  headerText: {
    flex: 1,
  },

  title: {
    fontSize: Typography.heading,
    fontWeight: '800',
    color: QuickFixColors.text,
  },

  subtitle: {
    fontSize: Typography.caption,
    color: QuickFixColors.textSecondary,
    marginTop: 3,
  },

  markAllButton: {
    paddingVertical: 8,
    paddingHorizontal: 5,
  },

  markAllText: {
    color: QuickFixColors.primary,
    fontSize: 12,
    fontWeight: '700',
  },

  listContent: {
    padding: 16,
    paddingBottom: 30,
  },

  notificationCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: QuickFixColors.surface,
    borderRadius: Radius.large,
    borderWidth: 1,
    borderColor: QuickFixColors.border,
    padding: 15,
    marginBottom: 11,
    gap: 12,
  },

  unreadCard: {
    borderColor: QuickFixColors.primary,
    backgroundColor: '#F2F7F3',
  },

  iconContainer: {
    width: 44,
    height: 44,
    borderRadius: Radius.medium,
    backgroundColor: '#EAF2ED',
    alignItems: 'center',
    justifyContent: 'center',
  },

  notificationContent: {
    flex: 1,
  },

  notificationTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },

  notificationTitle: {
    flex: 1,
    fontSize: 14,
    fontWeight: '800',
    color: QuickFixColors.text,
  },

  unreadDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: QuickFixColors.primary,
  },

  message: {
    fontSize: 12,
    lineHeight: 18,
    color: QuickFixColors.textSecondary,
    marginTop: 5,
  },

  time: {
    fontSize: 10,
    color: QuickFixColors.textMuted,
    marginTop: 8,
  },

  centerState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 35,
  },

  emptyIcon: {
    width: 76,
    height: 76,
    borderRadius: 38,
    backgroundColor: '#EAF2ED',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },

  emptyTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: QuickFixColors.text,
  },

  emptyDescription: {
    fontSize: 13,
    lineHeight: 20,
    color: QuickFixColors.textSecondary,
    textAlign: 'center',
    marginTop: 7,
  },

  stateText: {
    fontSize: 13,
    color: QuickFixColors.textSecondary,
    marginTop: 12,
  },
});