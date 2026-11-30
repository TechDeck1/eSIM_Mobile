import { apiClient } from './client';
import type { ApiResponse } from './types';

async function handleResponse<T>(response: Response): Promise<ApiResponse<T>> {
  const body = await response.text();
  let json: unknown;

  try {
    json = body ? JSON.parse(body) : null;
  } catch {
    const isHtml = /^\s*</.test(body);
    const message = isHtml
      ? `The API returned an HTML page instead of JSON (${response.status}). Check EXPO_PUBLIC_API_URL and the API route.`
      : `The API returned an invalid JSON response (${response.status}).`;
    throw Object.assign(new Error(message), { statusCode: response.status });
  }

  if (!response.ok) {
    const payload = json as { message?: string } | null;
    throw Object.assign(new Error(payload?.message ?? 'Request failed'), {
      statusCode: response.status,
    });
  }
  return json as ApiResponse<T>;
}

export async function get<T>(path: string, token?: string): Promise<ApiResponse<T>> {
  const response = await fetch(path.startsWith('http') ? path : `${apiClient.baseUrl}${path}`, {
    method: 'GET',
    headers: apiClient.getHeaders(token),
  });
  return handleResponse<T>(response);
}

export async function post<T>(
  path: string,
  body: unknown,
  token?: string,
): Promise<ApiResponse<T>> {
  const response = await fetch(path.startsWith('http') ? path : `${apiClient.baseUrl}${path}`, {
    method: 'POST',
    headers: apiClient.getHeaders(token),
    body: JSON.stringify(body),
  });
  return handleResponse<T>(response);
}

export async function put<T>(
  path: string,
  body: unknown,
  token?: string,
): Promise<ApiResponse<T>> {
  const response = await fetch(path.startsWith('http') ? path : `${apiClient.baseUrl}${path}`, {
    method: 'PUT',
    headers: apiClient.getHeaders(token),
    body: JSON.stringify(body),
  });
  return handleResponse<T>(response);
}

export async function del<T>(path: string, token?: string): Promise<ApiResponse<T>> {
  const response = await fetch(path.startsWith('http') ? path : `${apiClient.baseUrl}${path}`, {
    method: 'DELETE',
    headers: apiClient.getHeaders(token),
  });
  return handleResponse<T>(response);
}
