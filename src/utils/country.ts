import { WEBSITE_URL } from '@/config/api';

const DEFAULT_WEBSITE_URL = 'https://www.esimify.me';

export function countrySlug(name: string): string {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_]+/g, '-')
    .replace(/-+/g, '-');
}

export function countryNameFromSlug(slug: string): string {
  return decodeURIComponent(slug)
    .replace(/^(?:travel-plan-|travel-esim-?)/i, '')
    .replace(/-/g, ' ')
    .trim();
}

export function countryImageUrl(path?: string | null): string | null {
  const value = path?.trim();
  if (!value) return null;
  if (/^(https?:|data:)/i.test(value)) return value;

  const baseUrl = (WEBSITE_URL || DEFAULT_WEBSITE_URL).replace(/\/+$/, '');
  return encodeURI(`${baseUrl}/${value.replace(/^\/+/, '')}`);
}
