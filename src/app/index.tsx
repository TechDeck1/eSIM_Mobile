import { Redirect } from 'expo-router';
import { useStore } from '@/store';

export default function Index() {
  const { isAuthReady } = useStore();
  if (!isAuthReady) return null;
  return <Redirect href="/welcome" />;
}
