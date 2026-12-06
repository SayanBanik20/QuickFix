
import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
} from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

import {
  QuickFixColors,
  Radius,
  Typography,
} from '@/constants/theme';

type Period = 'week' | 'month';

const payouts = [
  {
    service: 'Switch Replacement',
    date: 'Today, 10:30 AM',
    amount: 349,
    icon: 'flash-outline' as const,
    color: '#EAF5EF',
    iconColor: '#287653',
  },
  {
    service: 'Tap Repair',
    date: 'Yesterday, 3:00 PM',
    amount: 549,
    icon: 'water-outline' as const,
    color: '#EAF2FC',
    iconColor: '#3985D8',
  },
  {
    service: 'Deep Cleaning',
    date: '16 Sep, 11:00 AM',
    amount: 899,
    icon: 'home-outline' as const,
    color: '#F7ECFA',
    iconColor: '#A34BC1',
  },
  {
    service: 'Appliance Fix',
    date: '14 Sep, 2:15 PM',
    amount: 420,
    icon: 'construct-outline' as const,
    color: '#FFF3E8',
    iconColor: '#C77D2B',
  },
];

export default function WorkerEarningsScreen() {
  const [period, setPeriod] = useState<Period>('month');

  const totalEarnings = period === 'month' ? 18400 : 7200;
  const workerShare = totalEarnings * 0.9;
  const coopFund = totalEarnings * 0.1;

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        contentContainerStyle={styles.container}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>Earnings</Text>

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
        </View>

        {/* Total Earnings Card */}
        <View style={styles.earningsCard}>
          <Text style={styles.cardLabel}>
            Total Earnings {period === 'month' ? 'This Month' : 'This Week'}
          </Text>

          <Text style={styles.totalAmount}>
            ₹{totalEarnings.toLocaleString('en-IN')}
          </Text>

          <Text style={styles.growthText}>
            +12% vs last {period}
          </Text>

          <View style={styles.shareLabels}>
            <Text style={styles.shareLabel}>Your Share: 90%</Text>
            <Text style={styles.shareLabel}>Coop Fund: 10%</Text>
          </View>

          <View style={styles.progressBar}>
            <View style={styles.workerProgress} />
            <View style={styles.coopProgress} />
          </View>

          <View style={styles.shareAmounts}>
            <Text style={styles.workerAmount}>
              ₹{workerShare.toLocaleString('en-IN')}
            </Text>
            <Text style={styles.coopAmount}>
              ₹{coopFund.toLocaleString('en-IN')}
            </Text>
          </View>
        </View>

        {/* Recent Payouts */}
        <View style={styles.payoutCard}>
          <Text style={styles.sectionTitle}>Recent Payouts</Text>

          {payouts.map((item, index) => (
            <View
              key={index}
              style={styles.payoutRow}
            >
              <View
                style={[
                  styles.payoutIcon,
                  { backgroundColor: item.color },
                ]}
              >
                <Ionicons
                  name={item.icon}
                  size={20}
                  color={item.iconColor}
                />
              </View>

              <View style={styles.payoutInfo}>
                <Text style={styles.payoutService}>
                  {item.service}
                </Text>

                <Text style={styles.payoutDate}>
                  {item.date}
                </Text>
              </View>

              <Text style={styles.payoutAmount}>
                ₹{item.amount}
              </Text>

              <View style={styles.paidBadge}>
                <Text style={styles.paidText}>Paid</Text>
              </View>
            </View>
          ))}
        </View>

        {/* Welfare Benefits */}
        <View style={styles.welfareCard}>
          <Ionicons
            name="shield-checkmark-outline"
            size={22}
            color={QuickFixColors.primary}
          />

          <View style={styles.welfareInfo}>
            <Text style={styles.welfareTitle}>
              Welfare Benefits
            </Text>

            <Text style={styles.welfareText}>
              e-Shram Linked ✓ · Insurance Active
            </Text>

            <Text style={styles.welfareSubtext}>
              Your cooperative contribution funds this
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
    padding: 16,
    paddingBottom: 30,
  },

  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },

  title: {
    fontSize: 23,
    fontWeight: '800',
    color: QuickFixColors.text,
  },

  periodContainer: {
    flexDirection: 'row',
    backgroundColor: '#EEEEEA',
    borderRadius: Radius.medium,
    padding: 3,
  },

  periodButton: {
    paddingHorizontal: 11,
    paddingVertical: 8,
    borderRadius: 9,
  },

  activePeriod: {
    backgroundColor: QuickFixColors.primary,
  },

  periodText: {
    fontSize: 10,
    fontWeight: '600',
    color: QuickFixColors.textSecondary,
  },

  activePeriodText: {
    color: QuickFixColors.white,
  },

  earningsCard: {
    backgroundColor: '#206B4D',
    borderRadius: Radius.large,
    padding: 17,
    marginBottom: 14,
    elevation: 4,
  },

  cardLabel: {
    color: '#D7EADF',
    fontSize: 11,
    fontWeight: '500',
  },

  totalAmount: {
    color: QuickFixColors.white,
    fontSize: 29,
    fontWeight: '900',
    marginTop: 3,
  },

  growthText: {
    color: '#A8F0CE',
    fontSize: 10,
    fontWeight: '700',
    textAlign: 'center',
    marginTop: 2,
    marginBottom: 17,
  },

  shareLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 6,
  },

  shareLabel: {
    color: QuickFixColors.white,
    fontSize: 9,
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
    marginTop: 5,
  },

  workerAmount: {
    color: '#A5F0CE',
    fontSize: 9,
    fontWeight: '700',
  },

  coopAmount: {
    color: '#FFD08D',
    fontSize: 9,
    fontWeight: '700',
  },

  payoutCard: {
    backgroundColor: QuickFixColors.surface,
    borderRadius: Radius.large,
    padding: 14,
    marginBottom: 12,
    elevation: 2,
  },

  sectionTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: QuickFixColors.text,
    marginBottom: 12,
  },

  payoutRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 11,
  },

  payoutIcon: {
    width: 34,
    height: 34,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },

  payoutInfo: {
    flex: 1,
    marginLeft: 9,
  },

  payoutService: {
    fontSize: 11,
    fontWeight: '700',
    color: QuickFixColors.text,
  },

  payoutDate: {
    fontSize: 9,
    color: QuickFixColors.textSecondary,
    marginTop: 3,
  },

  payoutAmount: {
    fontSize: 12,
    fontWeight: '800',
    color: QuickFixColors.text,
    marginRight: 8,
  },

  paidBadge: {
    backgroundColor: '#EAF5EF',
    borderRadius: 10,
    paddingHorizontal: 7,
    paddingVertical: 4,
  },

  paidText: {
    fontSize: 9,
    fontWeight: '700',
    color: QuickFixColors.primary,
  },

  welfareCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#EDF7F0',
    borderRadius: Radius.large,
    borderWidth: 1,
    borderColor: '#C5EBD2',
    padding: 14,
    gap: 12,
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
  },

  welfareSubtext: {
    fontSize: 9,
    color: QuickFixColors.textSecondary,
    marginTop: 4,
  },
});
