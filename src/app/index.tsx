import { useEffect } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { useRouter } from 'expo-router';

import { getUserRole } from '@/utils/roleStorage';
import { QuickFixColors } from '@/constants/theme';

export default function Index() {
  const router = useRouter();

  useEffect(() => {
    const checkUserRole = async () => {
      try {
        const role = await getUserRole();

        if (role === 'customer') {
          router.replace('/(tabs)' as any);
        } else if (role === 'worker') {
          router.replace('/(worker)' as any);
        } else {
          router.replace('/role-selection' as any);
        }
      } catch (error) {
        console.error('Failed to load user role:', error);
        router.replace('/role-selection' as any);
      }
    };

    checkUserRole();
  }, [router]);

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