export type Country = {
  countryId: number;
  countryName: string;
  countryCode: string;
  iso2Code?: string;
  isO2Code?: string;
  countryImage?: string | null;
  productExists?: boolean;
  type?: string;
};

export type DestinationSearchResult = {
  city: string | null;
  country: string;
  countryCode: string | null;
  productExists: boolean;
  displayName: string;
};

export type CountryCoverageItem = {
  code: string;
  name: string;
  flag: string;
};

export type CountryProduct = {
  stripeProductId: string;
  productName?: string;
  productDescription?: string;
  productPricePublic: number;
  productCurrency: string;
  productCurrencySymbol: string;
  productPlanTypeUid?: string;
  countryISO2Code?: string;
  planType?: {
    name?: string;
    dataQuotaMb?: number;
    validityDays?: number;
    price?: number | string;
    uid?: string;
    countriesEnabled?: string;
    [key: string]: unknown;
  } | null;
  productbltpnt1?: string;
  productbltpnt2?: string;
  productbltpnt3?: string;
  productbltpnt4?: string;
  productbltpnt5?: string;
  productbltpnt6?: string;
  productbltpnt7?: string;
  validityDays?: string | number;
  ValidityDays?: string | number;
  DataQuotaMb?: string | number;
  CountriesEnabled?: string;
  data?: string;
  validity?: string;
  operator?: string;
  [key: string]: unknown;
};

export type CountryCoverageResponse = {
  message?: string;
  countries?: string[];
};
