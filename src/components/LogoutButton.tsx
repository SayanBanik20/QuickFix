
import {
  Alert,
  Pressable,
  Text,
  StyleSheet,
} from 'react-native';
import { useRouter } from 'expo-router';

import { logoutUser } from '@/utils/authStorage';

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
              Alert.alert(
                'Error',
                'Unable to logout. Please try again.'
              );
            }
          },
        },
      ]
    );
  };

  return (
    <Pressable
      style={styles.button}
      onPress={handleLogout}
    >
      <Text style={styles.text}>Sign Out</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    width: '100%',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#D9534F',
    borderRadius: 14,
    paddingVertical: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: {
    color: '#D9534F',
    fontSize: 15,
    fontWeight: '800',
  },
});
