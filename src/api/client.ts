import { API_BASE_URL } from '@/config/api';

export const apiClient = {
  baseUrl: API_BASE_URL,

  getHeaders(token?: string): HeadersInit {
    return {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    };
  },
};
