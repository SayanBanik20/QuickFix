
import { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  Pressable,
  StyleSheet,
  Alert,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { QuickFixColors, Radius } from '@/constants/theme';
import { loginWithPhone } from '@/utils/authStorage';
export default function VerifyOtpScreen() {
  const router = useRouter();

  const params = useLocalSearchParams<{
    phone: string;
    role: 'customer' | 'worker';
    flow?: 'registration';
    name?: string;
    email?: string;
    category?: string;
    experience?: string;
    address?: string;
  }>();

  const [otp, setOtp] = useState('');

  
const handleVerify = async () => {
  if (otp.length !== 6) {
    Alert.alert('Invalid OTP', 'Enter the 6-digit OTP.');
    return;
  }

  if (otp !== '123456') {
    Alert.alert('Incorrect OTP', 'For testing, use 123456.');
    return;
  }

  if (params.role === 'worker' && params.flow === 'registration') {
    Alert.alert(
      'Registration Successful',
      'Your worker account is awaiting approval.',
      [
        {
          text: 'Continue',
          onPress: () =>
            router.replace('/(auth)/worker-login' as any),
        },
      ]
    );
    return;
  }

  try {
    const user = await loginWithPhone(params.phone, params.role);

    if (user.role === 'customer') {
      Alert.alert(
        'OTP Verified',
        'You are now logged in successfully.',
        [
          {
            text: 'Continue',
            onPress: () => router.replace('/(tabs)' as any),
          },
        ]
      );
    } else {
      Alert.alert(
        'OTP Verified',
        'You are now logged in successfully.',
        [
          {
            text: 'Continue',
            onPress: () =>
              router.replace('/(worker)' as any),
          },
        ]
      );
    }
  } catch (error) {
    Alert.alert(
      'Login failed',
      error instanceof Error ? error.message : 'Account not found.'
    );
  }
};


  return (
    <View style={styles.container}>
      <Pressable onPress={() => router.back()}>
        <Text style={styles.back}>‹ Back</Text>
      </Pressable>

      <View style={styles.content}>
        <Text style={styles.icon}>✉</Text>

        <Text style={styles.title}>Verify your phone</Text>

        <Text style={styles.subtitle}>
          Enter the 6-digit verification code sent to
        </Text>

        <Text style={styles.phone}>
          {params.phone || 'Your phone number'}
        </Text>

        <TextInput
          style={styles.otpInput}
          placeholder="Enter OTP"
          keyboardType="number-pad"
          maxLength={6}
          value={otp}
          onChangeText={setOtp}
          textAlign="center"
        />

        <Text style={styles.hint}>
          Demo OTP: 123456
        </Text>

        <Pressable
          style={styles.button}
          onPress={handleVerify}
        >
          <Text style={styles.buttonText}>Verify OTP</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: QuickFixColors.background,
    padding: 24,
    paddingTop: 65,
  },
  back: {
    fontSize: 16,
    color: QuickFixColors.primary,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingBottom: 60,
  },
  icon: {
    fontSize: 48,
    marginBottom: 25,
  },
  title: {
    fontSize: 26,
    fontWeight: '800',
    color: QuickFixColors.text,
  },
  subtitle: {
    fontSize: 14,
    color: QuickFixColors.textSecondary,
    textAlign: 'center',
    marginTop: 12,
  },
  phone: {
    fontSize: 16,
    fontWeight: '700',
    color: QuickFixColors.primary,
    marginTop: 8,
    marginBottom: 30,
  },
  otpInput: {
    width: '100%',
    backgroundColor: QuickFixColors.surface,
    borderWidth: 1,
    borderColor: QuickFixColors.border,
    borderRadius: Radius.medium,
    padding: 18,
    fontSize: 24,
    letterSpacing: 12,
    fontWeight: '700',
  },
  hint: {
    color: QuickFixColors.textMuted,
    fontSize: 12,
    marginTop: 12,
  },
  button: {
    width: '100%',
    backgroundColor: QuickFixColors.primary,
    padding: 17,
    borderRadius: Radius.medium,
    alignItems: 'center',
    marginTop: 30,
  },
  buttonText: {
    color: QuickFixColors.white,
    fontSize: 16,
    fontWeight: '700',
  },
});
