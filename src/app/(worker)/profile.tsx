import {
  View,
  Text,
  StyleSheet,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { QuickFixColors, Radius } from '@/constants/theme';
import LogoutButton from '@/components/LogoutButton';
import { useEffect, useState } from 'react';
import { ActivityIndicator } from 'react-native';
import { getAuthUser, AuthUser } from '@/utils/authStorage';
export default function WorkerProfile() {
    const [user, setUser] = useState<AuthUser | null>(null);
const [loading, setLoading] = useState(true);

useEffect(() => {
  const loadProfile = async () => {
    try {
      const currentUser = await getAuthUser();
      setUser(currentUser);
    } catch (error) {
      console.error('Failed to load worker profile:', error);
    } finally {
      setLoading(false);
    }
  };

  loadProfile();
}, []);
  return (
    
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.heading}>My Profile</Text>
        <Text style={styles.subtitle}>
          Manage your professional account
        </Text>

        {loading ? (
  <ActivityIndicator
    size="large"
    color={QuickFixColors.primary}
  />
) : (
  <View style={styles.card}>
    <Text style={styles.name}>
      {user?.name ?? 'Worker Name'}
    </Text>

    <Text style={styles.detail}>
      {user?.email ?? 'No email available'}
    </Text>

    <Text style={styles.detail}>
      {user?.phone ?? 'No phone available'}
    </Text>

    <View style={styles.badge}>
      <Text style={styles.badgeText}>
        {user?.verificationStatus === 'approved'
          ? 'Verified'
          : user?.verificationStatus === 'rejected'
            ? 'Verification Rejected'
            : 'Verification Pending'}
      </Text>
    </View>
  </View>
)}

        <Text style={styles.sectionTitle}>Professional Details</Text>

        <View style={styles.card}>
  <Text style={styles.label}>Category</Text>
  <Text style={styles.value}>
    {user?.category || 'Not added yet'}
  </Text>

  <Text style={styles.label}>Experience</Text>
  <Text style={styles.value}>
    {user?.experience
      ? `${user.experience} years`
      : 'Not added yet'}
  </Text>

  <Text style={styles.label}>Address</Text>
  <Text style={styles.value}>
    {user?.address || 'Not added yet'}
  </Text>
</View>

        <LogoutButton />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: QuickFixColors.background,
  },
  content: {
    padding: 20,
    paddingBottom: 40,
  },
  heading: {
    fontSize: 27,
    fontWeight: '800',
    color: QuickFixColors.primary,
  },
  subtitle: {
    fontSize: 14,
    color: QuickFixColors.textSecondary,
    marginTop: 5,
    marginBottom: 22,
  },
  card: {
    backgroundColor: QuickFixColors.surface,
    padding: 20,
    borderRadius: Radius.large,
    marginBottom: 24,
  },
  name: {
    fontSize: 21,
    fontWeight: '800',
    color: QuickFixColors.text,
    marginBottom: 8,
  },
  detail: {
    fontSize: 14,
    color: QuickFixColors.textSecondary,
    marginTop: 5,
  },
  badge: {
    alignSelf: 'flex-start',
    backgroundColor: QuickFixColors.accentLight,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: Radius.round,
    marginTop: 15,
  },
  badgeText: {
    color: QuickFixColors.primaryDark,
    fontWeight: '700',
    fontSize: 12,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: QuickFixColors.primary,
    marginBottom: 12,
  },
  label: {
    fontSize: 12,
    color: QuickFixColors.textSecondary,
    marginTop: 12,
  },
  value: {
    fontSize: 15,
    fontWeight: '600',
    color: QuickFixColors.text,
    marginTop: 4,
  },
});