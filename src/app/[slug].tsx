import { useLocalSearchParams } from 'expo-router';
import { CountryPlansScreen } from '@/screens/CountryPlansScreen';
import { countryNameFromSlug } from '@/utils/country';

export default function CountryPlansRoute() {
  const { slug, productId } = useLocalSearchParams<{ slug: string; productId?: string | string[] }>();
  const requestedProductId = Array.isArray(productId) ? productId[0] : productId;
  return <CountryPlansScreen countryName={countryNameFromSlug(slug ?? '')} productId={requestedProductId} />;
}
