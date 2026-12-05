
import AsyncStorage from '@react-native-async-storage/async-storage';

export type UserRole = 'customer' | 'worker';

const ROLE_STORAGE_KEY = '@quickfix_user_role';

export async function saveUserRole(role: UserRole): Promise<void> {
  await AsyncStorage.setItem(ROLE_STORAGE_KEY, role);
}

export async function getUserRole(): Promise<UserRole | null> {
  const role = await AsyncStorage.getItem(ROLE_STORAGE_KEY);

  if (role === 'customer' || role === 'worker') {
    return role;
  }

  return null;
}

export async function clearUserRole(): Promise<void> {
  await AsyncStorage.removeItem(ROLE_STORAGE_KEY);
}
