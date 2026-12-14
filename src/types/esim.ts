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
  orderId?: number;
  orderNumber: string;
  orderDetailProductName?: string | null;
  orderDetailProductDescription?: string | null;
  orderDetailProductCode?: string | null;
  orderDetailStatus?: string | null;
  orderCreatedDate: string;
  iccidNumber?: string | null;
  dataQuotaMb?: number | null;
  validityDays?: number | null;
  countrySupported?: string | null;
  productPlanTypeUid?: string | null;
  planStatus?: 'INACTIVE' | 'ACTIVE' | 'EXPIRED';
  planNeverActivated?: boolean;
  planActivatedAt?: string | null;
  planExpirationAt?: string | null;
  dataQuotaBytes?: number | null;
  dataRemainingBytes?: number | null;
  dataUsedBytes?: number | null;
  topUpAvailable?: boolean;
};

export type ESimUsage = {
  uid?: string;
  iccid?: string;
  data_quota_bytes?: number;
  data_left_bytes?: number;
  data_used_bytes?: number;
  start_time?: string | null;
  end_time?: string | null;
  network_status?: string | null;
};
