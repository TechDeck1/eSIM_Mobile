import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { useTheme } from '@/theme';
import { useStore } from '@/store';
import { useAuth } from '@/hooks/use-auth';

export default function ProfileScreen() {
  const theme = useTheme();
  const router = useRouter();
  const { user, setUser } = useStore();
  const { handleLogout } = useAuth();

  async function onLogout() {
    await handleLogout();
    setUser(null);
    router.replace('/welcome');
  }

  return (
    <View style={[styles.container, { backgroundColor: theme.ground }]}>
      <Text style={[styles.title, { color: theme.text }]}>Profile</Text>

      {user && (
        <View style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border }]}>
          <Text style={[styles.name, { color: theme.text }]}>
            {user.firstName} {user.lastName}
          </Text>
          <Text style={[styles.email, { color: theme.textSecondary }]}>{user.email}</Text>
        </View>
      )}

      <TouchableOpacity
        style={[styles.logoutButton, { borderColor: theme.error }]}
        onPress={onLogout}
      >
        <Text style={[styles.logoutText, { color: theme.error }]}>Log Out</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 24, paddingTop: 60 },
  title: { fontSize: 28, fontFamily: 'Lexend_600SemiBold', marginBottom: 24 },
  card: {
    padding: 20,
    borderRadius: 12,
    borderWidth: 1,
    gap: 6,
    marginBottom: 24,
  },
  name: { fontSize: 18, fontFamily: 'Lexend_600SemiBold' },
  email: { fontSize: 14, fontFamily: 'Lexend_500Medium' },
  logoutButton: {
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 1,
  },
  logoutText: { fontSize: 15, fontFamily: 'Lexend_600SemiBold' },
});
