export type LoginPayload = {
  email: string;
  password: string;
};

export type RegisterPayload = {
  email: string;
  password: string;
  firstName: string;
  lastName?: string;
  phoneNumber?: string;
};

export type User = {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  createdAt?: string;
  phoneNumber?: string | null;
  userCreatedDate?: string | null;
  signInMethod?: string | null;
};

export type BackendAuthResponse = {
  success?: boolean;
  Success?: boolean;
  message?: string | null;
  Message?: string | null;
  errorMessage?: string | null;
  errors?: Record<string, string | string[]>;
  token?: string | null;
  email?: string | null;
  isValid?: boolean;
  name?: string | null;
  role?: string | null;
  signInMethod?: string | null;
};
