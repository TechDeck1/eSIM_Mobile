import { get, post } from '@/api/request';
import { API_ENDPOINTS } from '@/config/api';
import * as SecureStore from 'expo-secure-store';
import { clearGoogleAuth, getFirebaseGoogleToken } from './google-auth';
import { clearFacebookAuth, getFirebaseFacebookToken } from './facebook-auth';
import type { BackendAuthResponse, LoginPayload, RegisterPayload, User } from '@/types/auth';

const GUEST_REGISTRATION_DRAFT_KEY = 'esim.mobile.guest-registration-draft';

export async function requestGuestOrderRegistrationOtp(email: string): Promise<{ requiresVerification: boolean; requestedAt: number }> {
  const response = await post<{ requiresVerification?: boolean }>(
    API_ENDPOINTS.auth.requestGuestOrderRegistrationOtp,
    { email: email.trim().toLowerCase() },
    null,
  );
  return { requiresVerification: response.data?.requiresVerification === true, requestedAt: Date.now() };
}

export async function verifyGuestOrderRegistrationOtp(email: string, otp: string): Promise<{ registrationToken: string; expiresInSeconds: number }> {
  const response = await post<{ registrationToken?: string; expiresInSeconds?: number }>(
    API_ENDPOINTS.auth.verifyGuestOrderRegistrationOtp,
    { email: email.trim().toLowerCase(), otp },
    null,
  );
  if (!response.data?.registrationToken) throw new Error('The verification code could not be confirmed. Request a new code.');
  return { registrationToken: response.data.registrationToken, expiresInSeconds: response.data.expiresInSeconds ?? 300 };
}

export async function saveGuestOrderRegistrationDraft(payload: RegisterPayload): Promise<void> {
  await SecureStore.setItemAsync(GUEST_REGISTRATION_DRAFT_KEY, JSON.stringify(payload));
}

export async function clearGuestOrderRegistrationDraft(): Promise<void> {
  await SecureStore.deleteItemAsync(GUEST_REGISTRATION_DRAFT_KEY);
}

export async function completeGuestOrderRegistration(registrationToken: string): Promise<{ token: string; user: User }> {
  const serializedDraft = await SecureStore.getItemAsync(GUEST_REGISTRATION_DRAFT_KEY);
  if (!serializedDraft) throw new Error('Your registration details expired. Please start signup again.');
  const payload = JSON.parse(serializedDraft) as RegisterPayload;
  const email = payload.email.trim().toLowerCase();
  const response = await post<BackendAuthResponse>(API_ENDPOINTS.auth.completeGuestOrderRegistration, {
    firstName: payload.firstName.trim(),
    lastName: payload.lastName?.trim() ?? '',
    email,
    password: payload.password,
    role: 'User',
    registrationToken,
  }, null);
  const authResponse = response.data;
  if (!response.success || !isSuccessful(authResponse)) {
    throw new Error(backendMessage(authResponse) ?? 'Unable to create your account.');
  }
  if (!authResponse.token) throw new Error('The registration response did not include an access token.');
  const validatedUser = await validateToken(authResponse.token, email);
  await clearGuestOrderRegistrationDraft();
  return {
    token: authResponse.token,
    user: {
      ...validatedUser,
      firstName: validatedUser.firstName || payload.firstName.trim(),
      lastName: validatedUser.lastName || payload.lastName?.trim() || '',
    },
  };
}

function backendMessage(response: BackendAuthResponse): string | null {
  if (response.message ?? response.Message ?? response.errorMessage) {
    return response.message ?? response.Message ?? response.errorMessage ?? null;
  }
  if (response.errors) {
    return Object.values(response.errors)
      .flatMap((value) => Array.isArray(value) ? value : [value])
      .filter(Boolean)
      .join(' ');
  }
  return null;
}

function isSuccessful(response: BackendAuthResponse): boolean {
  return response.success ?? response.Success ?? false;
}

function userFromValidation(response: BackendAuthResponse, fallbackEmail: string): User {
  if (response.isValid !== true) {
    throw new Error(backendMessage(response) ?? 'Your sign-in session could not be validated.');
  }

  const email = response.email?.trim() || fallbackEmail;
  const nameParts = response.name?.trim().split(/\s+/) ?? [];
  return {
    id: email,
    email,
    firstName: nameParts[0] ?? '',
    lastName: nameParts.slice(1).join(' '),
    signInMethod: response.signInMethod,
  };
}

async function validateToken(token: string, email: string): Promise<User> {
  const response = await get<BackendAuthResponse>(API_ENDPOINTS.auth.validateToken, token);
  return userFromValidation(response.data, email);
}

export async function restoreUser(token: string, cachedUser: User | null): Promise<User> {
  const email = cachedUser?.email ?? '';
  const user = await validateToken(token, email);
  return {
    ...cachedUser,
    ...user,
    firstName: user.firstName || cachedUser?.firstName || '',
    lastName: user.lastName || cachedUser?.lastName || '',
  };
}

export async function login(payload: LoginPayload): Promise<{ token: string; user: User }> {
  const email = payload.email.trim().toLowerCase();
  const result = await post<BackendAuthResponse>(
    API_ENDPOINTS.auth.login,
    { email, password: payload.password, rememberMe: true },
    null,
  );
  const authResponse = result.data;

  if (!result.success || !isSuccessful(authResponse)) {
    throw new Error(backendMessage(authResponse) ?? 'Unable to sign in with those details.');
  }
  if (!authResponse.token) {
    throw new Error('The sign-in response did not include an access token.');
  }

  return { token: authResponse.token, user: await validateToken(authResponse.token, email) };
}

export async function register(
  payload: RegisterPayload,
): Promise<{ token: string; user: User }> {
  const email = payload.email.trim().toLowerCase();
  const result = await post<BackendAuthResponse>(
    API_ENDPOINTS.auth.register,
    {
      firstName: payload.firstName.trim(),
      lastName: payload.lastName?.trim() ?? '',
      email,
      password: payload.password,
      role: 'User',
      phoneNumber: payload.phoneNumber?.trim() ?? '',
    },
    null,
  );
  const authResponse = result.data;

  if (!result.success || !isSuccessful(authResponse)) {
    throw new Error(backendMessage(authResponse) ?? 'Unable to create your account.');
  }
  if (!authResponse.token) {
    throw new Error('The registration response did not include an access token.');
  }

  const validatedUser = await validateToken(authResponse.token, email);
  return {
    token: authResponse.token,
    user: {
      ...validatedUser,
      firstName: validatedUser.firstName || payload.firstName.trim(),
      lastName: validatedUser.lastName || payload.lastName?.trim() || '',
    },
  };
}

export async function googleLogin(): Promise<{ token: string; user: User } | null> {
  const firebaseToken = await getFirebaseGoogleToken();
  if (!firebaseToken) return null;

  try {
    const result = await post<BackendAuthResponse>(
      API_ENDPOINTS.auth.googleSignIn,
      { token: firebaseToken },
      null,
    );
    const authResponse = result.data;

    if (!result.success || !isSuccessful(authResponse)) {
      throw new Error(backendMessage(authResponse) ?? 'Unable to sign in with Google.');
    }
    if (!authResponse.token) {
      throw new Error('The Google sign-in response did not include an access token.');
    }

    const user = await validateToken(authResponse.token, authResponse.email ?? '');
    return { token: authResponse.token, user };
  } catch (error) {
    await clearGoogleAuth();
    throw error;
  }
}

export async function facebookLogin(): Promise<{ token: string; user: User } | null> {
  const firebaseToken = await getFirebaseFacebookToken();
  if (!firebaseToken) return null;

  try {
    const result = await post<BackendAuthResponse>(
      API_ENDPOINTS.auth.facebookSignIn,
      { token: firebaseToken },
      null,
    );
    const authResponse = result.data;

    if (!result.success || !isSuccessful(authResponse)) {
      throw new Error(backendMessage(authResponse) ?? 'Unable to sign in with Facebook.');
    }
    if (!authResponse.token) {
      throw new Error('The Facebook sign-in response did not include an access token.');
    }

    const user = await validateToken(authResponse.token, authResponse.email ?? '');
    return { token: authResponse.token, user };
  } catch (error) {
    await clearFacebookAuth();
    throw error;
  }
}

export async function changePassword(
  newPassword: string,
  confirmPassword: string,
): Promise<string> {
  const result = await post<BackendAuthResponse>(
    API_ENDPOINTS.auth.changePassword,
    { newPassword, confirmPassword },
  );
  const response = result.data;
  if (!(response.success ?? response.Success ?? result.success)) {
    throw new Error(backendMessage(response) ?? 'Unable to change your password.');
  }
  return backendMessage(response) ?? 'Password changed successfully.';
}

export async function requestPasswordResetOtp(email: string): Promise<number> {
  await post(API_ENDPOINTS.auth.requestPasswordResetOtp, { email: email.trim().toLowerCase() }, null);
  return Date.now();
}

export async function verifyPasswordResetOtp(email: string, otp: string): Promise<{ resetToken: string; expiresInSeconds: number }> {
  const result = await post<{ resetToken?: string; expiresInSeconds?: number }>(
    API_ENDPOINTS.auth.verifyPasswordResetOtp,
    { email: email.trim().toLowerCase(), otp },
    null,
  );
  if (!result.data?.resetToken) throw new Error('The verification code could not be confirmed. Request a new code.');
  return { resetToken: result.data.resetToken, expiresInSeconds: result.data.expiresInSeconds ?? 300 };
}

export async function completePasswordReset(
  email: string,
  resetToken: string,
  newPassword: string,
  confirmPassword: string,
): Promise<void> {
  await post(API_ENDPOINTS.auth.completePasswordReset, {
    email: email.trim().toLowerCase(),
    resetToken,
    newPassword,
    confirmPassword,
  }, null);
}
