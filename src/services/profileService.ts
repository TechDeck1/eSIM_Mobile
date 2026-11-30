import { get, put } from '@/api/request';
import { getAuthToken } from '@/api/auth-session';
import { API_ENDPOINTS } from '@/config/api';
import type { User } from '@/types/auth';

export async function getProfile(): Promise<User> {
  const token = await getAuthToken();
  const response = await get<User>(API_ENDPOINTS.users.me, token ?? undefined);
  return response.data;
}

export async function updateProfile(data: Partial<Pick<User, 'firstName' | 'lastName'>>): Promise<User> {
  const token = await getAuthToken();
  const response = await put<User>(API_ENDPOINTS.users.me, data, token ?? undefined);
  return response.data;
}
