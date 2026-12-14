import { useEffect, useState } from 'react';
import { getCountries, getCountryCoverage, getProductsByCountry, searchDestinations } from '@/services/countryService';
import type { Country, CountryCoverageItem, CountryProduct } from '@/types/country';
import { useStore } from '@/store';

function normalizeCountryName(value: string): string {
  return value.trim().toLocaleLowerCase();
}

function parseIsoCodes(raw?: string | null): string[] {
  if (!raw) return [];
  return [...new Set(raw.split(',').map((code) => code.trim().toUpperCase()).filter((code) => /^[A-Z]{2}$/.test(code)))];
}

function flagForCountryCode(code: string): string {
  return String.fromCodePoint(...code.split('').map((character) => 127397 + character.charCodeAt(0)));
}

function coverageFromIsoCodes(codes: string[]): CountryCoverageItem[] {
  let displayNames: Intl.DisplayNames | undefined;
  try {
    displayNames = new Intl.DisplayNames(['en'], { type: 'region' });
  } catch {
    displayNames = undefined;
  }

  return codes
    .map((code) => ({ code, name: displayNames?.of(code) || code, flag: flagForCountryCode(code) }))
    .sort((left, right) => left.name.localeCompare(right.name));
}

export function useCountryPlans(countryName: string) {
  const { currency } = useStore();
  const [country, setCountry] = useState<Country | null>(null);
  const [products, setProducts] = useState<CountryProduct[]>([]);
  const [coverage, setCoverage] = useState<CountryCoverageItem[]>([]);
  const [loadingCountry, setLoadingCountry] = useState(Boolean(countryName));
  const [loadingPlans, setLoadingPlans] = useState(Boolean(countryName));
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    setCountry(null);
    setProducts([]);
    setCoverage([]);
    setError('');

    if (!countryName) {
      setLoadingCountry(false);
      setLoadingPlans(false);
      setError('Choose a destination to view available plans.');
      return () => { cancelled = true; };
    }

    setLoadingCountry(true);
    setLoadingPlans(true);

    async function loadCountryPlans() {
      const [matches, countries] = await Promise.all([
        searchDestinations(countryName),
        getCountries(),
      ]);
      if (cancelled) return;

      const normalizedName = normalizeCountryName(countryName);
      const destination = matches.find((item) =>
        normalizeCountryName(item.country) === normalizedName,
      ) ?? matches.find((item) =>
        normalizeCountryName(item.displayName) === normalizedName,
      ) ?? matches[0];

      const exactCountry = destination && countries.find((item) =>
        normalizeCountryName(item.countryName) === normalizeCountryName(destination.country),
      );

      if (!exactCountry) throw new Error(`We couldn't find ${countryName}.`);

      /*
       * The destination search returns city and country labels. Resolve the
       * selected country against the country catalog for plan type and artwork.
       */
      const matchedCountry = countries.find((item) =>
        [item.countryName, item.countryCode, item.iso2Code].some(
          (value) => value && normalizeCountryName(value) === normalizedName,
        ),
      ) ?? exactCountry;

      setCountry(matchedCountry);
      setLoadingCountry(false);

      const [countryProducts, countryCoverage] = await Promise.all([
        getProductsByCountry(matchedCountry.countryName, matchedCountry.type, currency).then((items) =>
          items.length || !matchedCountry.type
            ? items
              : getProductsByCountry(matchedCountry.countryName, undefined, currency),
        ),
        (async (): Promise<CountryCoverageItem[]> => {
          const isRegion = matchedCountry.type?.trim().toLowerCase() === 'region';
          const isoCodes = parseIsoCodes(matchedCountry.isO2Code?.trim() || matchedCountry.iso2Code?.trim());
          if (isRegion) return isoCodes.length > 1 ? coverageFromIsoCodes(isoCodes) : [];

          const regionNames = ['north america', 'europe', 'asia', 'south america', 'africa', 'oceania'];
          if (regionNames.includes(matchedCountry.countryName.trim().toLowerCase())) return [];

          const countryNames = await getCountryCoverage(matchedCountry.countryName).catch(() => [] as string[]);
          return countryNames.map((name) => ({ code: '', name, flag: '' }));
        })(),
      ]);

      if (cancelled) return;
      setProducts(countryProducts);
      setCoverage(countryCoverage);
    }

    loadCountryPlans()
      .catch((reason: unknown) => {
        if (!cancelled) {
          setError(reason instanceof Error ? reason.message : 'Unable to load this destination.');
        }
      })
      .finally(() => {
        if (!cancelled) {
          setLoadingCountry(false);
          setLoadingPlans(false);
        }
      });

    return () => { cancelled = true; };
  }, [countryName, currency]);

  return { country, products, coverage, loadingCountry, loadingPlans, error };
}
