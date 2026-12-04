import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';
import { STORAGE_KEYS } from '@/constants/storage';
import type { User } from '@/types/auth';

let webSession: { token: string; user: User } | null = null;
const sessionExpiredListeners = new Set<() => void>();

export async function getAuthToken(): Promise<string | null> {
  if (Platform.OS === 'web') return webSession?.token ?? null;
  return SecureStore.getItemAsync(STORAGE_KEYS.AUTH_TOKEN);
}

export async function getAuthUser(): Promise<User | null> {
  if (Platform.OS === 'web') return webSession?.user ?? null;
  const value = await SecureStore.getItemAsync(STORAGE_KEYS.USER);
  if (!value) return null;
  try {
    return JSON.parse(value) as User;
  } catch {
    await clearSession();
    return null;
  }
}

export async function setAuthSession(token: string, user: User): Promise<void> {
  if (Platform.OS === 'web') {
    webSession = { token, user };
    return;
  }

  try {
    await Promise.all([
      SecureStore.setItemAsync(STORAGE_KEYS.AUTH_TOKEN, token),
      SecureStore.setItemAsync(STORAGE_KEYS.USER, JSON.stringify(user)),
    ]);
  } catch (error) {
    await clearSession();
    throw error;
  }
}

export async function clearSession(): Promise<void> {
  if (Platform.OS === 'web') {
    webSession = null;
    for (const listener of sessionExpiredListeners) listener();
    return;
  }
  await Promise.all([
    SecureStore.deleteItemAsync(STORAGE_KEYS.AUTH_TOKEN),
    SecureStore.deleteItemAsync(STORAGE_KEYS.REFRESH_TOKEN),
    SecureStore.deleteItemAsync(STORAGE_KEYS.USER),
  ]);
  for (const listener of sessionExpiredListeners) listener();
}

export function subscribeToSessionExpiration(listener: () => void): () => void {
  sessionExpiredListeners.add(listener);
  return () => sessionExpiredListeners.delete(listener);
}
