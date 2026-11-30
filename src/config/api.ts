import Constants from 'expo-constants';

/** Backend origin. Set EXPO_PUBLIC_API_URL to the host, with or without a trailing /api. */
export const BACKEND_URL = (
  process.env.EXPO_PUBLIC_API_URL?.trim() ||
  Constants.expoConfig?.extra?.apiUrl ||
  'https://www.esimify.me'
)
  .replace(/\/+$/, '')
  .replace(/\/api$/i, '');
export const BASE_URL = BACKEND_URL;

export const API_BASE_URL = `${BACKEND_URL}/api`;
/** Kept as an alias for existing imports. */
export const API_URL = API_BASE_URL;

const endpoint = (path: string) => `${API_BASE_URL}/${path.replace(/^\/+/, '')}`;

export const API_ENDPOINTS = {
  auth: {
    login: endpoint('auth/login'),
    register: endpoint('auth/register'),
  },
  countries: {
    list: endpoint('Country'),
    search: (term: string) => endpoint(`Country/${encodeURIComponent(term)}`),
    coverage: (countryName: string) =>
      endpoint(`Country/GetCoverageByCountryName/${encodeURIComponent(countryName)}`),
  },
  products: {
    byCountry: endpoint('Products/GetProductByCountryName'),
  },
  esim: {
    plans: endpoint('esim/plans'),
    orders: endpoint('esim/orders'),
    myOrders: endpoint('esim/orders/me'),
    usage: (orderId: string) => endpoint(`esim/orders/${encodeURIComponent(orderId)}/usage`),
  },
  users: {
    me: endpoint('users/me'),
  },
  contact: {
    submit: endpoint('ContactUs'),
  },
} as const;

export const WEBSITE_URL = process.env.EXPO_PUBLIC_WEBSITE_URL ?? '';
export const SUPPORT_EMAIL = process.env.EXPO_PUBLIC_SUPPORT_EMAIL ?? 'support@esim.com';
