
import { View, Text, StyleSheet, Pressable } from 'react-native';
import { useRouter } from 'expo-router';
import { QuickFixColors, Radius } from '@/constants/theme';

export default function AuthWelcomeScreen() {
  const router = useRouter();

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.logo}>QuickFix</Text>
        <Text style={styles.tagline}>
          Home services, made simple.
        </Text>
      </View>

      <View style={styles.content}>
        <Text style={styles.title}>Welcome to QuickFix</Text>
        <Text style={styles.subtitle}>
          How would you like to continue?
        </Text>

        <Pressable
          style={styles.button}
          onPress={() =>
            router.push('/(auth)/customer-login' as any)
          }
        >
          <Text style={styles.buttonTitle}>Continue as Customer</Text>
          <Text style={styles.buttonSubtitle}>
            Find trusted professionals for your home
          </Text>
        </Pressable>

        <Pressable
          style={styles.workerButton}
          onPress={() =>
            router.push('/(auth)/worker-login' as any)
          }
        >
          <Text style={styles.workerTitle}>Continue as Worker</Text>
          <Text style={styles.workerSubtitle}>
            Provide services and earn money
          </Text>
        </Pressable>
      </View>

      <Text style={styles.footer}>
        Your home service partner
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: QuickFixColors.background,
    padding: 24,
    justifyContent: 'space-between',
  },
  header: {
    marginTop: 75,
    alignItems: 'center',
  },
  logo: {
    fontSize: 36,
    fontWeight: '800',
    color: QuickFixColors.primary,
  },
  tagline: {
    fontSize: 14,
    color: QuickFixColors.textSecondary,
    marginTop: 8,
  },
  content: {
    marginBottom: 30,
  },
  title: {
    fontSize: 26,
    fontWeight: '800',
    color: QuickFixColors.text,
    marginBottom: 10,
  },
  subtitle: {
    fontSize: 15,
    color: QuickFixColors.textSecondary,
    marginBottom: 28,
  },
  button: {
    backgroundColor: QuickFixColors.primary,
    padding: 20,
    borderRadius: Radius.large,
    marginBottom: 16,
  },
  buttonTitle: {
    color: QuickFixColors.white,
    fontSize: 17,
    fontWeight: '700',
  },
  buttonSubtitle: {
    color: QuickFixColors.white,
    fontSize: 12,
    marginTop: 7,
  },
  workerButton: {
    backgroundColor: QuickFixColors.surface,
    borderWidth: 1,
    borderColor: QuickFixColors.primary,
    padding: 20,
    borderRadius: Radius.large,
  },
  workerTitle: {
    color: QuickFixColors.primary,
    fontSize: 17,
    fontWeight: '700',
  },
  workerSubtitle: {
    color: QuickFixColors.textSecondary,
    fontSize: 12,
    marginTop: 7,
  },
  footer: {
    textAlign: 'center',
    color: QuickFixColors.textMuted,
    fontSize: 12,
    marginBottom: 12,
  },
});
