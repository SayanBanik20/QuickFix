import { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  Pressable,
  StyleSheet,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';

import { QuickFixColors, Radius } from '@/constants/theme';
import { approveWorkerForTesting } from '@/utils/authStorage';

export default function DeveloperApprovalScreen() {
  const router = useRouter();
  const [phone, setPhone] = useState('');

  const handleApproval = async () => {
    if (!phone.trim()) {
      Alert.alert('Missing information', 'Enter the worker phone number.');
      return;
    }

    try {
      await approveWorkerForTesting(phone.trim());

      Alert.alert(
        'Worker Approved',
        'This worker can now log in and access the dashboard.',
        [
          {
            text: 'Continue',
            onPress: () => router.replace('/(auth)/worker-login' as any),
          },
        ]
      );
    } catch (error) {
      Alert.alert(
        'Approval Failed',
        error instanceof Error ? error.message : 'Something went wrong.'
      );
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Developer Approval</Text>

      <Text style={styles.subtitle}>
        Temporary local testing tool. Enter the registered worker phone number.
      </Text>

      <TextInput
        style={styles.input}
        placeholder="Worker phone number"
        keyboardType="phone-pad"
        value={phone}
        onChangeText={setPhone}
      />

      <Pressable style={styles.button} onPress={handleApproval}>
        <Text style={styles.buttonText}>Approve Worker</Text>
      </Pressable>

      <Pressable onPress={() => router.back()}>
        <Text style={styles.back}>Go Back</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: QuickFixColors.background,
    justifyContent: 'center',
    padding: 24,
  },
  title: {
    fontSize: 26,
    fontWeight: '800',
    color: QuickFixColors.primary,
    marginBottom: 12,
  },
  subtitle: {
    fontSize: 14,
    color: QuickFixColors.textSecondary,
    lineHeight: 21,
    marginBottom: 25,
  },
  input: {
    backgroundColor: QuickFixColors.surface,
    borderWidth: 1,
    borderColor: QuickFixColors.border,
    borderRadius: Radius.medium,
    padding: 16,
    fontSize: 16,
    marginBottom: 18,
  },
  button: {
    backgroundColor: QuickFixColors.primary,
    padding: 17,
    borderRadius: Radius.medium,
    alignItems: 'center',
  },
  buttonText: {
    color: QuickFixColors.white,
    fontSize: 16,
    fontWeight: '700',
  },
  back: {
    textAlign: 'center',
    color: QuickFixColors.primary,
    marginTop: 22,
    fontWeight: '600',
  },
});