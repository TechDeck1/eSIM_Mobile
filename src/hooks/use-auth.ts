import { useState } from 'react';
import { useStore } from '@/store';
import type { LoginPayload, RegisterPayload, User } from '@/types/auth';

export function useAuth() {
  const { signIn, signInWithGoogle, signInWithFacebook, signUp } = useStore();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleLogin(payload: LoginPayload): Promise<User | null> {
    setLoading(true);
    setError(null);
    try {
      const user = await signIn(payload);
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
      const user = await signUp(payload);
      return user;
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : (err as { message?: string })?.message ?? 'Registration failed';
      setError(msg);
      return null;
    } finally {
      setLoading(false);
    }
  }

  async function handleGoogleLogin(): Promise<User | null> {
    setLoading(true);
    setError(null);
    try {
      return await signInWithGoogle();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Google sign-in failed. Please try again.';
      setError(msg);
      return null;
    } finally {
      setLoading(false);
    }
  }

  async function handleFacebookLogin(): Promise<User | null> {
    setLoading(true);
    setError(null);
    try {
      return await signInWithFacebook();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Facebook sign-in failed. Please try again.';
      setError(msg);
      return null;
    } finally {
      setLoading(false);
    }
  }

  return { loading, error, handleLogin, handleRegister, handleGoogleLogin, handleFacebookLogin };
}
