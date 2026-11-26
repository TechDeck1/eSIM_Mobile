import { useState } from 'react';
import { login, logout, register } from '@/services/authService';
import type { LoginPayload, RegisterPayload, User } from '@/types/auth';

export function useAuth() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleLogin(payload: LoginPayload): Promise<User | null> {
    setLoading(true);
    setError(null);
    try {
      const user = await login(payload);
      return user;
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : (err as { message?: string })?.message ?? 'Login failed';
      setError(msg);
      return null;
    } finally {
      setLoading(false);
    }
  }

  async function handleRegister(payload: RegisterPayload): Promise<User | null> {
    setLoading(true);
    setError(null);
    try {
      const user = await register(payload);
      return user;
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : (err as { message?: string })?.message ?? 'Registration failed';
      setError(msg);
      return null;
    } finally {
      setLoading(false);
    }
  }

  async function handleLogout(): Promise<void> {
    await logout();
  }

  return { loading, error, handleLogin, handleRegister, handleLogout };
}
