import { apiClient } from './client';
import { clearSession, getAuthToken } from './auth-session';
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
      : body.trim() || `The API returned an invalid JSON response (${response.status}).`;
    throw Object.assign(new Error(message), { statusCode: response.status });
  }

  if (!response.ok) {
    if (typeof json === 'string') {
      throw Object.assign(new Error(json), { statusCode: response.status });
    }
    const payload = json as {
      message?: string;
      Message?: string;
      errorMessage?: string;
      detail?: string;
      title?: string;
      errors?: Record<string, string | string[]>;
      Errors?: string[] | string;
      error?: string;
    } | null;
    const validationErrors = payload?.errors ?? payload?.Errors;
    const validationMessage = validationErrors
      ? (Array.isArray(validationErrors) ? validationErrors : Object.values(validationErrors))
          .flatMap((value) => Array.isArray(value) ? value : [value])
          .filter(Boolean)
          .join(' ')
      : null;
    if (response.status === 401) await clearSession();
    throw Object.assign(new Error(
      payload?.message ?? payload?.Message ?? payload?.errorMessage ?? payload?.detail ??
        validationMessage ?? payload?.error ?? payload?.title ?? 'Request failed',
    ), {
      statusCode: response.status,
    });
  }
  if (json && typeof json === 'object' && 'data' in json) return json as ApiResponse<T>;
  const payload = json as { success?: boolean; Success?: boolean; message?: string; Message?: string } | null;
  return {
    data: json as T,
    success: payload?.success ?? payload?.Success ?? true,
    message: payload?.message ?? payload?.Message,
  };
}

export async function get<T>(path: string, token?: string | null): Promise<ApiResponse<T>> {
  const authToken = token === undefined ? await getAuthToken() : token;
  const response = await fetch(path.startsWith('http') ? path : `${apiClient.baseUrl}${path}`, {
    method: 'GET',
    headers: apiClient.getHeaders(authToken ?? undefined),
  });
  return handleResponse<T>(response);
}

export async function post<T>(
  path: string,
  body: unknown,
  token?: string | null,
): Promise<ApiResponse<T>> {
  const authToken = token === undefined ? await getAuthToken() : token;
  const response = await fetch(path.startsWith('http') ? path : `${apiClient.baseUrl}${path}`, {
    method: 'POST',
    headers: apiClient.getHeaders(authToken ?? undefined),
    body: JSON.stringify(body),
  });
  return handleResponse<T>(response);
}

export async function put<T>(
  path: string,
  body: unknown,
  token?: string | null,
): Promise<ApiResponse<T>> {
  const authToken = token === undefined ? await getAuthToken() : token;
  const response = await fetch(path.startsWith('http') ? path : `${apiClient.baseUrl}${path}`, {
    method: 'PUT',
    headers: apiClient.getHeaders(authToken ?? undefined),
    body: JSON.stringify(body),
  });
  return handleResponse<T>(response);
}

export async function del<T>(path: string, token?: string | null): Promise<ApiResponse<T>> {
  const authToken = token === undefined ? await getAuthToken() : token;
  const response = await fetch(path.startsWith('http') ? path : `${apiClient.baseUrl}${path}`, {
    method: 'DELETE',
    headers: apiClient.getHeaders(authToken ?? undefined),
  });
  return handleResponse<T>(response);
}
