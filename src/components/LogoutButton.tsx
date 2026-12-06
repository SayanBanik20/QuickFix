
import { Alert, Pressable, Text, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';

import { logoutUser } from '@/utils/authStorage';
import { QuickFixColors, Radius } from '@/constants/theme';

export default function LogoutButton() {
  const router = useRouter();

  const handleLogout = () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to logout?',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Logout',
          style: 'destructive',
          onPress: async () => {
            try {
              await logoutUser();
              router.replace('/(auth)' as any);
            } catch (error) {
              Alert.alert('Error', 'Unable to logout. Please try again.');
            }
          },
        },
      ]
    );
  };

  return (
    <Pressable style={styles.button} onPress={handleLogout}>
      <Text style={styles.text}>Logout</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    backgroundColor: QuickFixColors.surface,
    borderWidth: 1,
    borderColor: QuickFixColors.error,
    borderRadius: Radius.medium,
    padding: 15,
    alignItems: 'center',
  },
  text: {
    color: QuickFixColors.error,
    fontSize: 15,
    fontWeight: '700',
  },
});
