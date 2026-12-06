
import { useEffect, useState } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { useRouter } from 'expo-router';

import { getAuthUser } from '@/utils/authStorage';
import { QuickFixColors } from '@/constants/theme';

export default function Index() {
  const router = useRouter();
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    const checkAuthentication = async () => {
      try {
        const user = await getAuthUser();

        if (!user) {
          router.replace('/(auth)' as any);
          return;
        }

        if (user.role === 'customer') {
          router.replace('/(tabs)' as any);
          return;
        }

        if (
          user.role === 'worker' &&
          user.verificationStatus === 'approved'
        ) {
          router.replace('/(worker)' as any);
          return;
        }

        // Pending workers must not enter the Worker dashboard.
        router.replace('/(auth)/worker-login' as any);
      } catch (error) {
        console.error('Authentication check failed:', error);
        router.replace('/(auth)' as any);
      } finally {
        setChecking(false);
      }
    };

    checkAuthentication();
  }, [router]);

  if (checking) {
    return (
      <View
        style={{
          flex: 1,
          justifyContent: 'center',
          alignItems: 'center',
          backgroundColor: QuickFixColors.background,
        }}
      >
        <ActivityIndicator
          size="large"
          color={QuickFixColors.primary}
        />
      </View>
    );
  }

  return null;
}
