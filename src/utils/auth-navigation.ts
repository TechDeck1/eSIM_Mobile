import type { Href } from 'expo-router';

export const DEFAULT_AUTH_RETURN = '/welcome';

export function safeAuthReturnPath(value?: string | string[] | null): Href {
  const path = Array.isArray(value) ? value[0] : value;
  if (!path || !path.startsWith('/') || path.startsWith('//') || path.startsWith('/(auth)')) {
    return DEFAULT_AUTH_RETURN as Href;
  }
  return path as Href;
}

export function loginHref(returnTo: string): Href {
  return {
    pathname: '/(auth)/login',
    params: { returnTo: safeAuthReturnPath(returnTo) as string },
  };
}
