export type CartItem = {
  id: string;
  productPlanTypeUid?: string;
  countryName: string;
  name: string;
  description: string;
  price: number;
  currency: string;
  currencySymbol: string;
  quantity: 1;
  iccid?: string | null;
  confirmPlanReplacement?: boolean;
};
