import { Redirect } from 'expo-router';
import { useStore } from '@/store';

export default function Index() {
  const { isAuthenticated } = useStore();
  return <Redirect href={isAuthenticated ? '/(tabs)/home' : '/welcome'} />;
}
