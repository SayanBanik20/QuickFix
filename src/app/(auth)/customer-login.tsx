
import { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  Pressable,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { QuickFixColors, Radius } from '@/constants/theme';
import { loginWithEmail } from '@/utils/authStorage';
export default function CustomerLoginScreen() {
  const router = useRouter();

  const [method, setMethod] = useState<'email' | 'phone'>('email');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');

  
const handleLogin = async () => {
  if (method === 'email') {
    if (!email.trim() || !password.trim()) {
      Alert.alert('Missing details', 'Enter your email and password.');
      return;
    }

    try {
      await loginWithEmail(
        email.trim(),
        password,
        'customer'
      );

      router.replace('/(tabs)' as any);
    } catch (error) {
      Alert.alert(
        'Login failed',
        error instanceof Error ? error.message : 'Invalid credentials.'
      );
    }

    return;
  }

  if (phone.trim().length !== 10) {
    Alert.alert('Invalid phone', 'Enter a valid 10-digit phone number.');
    return;
  }

  router.push({
    pathname: '/(auth)/verify-otp',
    params: { phone, role: 'customer' },
  } as any);
};


  return (
    <View style={styles.container}>
      <Pressable onPress={() => router.back()}>
        <Text style={styles.back}>‹ Back</Text>
      </Pressable>

      <Text style={styles.title}>Customer Login</Text>
      <Text style={styles.subtitle}>
        Sign in to book trusted home services.
      </Text>

      <View style={styles.switchRow}>
        <Pressable
          style={[styles.switchButton, method === 'email' && styles.activeSwitch]}
          onPress={() => setMethod('email')}
        >
          <Text style={[styles.switchText, method === 'email' && styles.activeText]}>
            Email
          </Text>
        </Pressable>

        <Pressable
          style={[styles.switchButton, method === 'phone' && styles.activeSwitch]}
          onPress={() => setMethod('phone')}
        >
          <Text style={[styles.switchText, method === 'phone' && styles.activeText]}>
            Phone
          </Text>
        </Pressable>
      </View>

      {method === 'email' ? (
        <>
          <Text style={styles.label}>Email address</Text>
          <TextInput
            style={styles.input}
            placeholder="Enter your email"
            keyboardType="email-address"
            autoCapitalize="none"
            value={email}
            onChangeText={setEmail}
          />

          <Text style={styles.label}>Password</Text>
          <TextInput
            style={styles.input}
            placeholder="Enter your password"
            secureTextEntry
            value={password}
            onChangeText={setPassword}
          />

          <Text style={styles.hint}>Demo password: 123456</Text>
        </>
      ) : (
        <>
          <Text style={styles.label}>Phone number</Text>
          <TextInput
            style={styles.input}
            placeholder="10-digit phone number"
            keyboardType="phone-pad"
            maxLength={10}
            value={phone}
            onChangeText={setPhone}
          />
          <Text style={styles.hint}>Demo OTP will be 123456.</Text>
        </>
      )}

      <Pressable style={styles.loginButton} onPress={handleLogin}>
        <Text style={styles.loginText}>
          {method === 'email' ? 'Login' : 'Continue'}
        </Text>
      </Pressable>

      <View style={styles.signupRow}>
        <Text style={styles.signupText}>New to QuickFix? </Text>
        <Pressable onPress={() => router.push('/(auth)/customer-signup' as any)}>
          <Text style={styles.signupLink}>Create account</Text>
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
    marginBottom: 35,
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    color: QuickFixColors.text,
  },
  subtitle: {
    fontSize: 14,
    color: QuickFixColors.textSecondary,
    marginTop: 8,
    marginBottom: 30,
  },
  switchRow: {
    flexDirection: 'row',
    backgroundColor: '#EAECE8',
    borderRadius: Radius.medium,
    padding: 4,
    marginBottom: 28,
  },
  switchButton: {
    flex: 1,
    padding: 13,
    alignItems: 'center',
    borderRadius: Radius.small,
  },
  activeSwitch: {
    backgroundColor: QuickFixColors.primary,
  },
  switchText: {
    color: QuickFixColors.textSecondary,
    fontWeight: '600',
  },
  activeText: {
    color: QuickFixColors.white,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: QuickFixColors.text,
    marginBottom: 8,
  },
  input: {
    backgroundColor: QuickFixColors.surface,
    borderWidth: 1,
    borderColor: QuickFixColors.border,
    borderRadius: Radius.medium,
    padding: 15,
    fontSize: 15,
    marginBottom: 20,
  },
  hint: {
    color: QuickFixColors.textMuted,
    fontSize: 12,
    marginTop: -12,
    marginBottom: 20,
  },
  loginButton: {
    backgroundColor: QuickFixColors.primary,
    padding: 17,
    borderRadius: Radius.medium,
    alignItems: 'center',
    marginTop: 10,
  },
  loginText: {
    color: QuickFixColors.white,
    fontSize: 16,
    fontWeight: '700',
  },
  signupRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 25,
  },
  signupText: {
    color: QuickFixColors.textSecondary,
  },
  signupLink: {
    color: QuickFixColors.primary,
    fontWeight: '700',
  },
});
