import { get } from '@/api/request';
import { API_ENDPOINTS } from '@/config/api';

export type SupportedDeviceModel = { model?: string };
export type SupportedDeviceBrand = { brand?: string; models?: SupportedDeviceModel[] };
export type SupportedDeviceCategory = { type: string; brands?: SupportedDeviceBrand[] };

export async function getSupportedDevices(): Promise<SupportedDeviceCategory[]> {
  const response = await get<SupportedDeviceCategory[]>(API_ENDPOINTS.devices.supported);
  return Array.isArray(response.data) ? response.data : [];
}

export async function getSupportedDeviceNames(): Promise<string[]> {
  const categories = await getSupportedDevices();
  return categories.flatMap((category) =>
    (category.brands ?? []).flatMap((brand) =>
      (brand.models ?? []).flatMap((model) => {
        const name = [brand.brand, model.model].filter(Boolean).join(' ').trim();
        return name ? [name] : [];
      }),
    ),
  );
}
