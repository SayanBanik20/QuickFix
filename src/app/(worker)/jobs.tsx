
import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
} from 'react-native';

import { useFocusEffect } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';

import {
  QuickFixColors,
  Typography,
} from '@/constants/theme';

import {
  getWorkerJobs,
  WorkerJob,
} from '@/utils/workerJobsStorage';

export default function WorkerJobsScreen() {
  const [activeTab, setActiveTab] = useState<
    'accepted' | 'ongoing' | 'completed'
  >('accepted');

  const [jobs, setJobs] = useState<WorkerJob[]>([]);
  const [loading, setLoading] = useState(true);

  const tabs = ['accepted', 'ongoing', 'completed'] as const;

  const loadJobs = async () => {
    try {
      const savedJobs = await getWorkerJobs();
      setJobs(savedJobs);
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
            <Text
              key={tab}
              onPress={() => setActiveTab(tab)}
              style={[
                styles.tab,
                activeTab === tab && styles.activeTab,
              ]}
            >
              {tab.charAt(0).toUpperCase() + tab.slice(1)}
            </Text>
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
            {filteredJobs.map((job) => (
              <View key={job.id} style={styles.jobCard}>
                <Text style={styles.jobTitle}>
                  {job.serviceName}
                </Text>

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

                <Text style={styles.status}>
                  {job.status.toUpperCase()}
                </Text>
              </View>
            ))}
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
    textAlign: 'center',
    paddingVertical: 11,
    borderRadius: 9,
    fontSize: 12,
    fontWeight: '600',
    color: QuickFixColors.textSecondary,
  },

  activeTab: {
    backgroundColor: QuickFixColors.primary,
    color: QuickFixColors.white,
    overflow: 'hidden',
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

  jobTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: QuickFixColors.text,
    marginBottom: 10,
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
    fontSize: 11,
    fontWeight: '700',
    color: QuickFixColors.primary,
    marginTop: 8,
  },
});
