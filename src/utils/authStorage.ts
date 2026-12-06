
import AsyncStorage from '@react-native-async-storage/async-storage';

export type UserRole = 'customer' | 'worker';

export type AuthUser = {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: UserRole;
  category?: string;
  experience?: string;
  address?: string;
  verificationStatus?: 'pending' | 'approved' | 'rejected';
};

type DemoAccount = AuthUser & {
  password: string;
};

const ACCOUNTS_KEY = '@quickfix_demo_accounts';
const AUTH_USER_KEY = '@quickfix_auth_user';

async function getAccounts(): Promise<DemoAccount[]> {
  try {
    const data = await AsyncStorage.getItem(ACCOUNTS_KEY);
    return data ? JSON.parse(data) as DemoAccount[] : [];
  } catch (error) {
    console.error('Failed to load accounts:', error);
    return [];
  }
}

export async function approveWorkerForTesting(
  phone: string
): Promise<void> {
  const accounts = await getAccounts();

  // Remove spaces, +, hyphens and other non-digit characters.
  const normalizePhone = (value: string) =>
    value.replace(/\D/g, '').slice(-10);

  const enteredPhone = normalizePhone(phone);

  if (enteredPhone.length !== 10) {
    throw new Error('Enter a valid 10-digit phone number.');
  }

  const workerIndex = accounts.findIndex(
    (item) =>
      item.role === 'worker' &&
      normalizePhone(item.phone) === enteredPhone
  );

  if (workerIndex === -1) {
    throw new Error(
      'Worker account not found. Check the registered phone number.'
    );
  }

  accounts[workerIndex].verificationStatus = 'approved';
console.log(
  'APPROVED ACCOUNT:',
  JSON.stringify(accounts[workerIndex], null, 2)
);
  await AsyncStorage.setItem(
    ACCOUNTS_KEY,
    JSON.stringify(accounts)
  );
}

export async function registerAccount(
  account: DemoAccount
): Promise<void> {
  const accounts = await getAccounts();

  const duplicate = accounts.some(
    (item) =>
      item.role === account.role &&
      (item.email.toLowerCase() === account.email.toLowerCase() ||
        item.phone === account.phone)
  );

  if (duplicate) {
    throw new Error('An account with this email or phone already exists for this role.');
  }

  await AsyncStorage.setItem(
    ACCOUNTS_KEY,
    JSON.stringify([...accounts, account])
  );
}

export async function loginWithEmail(
  email: string,
  password: string,
  role: UserRole
): Promise<AuthUser> {
  const accounts = await getAccounts();
    console.log('LOGIN ATTEMPT:', {
  email,
  role,
  totalAccounts: accounts.length,
});

console.log(
  'WORKER ACCOUNTS:',
  accounts
    .filter((item) => item.role === 'worker')
    .map((item) => ({
      email: item.email,
      verificationStatus: item.verificationStatus,
    }))
);
  const account = accounts.find(
    (item) =>
      item.role === role &&
      item.email.toLowerCase() === email.toLowerCase() &&
      item.password === password
  );

  if (!account) {
    throw new Error('Invalid email or password.');
  }

  const { password: _, ...user } = account;
console.log('WORKER LOGIN DEBUG:', {
  email: user.email,
  role: user.role,
  verificationStatus: user.verificationStatus,
});
  if (
    role === 'worker' &&
    user.verificationStatus !== 'approved'
  ) {
    throw new Error(
      'Your worker account is awaiting approval.'
    );
  }

  await saveAuthUser(user);

  return user;
}


export async function loginWithPhone(
  phone: string,
  role: UserRole
): Promise<AuthUser> {
  const accounts = await getAccounts();

  const normalizePhone = (value: string) =>
    value.replace(/\D/g, '').slice(-10);

  const enteredPhone = normalizePhone(phone);

  const account = accounts.find(
    (item) =>
      item.role === role &&
      normalizePhone(item.phone) === enteredPhone
  );

  if (!account) {
    throw new Error('No account found with this phone number.');
  }

  const { password: _, ...user } = account;

  if (
    role === 'worker' &&
    user.verificationStatus !== 'approved'
  ) {
    throw new Error('Your worker account is awaiting approval.');
  }

  await saveAuthUser(user);

  return user;
}


export async function saveAuthUser(user: AuthUser): Promise<void> {
  await AsyncStorage.setItem(
    AUTH_USER_KEY,
    JSON.stringify(user)
  );
}

export async function getAuthUser(): Promise<AuthUser | null> {
  try {
    const data = await AsyncStorage.getItem(AUTH_USER_KEY);

    return data ? JSON.parse(data) as AuthUser : null;
  } catch (error) {
    console.error('Failed to load authenticated user:', error);
    return null;
  }
}

export async function logoutUser(): Promise<void> {
  await AsyncStorage.removeItem(AUTH_USER_KEY);
}
