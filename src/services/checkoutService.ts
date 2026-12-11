import { get, post } from '@/api/request';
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
    iccid: null,
    confirmPlanReplacement: false,
  });
  const data = response.data as PaymentIntentResponse | null;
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
