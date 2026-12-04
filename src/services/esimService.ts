import { get, post } from '@/api/request';
import { getAuthToken } from '@/api/auth-session';
import { API_ENDPOINTS } from '@/config/api';
import type { ESimPlan, ESimOrder, ESimUsage } from '@/types/esim';

export async function getPlans(countryCode?: string): Promise<ESimPlan[]> {
  const path = countryCode
    ? `${API_ENDPOINTS.esim.plans}?country=${encodeURIComponent(countryCode)}`
    : API_ENDPOINTS.esim.plans;
  const response = await get<ESimPlan[]>(path);
  return response.data;
}

export async function purchasePlan(planId: string): Promise<ESimOrder> {
  const token = await getAuthToken();
  const response = await post<ESimOrder>(API_ENDPOINTS.esim.orders, { planId }, token ?? undefined);
  return response.data;
}

export async function getMyOrders(email: string): Promise<ESimOrder[]> {
  const token = await getAuthToken();
  const response = await get<ESimOrder[] | string>(API_ENDPOINTS.esim.myOrders(email), token ?? undefined);
  return Array.isArray(response.data) ? response.data.filter((order) => order != null) : [];
}

export async function getUsage(orderId: string): Promise<ESimUsage> {
  const token = await getAuthToken();
  const response = await get<ESimUsage>(API_ENDPOINTS.esim.usage(orderId), token ?? undefined);
  return response.data;
}
