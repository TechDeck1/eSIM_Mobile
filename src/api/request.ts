import { apiClient } from './client';
import type { ApiResponse } from './types';

async function handleResponse<T>(response: Response): Promise<ApiResponse<T>> {
  const json = await response.json();
  if (!response.ok) {
    throw { message: json.message ?? 'Request failed', statusCode: response.status };
  }
  return json as ApiResponse<T>;
}

export async function get<T>(path: string, token?: string): Promise<ApiResponse<T>> {
  const response = await fetch(`${apiClient.baseUrl}${path}`, {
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
  const response = await fetch(`${apiClient.baseUrl}${path}`, {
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
  const response = await fetch(`${apiClient.baseUrl}${path}`, {
    method: 'PUT',
    headers: apiClient.getHeaders(token),
    body: JSON.stringify(body),
  });
  return handleResponse<T>(response);
}

export async function del<T>(path: string, token?: string): Promise<ApiResponse<T>> {
  const response = await fetch(`${apiClient.baseUrl}${path}`, {
    method: 'DELETE',
    headers: apiClient.getHeaders(token),
  });
  return handleResponse<T>(response);
}
