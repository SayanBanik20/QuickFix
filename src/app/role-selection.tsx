
import React, { useState } from 'react';
import {
  View,
  Text,
  Pressable,
  StyleSheet,
  SafeAreaView,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';

import {
  QuickFixColors,
  Radius,
  Typography,
  Shadows,
} from '@/constants/theme';

import { saveUserRole, UserRole } from '@/utils/roleStorage';

export default function RoleSelectionScreen() {
  const router = useRouter();
  const [loadingRole, setLoadingRole] = useState<UserRole | null>(null);

  const handleRoleSelection = async (role: UserRole) => {
    try {
      setLoadingRole(role);

      await saveUserRole(role);

      if (role === 'customer') {
        router.replace('/(tabs)' as any);
      } else {
        router.replace('/(worker)' as any);
      }
    } catch (error) {
      console.error('Failed to save user role:', error);
      setLoadingRole(null);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <View style={styles.logoContainer}>
          <Ionicons
            name="home"
            size={36}
            color={QuickFixColors.white}
          />
        </View>

        <Text style={styles.brand}>QuickFix</Text>
        <Text style={styles.tagline}>
          Your home, in good hands.
        </Text>

        <View style={styles.headingContainer}>
          <Text style={styles.heading}>
            How would you like to use QuickFix?
          </Text>
          <Text style={styles.description}>
            Choose your role to get started.
          </Text>
        </View>

        <Pressable
          style={({ pressed }) => [
            styles.roleCard,
            pressed && styles.pressed,
          ]}
          onPress={() => handleRoleSelection('customer')}
          disabled={loadingRole !== null}
        >
          <View style={styles.customerIcon}>
            <Ionicons
              name="person-outline"
              size={28}
              color={QuickFixColors.primary}
            />
          </View>

          <View style={styles.roleText}>
            <Text style={styles.roleTitle}>I'm a Customer</Text>
            <Text style={styles.roleDescription}>
              Find trusted professionals for your home services.
            </Text>
          </View>

          {loadingRole === 'customer' ? (
            <ActivityIndicator color={QuickFixColors.primary} />
          ) : (
            <Ionicons
              name="chevron-forward"
              size={22}
              color={QuickFixColors.textSecondary}
            />
          )}
        </Pressable>

        <Pressable
          style={({ pressed }) => [
            styles.roleCard,
            styles.workerCard,
            pressed && styles.pressed,
          ]}
          onPress={() => handleRoleSelection('worker')}
          disabled={loadingRole !== null}
        >
          <View style={styles.workerIcon}>
            <Ionicons
              name="construct-outline"
              size={28}
              color={QuickFixColors.accent}
            />
          </View>

          <View style={styles.roleText}>
            <Text style={styles.roleTitle}>I'm a Worker</Text>
            <Text style={styles.roleDescription}>
              Manage service requests, jobs and earnings.
            </Text>
          </View>

          {loadingRole === 'worker' ? (
            <ActivityIndicator color={QuickFixColors.accent} />
          ) : (
            <Ionicons
              name="chevron-forward"
              size={22}
              color={QuickFixColors.textSecondary}
            />
          )}
        </Pressable>

        <View style={styles.footer}>
          <Ionicons
            name="shield-checkmark-outline"
            size={16}
            color={QuickFixColors.textMuted}
          />
          <Text style={styles.footerText}>
            Your trusted home service platform
          </Text>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: QuickFixColors.background,
  },

  container: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 24,
  },

  logoContainer: {
    width: 68,
    height: 68,
    borderRadius: 22,
    backgroundColor: QuickFixColors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
    marginBottom: 12,
  },

  brand: {
    fontSize: 30,
    fontWeight: '800',
    color: QuickFixColors.primary,
    textAlign: 'center',
  },

  tagline: {
    fontSize: Typography.body,
    color: QuickFixColors.textSecondary,
    textAlign: 'center',
    marginTop: 5,
  },

  headingContainer: {
    marginTop: 48,
    marginBottom: 22,
  },

  heading: {
    fontSize: 23,
    fontWeight: '700',
    color: QuickFixColors.text,
    textAlign: 'center',
  },

  description: {
    fontSize: Typography.body,
    color: QuickFixColors.textSecondary,
    textAlign: 'center',
    marginTop: 9,
  },

  roleCard: {
    backgroundColor: QuickFixColors.surface,
    borderRadius: Radius.large,
    borderWidth: 1,
    borderColor: QuickFixColors.border,
    padding: 18,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
    ...Shadows.small,
  },

  workerCard: {
    borderColor: QuickFixColors.accentLight,
  },

  customerIcon: {
    width: 52,
    height: 52,
    borderRadius: Radius.medium,
    backgroundColor: '#EAF2ED',
    alignItems: 'center',
    justifyContent: 'center',
  },

  workerIcon: {
    width: 52,
    height: 52,
    borderRadius: Radius.medium,
    backgroundColor: QuickFixColors.accentLight,
    alignItems: 'center',
    justifyContent: 'center',
  },

  roleText: {
    flex: 1,
    marginHorizontal: 14,
  },

  roleTitle: {
    fontSize: Typography.subtitle,
    fontWeight: '700',
    color: QuickFixColors.text,
  },

  roleDescription: {
    fontSize: Typography.caption,
    color: QuickFixColors.textSecondary,
    marginTop: 5,
    lineHeight: 18,
  },

  pressed: {
    opacity: 0.75,
  },

  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 32,
    gap: 7,
  },

  footerText: {
    fontSize: Typography.caption,
    color: QuickFixColors.textMuted,
  },
});
