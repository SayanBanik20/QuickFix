
import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  Pressable,
  StyleSheet,
  Modal,
  Alert,
  Linking,
  ActivityIndicator,
} from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter, useFocusEffect, useLocalSearchParams } from 'expo-router';

import {
  saveWorkerJob,
  getWorkerJobs,
} from '@/utils/workerJobsStorage';

import {
  addWorkerNotification,
  getWorkerNotifications,
  getWorkerUnreadNotificationCount,
} from '@/utils/notificationsStorage';

import {
  QuickFixColors,
  Radius,
  Typography,
} from '@/constants/theme';

type JobDetails = {
  id: string;
  serviceName: string;
  customerName: string;
  location: string;
  scheduledTime: string;
  estimatedPayment: number;
  description: string;
  status: 'accepted' | 'ongoing' | 'completed' | 'declined';
  isIncoming?: boolean;
};

const INCOMING_JOB: JobDetails = {
  id: 'request-ac-repair-rahul',
  serviceName: 'AC Repair',
  customerName: 'Rahul Sharma',
  location: 'Bansdroni, Kolkata',
  scheduledTime: 'Today · 4:30 PM',
  estimatedPayment: 650,
  description:
    'Customer needs assistance with an air conditioner inspection and repair. Please check the unit and discuss the issue with the customer.',
  status: 'accepted',
  isIncoming: true,
};

// These are sample upcoming jobs until real booking data is connected.
const SAMPLE_UPCOMING_JOBS: JobDetails[] = [
  {
    id: 'sample-plumbing-amit',
    serviceName: 'Plumbing Repair',
    customerName: 'Amit Das',
    location: 'Tollygunge, Kolkata',
    scheduledTime: 'Tomorrow · 10:00 AM',
    estimatedPayment: 500,
    description: 'Sample plumbing repair booking.',
    status: 'accepted',
  },
  {
    id: 'sample-electrical-priya',
    serviceName: 'Electrical Repair',
    customerName: 'Priya Roy',
    location: 'Garia, Kolkata',
    scheduledTime: '7 Dec · 2:30 PM',
    estimatedPayment: 700,
    description: 'Sample electrical repair booking.',
    status: 'accepted',
  },
];

export default function WorkerHomeScreen() {
  const router = useRouter();
  const { notificationJobId } = useLocalSearchParams<{
    notificationJobId?: string;
  }>();

  const [isOnline, setIsOnline] = useState(false);
  const [isRequestVisible, setIsRequestVisible] = useState(false);
  const [selectedJob, setSelectedJob] = useState<JobDetails | null>(null);
  const [workerJobs, setWorkerJobs] = useState<JobDetails[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isProcessing, setIsProcessing] = useState(false);
  const [unreadNotificationCount, setUnreadNotificationCount] = useState(0);

  // Load saved jobs and check whether the incoming request was handled.
  useEffect(() => {
    const loadJobs = async () => {
      try {
        const jobs = await getWorkerJobs();

        setWorkerJobs(jobs as JobDetails[]);

        const alreadyHandled = jobs.some(
          (job) => job.id === INCOMING_JOB.id
        );

        // Create one local notification for this incoming request.
        if (!alreadyHandled) {
          const existingNotifications = await getWorkerNotifications();

          const alreadyNotified = existingNotifications.some(
            (item) => item.bookingId === INCOMING_JOB.id
          );

          if (!alreadyNotified) {
            await addWorkerNotification({
              type: 'job_request',
              title: 'New job request',
              message: `${INCOMING_JOB.customerName} requested ${INCOMING_JOB.serviceName} at ${INCOMING_JOB.location}.`,
              bookingId: INCOMING_JOB.id,
            });
          }
        }

        setUnreadNotificationCount(
          await getWorkerUnreadNotificationCount()
        );

        setIsRequestVisible(!alreadyHandled);
      } catch (error) {
        console.error('Failed to load worker jobs:', error);
      } finally {
        setIsLoading(false);
      }
    };

    loadJobs();
  }, []);

  // Refresh the notification badge whenever the worker returns to this screen.
  useFocusEffect(
    useCallback(() => {
      let isActive = true;

      getWorkerUnreadNotificationCount().then((count) => {
        if (isActive) {
          setUnreadNotificationCount(count);
        }
      });

      return () => {
        isActive = false;
      };
    }, [])
  );

  // Open Google Maps using the customer's address.
  const openCustomerLocation = async (location: string) => {
    const url = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
      location
    )}`;

    try {
      await Linking.openURL(url);
    } catch (error) {
      Alert.alert('Unable to open Maps', 'Please try again.');
    }
  };

  // Open worker jobs tab.
  const openAllJobs = () => {
    router.push('/(worker)/jobs' as any);
  };

  // Accept incoming job.
  const handleAccept = async () => {
    if (isProcessing) return;

    setIsProcessing(true);

    try {
      await saveWorkerJob({
        id: INCOMING_JOB.id,
        serviceName: INCOMING_JOB.serviceName,
        customerName: INCOMING_JOB.customerName,
        location: INCOMING_JOB.location,
        scheduledTime: INCOMING_JOB.scheduledTime,
        estimatedPayment: INCOMING_JOB.estimatedPayment,
        status: 'accepted',
      });

      setWorkerJobs((previous) => [
        ...previous.filter((job) => job.id !== INCOMING_JOB.id),
        INCOMING_JOB,
      ]);

      setIsRequestVisible(false);
      setSelectedJob(null);

      Alert.alert(
        'Job Accepted',
        'The job has been added to your Accepted Jobs.'
      );
    } catch (error) {
      console.error('Failed to accept job:', error);
      Alert.alert('Error', 'Could not accept this job. Please try again.');
    } finally {
      setIsProcessing(false);
    }
  };

  // Decline incoming job.
  const handleDecline = () => {
    Alert.alert(
      'Decline Job',
      'Are you sure you want to decline this job request?',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Decline',
          style: 'destructive',
          onPress: async () => {
            setIsProcessing(true);

            try {
              await saveWorkerJob({
                id: INCOMING_JOB.id,
                serviceName: INCOMING_JOB.serviceName,
                customerName: INCOMING_JOB.customerName,
                location: INCOMING_JOB.location,
                scheduledTime: INCOMING_JOB.scheduledTime,
                estimatedPayment: INCOMING_JOB.estimatedPayment,
                status: 'declined',
              });

              setWorkerJobs((previous) => [
                ...previous.filter((job) => job.id !== INCOMING_JOB.id),
                { ...INCOMING_JOB, status: 'declined' },
              ]);

              setIsRequestVisible(false);
              setSelectedJob(null);
            } catch (error) {
              console.error('Failed to decline job:', error);
              Alert.alert('Error', 'Could not decline this job.');
            } finally {
              setIsProcessing(false);
            }
          },
        },
      ]
    );
  };

  const acceptedJobs = workerJobs.filter(
    (job) => job.status === 'accepted' || job.status === 'ongoing'
  );

  const todayJobs = acceptedJobs.length;

  const todayEarnings = workerJobs
    .filter((job) => job.status === 'completed')
    .reduce((total, job) => total + job.estimatedPayment, 0);

  const openNotifications = () => {
    router.push('/worker-notifications' as any);
  };

  const openRatingInfo = () => {
    Alert.alert(
      'Your Rating',
      'Your customer rating will appear here when reviews are available.'
    );
  };

  const openEarningsInfo = () => {
    Alert.alert(
      "Today's Earnings",
      `Your recorded earnings are ₹${todayEarnings}. Completed-job earnings will appear here.`
    );
  };

  const openJobDetails = (job: JobDetails) => {
    setSelectedJob(job);
  };

  // Open the related job when a notification sends the worker back here.
  useEffect(() => {
    if (!notificationJobId) return;

    if (notificationJobId === INCOMING_JOB.id) {
      openJobDetails(INCOMING_JOB);
      router.setParams({ notificationJobId: undefined });
      return;
    }

    const job = workerJobs.find(
      (item) => item.id === notificationJobId
    );

    if (job) {
      openJobDetails(job);
      router.setParams({ notificationJobId: undefined });
    }
  }, [notificationJobId, workerJobs]);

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

          <Pressable
            style={styles.notificationButton}
            onPress={openNotifications}
          >
            <Ionicons
              name="notifications-outline"
              size={23}
              color={QuickFixColors.text}
            />
            {unreadNotificationCount > 0 && (
              <View style={styles.notificationDot} />
            )}
          </Pressable>
        </View>

        {/* Availability */}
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
            onPress={() => setIsOnline((previous) => !previous)}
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
          <Pressable
            style={styles.statCard}
            onPress={openAllJobs}
          >
            <View style={styles.statIcon}>
              <Ionicons
                name="briefcase-outline"
                size={21}
                color={QuickFixColors.primary}
              />
            </View>

            <Text style={styles.statValue}>{todayJobs}</Text>
            <Text style={styles.statLabel}>Active Jobs</Text>
          </Pressable>

          <Pressable
            style={styles.statCard}
            onPress={openRatingInfo}
          >
            <View style={styles.statIcon}>
              <Ionicons
                name="star"
                size={21}
                color={QuickFixColors.accent}
              />
            </View>

            <Text style={styles.statValue}>4.8</Text>
            <Text style={styles.statLabel}>Rating</Text>
          </Pressable>

          <Pressable
            style={styles.statCard}
            onPress={openEarningsInfo}
          >
            <View style={styles.statIcon}>
              <Ionicons
                name="wallet-outline"
                size={21}
                color={QuickFixColors.success}
              />
            </View>

            <Text style={styles.statValue}>
              ₹{todayEarnings}
            </Text>
            <Text style={styles.statLabel}>Earnings</Text>
          </Pressable>
        </View>

        {/* Incoming Job Request */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>
            Incoming Job Requests
          </Text>

          {isRequestVisible && (
            <View style={styles.newBadge}>
              <Text style={styles.newBadgeText}>NEW</Text>
            </View>
          )}
        </View>

        {isLoading ? (
          <View style={styles.emptyRequestCard}>
            <ActivityIndicator
              size="small"
              color={QuickFixColors.primary}
            />
            <Text style={styles.emptyRequestText}>
              Loading job requests...
            </Text>
          </View>
        ) : isRequestVisible ? (
          <Pressable
            style={styles.requestCard}
            onPress={() => openJobDetails(INCOMING_JOB)}
          >
            <View style={styles.requestTop}>
              <View>
                <Text style={styles.serviceName}>
                  {INCOMING_JOB.serviceName}
                </Text>

                <Text style={styles.customerName}>
                  Customer: {INCOMING_JOB.customerName}
                </Text>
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
                name="calendar-outline"
                size={16}
                color={QuickFixColors.textSecondary}
              />
              <Text style={styles.requestDetailText}>
                {INCOMING_JOB.scheduledTime}
              </Text>
            </View>

            <View style={styles.requestDetail}>
              <Ionicons
                name="location-outline"
                size={16}
                color={QuickFixColors.textSecondary}
              />
              <Text style={styles.requestDetailText}>
                {INCOMING_JOB.location}
              </Text>
            </View>

            <View style={styles.requestDivider} />

            <View style={styles.requestFooter}>
              <View>
                <Text style={styles.earningLabel}>
                  ESTIMATED PAYMENT
                </Text>

                <Text style={styles.earningValue}>
                  ₹{INCOMING_JOB.estimatedPayment}
                </Text>
              </View>

              <View style={styles.openDetailsHint}>
                <Text style={styles.openDetailsText}>
                  View details
                </Text>
                <Ionicons
                  name="chevron-forward"
                  size={16}
                  color={QuickFixColors.primary}
                />
              </View>
            </View>
          </Pressable>
        ) : (
          <View style={styles.emptyRequestCard}>
            <Ionicons
              name="clipboard-outline"
              size={36}
              color="#9CA3AF"
            />

            <Text style={styles.emptyRequestTitle}>
              No new job requests
            </Text>

            <Text style={styles.emptyRequestText}>
              You're all caught up! New job requests will appear
              here when customers book your services.
            </Text>
          </View>
        )}

        {/* Upcoming Jobs */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Upcoming Jobs</Text>

          <Pressable onPress={openAllJobs}>
            <Text style={styles.viewAllText}>View all</Text>
          </Pressable>
        </View>

        {SAMPLE_UPCOMING_JOBS.map((job, index) => (
          <Pressable
            key={job.id}
            style={styles.upcomingCard}
            onPress={() => openJobDetails(job)}
          >
            <View style={styles.upcomingTop}>
              <View style={styles.upcomingIcon}>
                <Ionicons
                  name={
                    index === 0
                      ? 'construct-outline'
                      : 'flash-outline'
                  }
                  size={22}
                  color={
                    index === 0
                      ? QuickFixColors.primary
                      : QuickFixColors.accent
                  }
                />
              </View>

              <View style={styles.upcomingInfo}>
                <Text style={styles.upcomingService}>
                  {job.serviceName}
                </Text>

                <Text style={styles.upcomingCustomer}>
                  {job.customerName}
                </Text>
              </View>

              <View style={styles.scheduledBadge}>
                <Text style={styles.scheduledText}>
                  Scheduled
                </Text>
              </View>
            </View>

            <View style={styles.upcomingDetail}>
              <Ionicons
                name="calendar-outline"
                size={16}
                color={QuickFixColors.textSecondary}
              />

              <Text style={styles.upcomingDetailText}>
                {job.scheduledTime}
              </Text>
            </View>

            <View style={styles.upcomingDetail}>
              <Ionicons
                name="location-outline"
                size={16}
                color={QuickFixColors.textSecondary}
              />

              <Text style={styles.upcomingDetailText}>
                {job.location}
              </Text>
            </View>

            <View style={styles.upcomingTapHint}>
              <Text style={styles.openDetailsText}>
                Tap to view details
              </Text>
              <Ionicons
                name="chevron-forward"
                size={16}
                color={QuickFixColors.primary}
              />
            </View>
          </Pressable>
        ))}
      </ScrollView>

      {/* Job Details Modal */}
      <Modal
        visible={selectedJob !== null}
        animationType="slide"
        transparent
        onRequestClose={() => setSelectedJob(null)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Job Details</Text>

              <Pressable
                onPress={() => setSelectedJob(null)}
                style={styles.closeButton}
              >
                <Ionicons
                  name="close"
                  size={23}
                  color={QuickFixColors.text}
                />
              </Pressable>
            </View>

            {selectedJob && (
              <ScrollView
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.modalScroll}
              >
                <View style={styles.modalServiceIcon}>
                  <Ionicons
                    name="construct-outline"
                    size={30}
                    color={QuickFixColors.primary}
                  />
                </View>

                <Text style={styles.modalServiceName}>
                  {selectedJob.serviceName}
                </Text>

                <Text style={styles.modalDescription}>
                  {selectedJob.description}
                </Text>

                <View style={styles.modalDivider} />

                <Text style={styles.modalSectionTitle}>
                  Customer Information
                </Text>

                <View style={styles.modalInfoRow}>
                  <Ionicons
                    name="person-outline"
                    size={19}
                    color={QuickFixColors.primary}
                  />
                  <View style={styles.modalInfoText}>
                    <Text style={styles.modalLabel}>Customer</Text>
                    <Text style={styles.modalValue}>
                      {selectedJob.customerName}
                    </Text>
                  </View>
                </View>

                <View style={styles.modalInfoRow}>
                  <Ionicons
                    name="calendar-outline"
                    size={19}
                    color={QuickFixColors.primary}
                  />
                  <View style={styles.modalInfoText}>
                    <Text style={styles.modalLabel}>
                      Scheduled Time
                    </Text>
                    <Text style={styles.modalValue}>
                      {selectedJob.scheduledTime}
                    </Text>
                  </View>
                </View>

                <View style={styles.modalInfoRow}>
                  <Ionicons
                    name="location-outline"
                    size={19}
                    color={QuickFixColors.primary}
                  />
                  <View style={styles.modalInfoText}>
                    <Text style={styles.modalLabel}>Location</Text>
                    <Text style={styles.modalValue}>
                      {selectedJob.location}
                    </Text>
                  </View>
                </View>

                <Pressable
                  style={styles.mapButton}
                  onPress={() =>
                    openCustomerLocation(selectedJob.location)
                  }
                >
                  <Ionicons
                    name="map-outline"
                    size={20}
                    color={QuickFixColors.white}
                  />
                  <Text style={styles.mapButtonText}>
                    View Location in Google Maps
                  </Text>
                  <Ionicons
                    name="open-outline"
                    size={16}
                    color={QuickFixColors.white}
                  />
                </Pressable>

                <View style={styles.paymentCard}>
                  <Text style={styles.modalLabel}>
                    Estimated Payment
                  </Text>

                  <Text style={styles.modalPayment}>
                    ₹{selectedJob.estimatedPayment}
                  </Text>
                </View>

                {selectedJob.isIncoming && (
                  <View style={styles.modalActions}>
                    <Pressable
                      style={styles.modalDeclineButton}
                      onPress={handleDecline}
                      disabled={isProcessing}
                    >
                      <Text style={styles.modalDeclineText}>
                        Decline
                      </Text>
                    </Pressable>

                    <Pressable
                      style={styles.modalAcceptButton}
                      onPress={handleAccept}
                      disabled={isProcessing}
                    >
                      {isProcessing ? (
                        <ActivityIndicator
                          color={QuickFixColors.white}
                        />
                      ) : (
                        <Text style={styles.modalAcceptText}>
                          Accept Job
                        </Text>
                      )}
                    </Pressable>
                  </View>
                )}
              </ScrollView>
            )}
          </View>
        </View>
      </Modal>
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
    flex: 1,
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

  openDetailsHint: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },

  openDetailsText: {
    fontSize: 12,
    fontWeight: '700',
    color: QuickFixColors.primary,
  },

  emptyRequestCard: {
    backgroundColor: QuickFixColors.surface,
    borderRadius: Radius.large,
    padding: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
    borderWidth: 1,
    borderColor: QuickFixColors.border,
  },

  emptyRequestTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: QuickFixColors.text,
    marginTop: 12,
  },

  emptyRequestText: {
    fontSize: 13,
    color: QuickFixColors.textSecondary,
    textAlign: 'center',
    marginTop: 6,
    lineHeight: 20,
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

  upcomingTapHint: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    alignItems: 'center',
    gap: 4,
    marginTop: 12,
  },

  // Job details modal
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'flex-end',
  },

  modalContent: {
    backgroundColor: QuickFixColors.background,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: '90%',
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 30,
  },

  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 18,
  },

  modalTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: QuickFixColors.text,
  },

  closeButton: {
    width: 38,
    height: 38,
    borderRadius: 20,
    backgroundColor: QuickFixColors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },

  modalScroll: {
    paddingBottom: 10,
  },

  modalServiceIcon: {
    width: 60,
    height: 60,
    borderRadius: 18,
    backgroundColor: '#EAF2ED',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },

  modalServiceName: {
    fontSize: 23,
    fontWeight: '800',
    color: QuickFixColors.text,
  },

  modalDescription: {
    fontSize: 14,
    lineHeight: 21,
    color: QuickFixColors.textSecondary,
    marginTop: 8,
  },

  modalDivider: {
    height: 1,
    backgroundColor: QuickFixColors.border,
    marginVertical: 20,
  },

  modalSectionTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: QuickFixColors.text,
    marginBottom: 16,
  },

  modalInfoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 18,
    gap: 12,
  },

  modalInfoText: {
    flex: 1,
  },

  modalLabel: {
    fontSize: 12,
    color: QuickFixColors.textSecondary,
  },

  modalValue: {
    fontSize: 15,
    fontWeight: '700',
    color: QuickFixColors.text,
    marginTop: 3,
  },

  mapButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 9,
    backgroundColor: QuickFixColors.primary,
    padding: 14,
    borderRadius: Radius.medium,
    marginTop: 2,
  },

  mapButtonText: {
    color: QuickFixColors.white,
    fontSize: 13,
    fontWeight: '700',
  },

  paymentCard: {
    backgroundColor: QuickFixColors.surface,
    borderWidth: 1,
    borderColor: QuickFixColors.border,
    borderRadius: Radius.large,
    padding: 16,
    marginTop: 18,
  },

  modalPayment: {
    fontSize: 25,
    fontWeight: '800',
    color: QuickFixColors.primary,
    marginTop: 5,
  },

  modalActions: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 22,
  },

  modalDeclineButton: {
    flex: 1,
    padding: 15,
    alignItems: 'center',
    borderRadius: Radius.medium,
    borderWidth: 1,
    borderColor: QuickFixColors.border,
  },

  modalDeclineText: {
    color: QuickFixColors.textSecondary,
    fontWeight: '700',
  },

  modalAcceptButton: {
    flex: 1,
    padding: 15,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: Radius.medium,
    backgroundColor: QuickFixColors.primary,
  },

  modalAcceptText: {
    color: QuickFixColors.white,
    fontWeight: '700',
  },
});
