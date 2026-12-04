export type BillingAddress = {
  email: string;
  firstName: string;
  lastName: string;
  company: string;
  addressLine1: string;
  addressLine2: string;
  city: string;
  state: string;
  country: string;
  postalCode: string;
};

export type SavedOrderAddress = {
  shippingAddressEmail?: string;
  shippingAddressFirstname?: string;
  shippingAddressLastname?: string;
  shippingAddressCompany?: string;
  shippingAddress1?: string;
  shippingAddress2?: string | null;
  shippingAddressCity?: string;
  shippingAddressState?: string;
  shippingAddressCountry?: string;
  shippingAddressPostCode?: string;
};
