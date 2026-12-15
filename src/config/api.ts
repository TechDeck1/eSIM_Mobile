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
export const STRIPE_PUBLISHABLE_KEY = process.env.EXPO_PUBLIC_STRIPE_PUBLISHABLE_KEY?.trim() ?? '';
export const WEBSITE_URL = process.env.EXPO_PUBLIC_WEBSITE_URL ?? '';
export const SUPPORT_EMAIL = process.env.EXPO_PUBLIC_SUPPORT_EMAIL ?? 'support@esim.com';

const endpoint = (path: string) => `${API_BASE_URL}/${path.replace(/^\/+/, '')}`;

export const API_ENDPOINTS = {
  auth: {
    login: endpoint('auth/login'),
    register: endpoint('auth/registeruser'),
    googleSignIn: endpoint('auth/googleSignIn'),
    facebookSignIn: endpoint('auth/facebookSignIn'),
    changePassword: endpoint('auth/change-password'),
    validateToken: endpoint('auth/validate-token'),
    requestPasswordResetOtp: endpoint('auth/Mobile/Password/RequestOtp'),
    verifyPasswordResetOtp: endpoint('auth/Mobile/Password/VerifyOtp'),
    completePasswordReset: endpoint('auth/Mobile/Password/CompleteReset'),
    requestGuestOrderRegistrationOtp: endpoint('auth/Mobile/GuestOrder/Registration/RequestOtp'),
    verifyGuestOrderRegistrationOtp: endpoint('auth/Mobile/GuestOrder/Registration/VerifyOtp'),
    completeGuestOrderRegistration: endpoint('auth/Mobile/GuestOrder/Registration/Complete'),
  },
  countries: {
    list: endpoint('Country'),
    coverage: (countryName: string) =>
      endpoint(`Country/GetCoverageByCountryName/${encodeURIComponent(countryName)}`),
  },
  destinations: {
    search: (term: string) => `${endpoint('destination-search')}?q=${encodeURIComponent(term)}`,
  },
  products: {
    byCountry: endpoint('Products/GetProductByCountryName'),
    byId: (productId: string) => endpoint(`Products/${encodeURIComponent(productId)}`),
    mostPopular: endpoint('Products/MostPopularProducts'),
  },
  currencies: {
    supported: endpoint('Currency/Supported'),
  },
  checkout: {
    createPaymentIntent: endpoint('mobile-payment/Create'),
    validateGuestEmail: endpoint('Stripe/Guest/ValidateEmail'),
    createGuestCheckout: endpoint('Stripe/Guest/Checkout'),
    createGuestMobilePaymentIntent: endpoint('mobile-guest-payment/Create'),
    guestPaymentStatus: endpoint('mobile-guest-payment/Status'),
    paymentStatus: (paymentIntentId: string) => endpoint(`mobile-payment/${encodeURIComponent(paymentIntentId)}/Status`),
  },
  devices: {
    supported: endpoint('supported-devices'),
  },
  blogs: {
    page: (pageNumber = 1, pageSize = 9) =>
      `${endpoint('blogs/paginated')}?pageNumber=${pageNumber}&pageSize=${pageSize}`,
    byId: (id: number) => endpoint(`blogs/${id}`),
    image: (fileName: string) => endpoint(`blogs/images/${encodeURIComponent(fileName)}`),
  },
  esim: {
    plans: endpoint('esim/plans'),
    orders: endpoint('esim/orders'),
    myOrders: (email: string) => endpoint(`User/GetOrderByUserId/${encodeURIComponent(email)}`),
    usage: (planUid: string) => endpoint(`Plan/Usage/${encodeURIComponent(planUid)}`),
  },
  users: {
    byEmail: (email: string) => endpoint(`User/GetUser/${encodeURIComponent(email)}`),
    checkoutDetails: endpoint('User/CheckoutDetails'),
  },
  partner: {
    affiliate: endpoint('BecomeAPartner/affilatedPartner'),
  },
  contact: {
    submit: endpoint('ContactUs'),
  },
} as const;

