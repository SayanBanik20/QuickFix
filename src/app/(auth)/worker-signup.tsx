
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
const SERVICE_CATEGORIES = [
  'Electrician',
  'Plumber',
  'AC Repair',
  'Cleaning',
  'Carpenter',
  'Painter',
  'Appliance Repair',
  'Other',
];

export default function WorkerSignupScreen() {
  const router = useRouter();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [category, setCategory] = useState('');
  const [experience, setExperience] = useState('');
  const [address, setAddress] = useState('');

  
const handleSignup = async () => {
  if (
    !name.trim() ||
    !email.trim() ||
    !phone.trim() ||
    !password ||
    !category ||
    !experience.trim() ||
    !address.trim()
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

  if (!/^\d+$/.test(experience.trim())) {
    Alert.alert('Invalid experience', 'Enter experience in whole years.');
    return;
  }

  try {
    await registerAccount({
      id: `worker-${Date.now()}`,
      name: name.trim(),
      email: email.trim().toLowerCase(),
      phone,
      password,
      role: 'worker',
      category,
      experience: experience.trim(),
      address: address.trim(),
      verificationStatus: 'pending',
    });

    router.push({
      pathname: '/(auth)/verify-otp',
      params: {
        phone,
        role: 'worker',
        flow: 'registration',
        name: name.trim(),
        email: email.trim().toLowerCase(),
        category,
        experience: experience.trim(),
        address: address.trim(),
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

      <Text style={styles.title}>Worker Registration</Text>
      <Text style={styles.subtitle}>
        Join QuickFix as a service professional.
      </Text>

      <Text style={styles.sectionTitle}>Personal Details</Text>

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

      <Text style={styles.sectionTitle}>Professional Details</Text>

      <Text style={styles.label}>Service category</Text>
      <View style={styles.categoryContainer}>
        {SERVICE_CATEGORIES.map((item) => (
          <Pressable
            key={item}
            style={[
              styles.categoryButton,
              category === item && styles.selectedCategory,
            ]}
            onPress={() => setCategory(item)}
          >
            <Text
              style={[
                styles.categoryText,
                category === item && styles.selectedCategoryText,
              ]}
            >
              {item}
            </Text>
          </Pressable>
        ))}
      </View>

      <Text style={styles.label}>Years of experience</Text>
      <TextInput
        style={styles.input}
        placeholder="e.g. 3"
        keyboardType="numeric"
        value={experience}
        onChangeText={setExperience}
      />

      <Text style={styles.label}>Residential address</Text>
      <TextInput
        style={[styles.input, styles.addressInput]}
        placeholder="Enter your full address"
        multiline
        value={address}
        onChangeText={setAddress}
      />

      <View style={styles.notice}>
        <Text style={styles.noticeTitle}>Verification Notice</Text>
        <Text style={styles.noticeText}>
          Worker accounts require verification before receiving jobs.
          Your registration is only a demo submission at this stage.
        </Text>
      </View>

      <Pressable style={styles.button} onPress={handleSignup}>
        <Text style={styles.buttonText}>Submit Registration</Text>
      </Pressable>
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
    paddingBottom: 45,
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
  sectionTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: QuickFixColors.primary,
    marginTop: 12,
    marginBottom: 18,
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
  categoryContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 9,
    marginBottom: 20,
  },
  categoryButton: {
    borderWidth: 1,
    borderColor: QuickFixColors.border,
    backgroundColor: QuickFixColors.surface,
    paddingHorizontal: 13,
    paddingVertical: 11,
    borderRadius: Radius.medium,
  },
  selectedCategory: {
    backgroundColor: QuickFixColors.primary,
    borderColor: QuickFixColors.primary,
  },
  categoryText: {
    fontSize: 13,
    color: QuickFixColors.text,
    fontWeight: '600',
  },
  selectedCategoryText: {
    color: QuickFixColors.white,
  },
  addressInput: {
    minHeight: 90,
    textAlignVertical: 'top',
  },
  notice: {
    backgroundColor: '#F8E9D5',
    padding: 16,
    borderRadius: Radius.medium,
    marginBottom: 22,
  },
  noticeTitle: {
    fontWeight: '800',
    color: QuickFixColors.text,
    marginBottom: 6,
  },
  noticeText: {
    color: QuickFixColors.textSecondary,
    fontSize: 13,
    lineHeight: 19,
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
});
