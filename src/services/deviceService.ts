import { get } from '@/api/request';
import { API_ENDPOINTS } from '@/config/api';

type SupportedDeviceCategory = {
  brands?: { brand?: string; models?: { model?: string }[] }[];
};

export async function getSupportedDeviceNames(): Promise<string[]> {
  const response = await get<SupportedDeviceCategory[]>(API_ENDPOINTS.devices.supported);
  if (!Array.isArray(response.data)) return [];
  return response.data.flatMap((category) =>
    (category.brands ?? []).flatMap((brand) =>
      (brand.models ?? []).flatMap((model) => {
        const name = [brand.brand, model.model].filter(Boolean).join(' ').trim();
        return name ? [name] : [];
      }),
    ),
  );
}
