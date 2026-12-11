import { get } from '@/api/request';
import { API_ENDPOINTS } from '@/config/api';
import type { Country, CountryCoverageResponse, CountryProduct, DestinationSearchResult } from '@/types/country';

function unwrap<T>(response: { data?: T } | T): T {
  return response && typeof response === 'object' && 'data' in response
    ? (response as { data: T }).data
    : (response as T);
}

export async function getCountries(): Promise<Country[]> {
  const response = await get<Country[] | { data: Country[] }>(API_ENDPOINTS.countries.list);
  const countries = unwrap(response);
  return Array.isArray(countries) ? countries : [];
}

export async function searchDestinations(searchTerm: string): Promise<DestinationSearchResult[]> {
  const response = await get<DestinationSearchResult[] | { data: DestinationSearchResult[] }>(
    API_ENDPOINTS.destinations.search(searchTerm),
  );
  const results = unwrap(response);
  return Array.isArray(results) ? results : [];
}

export async function getProductsByCountry(
  countryName: string,
  type?: string,
): Promise<CountryProduct[]> {
  const query = new URLSearchParams({ countryName });
  if (type?.trim()) query.set('type', type.trim());

  const response = await get<CountryProduct[]>(`${API_ENDPOINTS.products.byCountry}?${query.toString()}`);
  const products = unwrap(response);
  return Array.isArray(products) ? products : [];
}

export async function getCountryCoverage(countryName: string): Promise<string[]> {
  const response = await get<CountryCoverageResponse>(
    API_ENDPOINTS.countries.coverage(countryName),
  );
  const result = unwrap(response);
  return result?.message === 'Success' && Array.isArray(result.countries) ? result.countries : [];
}
