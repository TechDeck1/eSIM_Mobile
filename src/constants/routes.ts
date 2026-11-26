export const ROUTES = {
  INDEX: '/',
  WELCOME: '/welcome',
  // Auth
  LOGIN: '/(auth)/login',
  REGISTER: '/(auth)/register',
  FORGOT_PASSWORD: '/(auth)/forgot-password',
  VERIFY_EMAIL: '/verify-email',
  // Tabs
  HOME: '/(tabs)/home',
  ESIMS: '/(tabs)/esims',
  PROFILE: '/(tabs)/profile',
  // Other
  ABOUT: '/about',
  SUPPORT: '/support',
} as const;
