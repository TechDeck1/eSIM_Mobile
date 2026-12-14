import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';
import { get } from '@/api/request';
import { API_ENDPOINTS } from '@/config/api';

const CURRENCY_STORAGE_KEY = 'esim.mobile.currency';

export type SupportedCurrency = { currencyCode: string; symbol: string };

export async function getSupportedCurrencies(): Promise<SupportedCurrency[]> {
  const response = await get<SupportedCurrency[]>(API_ENDPOINTS.currencies.supported);
  const currencies = Array.isArray(response.data) ? response.data : [];
  return currencies
    .filter((currency) => currency?.currencyCode)
    .map((currency) => ({ currencyCode: currency.currencyCode.trim().toUpperCase(), symbol: currency.symbol || currency.currencyCode }))
    .sort((left, right) => left.currencyCode.localeCompare(right.currencyCode));
}

export async function getSavedCurrency(): Promise<string | null> {
  if (Platform.OS === 'web') {
    try { return globalThis.localStorage?.getItem(CURRENCY_STORAGE_KEY) ?? null; }
    catch { return null; }
  }
  try { return await SecureStore.getItemAsync(CURRENCY_STORAGE_KEY); }
  catch { return null; }
}

export async function saveCurrency(currencyCode: string): Promise<void> {
  if (Platform.OS === 'web') {
    try { globalThis.localStorage?.setItem(CURRENCY_STORAGE_KEY, currencyCode); }
    catch { /* Keep the in-memory selection when browser storage is unavailable. */ }
    return;
  }
  try { await SecureStore.setItemAsync(CURRENCY_STORAGE_KEY, currencyCode); }
  catch { /* Keep the in-memory selection when secure storage is unavailable. */ }
}
