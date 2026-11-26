export type ESimPlan = {
  id: string;
  name: string;
  dataGB: number;
  validityDays: number;
  priceUsd: number;
  country: string;
  countryCode: string;
  operator: string;
};

export type ESimOrder = {
  id: string;
  planId: string;
  userId: string;
  status: 'pending' | 'active' | 'expired' | 'failed';
  iccid: string;
  activationCode: string;
  purchasedAt: string;
  expiresAt: string | null;
};

export type ESimUsage = {
  orderId: string;
  dataUsedMB: number;
  dataTotalMB: number;
  remainingMB: number;
};
