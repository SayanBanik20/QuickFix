
import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  Pressable,
  StyleSheet,
} from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { saveWorkerJob } from '@/utils/workerJobsStorage';
import {
  QuickFixColors,
  Radius,
  Typography,
} from '@/constants/theme';

export default function WorkerHomeScreen() {
  const [isOnline, setIsOnline] = useState(false);
  const [isRequestVisible, setIsRequestVisible] = useState(true);

const handleAccept = async () => {
  try {
    await saveWorkerJob({
      id: 'request-ac-repair-rahul',
      serviceName: 'AC Repair',
      customerName: 'Rahul Sharma',
      location: 'Bansdroni, Kolkata',
      scheduledTime: 'Today · 4:30 PM',
      estimatedPayment: 650,
      status: 'accepted',
    });

    setIsRequestVisible(false);
  } catch (error) {
    console.error('Failed to accept job:', error);
  }
};

const handleDecline = () => {
  setIsRequestVisible(false);
};
  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        contentContainerStyle={styles.container}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>Good morning,</Text>
            <Text style={styles.name}>Worker 👋</Text>
          </View>

          <Pressable style={styles.notificationButton}>
            <Ionicons
              name="notifications-outline"
              size={23}
              color={QuickFixColors.text}
            />
            <View style={styles.notificationDot} />
          </Pressable>
        </View>

        {/* Availability Card */}
        <View style={styles.statusCard}>
          <View style={styles.statusInfo}>
            <View
              style={[
                styles.statusIndicator,
                {
                  backgroundColor: isOnline
                    ? QuickFixColors.success
                    : QuickFixColors.textMuted,
                },
              ]}
            />

            <View style={{ flex: 1 }}>
              <Text style={styles.statusTitle}>
                {isOnline ? 'You are Online' : 'You are Offline'}
              </Text>

              <Text style={styles.statusSubtitle}>
                {isOnline
                  ? 'You can receive new job requests.'
                  : 'Go online to start receiving jobs.'}
              </Text>
            </View>
          </View>

          <Pressable
            onPress={() => setIsOnline(!isOnline)}
            style={[
              styles.statusButton,
              {
                backgroundColor: isOnline
                  ? QuickFixColors.error
                  : QuickFixColors.primary,
              },
            ]}
          >
            <Text style={styles.statusButtonText}>
              {isOnline ? 'Go Offline' : 'Go Online'}
            </Text>
          </Pressable>
        </View>

        {/* Dashboard Statistics */}
        <View style={styles.statsContainer}>
          {/* Today's Jobs */}
          <View style={styles.statCard}>
            <View style={styles.statIcon}>
              <Ionicons
                name="briefcase-outline"
                size={21}
                color={QuickFixColors.primary}
              />
            </View>

            <Text style={styles.statValue}>08</Text>
            <Text style={styles.statLabel}>Today's Jobs</Text>
          </View>

          {/* Rating */}
          <View style={styles.statCard}>
            <View style={styles.statIcon}>
              <Ionicons
                name="star"
                size={21}
                color={QuickFixColors.accent}
              />
            </View>

            <Text style={styles.statValue}>4.8</Text>
            <Text style={styles.statLabel}>Rating</Text>
          </View>

          {/* Today's Earnings */}
          <View style={styles.statCard}>
            <View style={styles.statIcon}>
              <Ionicons
                name="wallet-outline"
                size={21}
                color={QuickFixColors.success}
              />
            </View>

            <Text style={styles.statValue}>₹2.4k</Text>
            <Text style={styles.statLabel}>Today's Earnings</Text>
          </View>
                </View>

        {/* Incoming Job Request */}
        {/* Incoming Job Request */}
{isRequestVisible && (
  <>
    <View style={styles.sectionHeader}>
      <Text style={styles.sectionTitle}>New Job Request</Text>
      <View style={styles.newBadge}>
        <Text style={styles.newBadgeText}>NEW</Text>
      </View>
    </View>

    <View style={styles.requestCard}>
      <View style={styles.requestTop}>
        <View>
          <Text style={styles.serviceName}>AC Repair</Text>
          <Text style={styles.customerName}>Rahul Sharma</Text>
        </View>

        <View style={styles.requestIcon}>
          <Ionicons
            name="snow-outline"
            size={25}
            color={QuickFixColors.primary}
          />
        </View>
      </View>

      <View style={styles.requestDetail}>
        <Ionicons
          name="location-outline"
          size={17}
          color={QuickFixColors.textSecondary}
        />
        <Text style={styles.requestDetailText}>
          Bansdroni, Kolkata · 2.5 km away
        </Text>
      </View>

      <View style={styles.requestDetail}>
        <Ionicons
          name="time-outline"
          size={17}
          color={QuickFixColors.textSecondary}
        />
        <Text style={styles.requestDetailText}>
          Today · 4:30 PM
        </Text>
      </View>

      <View style={styles.requestDivider} />

      <View style={styles.requestFooter}>
        <View>
          <Text style={styles.earningLabel}>Estimated payment</Text>
          <Text style={styles.earningValue}>₹650</Text>
        </View>

        <View style={styles.requestActions}>
          <Pressable
            style={styles.declineButton}
            onPress={handleDecline}
          >
            <Text style={styles.declineText}>Decline</Text>
          </Pressable>

          <Pressable
            style={styles.acceptButton}
            onPress={handleAccept}
          >
            <Text style={styles.acceptText}>Accept</Text>
          </Pressable>
        </View>
      </View>
    </View>
  </>
)}

        <View style={styles.requestCard}>
          <View style={styles.requestTop}>
            <View>
              <Text style={styles.serviceName}>AC Repair</Text>
              <Text style={styles.customerName}>Rahul Sharma</Text>
            </View>

            <View style={styles.requestIcon}>
              <Ionicons
                name="snow-outline"
                size={25}
                color={QuickFixColors.primary}
              />
            </View>
          </View>

          <View style={styles.requestDetail}>
            <Ionicons
              name="location-outline"
              size={17}
              color={QuickFixColors.textSecondary}
            />
            <Text style={styles.requestDetailText}>
              Bansdroni, Kolkata · 2.5 km away
            </Text>
          </View>

          <View style={styles.requestDetail}>
            <Ionicons
              name="time-outline"
              size={17}
              color={QuickFixColors.textSecondary}
            />
            <Text style={styles.requestDetailText}>
              Today · 4:30 PM
            </Text>
          </View>

          <View style={styles.requestDivider} />

          <View style={styles.requestFooter}>
            <View>
              <Text style={styles.earningLabel}>Estimated payment</Text>
              <Text style={styles.earningValue}>₹650</Text>
            </View>

            <View style={styles.requestActions}>
              <Pressable style={styles.declineButton}>
                <Text style={styles.declineText}>Decline</Text>
              </Pressable>

              <Pressable style={styles.acceptButton}>
                <Text style={styles.acceptText}>Accept</Text>
              </Pressable>
            </View>
          </View>
        </View>
                {/* Upcoming Jobs */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Upcoming Jobs</Text>

          <Pressable>
            <Text style={styles.viewAllText}>View all</Text>
          </Pressable>
        </View>

        {/* Upcoming Job 1 */}
        <View style={styles.upcomingCard}>
          <View style={styles.upcomingTop}>
            <View style={styles.upcomingIcon}>
              <Ionicons
                name="construct-outline"
                size={22}
                color={QuickFixColors.primary}
              />
            </View>

            <View style={styles.upcomingInfo}>
              <Text style={styles.upcomingService}>Plumbing Repair</Text>
              <Text style={styles.upcomingCustomer}>Amit Das</Text>
            </View>

            <View style={styles.scheduledBadge}>
              <Text style={styles.scheduledText}>Scheduled</Text>
            </View>
          </View>

          <View style={styles.upcomingDetail}>
            <Ionicons
              name="calendar-outline"
              size={16}
              color={QuickFixColors.textSecondary}
            />
            <Text style={styles.upcomingDetailText}>
              Tomorrow · 10:00 AM
            </Text>
          </View>

          <View style={styles.upcomingDetail}>
            <Ionicons
              name="location-outline"
              size={16}
              color={QuickFixColors.textSecondary}
            />
            <Text style={styles.upcomingDetailText}>
              Tollygunge, Kolkata
            </Text>
          </View>
        </View>

        {/* Upcoming Job 2 */}
        <View style={styles.upcomingCard}>
          <View style={styles.upcomingTop}>
            <View style={styles.upcomingIcon}>
              <Ionicons
                name="flash-outline"
                size={22}
                color={QuickFixColors.accent}
              />
            </View>

            <View style={styles.upcomingInfo}>
              <Text style={styles.upcomingService}>Electrical Repair</Text>
              <Text style={styles.upcomingCustomer}>Priya Roy</Text>
            </View>

            <View style={styles.scheduledBadge}>
              <Text style={styles.scheduledText}>Scheduled</Text>
            </View>
          </View>

          <View style={styles.upcomingDetail}>
            <Ionicons
              name="calendar-outline"
              size={16}
              color={QuickFixColors.textSecondary}
            />
            <Text style={styles.upcomingDetailText}>
              7 Dec · 2:30 PM
            </Text>
          </View>

          <View style={styles.upcomingDetail}>
            <Ionicons
              name="location-outline"
              size={16}
              color={QuickFixColors.textSecondary}
            />
            <Text style={styles.upcomingDetailText}>
              Garia, Kolkata
            </Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: QuickFixColors.background,
  },

  container: {
    padding: 20,
    paddingBottom: 30,
  },

  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 25,
  },

  greeting: {
    fontSize: Typography.body,
    color: QuickFixColors.textSecondary,
  },

  name: {
    fontSize: 25,
    fontWeight: '800',
    color: QuickFixColors.text,
    marginTop: 4,
  },

  notificationButton: {
    width: 46,
    height: 46,
    borderRadius: Radius.medium,
    backgroundColor: QuickFixColors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },

  notificationDot: {
    position: 'absolute',
    top: 9,
    right: 10,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: QuickFixColors.error,
  },

  statusCard: {
    backgroundColor: QuickFixColors.surface,
    borderRadius: Radius.large,
    padding: 18,
    borderWidth: 1,
    borderColor: QuickFixColors.border,
  },

  statusInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 18,
  },

  statusIndicator: {
    width: 11,
    height: 11,
    borderRadius: 6,
    marginRight: 12,
  },

  statusTitle: {
    fontSize: Typography.subtitle,
    fontWeight: '700',
    color: QuickFixColors.text,
  },

  statusSubtitle: {
    fontSize: Typography.caption,
    color: QuickFixColors.textSecondary,
    marginTop: 5,
  },

  statusButton: {
    paddingVertical: 13,
    borderRadius: Radius.medium,
    alignItems: 'center',
  },

  statusButtonText: {
    color: QuickFixColors.white,
    fontWeight: '700',
    fontSize: Typography.body,
  },

  statsContainer: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 20,
  },

  statCard: {
    flex: 1,
    backgroundColor: QuickFixColors.surface,
    borderRadius: Radius.large,
    padding: 12,
    borderWidth: 1,
    borderColor: QuickFixColors.border,
  },

  statIcon: {
    width: 38,
    height: 38,
    borderRadius: Radius.medium,
    backgroundColor: '#EAF2ED',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },

  statValue: {
    fontSize: 20,
    fontWeight: '800',
    color: QuickFixColors.text,
  },

  statLabel: {
    fontSize: 10,
    color: QuickFixColors.textSecondary,
    marginTop: 5,
  },
    sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 28,
    marginBottom: 14,
    gap: 10,
  },

  sectionTitle: {
    fontSize: Typography.heading,
    fontWeight: '800',
    color: QuickFixColors.text,
  },

  newBadge: {
    backgroundColor: QuickFixColors.accentLight,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: Radius.round,
  },

  newBadgeText: {
    fontSize: 9,
    fontWeight: '800',
    color: QuickFixColors.accent,
  },

  requestCard: {
    backgroundColor: QuickFixColors.surface,
    borderRadius: Radius.large,
    padding: 16,
    borderWidth: 1,
    borderColor: QuickFixColors.border,
  },

  requestTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
  },

  serviceName: {
    fontSize: Typography.subtitle,
    fontWeight: '800',
    color: QuickFixColors.text,
  },

  customerName: {
    fontSize: Typography.caption,
    color: QuickFixColors.textSecondary,
    marginTop: 4,
  },

  requestIcon: {
    width: 46,
    height: 46,
    borderRadius: Radius.medium,
    backgroundColor: '#EAF2ED',
    alignItems: 'center',
    justifyContent: 'center',
  },

  requestDetail: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
    gap: 8,
  },

  requestDetailText: {
    fontSize: Typography.caption,
    color: QuickFixColors.textSecondary,
  },

  requestDivider: {
    height: 1,
    backgroundColor: QuickFixColors.border,
    marginVertical: 14,
  },

  requestFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 12,
  },

  earningLabel: {
    fontSize: 10,
    color: QuickFixColors.textSecondary,
  },

  earningValue: {
    fontSize: 21,
    fontWeight: '800',
    color: QuickFixColors.primary,
    marginTop: 4,
  },

  requestActions: {
    flexDirection: 'row',
    gap: 8,
  },

  declineButton: {
    paddingHorizontal: 13,
    paddingVertical: 10,
    borderRadius: Radius.medium,
    borderWidth: 1,
    borderColor: QuickFixColors.border,
  },

  declineText: {
    fontSize: Typography.caption,
    fontWeight: '700',
    color: QuickFixColors.textSecondary,
  },

  acceptButton: {
    paddingHorizontal: 17,
    paddingVertical: 10,
    borderRadius: Radius.medium,
    backgroundColor: QuickFixColors.primary,
  },

  acceptText: {
    fontSize: Typography.caption,
    fontWeight: '700',
    color: QuickFixColors.white,
  },
    viewAllText: {
    color: QuickFixColors.primary,
    fontSize: Typography.caption,
    fontWeight: '700',
  },

  upcomingCard: {
    backgroundColor: QuickFixColors.surface,
    borderRadius: Radius.large,
    padding: 15,
    borderWidth: 1,
    borderColor: QuickFixColors.border,
    marginBottom: 12,
  },

  upcomingTop: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 15,
  },

  upcomingIcon: {
    width: 42,
    height: 42,
    borderRadius: Radius.medium,
    backgroundColor: '#EAF2ED',
    alignItems: 'center',
    justifyContent: 'center',
  },

  upcomingInfo: {
    flex: 1,
    marginLeft: 11,
  },

  upcomingService: {
    fontSize: Typography.body,
    fontWeight: '700',
    color: QuickFixColors.text,
  },

  upcomingCustomer: {
    fontSize: Typography.caption,
    color: QuickFixColors.textSecondary,
    marginTop: 4,
  },

  scheduledBadge: {
    backgroundColor: '#EAF2ED',
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: Radius.round,
  },

  scheduledText: {
    color: QuickFixColors.success,
    fontSize: 9,
    fontWeight: '700',
  },

  upcomingDetail: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 8,
  },

  upcomingDetailText: {
    fontSize: Typography.caption,
    color: QuickFixColors.textSecondary,
  },
});
