
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  Modal,
  RefreshControl,
} from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

import {
  QuickFixColors,
  Radius,
} from '@/constants/theme';

import {
  getWorkerJobs,
  WorkerJob,
} from '@/utils/workerJobsStorage';

type Period = 'week' | 'month';

type EarningsJob = WorkerJob & {
  completedAt?: string;
};

const WORKER_SHARE = 0.9;
const COOP_SHARE = 0.1;

const formatCurrency = (amount: number) =>
  `₹${amount.toLocaleString('en-IN', {
    maximumFractionDigits: 2,
  })}`;

const getCompletionDate = (job: EarningsJob): Date | null => {
  if (!job.completedAt) return null;

  const date = new Date(job.completedAt);

  return Number.isNaN(date.getTime()) ? null : date;
};

const getPeriodStart = (period: Period) => {
  const now = new Date();

  if (period === 'month') {
    return new Date(now.getFullYear(), now.getMonth(), 1);
  }

  const start = new Date(now);
  const day = start.getDay();

  // Monday is the first day of the week.
  const difference = day === 0 ? 6 : day - 1;

  start.setDate(start.getDate() - difference);
  start.setHours(0, 0, 0, 0);

  return start;
};

const formatJobDate = (job: EarningsJob) => {
  const date = getCompletionDate(job);

  if (!date) {
    return 'Completion date not recorded';
  }

  return date.toLocaleString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
};

export default function WorkerEarningsScreen() {
  const [period, setPeriod] = useState<Period>('month');
  const [jobs, setJobs] = useState<EarningsJob[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedJob, setSelectedJob] = useState<EarningsJob | null>(null);
  const [welfareVisible, setWelfareVisible] = useState(false);
  const [historyVisible, setHistoryVisible] = useState(false);

  const loadEarnings = useCallback(async () => {
    try {
      const savedJobs = await getWorkerJobs();

      setJobs(savedJobs as EarningsJob[]);
    } catch (error) {
      console.error('Failed to load earnings:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadEarnings();
  }, [loadEarnings]);

  const onRefresh = () => {
    setRefreshing(true);
    loadEarnings();
  };

  // Only completed jobs are counted as earnings.
  const completedJobs = useMemo(
    () => jobs.filter((job) => job.status === 'completed'),
    [jobs]
  );

  const periodJobs = useMemo(() => {
    const start = getPeriodStart(period);
    const now = new Date();

    return completedJobs.filter((job) => {
      const date = getCompletionDate(job);

      return date !== null && date >= start && date <= now;
    });
  }, [completedJobs, period]);

  const totalEarnings = periodJobs.reduce(
    (total, job) => total + Number(job.estimatedPayment || 0),
    0
  );

  const workerShare = totalEarnings * WORKER_SHARE;
  const coopFund = totalEarnings * COOP_SHARE;

  const allTimeEarnings = completedJobs.reduce(
    (total, job) => total + Number(job.estimatedPayment || 0),
    0
  );

  const undatedJobs = completedJobs.filter(
    (job) => !getCompletionDate(job)
  ).length;

  const averageEarning =
    completedJobs.length > 0
      ? allTimeEarnings / completedJobs.length
      : 0;

  const openJobDetails = (job: EarningsJob) => {
    setSelectedJob(job);
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        contentContainerStyle={styles.container}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={QuickFixColors.primary}
          />
        }
      >
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.title}>Earnings</Text>
            <Text style={styles.subtitle}>
              Track your completed work
            </Text>
          </View>

          <Pressable
            style={styles.refreshButton}
            onPress={onRefresh}
          >
            <Ionicons
              name="refresh-outline"
              size={21}
              color={QuickFixColors.primary}
            />
          </Pressable>
        </View>

        {/* Period selector */}
        <View style={styles.periodContainer}>
          <Pressable
            onPress={() => setPeriod('week')}
            style={[
              styles.periodButton,
              period === 'week' && styles.activePeriod,
            ]}
          >
            <Text
              style={[
                styles.periodText,
                period === 'week' && styles.activePeriodText,
              ]}
            >
              This Week
            </Text>
          </Pressable>

          <Pressable
            onPress={() => setPeriod('month')}
            style={[
              styles.periodButton,
              period === 'month' && styles.activePeriod,
            ]}
          >
            <Text
              style={[
                styles.periodText,
                period === 'month' && styles.activePeriodText,
              ]}
            >
              This Month
            </Text>
          </Pressable>
        </View>

        {/* Main earnings card */}
        <View style={styles.earningsCard}>
          <View style={styles.earningsCardHeader}>
            <View>
              <Text style={styles.cardLabel}>
                Completed Job Value
              </Text>

              <Text style={styles.periodLabel}>
                {period === 'month' ? 'This Month' : 'This Week'}
              </Text>
            </View>

            <View style={styles.walletIcon}>
              <Ionicons
                name="wallet-outline"
                size={23}
                color="#FFFFFF"
              />
            </View>
          </View>

          <Text style={styles.totalAmount}>
            {formatCurrency(totalEarnings)}
          </Text>

          <Text style={styles.growthText}>
            {periodJobs.length} completed job
            {periodJobs.length === 1 ? '' : 's'} in this period
          </Text>

          <View style={styles.cardDivider} />

          <View style={styles.shareLabels}>
            <Text style={styles.shareLabel}>Your Share (90%)</Text>
            <Text style={styles.shareLabel}>Coop Fund (10%)</Text>
          </View>

          <View style={styles.progressBar}>
            <View style={styles.workerProgress} />
            <View style={styles.coopProgress} />
          </View>

          <View style={styles.shareAmounts}>
            <Text style={styles.workerAmount}>
              {formatCurrency(workerShare)}
            </Text>

            <Text style={styles.coopAmount}>
              {formatCurrency(coopFund)}
            </Text>
          </View>
        </View>

        {/* Statistics */}
        <Text style={styles.sectionHeading}>Your Overview</Text>

        <View style={styles.statsContainer}>
          <View style={styles.statCard}>
            <View style={styles.statIcon}>
              <Ionicons
                name="briefcase-outline"
                size={19}
                color="#287653"
              />
            </View>

            <Text style={styles.statValue}>
              {completedJobs.length}
            </Text>

            <Text style={styles.statLabel}>
              Completed Jobs
            </Text>
          </View>

          <View style={styles.statCard}>
            <View style={[styles.statIcon, { backgroundColor: '#FFF3E8' }]}>
              <Ionicons
                name="cash-outline"
                size={19}
                color="#C77D2B"
              />
            </View>

            <Text style={styles.statValue}>
              {formatCurrency(allTimeEarnings)}
            </Text>

            <Text style={styles.statLabel}>
              All-time Job Value
            </Text>
          </View>

          <View style={styles.statCard}>
            <View style={[styles.statIcon, { backgroundColor: '#EAF2FC' }]}>
              <Ionicons
                name="trending-up-outline"
                size={19}
                color="#3985D8"
              />
            </View>

            <Text style={styles.statValue}>
              {formatCurrency(averageEarning)}
            </Text>

            <Text style={styles.statLabel}>
              Average per Job
            </Text>
          </View>
        </View>

        {/* Earnings history */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionHeading}>
            Completed Jobs
          </Text>

          <Pressable onPress={() => setHistoryVisible(true)}>
            <Text style={styles.viewAllText}>View All</Text>
          </Pressable>
        </View>

        <View style={styles.payoutCard}>
          {loading ? (
            <Text style={styles.emptyText}>
              Loading earnings...
            </Text>
          ) : periodJobs.length === 0 ? (
            <View style={styles.emptyState}>
              <Ionicons
                name="receipt-outline"
                size={35}
                color="#A5ADA8"
              />

              <Text style={styles.emptyTitle}>
                No completed jobs yet
              </Text>

              <Text style={styles.emptyText}>
                Your completed jobs and earnings will appear here.
              </Text>
            </View>
          ) : (
            periodJobs.map((job, index) => (
              <Pressable
                key={job.id}
                style={[
                  styles.payoutRow,
                  index !== periodJobs.length - 1 && styles.rowDivider,
                ]}
                onPress={() => openJobDetails(job)}
              >
                <View style={styles.payoutIcon}>
                  <Ionicons
                    name="construct-outline"
                    size={20}
                    color="#287653"
                  />
                </View>

                <View style={styles.payoutInfo}>
                  <Text style={styles.payoutService}>
                    {job.serviceName}
                  </Text>

                  <Text style={styles.payoutDate}>
                    {formatJobDate(job)}
                  </Text>

                  <Text style={styles.completedLabel}>
                    <Ionicons name="checkmark-circle" size={11} />
                    {' '}Completed
                  </Text>
                </View>

                <View style={styles.amountContainer}>
                  <Text style={styles.payoutAmount}>
                    {formatCurrency(Number(job.estimatedPayment || 0))}
                  </Text>

                  <Ionicons
                    name="chevron-forward"
                    size={16}
                    color="#9AA39D"
                  />
                </View>
              </Pressable>
            ))
          )}
        </View>

        {undatedJobs > 0 && (
          <View style={styles.infoNote}>
            <Ionicons
              name="information-circle-outline"
              size={17}
              color="#A66A20"
            />

            <Text style={styles.infoNoteText}>
              {undatedJobs} completed job(s) have no completion date.
              Their value is included in all-time earnings, but not in
              weekly or monthly totals.
            </Text>
          </View>
        )}

        {/* Cooperative contribution */}
        <Pressable
          style={styles.welfareCard}
          onPress={() => setWelfareVisible(true)}
        >
          <View style={styles.welfareIcon}>
            <Ionicons
              name="shield-checkmark-outline"
              size={23}
              color={QuickFixColors.primary}
            />
          </View>

          <View style={styles.welfareInfo}>
            <Text style={styles.welfareTitle}>
              Cooperative Welfare Fund
            </Text>

            <Text style={styles.welfareText}>
              Your contribution: {formatCurrency(coopFund)}
            </Text>

            <Text style={styles.welfareSubtext}>
              Tap to understand how the fund works
            </Text>
          </View>

          <Ionicons
            name="chevron-forward"
            size={19}
            color={QuickFixColors.primary}
          />
        </Pressable>

        <Text style={styles.footerNote}>
          Earnings are calculated from completed job values.
          Actual payouts and payment status are not yet connected.
        </Text>
      </ScrollView>

      {/* Job details modal */}
      <Modal
        visible={selectedJob !== null}
        transparent
        animationType="slide"
        onRequestClose={() => setSelectedJob(null)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Job Details</Text>

              <Pressable onPress={() => setSelectedJob(null)}>
                <Ionicons
                  name="close-circle"
                  size={27}
                  color="#8B948E"
                />
              </Pressable>
            </View>

            {selectedJob && (
              <>
                <View style={styles.detailIcon}>
                  <Ionicons
                    name="construct-outline"
                    size={27}
                    color={QuickFixColors.primary}
                  />
                </View>

                <Text style={styles.detailService}>
                  {selectedJob.serviceName}
                </Text>

                <Text style={styles.detailStatus}>
                  Completed
                </Text>

                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Customer</Text>
                  <Text style={styles.detailValue}>
                    {selectedJob.customerName}
                  </Text>
                </View>

                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Location</Text>
                  <Text style={styles.detailValue}>
                    {selectedJob.location}
                  </Text>
                </View>

                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Completed on</Text>
                  <Text style={styles.detailValue}>
                    {formatJobDate(selectedJob)}
                  </Text>
                </View>

                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Job value</Text>
                  <Text style={styles.detailValue}>
                    {formatCurrency(Number(selectedJob.estimatedPayment || 0))}
                  </Text>
                </View>

                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Your 90% share</Text>
                  <Text style={styles.detailGreen}>
                    {formatCurrency(
                      Number(selectedJob.estimatedPayment || 0) * WORKER_SHARE
                    )}
                  </Text>
                </View>

                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Coop 10% share</Text>
                  <Text style={styles.detailValue}>
                    {formatCurrency(
                      Number(selectedJob.estimatedPayment || 0) * COOP_SHARE
                    )}
                  </Text>
                </View>

                <Text style={styles.modalFootnote}>
                  This is a calculated job value, not confirmation of
                  payment settlement.
                </Text>
              </>
            )}
          </View>
        </View>
      </Modal>

      {/* All jobs history modal */}
      <Modal
        visible={historyVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setHistoryVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalCard, styles.historyModal]}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Earnings History</Text>

              <Pressable onPress={() => setHistoryVisible(false)}>
                <Ionicons
                  name="close-circle"
                  size={27}
                  color="#8B948E"
                />
              </Pressable>
            </View>

            <Text style={styles.historySummary}>
              {completedJobs.length} completed jobs · {formatCurrency(allTimeEarnings)}
            </Text>

            <ScrollView showsVerticalScrollIndicator={false}>
              {completedJobs.length === 0 ? (
                <Text style={styles.emptyText}>
                  No completed jobs recorded yet.
                </Text>
              ) : (
                completedJobs.map((job) => (
                  <Pressable
                    key={job.id}
                    style={styles.historyRow}
                    onPress={() => {
                      setHistoryVisible(false);
                      setSelectedJob(job);
                    }}
                  >
                    <View style={styles.payoutIcon}>
                      <Ionicons
                        name="receipt-outline"
                        size={19}
                        color="#287653"
                      />
                    </View>

                    <View style={styles.payoutInfo}>
                      <Text style={styles.payoutService}>
                        {job.serviceName}
                      </Text>

                      <Text style={styles.payoutDate}>
                        {formatJobDate(job)}
                      </Text>
                    </View>

                    <Text style={styles.payoutAmount}>
                      {formatCurrency(Number(job.estimatedPayment || 0))}
                    </Text>
                  </Pressable>
                ))
              )}
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* Welfare information modal */}
      <Modal
        visible={welfareVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setWelfareVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Welfare Fund</Text>

              <Pressable onPress={() => setWelfareVisible(false)}>
                <Ionicons
                  name="close-circle"
                  size={27}
                  color="#8B948E"
                />
              </Pressable>
            </View>

            <View style={styles.detailIcon}>
              <Ionicons
                name="shield-checkmark-outline"
                size={29}
                color={QuickFixColors.primary}
              />
            </View>

            <Text style={styles.detailService}>
              Cooperative Contribution
            </Text>

            <Text style={styles.welfareAmount}>
              {formatCurrency(coopFund)}
            </Text>

            <Text style={styles.modalDescription}>
              Based on the current 10% demo contribution rule, this
              amount is allocated to the cooperative welfare fund
              from the selected period's completed job value.
            </Text>

            <View style={styles.benefitRow}>
              <Ionicons name="heart-outline" size={19} color="#287653" />
              <Text style={styles.benefitText}>
                Worker welfare and emergency support
              </Text>
            </View>

            <View style={styles.benefitRow}>
              <Ionicons name="school-outline" size={19} color="#287653" />
              <Text style={styles.benefitText}>
                Training and skill development
              </Text>
            </View>

            <View style={styles.benefitRow}>
              <Ionicons name="people-outline" size={19} color="#287653" />
              <Text style={styles.benefitText}>
                Cooperative member support
              </Text>
            </View>

            <Text style={styles.modalFootnote}>
              These are intended uses of the fund, not confirmation
              of active insurance or registered benefits.
            </Text>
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
    padding: 16,
    paddingBottom: 35,
  },

  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 17,
  },

  title: {
    fontSize: 24,
    fontWeight: '800',
    color: QuickFixColors.text,
  },

  subtitle: {
    color: QuickFixColors.textSecondary,
    fontSize: 11,
    marginTop: 4,
  },

  refreshButton: {
    width: 39,
    height: 39,
    borderRadius: 13,
    backgroundColor: '#EAF5EF',
    alignItems: 'center',
    justifyContent: 'center',
  },

  periodContainer: {
    flexDirection: 'row',
    backgroundColor: '#EEEEEA',
    borderRadius: Radius.medium,
    padding: 4,
    marginBottom: 16,
  },

  periodButton: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 10,
    borderRadius: 9,
  },

  activePeriod: {
    backgroundColor: QuickFixColors.primary,
  },

  periodText: {
    fontSize: 12,
    fontWeight: '600',
    color: QuickFixColors.textSecondary,
  },

  activePeriodText: {
    color: QuickFixColors.white,
  },

  earningsCard: {
    backgroundColor: '#206B4D',
    borderRadius: Radius.large,
    padding: 18,
    marginBottom: 22,
    elevation: 4,
  },

  earningsCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  cardLabel: {
    color: '#D7EADF',
    fontSize: 12,
    fontWeight: '600',
  },

  periodLabel: {
    color: '#B8D8C5',
    fontSize: 10,
    marginTop: 3,
  },

  walletIcon: {
    width: 39,
    height: 39,
    borderRadius: 12,
    backgroundColor: '#39815F',
    alignItems: 'center',
    justifyContent: 'center',
  },

  totalAmount: {
    color: QuickFixColors.white,
    fontSize: 31,
    fontWeight: '900',
    marginTop: 13,
  },

  growthText: {
    color: '#A8F0CE',
    fontSize: 11,
    fontWeight: '600',
    marginTop: 4,
    marginBottom: 17,
  },

  cardDivider: {
    height: 1,
    backgroundColor: '#5C9476',
    marginBottom: 13,
  },

  shareLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 7,
  },

  shareLabel: {
    color: QuickFixColors.white,
    fontSize: 10,
    fontWeight: '600',
  },

  progressBar: {
    flexDirection: 'row',
    height: 9,
    borderRadius: 5,
    overflow: 'hidden',
  },

  workerProgress: {
    flex: 9,
    backgroundColor: '#A5F0CE',
  },

  coopProgress: {
    flex: 1,
    backgroundColor: '#D58A37',
  },

  shareAmounts: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 7,
  },

  workerAmount: {
    color: '#A5F0CE',
    fontSize: 11,
    fontWeight: '800',
  },

  coopAmount: {
    color: '#FFD08D',
    fontSize: 11,
    fontWeight: '800',
  },

  sectionHeading: {
    fontSize: 15,
    fontWeight: '800',
    color: QuickFixColors.text,
    marginBottom: 12,
  },

  statsContainer: {
    flexDirection: 'row',
    gap: 9,
    marginBottom: 23,
  },

  statCard: {
    flex: 1,
    minHeight: 112,
    backgroundColor: QuickFixColors.surface,
    borderRadius: Radius.medium,
    padding: 11,
    elevation: 2,
  },

  statIcon: {
    width: 32,
    height: 32,
    borderRadius: 10,
    backgroundColor: '#EAF5EF',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },

  statValue: {
    fontSize: 13,
    fontWeight: '800',
    color: QuickFixColors.text,
  },

  statLabel: {
    fontSize: 9,
    color: QuickFixColors.textSecondary,
    marginTop: 4,
  },

  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  viewAllText: {
    color: QuickFixColors.primary,
    fontSize: 11,
    fontWeight: '800',
    marginBottom: 12,
  },

  payoutCard: {
    backgroundColor: QuickFixColors.surface,
    borderRadius: Radius.large,
    paddingHorizontal: 13,
    paddingVertical: 5,
    marginBottom: 12,
    elevation: 2,
  },

  payoutRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 13,
  },

  rowDivider: {
    borderBottomWidth: 1,
    borderBottomColor: '#EDF0ED',
  },

  payoutIcon: {
    width: 38,
    height: 38,
    borderRadius: 11,
    backgroundColor: '#EAF5EF',
    alignItems: 'center',
    justifyContent: 'center',
  },

  payoutInfo: {
    flex: 1,
    marginLeft: 10,
  },

  payoutService: {
    fontSize: 11,
    fontWeight: '700',
    color: QuickFixColors.text,
  },

  payoutDate: {
    fontSize: 9,
    color: QuickFixColors.textSecondary,
    marginTop: 4,
  },

  completedLabel: {
    fontSize: 9,
    color: QuickFixColors.primary,
    marginTop: 4,
    fontWeight: '700',
  },

  amountContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },

  payoutAmount: {
    fontSize: 11,
    fontWeight: '800',
    color: QuickFixColors.text,
  },

  emptyState: {
    alignItems: 'center',
    paddingVertical: 27,
    paddingHorizontal: 15,
  },

  emptyTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: QuickFixColors.text,
    marginTop: 10,
  },

  emptyText: {
    fontSize: 10,
    color: QuickFixColors.textSecondary,
    textAlign: 'center',
    lineHeight: 16,
    marginTop: 6,
  },

  infoNote: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 7,
    backgroundColor: '#FFF5E8',
    padding: 11,
    borderRadius: 11,
    marginBottom: 13,
  },

  infoNoteText: {
    flex: 1,
    fontSize: 10,
    lineHeight: 15,
    color: '#8A5C20',
  },

  welfareCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#EDF7F0',
    borderRadius: Radius.large,
    borderWidth: 1,
    borderColor: '#C5EBD2',
    padding: 14,
    gap: 11,
  },

  welfareIcon: {
    width: 39,
    height: 39,
    borderRadius: 12,
    backgroundColor: '#DCEFE2',
    alignItems: 'center',
    justifyContent: 'center',
  },

  welfareInfo: {
    flex: 1,
  },

  welfareTitle: {
    fontSize: 12,
    fontWeight: '800',
    color: QuickFixColors.text,
  },

  welfareText: {
    fontSize: 10,
    color: QuickFixColors.primary,
    marginTop: 4,
    fontWeight: '700',
  },

  welfareSubtext: {
    fontSize: 9,
    color: QuickFixColors.textSecondary,
    marginTop: 4,
  },

  footerNote: {
    fontSize: 9,
    color: QuickFixColors.textSecondary,
    textAlign: 'center',
    lineHeight: 14,
    marginTop: 15,
  },

  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'center',
    padding: 18,
  },

  modalCard: {
    backgroundColor: QuickFixColors.surface,
    borderRadius: 22,
    padding: 20,
    maxHeight: '85%',
  },

  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 17,
  },

  modalTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: QuickFixColors.text,
  },

  detailIcon: {
    width: 54,
    height: 54,
    borderRadius: 17,
    backgroundColor: '#EAF5EF',
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
    marginBottom: 10,
  },

  detailService: {
    fontSize: 17,
    fontWeight: '800',
    color: QuickFixColors.text,
    textAlign: 'center',
  },

  detailStatus: {
    alignSelf: 'center',
    color: QuickFixColors.primary,
    backgroundColor: '#EAF5EF',
    fontSize: 10,
    fontWeight: '700',
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 20,
    marginTop: 8,
    marginBottom: 17,
  },

  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingVertical: 11,
    borderBottomWidth: 1,
    borderBottomColor: '#EDF0ED',
    gap: 12,
  },

  detailLabel: {
    flex: 1,
    fontSize: 11,
    color: QuickFixColors.textSecondary,
  },

  detailValue: {
    flex: 1.2,
    textAlign: 'right',
    fontSize: 11,
    fontWeight: '700',
    color: QuickFixColors.text,
  },

  detailGreen: {
    flex: 1.2,
    textAlign: 'right',
    fontSize: 11,
    fontWeight: '800',
    color: QuickFixColors.primary,
  },

  modalFootnote: {
    fontSize: 9,
    lineHeight: 14,
    color: QuickFixColors.textSecondary,
    marginTop: 14,
    textAlign: 'center',
  },

  historyModal: {
    height: '75%',
  },

  historySummary: {
    fontSize: 11,
    color: QuickFixColors.textSecondary,
    marginBottom: 12,
  },

  historyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 13,
    borderBottomWidth: 1,
    borderBottomColor: '#EDF0ED',
  },

  welfareAmount: {
    fontSize: 25,
    fontWeight: '900',
    color: QuickFixColors.primary,
    textAlign: 'center',
    marginTop: 7,
    marginBottom: 13,
  },

  modalDescription: {
    fontSize: 11,
    lineHeight: 17,
    color: QuickFixColors.textSecondary,
    textAlign: 'center',
    marginBottom: 17,
  },

  benefitRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 9,
  },

  benefitText: {
    flex: 1,
    fontSize: 11,
    color: QuickFixColors.text,
  },
});
