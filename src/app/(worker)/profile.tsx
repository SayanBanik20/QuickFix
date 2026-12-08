
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useEffect, useState } from 'react';

import { QuickFixColors, Radius } from '@/constants/theme';
import LogoutButton from '@/components/LogoutButton';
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

  const initials = user?.name
    ? user.name.trim().split(/\s+/)
        .map((part) => part[0])
        .join('')
        .slice(0, 2)
        .toUpperCase()
    : 'W';

  if (loading) {
    return (
      <SafeAreaView style={styles.loadingContainer}>
        <ActivityIndicator
          size="large"
          color={QuickFixColors.primary}
        />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
      >
        {/* Profile Header */}
        <View style={styles.hero}>
          <View style={styles.avatarContainer}>
            <Text style={styles.avatarText}>{initials}</Text>
          </View>

          <Text style={styles.name}>
            {user?.name ?? 'Worker Name'}
          </Text>

          <Text style={styles.category}>
            {user?.category ?? 'Professional Worker'}
          </Text>

          <View style={styles.workerBadge}>
            <Text style={styles.workerBadgeText}>
              QuickFix Professional
            </Text>
          </View>
        </View>

        {/* Verification Status */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>
            Verification Status
          </Text>

          <View style={styles.statusBox}>
            <View style={styles.statusIcon}>
              <Text style={styles.statusIconText}>
                {user?.verificationStatus === 'approved' ? '✓' : '!'}
              </Text>
            </View>

            <View style={styles.statusContent}>
              <Text style={styles.statusTitle}>
                {user?.verificationStatus === 'approved'
                  ? 'Worker Verified'
                  : user?.verificationStatus === 'rejected'
                    ? 'Verification Rejected'
                    : 'Verification Pending'}
              </Text>

              <Text style={styles.statusSubtitle}>
                {user?.verificationStatus === 'approved'
                  ? 'Your account has been approved'
                  : user?.verificationStatus === 'rejected'
                    ? 'Please contact support'
                    : 'Your account is awaiting approval'}
              </Text>
            </View>
          </View>
        </View>

        {/* Skill Profile */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Skill Profile</Text>

          <View style={styles.detailRow}>
            <Text style={styles.label}>Trade</Text>
            <Text style={styles.value}>
              {user?.category || 'Not added yet'}
            </Text>
          </View>

          <View style={styles.separator} />

          <View style={styles.detailRow}>
            <Text style={styles.label}>Experience</Text>
            <Text style={styles.value}>
              {user?.experience
                ? `${user.experience} years`
                : 'Not added yet'}
            </Text>
          </View>

          <View style={styles.separator} />

          <View style={styles.detailRow}>
            <Text style={styles.label}>Service Address</Text>
            <Text style={styles.value}>
              {user?.address || 'Not added yet'}
            </Text>
          </View>
        </View>

        {/* Cooperative Membership */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>
            Cooperative Membership
          </Text>

          <View style={styles.membershipHeader}>
            <View style={styles.membershipIcon}>
              <Text style={styles.membershipIconText}>♙</Text>
            </View>

            <View style={styles.membershipInfo}>
              <Text style={styles.membershipName}>
                Cooperative Membership
              </Text>
              <Text style={styles.membershipSubtitle}>
                Professional membership details
              </Text>
            </View>
          </View>

          <View style={styles.membershipStatus}>
            <Text style={styles.membershipStatusText}>
              Not linked yet
            </Text>
          </View>

          <View style={styles.separator} />

          <View style={styles.infoBlock}>
            <Text style={styles.label}>Organization</Text>
            <Text style={styles.value}>Not provided</Text>
          </View>

          <View style={styles.separator} />

          <View style={styles.infoBlock}>
            <Text style={styles.label}>Member ID</Text>
            <Text style={styles.value}>Not available</Text>
          </View>
        </View>

        {/* Certifications & Documents */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>
            Certifications & Documents
          </Text>

          <View style={styles.documentEmpty}>
            <Text style={styles.documentIcon}>▤</Text>
            <Text style={styles.documentEmptyTitle}>
              No documents uploaded
            </Text>
            <Text style={styles.documentEmptySubtitle}>
              Your professional certificates and documents
              will appear here once uploaded and verified.
            </Text>
          </View>

          <View style={styles.separator} />

          <View style={styles.documentRow}>
            <View style={styles.documentInfo}>
              <Text style={styles.documentName}>
                Professional Certificates
              </Text>
              <Text style={styles.documentDescription}>
                Qualification and skill certificates
              </Text>
            </View>

            <Text style={styles.documentStatus}>
              Not uploaded
            </Text>
          </View>

          <View style={styles.separator} />

          <View style={styles.documentRow}>
            <View style={styles.documentInfo}>
              <Text style={styles.documentName}>
                Identity Documents
              </Text>
              <Text style={styles.documentDescription}>
                Identity verification documents
              </Text>
            </View>

            <Text style={styles.documentStatus}>
              Not uploaded
            </Text>
          </View>
        </View>

        {/* Account Information */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>
            Account Information
          </Text>

          <View style={styles.infoBlock}>
            <Text style={styles.label}>Email Address</Text>
            <Text style={styles.value}>
              {user?.email || 'Not available'}
            </Text>
          </View>

          <View style={styles.separator} />

          <View style={styles.infoBlock}>
            <Text style={styles.label}>Phone Number</Text>
            <Text style={styles.value}>
              {user?.phone || 'Not available'}
            </Text>
          </View>
        </View>

        {/* Logout */}
        <View style={styles.logoutContainer}>
          <LogoutButton />
          <Text style={styles.footerText}>
            QuickFix Worker Account
          </Text>
        </View>

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F4F6F3',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F4F6F3',
  },
  content: {
    paddingBottom: 30,
  },

  // Header
  hero: {
    backgroundColor: '#205B43',
    alignItems: 'center',
    paddingTop: 30,
    paddingBottom: 30,
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
  },
  avatarContainer: {
    width: 86,
    height: 86,
    borderRadius: 43,
    backgroundColor: '#E0F0E7',
    borderWidth: 3,
    borderColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 14,
  },
  avatarText: {
    fontSize: 29,
    fontWeight: '800',
    color: '#205B43',
  },
  name: {
    fontSize: 23,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  category: {
    fontSize: 14,
    fontWeight: '600',
    color: '#E8C27A',
    marginTop: 6,
  },
  workerBadge: {
    marginTop: 14,
    paddingHorizontal: 14,
    paddingVertical: 7,
    backgroundColor: '#FFFFFF20',
    borderRadius: Radius.round,
  },
  workerBadgeText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },

  // Common Cards
  card: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 16,
    marginTop: 15,
    padding: 18,
    borderRadius: 18,
    elevation: 2,
    shadowColor: '#000000',
    shadowOpacity: 0.05,
    shadowRadius: 7,
    shadowOffset: { width: 0, height: 3 },
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#263B30',
    marginBottom: 16,
  },
  separator: {
    height: 1,
    backgroundColor: '#EDF0ED',
  },

  // Verification
  statusBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#EAF6EF',
    borderColor: '#C8E9D4',
    borderWidth: 1,
    padding: 13,
    borderRadius: 13,
  },
  statusIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#205B43',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  statusIconText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '800',
  },
  statusContent: {
    flex: 1,
  },
  statusTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: '#205B43',
  },
  statusSubtitle: {
    fontSize: 11,
    color: '#688477',
    marginTop: 4,
  },

  // Details
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    gap: 12,
  },
  label: {
    fontSize: 13,
    color: '#858D87',
  },
  value: {
    fontSize: 14,
    fontWeight: '600',
    color: '#263B30',
    flexShrink: 1,
    textAlign: 'right',
    marginTop: 4,
  },
  infoBlock: {
    paddingVertical: 12,
  },

  // Membership
  membershipHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  membershipIcon: {
    width: 45,
    height: 45,
    borderRadius: 13,
    backgroundColor: '#EAF5EF',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  membershipIconText: {
    fontSize: 25,
    color: '#205B43',
  },
  membershipInfo: {
    flex: 1,
  },
  membershipName: {
    fontSize: 14,
    fontWeight: '800',
    color: '#263B30',
  },
  membershipSubtitle: {
    fontSize: 11,
    color: '#858D87',
    marginTop: 4,
  },
  membershipStatus: {
    alignSelf: 'flex-start',
    backgroundColor: '#FFF4DE',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 20,
    marginBottom: 15,
  },
  membershipStatusText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#946B24',
  },

  // Certifications
  documentEmpty: {
    backgroundColor: '#F4F8F5',
    borderRadius: 13,
    padding: 18,
    alignItems: 'center',
    marginBottom: 16,
  },
  documentIcon: {
    fontSize: 28,
    color: '#205B43',
    marginBottom: 9,
  },
  documentEmptyTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#385B48',
  },
  documentEmptySubtitle: {
    fontSize: 12,
    color: '#858D87',
    textAlign: 'center',
    lineHeight: 18,
    marginTop: 6,
  },
  documentRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 14,
    gap: 10,
  },
  documentInfo: {
    flex: 1,
  },
  documentName: {
    fontSize: 13,
    fontWeight: '700',
    color: '#263B30',
  },
  documentDescription: {
    fontSize: 11,
    color: '#858D87',
    marginTop: 4,
  },
  documentStatus: {
    fontSize: 11,
    fontWeight: '600',
    color: '#858D87',
  },

  // Logout
  logoutContainer: {
    marginHorizontal: 16,
    marginTop: 22,
    alignItems: 'center',
  },
  footerText: {
    fontSize: 11,
    color: '#9AA29C',
    marginTop: 13,
  },
});
