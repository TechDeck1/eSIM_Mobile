import { useEffect, useState } from 'react';
import { getCountryCoverage, getProductsByCountry, searchCountries } from '@/services/countryService';
import type { Country, CountryProduct } from '@/types/country';

function normalizeCountryName(value: string): string {
  return value.trim().toLocaleLowerCase();
}

export function useCountryPlans(countryName: string) {
  const [country, setCountry] = useState<Country | null>(null);
  const [products, setProducts] = useState<CountryProduct[]>([]);
  const [coverage, setCoverage] = useState<string[]>([]);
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
      const matches = await searchCountries(countryName);
      if (cancelled) return;

      const normalizedName = normalizeCountryName(countryName);
      const exactCountry = matches.find((item) =>
        [item.countryName, item.countryCode, item.iso2Code].some(
          (value) => value && normalizeCountryName(value) === normalizedName,
        ),
      ) ?? matches[0];

      if (!exactCountry) throw new Error(`We couldn't find ${countryName}.`);

      setCountry(exactCountry);
      setLoadingCountry(false);

      const [countryProducts, countryCoverage] = await Promise.all([
        getProductsByCountry(exactCountry.countryName, exactCountry.type).then((items) =>
          items.length || !exactCountry.type
            ? items
            : getProductsByCountry(exactCountry.countryName),
        ),
        getCountryCoverage(exactCountry.countryName).catch(() => [] as string[]),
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
  }, [countryName]);

  return { country, products, coverage, loadingCountry, loadingPlans, error };
}
