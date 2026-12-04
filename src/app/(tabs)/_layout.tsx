import { Redirect, Stack, usePathname } from 'expo-router';
import { useTheme } from '@/theme';
import { useStore } from '@/store';
import { loginHref } from '@/utils/auth-navigation';

export default function TabsLayout() {
  const theme = useTheme();
  const pathname = usePathname();
  const { isAuthReady, user } = useStore();
  if (!isAuthReady) return null;
  if (!user) return <Redirect href={loginHref(pathname)} />;

  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: theme.ground },
      }}
    />
  );
}
