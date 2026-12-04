import { get } from '@/api/request';
import { API_ENDPOINTS } from '@/config/api';
import type { User } from '@/types/auth';

export async function getProfile(email: string): Promise<User | null> {
  if (!email.trim()) return null;
  const response = await get<User | string>(API_ENDPOINTS.users.byEmail(email));
  if (typeof response.data === 'string') return null;
  return response.data;
}
