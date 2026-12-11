export const AUTH_ERRORS = {
  INVALID_CREDENTIALS: 'Invalid email or password.',
  SESSION_EXPIRED: 'Your session has expired. Please log in again.',
  UNAUTHORIZED: 'You are not authorized to perform this action.',
} as const;

export const SIGN_IN_METHODS = {
  GOOGLE: 'Google',
  FACEBOOK: 'Facebook',
  MANUAL: 'Manual',
} as const;
