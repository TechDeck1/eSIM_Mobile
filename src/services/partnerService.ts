import { post } from '@/api/request';
import { API_ENDPOINTS } from '@/config/api';
import type { AffiliatePartnerApplication } from '@/types/partner';

export async function submitAffiliatePartnerApplication(
  application: AffiliatePartnerApplication,
): Promise<void> {
  await post<null>(API_ENDPOINTS.partner.affiliate, application);
}
