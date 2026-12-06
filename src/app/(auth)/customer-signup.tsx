
import { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  Pressable,
  StyleSheet,
  Alert,
  ScrollView,
} from 'react-native';
import { useRouter } from 'expo-router';
import { QuickFixColors, Radius } from '@/constants/theme';
import { registerAccount } from '@/utils/authStorage';
export default function CustomerSignupScreen() {
  const router = useRouter();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  
const handleSignup = async () => {
  if (
    !name.trim() ||
    !email.trim() ||
    !phone.trim() ||
    !password ||
    !confirmPassword
  ) {
    Alert.alert('Missing details', 'Please fill in all fields.');
    return;
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    Alert.alert('Invalid email', 'Enter a valid email address.');
    return;
  }

  if (phone.length !== 10) {
    Alert.alert('Invalid phone', 'Enter a valid 10-digit phone number.');
    return;
  }

  if (password.length < 6) {
    Alert.alert('Weak password', 'Password must contain at least 6 characters.');
    return;
  }

  if (password !== confirmPassword) {
    Alert.alert('Password mismatch', 'Both passwords must match.');
    return;
  }

  try {
    await registerAccount({
      id: `customer-${Date.now()}`,
      name: name.trim(),
      email: email.trim().toLowerCase(),
      phone,
      password,
      role: 'customer',
    });

    router.push({
      pathname: '/(auth)/verify-otp',
      params: {
        phone,
        role: 'customer',
        name: name.trim(),
        email: email.trim().toLowerCase(),
      },
    } as any);
  } catch (error) {
    Alert.alert(
      'Registration failed',
      error instanceof Error ? error.message : 'Something went wrong.'
    );
  }
};


  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
    >
      <Pressable onPress={() => router.back()}>
        <Text style={styles.back}>‹ Back</Text>
      </Pressable>

      <Text style={styles.title}>Create Customer Account</Text>
      <Text style={styles.subtitle}>
        Join QuickFix and make home services easier.
      </Text>

      <Text style={styles.label}>Full name</Text>
      <TextInput
        style={styles.input}
        placeholder="Enter your full name"
        value={name}
        onChangeText={setName}
      />

      <Text style={styles.label}>Email address</Text>
      <TextInput
        style={styles.input}
        placeholder="Enter your email"
        keyboardType="email-address"
        autoCapitalize="none"
        value={email}
        onChangeText={setEmail}
      />

      <Text style={styles.label}>Phone number</Text>
      <TextInput
        style={styles.input}
        placeholder="10-digit phone number"
        keyboardType="phone-pad"
        maxLength={10}
        value={phone}
        onChangeText={setPhone}
      />

      <Text style={styles.label}>Password</Text>
      <TextInput
        style={styles.input}
        placeholder="Create a password"
        secureTextEntry
        value={password}
        onChangeText={setPassword}
      />

      <Text style={styles.label}>Confirm password</Text>
      <TextInput
        style={styles.input}
        placeholder="Re-enter your password"
        secureTextEntry
        value={confirmPassword}
        onChangeText={setConfirmPassword}
      />

      <Pressable style={styles.button} onPress={handleSignup}>
        <Text style={styles.buttonText}>Create Account</Text>
      </Pressable>

      <View style={styles.loginRow}>
        <Text style={styles.loginText}>Already have an account? </Text>
        <Pressable onPress={() => router.replace('/(auth)/customer-login' as any)}>
          <Text style={styles.loginLink}>Login</Text>
        </Pressable>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: QuickFixColors.background,
  },
  content: {
    padding: 24,
    paddingTop: 65,
    paddingBottom: 40,
  },
  back: {
    fontSize: 16,
    color: QuickFixColors.primary,
    marginBottom: 30,
  },
  title: {
    fontSize: 26,
    fontWeight: '800',
    color: QuickFixColors.text,
  },
  subtitle: {
    fontSize: 14,
    color: QuickFixColors.textSecondary,
    marginTop: 8,
    marginBottom: 28,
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
    marginBottom: 18,
  },
  button: {
    backgroundColor: QuickFixColors.primary,
    padding: 17,
    borderRadius: Radius.medium,
    alignItems: 'center',
    marginTop: 10,
  },
  buttonText: {
    color: QuickFixColors.white,
    fontSize: 16,
    fontWeight: '700',
  },
  loginRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 25,
  },
  loginText: {
    color: QuickFixColors.textSecondary,
  },
  loginLink: {
    color: QuickFixColors.primary,
    fontWeight: '700',
  },
});
