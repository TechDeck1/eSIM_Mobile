import { post } from '@/api/request';
import { setAuthToken, setRefreshToken, clearSession } from '@/api/auth-session';
import type { LoginPayload, RegisterPayload, AuthTokens, User } from '@/types/auth';

export async function login(payload: LoginPayload): Promise<User> {
  const response = await post<{ tokens: AuthTokens; user: User }>('/auth/login', payload);
  await setAuthToken(response.data.tokens.accessToken);
  await setRefreshToken(response.data.tokens.refreshToken);
  return response.data.user;
}

export async function register(payload: RegisterPayload): Promise<User> {
  const response = await post<{ tokens: AuthTokens; user: User }>('/auth/register', payload);
  await setAuthToken(response.data.tokens.accessToken);
  await setRefreshToken(response.data.tokens.refreshToken);
  return response.data.user;
}

export async function logout(): Promise<void> {
  await clearSession();
}
