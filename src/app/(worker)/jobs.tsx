
import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  Pressable,
  Alert,
} from 'react-native';

import { useFocusEffect } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';

import {
  QuickFixColors,
  Typography,
} from '@/constants/theme';

import {
  getWorkerJobs,
  saveWorkerJob,
  WorkerJob,
} from '@/utils/workerJobsStorage';

type EarningsJob = WorkerJob & {
  completedAt?: string;
};

export default function WorkerJobsScreen() {
  const [activeTab, setActiveTab] = useState<
    'accepted' | 'ongoing' | 'completed'
  >('accepted');

  const [jobs, setJobs] = useState<EarningsJob[]>([]);
  const [loading, setLoading] = useState(true);
  const [savingJobId, setSavingJobId] = useState<string | null>(null);

  const tabs = ['accepted', 'ongoing', 'completed'] as const;

  const loadJobs = async () => {
    try {
      const savedJobs = await getWorkerJobs();
      setJobs(savedJobs as EarningsJob[]);
    } catch (error) {
      console.error('Failed to load worker jobs:', error);
    } finally {
      setLoading(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadJobs();
    }, [])
  );

  const updateJobStatus = async (
    job: EarningsJob,
    newStatus: 'ongoing' | 'completed'
  ) => {
    try {
      setSavingJobId(job.id);

      const updatedJob: EarningsJob = {
        ...job,
        status: newStatus,
        ...(newStatus === 'completed'
          ? { completedAt: new Date().toISOString() }
          : {}),
      };

      await saveWorkerJob(updatedJob);

      setJobs((previousJobs) =>
        previousJobs.map((item) =>
          item.id === job.id ? updatedJob : item
        )
      );

      Alert.alert(
        'Success',
        newStatus === 'ongoing'
          ? 'Job started successfully.'
          : 'Job marked as completed successfully.'
      );
    } catch (error) {
      console.error('Failed to update job:', error);
      Alert.alert('Error', 'Could not update this job. Please try again.');
    } finally {
      setSavingJobId(null);
    }
  };

  const confirmCompletion = (job: EarningsJob) => {
    Alert.alert(
      'Complete Job',
      'Are you sure this service has been completed?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Yes, Complete',
          onPress: () => updateJobStatus(job, 'completed'),
        },
      ]
    );
  };

  const filteredJobs = jobs.filter(
    (job) => job.status === activeTab
  );

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.title}>My Jobs</Text>

        <Text style={styles.subtitle}>
          Manage your service requests and jobs.
        </Text>

        <View style={styles.tabContainer}>
          {tabs.map((tab) => (
            <Pressable
              key={tab}
              onPress={() => setActiveTab(tab)}
              style={[
                styles.tab,
                activeTab === tab && styles.activeTab,
              ]}
            >
              <Text
                style={[
                  styles.tabText,
                  activeTab === tab && styles.activeTabText,
                ]}
              >
                {tab.charAt(0).toUpperCase() + tab.slice(1)}
              </Text>
            </Pressable>
          ))}
        </View>

        {loading ? (
          <View style={styles.emptyContainer}>
            <ActivityIndicator
              size="large"
              color={QuickFixColors.primary}
            />
          </View>
        ) : filteredJobs.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyTitle}>
              No {activeTab} jobs yet
            </Text>

            <Text style={styles.emptySubtitle}>
              Your {activeTab} jobs will appear here.
            </Text>
          </View>
        ) : (
          <View style={styles.jobsContainer}>
            {filteredJobs.map((job) => {
              const isSaving = savingJobId === job.id;

              return (
                <View key={job.id} style={styles.jobCard}>
                  <View style={styles.jobHeader}>
                    <Text style={styles.jobTitle}>
                      {job.serviceName}
                    </Text>

                    <Text style={styles.status}>
                      {job.status.toUpperCase()}
                    </Text>
                  </View>

                  <Text style={styles.jobText}>
                    Customer: {job.customerName}
                  </Text>

                  <Text style={styles.jobText}>
                    Location: {job.location}
                  </Text>

                  <Text style={styles.jobText}>
                    Schedule: {job.scheduledTime}
                  </Text>

                  <Text style={styles.payment}>
                    ₹{job.estimatedPayment}
                  </Text>

                  {job.status === 'accepted' && (
                    <Pressable
                      style={[
                        styles.actionButton,
                        isSaving && styles.disabledButton,
                      ]}
                      disabled={isSaving}
                      onPress={() =>
                        updateJobStatus(job, 'ongoing')
                      }
                    >
                      {isSaving ? (
                        <ActivityIndicator color="#FFFFFF" />
                      ) : (
                        <Text style={styles.actionButtonText}>
                          Start Job
                        </Text>
                      )}
                    </Pressable>
                  )}

                  {job.status === 'ongoing' && (
                    <Pressable
                      style={[
                        styles.completeButton,
                        isSaving && styles.disabledButton,
                      ]}
                      disabled={isSaving}
                      onPress={() => confirmCompletion(job)}
                    >
                      {isSaving ? (
                        <ActivityIndicator color="#FFFFFF" />
                      ) : (
                        <Text style={styles.actionButtonText}>
                          Mark as Completed
                        </Text>
                      )}
                    </Pressable>
                  )}

                  {job.status === 'completed' && (
                    <View style={styles.completedInfo}>
                      <Text style={styles.completedText}>
                        ✓ Service Completed
                      </Text>

                      {job.completedAt && (
                        <Text style={styles.completedDate}>
                          {new Date(job.completedAt).toLocaleString()}
                        </Text>
                      )}
                    </View>
                  )}
                </View>
              );
            })}
          </View>
        )}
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
    flexGrow: 1,
  },

  title: {
    fontSize: 26,
    fontWeight: '800',
    color: QuickFixColors.text,
  },

  subtitle: {
    fontSize: Typography.body,
    color: QuickFixColors.textSecondary,
    marginTop: 6,
  },

  tabContainer: {
    flexDirection: 'row',
    marginTop: 25,
    backgroundColor: QuickFixColors.surface,
    borderRadius: 12,
    padding: 5,
  },

  tab: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 11,
    borderRadius: 9,
  },

  tabText: {
    fontSize: 12,
    fontWeight: '600',
    color: QuickFixColors.textSecondary,
  },

  activeTab: {
    backgroundColor: QuickFixColors.primary,
  },

  activeTabText: {
    color: QuickFixColors.white,
  },

  emptyContainer: {
    flex: 1,
    minHeight: 250,
    justifyContent: 'center',
    alignItems: 'center',
  },

  emptyTitle: {
    fontSize: Typography.subtitle,
    fontWeight: '700',
    color: QuickFixColors.text,
  },

  emptySubtitle: {
    fontSize: Typography.caption,
    color: QuickFixColors.textSecondary,
    marginTop: 8,
  },

  jobsContainer: {
    marginTop: 20,
    gap: 14,
  },

  jobCard: {
    backgroundColor: QuickFixColors.surface,
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: QuickFixColors.border,
  },

  jobHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 10,
  },

  jobTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: QuickFixColors.text,
    flex: 1,
  },

  jobText: {
    fontSize: Typography.body,
    color: QuickFixColors.textSecondary,
    marginBottom: 6,
  },

  payment: {
    fontSize: 18,
    fontWeight: '800',
    color: QuickFixColors.primary,
    marginTop: 8,
  },

  status: {
    fontSize: 10,
    fontWeight: '700',
    color: QuickFixColors.primary,
  },

  actionButton: {
    backgroundColor: QuickFixColors.primary,
    paddingVertical: 13,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 16,
  },

  completeButton: {
    backgroundColor: '#16834A',
    paddingVertical: 13,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 16,
  },

  disabledButton: {
    opacity: 0.6,
  },

  actionButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },

  completedInfo: {
    backgroundColor: '#E8F5EC',
    padding: 12,
    borderRadius: 10,
    marginTop: 14,
  },

  completedText: {
    color: '#16834A',
    fontWeight: '700',
    fontSize: 13,
  },

  completedDate: {
    color: '#52715D',
    fontSize: 11,
    marginTop: 5,
  },
});
