import { get, post } from '@/api/request';
import * as SecureStore from 'expo-secure-store';
import { API_ENDPOINTS, STRIPE_PUBLISHABLE_KEY } from '@/config/api';
import type { BillingAddress, CheckoutProfileDetails } from '@/types/checkout';
import type { CartItem } from '@/types/cart';

type PaymentIntentResponse = {
  paymentIntentClientSecret?: string;
  PaymentIntentClientSecret?: string;
  paymentIntentId?: string;
  PaymentIntentId?: string;
  publishableKey?: string;
  PublishableKey?: string;
};

export type MobileCheckoutDetails = { flow: 'paymentSheet'; clientSecret: string; paymentIntentId: string };
export type MobilePaymentStatus = { status: 'pending' | 'succeeded' | 'failed'; orderNumber?: string; planUid?: string; iccid?: string };
const GUEST_ATTEMPT_STORAGE_KEY = 'esim.mobile.guest-checkout-attempt';

function createAttemptId(): string {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (char) => {
    const random = Math.floor(Math.random() * 16);
    return (char === 'x' ? random : (random & 0x3) | 0x8).toString(16);
  });
}

async function getGuestAttemptId(fingerprint: string): Promise<string> {
  const saved = await SecureStore.getItemAsync(GUEST_ATTEMPT_STORAGE_KEY);
  if (saved) {
    try {
      const attempt = JSON.parse(saved) as { fingerprint?: string; attemptId?: string };
      if (attempt.fingerprint === fingerprint && attempt.attemptId) return attempt.attemptId;
    } catch {
      // Replace invalid stored retry data with a new attempt.
    }
  }
  const attemptId = createAttemptId();
  await SecureStore.setItemAsync(GUEST_ATTEMPT_STORAGE_KEY, JSON.stringify({ fingerprint, attemptId }));
  return attemptId;
}

export async function validateGuestCheckoutEmail(email: string): Promise<{ valid: boolean; message?: string }> {
  const response = await post<{ valid: boolean; message?: string }>(
    API_ENDPOINTS.checkout.validateGuestEmail,
    { email: email.trim().toLowerCase() },
    null,
  );
  return response.data;
}

export async function clearGuestCheckoutAttempt(): Promise<void> {
  await SecureStore.deleteItemAsync(GUEST_ATTEMPT_STORAGE_KEY);
}

function parseMobileCheckout(data: PaymentIntentResponse | null | undefined): MobileCheckoutDetails {
  const clientSecret = data?.paymentIntentClientSecret ?? data?.PaymentIntentClientSecret;
  const paymentIntentId = data?.paymentIntentId ?? data?.PaymentIntentId;
  const publishableKey = data?.publishableKey ?? data?.PublishableKey;
  if (!clientSecret || !paymentIntentId || !publishableKey) {
    throw new Error('The payment service did not return all details required for secure in-app checkout.');
  }
  if (publishableKey.trim() !== STRIPE_PUBLISHABLE_KEY) {
    throw new Error('The mobile Stripe publishable key does not match the payment server configuration.');
  }
  return { flow: 'paymentSheet', clientSecret, paymentIntentId };
}

export async function createGuestMobilePaymentIntent(product: CartItem, email: string): Promise<MobileCheckoutDetails> {
  if (!/^pk_(test|live)_/.test(STRIPE_PUBLISHABLE_KEY)) {
    throw new Error('Secure in-app payment is not configured. Set EXPO_PUBLIC_STRIPE_PUBLISHABLE_KEY and rebuild the app.');
  }
  const normalizedEmail = email.trim().toLowerCase();
  const payment = {
    currency: product.currency,
    amount: Number(product.price),
    stripeProductId: product.id,
    quantity: 1,
    paymentMethodTypes: ['card'],
    shippingAddressFirstname: null,
    shippingAddressLastname: null,
    shippingAddressEmail: normalizedEmail,
    shippingAddress1: null,
    shippingAddress2: null,
    shippingAddressCompany: null,
    shippingAddressCity: null,
    shippingAddressState: null,
    shippingAddressCountry: null,
    shippingAddressPostcode: null,
    billingAddressFirstname: null,
    billingAddressLastname: null,
    billingAddressEmail: normalizedEmail,
    billingAddress1: null,
    billingAddress2: null,
    billingAddressCompany: null,
    billingAddressCity: null,
    billingAddressState: null,
    billingAddressCountry: null,
    billingAddressPostcode: null,
    isOrderCreated: false,
    productPlanTypeUid: product.productPlanTypeUid ?? '',
    iccid: product.iccid ?? null,
    confirmPlanReplacement: product.confirmPlanReplacement ?? false,
  };
  const fingerprint = JSON.stringify({ email: normalizedEmail, payment });
  const attemptId = await getGuestAttemptId(fingerprint);
  const response = await post<PaymentIntentResponse>(
    API_ENDPOINTS.checkout.createGuestMobilePaymentIntent,
    { attemptId, payment },
    null,
  );
  return parseMobileCheckout(response.data);
}

export async function getGuestMobilePaymentStatus(
  paymentIntentId: string,
  email: string,
  clientSecret: string,
): Promise<MobilePaymentStatus> {
  const response = await post<MobilePaymentStatus>(API_ENDPOINTS.checkout.guestPaymentStatus, {
    paymentIntentId,
    email: email.trim().toLowerCase(),
    clientSecret,
  }, null);
  return response.data;
}

export async function getMobilePaymentStatus(paymentIntentId: string): Promise<MobilePaymentStatus> {
  const response = await get<MobilePaymentStatus>(API_ENDPOINTS.checkout.paymentStatus(paymentIntentId));
  return response.data;
}

export async function getCheckoutProfileDetails(): Promise<CheckoutProfileDetails | null> {
  const response = await get<CheckoutProfileDetails | string>(API_ENDPOINTS.users.checkoutDetails);
  return response.data && typeof response.data === 'object' ? response.data : null;
}

export async function createMobilePaymentIntent(
  product: CartItem,
  address: BillingAddress,
): Promise<MobileCheckoutDetails> {
  if (!/^pk_(test|live)_/.test(STRIPE_PUBLISHABLE_KEY)) {
    throw new Error('Secure in-app payment is not configured. Set EXPO_PUBLIC_STRIPE_PUBLISHABLE_KEY and rebuild the app.');
  }

  const productPlanTypeUid = String(product.productPlanTypeUid ?? '');
  const response = await post<PaymentIntentResponse>(API_ENDPOINTS.checkout.createPaymentIntent, {
    currency: product.currency,
    amount: Number(product.price),
    stripeProductId: product.id,
    quantity: 1,
    paymentMethodTypes: ['card'],
    shippingAddressFirstname: address.firstName,
    shippingAddressLastname: address.lastName,
    shippingAddressEmail: address.email,
    shippingAddress1: address.addressLine1,
    shippingAddress2: address.addressLine2,
    shippingAddressCompany: address.company,
    shippingAddressCity: address.city,
    shippingAddressState: address.state,
    shippingAddressCountry: address.country,
    shippingAddressPostcode: address.postalCode,
    billingAddressFirstname: address.firstName,
    billingAddressLastname: address.lastName,
    billingAddressEmail: address.email,
    billingAddress1: address.addressLine1,
    billingAddress2: address.addressLine2,
    billingAddressCompany: address.company,
    billingAddressCity: address.city,
    billingAddressState: address.state,
    billingAddressCountry: address.country,
    billingAddressPostcode: address.postalCode,
    isOrderCreated: false,
    productPlanTypeUid,
    iccid: product.iccid ?? null,
    confirmPlanReplacement: product.confirmPlanReplacement ?? false,
  });
  return parseMobileCheckout(response.data as PaymentIntentResponse | null);
}
