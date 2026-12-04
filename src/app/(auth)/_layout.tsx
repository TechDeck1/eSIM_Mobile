import { Redirect, Stack, useLocalSearchParams } from 'expo-router';
import { useTheme } from '@/theme';
import { useStore } from '@/store';
import { safeAuthReturnPath } from '@/utils/auth-navigation';

export default function AuthLayout() {
  const theme = useTheme();
  const { returnTo } = useLocalSearchParams<{ returnTo?: string | string[] }>();
  const { isAuthReady, user } = useStore();
  if (!isAuthReady) return null;
  if (user) return <Redirect href={safeAuthReturnPath(returnTo)} />;

  return (
    <Stack
      screenOptions={{
        headerShown: false,
        gestureEnabled: false,
        contentStyle: { backgroundColor: theme.ground },
      }}
    />
  );
}
