import { get, post } from '@/api/request';
import { getAuthToken } from '@/api/auth-session';
import type { ESimPlan, ESimOrder, ESimUsage } from '@/types/esim';

export async function getPlans(countryCode?: string): Promise<ESimPlan[]> {
  const path = countryCode ? `/esim/plans?country=${countryCode}` : '/esim/plans';
  const response = await get<ESimPlan[]>(path);
  return response.data;
}

export async function purchasePlan(planId: string): Promise<ESimOrder> {
  const token = await getAuthToken();
  const response = await post<ESimOrder>('/esim/orders', { planId }, token ?? undefined);
  return response.data;
}

export async function getMyOrders(): Promise<ESimOrder[]> {
  const token = await getAuthToken();
  const response = await get<ESimOrder[]>('/esim/orders/me', token ?? undefined);
  return response.data;
}

export async function getUsage(orderId: string): Promise<ESimUsage> {
  const token = await getAuthToken();
  const response = await get<ESimUsage>(`/esim/orders/${orderId}/usage`, token ?? undefined);
  return response.data;
}
