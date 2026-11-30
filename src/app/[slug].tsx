import { useLocalSearchParams } from 'expo-router';
import { CountryPlansScreen } from '@/screens/CountryPlansScreen';
import { countryNameFromSlug } from '@/utils/country';

export default function CountryPlansRoute() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  return <CountryPlansScreen countryName={countryNameFromSlug(slug ?? '')} />;
}
