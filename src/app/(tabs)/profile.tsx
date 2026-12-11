import { useEffect, useState } from 'react';
import { ActivityIndicator, ScrollView, View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { lightTheme as theme, type Theme } from '@/theme';
import { SIGN_IN_METHODS } from '@/constants/auth';
import { useStore } from '@/store';
import { getProfile } from '@/services/profileService';
import type { User } from '@/types/auth';

export default function ProfileScreen() {
  const router = useRouter();
  const { user, signOut } = useStore();
  const [profile, setProfile] = useState<User | null>(user);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    if (!user?.email) {
      return () => { cancelled = true; };
    }
    getProfile(user.email)
      .then((details) => { if (!cancelled && details) setProfile({ ...user, ...details }); })
      .catch(() => { if (!cancelled) setError('Could not refresh your account details. Showing saved information.'); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [user]);

  async function onLogout() {
    await signOut();
    router.replace('/welcome');
  }

  const fullName = [profile?.firstName, profile?.lastName].filter(Boolean).join(' ') || 'eSIMify.me User';
  const initials = fullName.split(/\s+/).map((part) => part[0]).slice(0, 2).join('').toUpperCase();
  const memberSince = profile?.userCreatedDate ?? profile?.createdAt;

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: theme.ground }]} edges={['top', 'left', 'right']}>
      <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <TouchableOpacity style={styles.backButton} onPress={() => router.replace('/welcome')} accessibilityLabel="Back to home">
            <Ionicons name="arrow-back" size={23} color={theme.text} />
          </TouchableOpacity>
          <Text style={[styles.title, { color: theme.text }]}>My Profile</Text>
          <View style={styles.headerSpacer} />
        </View>

        <View style={[styles.hero, { backgroundColor: theme.surface, borderColor: theme.border }]}>
          <View style={[styles.avatar, { backgroundColor: theme.primary }]}>
            <Text style={styles.avatarText}>{initials}</Text>
          </View>
          <Text style={[styles.name, { color: theme.text }]}>{fullName}</Text>
          <Text style={[styles.email, { color: theme.textSecondary }]}>{profile?.email ?? user?.email}</Text>
        </View>

        <View style={styles.sectionHeading}>
          <Text style={[styles.sectionTitle, { color: theme.text }]}>Account information</Text>
          {loading && <ActivityIndicator size="small" color={theme.primary} />}
        </View>
        {!!error && <Text style={[styles.notice, { color: theme.textSecondary }]}>{error}</Text>}
        <View style={[styles.detailsCard, { backgroundColor: theme.surface, borderColor: theme.border }]}>
          <InfoRow icon="person-outline" label="Full name" value={fullName} theme={theme} />
          <InfoRow icon="mail-outline" label="Email address" value={profile?.email ?? user?.email ?? ''} theme={theme} />
          <InfoRow icon="call-outline" label="Phone number" value={profile?.phoneNumber || 'Not provided'} theme={theme} />
          <InfoRow icon="calendar-outline" label="Member since" value={formatDate(memberSince)} theme={theme} last />
        </View>

        {profile?.signInMethod?.toLowerCase() === SIGN_IN_METHODS.MANUAL.toLowerCase() && (
          <TouchableOpacity style={[styles.actionButton, { borderColor: theme.border }]} onPress={() => router.push('/change-password')}>
            <Ionicons name="lock-closed-outline" size={19} color={theme.text} />
            <Text style={[styles.actionText, { color: theme.text }]}>Change password</Text>
            <Ionicons name="chevron-forward" size={18} color={theme.textSecondary} />
          </TouchableOpacity>
        )}

        <TouchableOpacity style={[styles.logoutButton, { borderColor: theme.error }]} onPress={onLogout}>
          <Ionicons name="log-out-outline" size={19} color={theme.error} />
          <Text style={[styles.logoutText, { color: theme.error }]}>Log Out</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

function InfoRow({ icon, label, value, theme, last = false }: {
  icon: keyof typeof Ionicons.glyphMap; label: string; value: string; theme: Theme; last?: boolean;
}) {
  return (
    <View style={[styles.infoRow, !last && { borderBottomColor: theme.border, borderBottomWidth: StyleSheet.hairlineWidth }]}>
      <Ionicons name={icon} size={19} color={theme.primary} />
      <View style={styles.infoCopy}>
        <Text style={[styles.infoLabel, { color: theme.textSecondary }]}>{label}</Text>
        <Text style={[styles.infoValue, { color: theme.text }]}>{value || '—'}</Text>
      </View>
    </View>
  );
}

function formatDate(date?: string | null): string {
  if (!date) return '—';
  const parsed = new Date(date);
  return Number.isNaN(parsed.getTime()) ? '—' : parsed.toLocaleDateString();
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  container: { padding: 20, paddingBottom: 36, gap: 20 },
  header: { minHeight: 48, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  backButton: { width: 36, height: 40, alignItems: 'flex-start', justifyContent: 'center' },
  title: { fontSize: 22, fontFamily: 'Lexend_600SemiBold' },
  headerSpacer: { width: 36 },
  hero: { alignItems: 'center', padding: 24, borderRadius: 16, borderWidth: 1, gap: 7 },
  avatar: { width: 70, height: 70, borderRadius: 35, alignItems: 'center', justifyContent: 'center', marginBottom: 5 },
  avatarText: { color: '#fff', fontSize: 23, fontFamily: 'Lexend_600SemiBold' },
  name: { fontSize: 20, fontFamily: 'Lexend_600SemiBold', textAlign: 'center' },
  email: { fontSize: 14, fontFamily: 'Lexend_500Medium', textAlign: 'center' },
  sectionHeading: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: -10 },
  sectionTitle: { fontSize: 17, fontFamily: 'Lexend_600SemiBold' },
  notice: { fontSize: 12, fontFamily: 'Lexend_500Medium' },
  detailsCard: { borderRadius: 14, borderWidth: 1, paddingHorizontal: 16 },
  infoRow: { minHeight: 67, flexDirection: 'row', alignItems: 'center', gap: 13 },
  infoCopy: { flex: 1, gap: 3 },
  infoLabel: { fontSize: 12, fontFamily: 'Lexend_500Medium' },
  infoValue: { fontSize: 14, fontFamily: 'Lexend_600SemiBold' },
  actionButton: { minHeight: 52, flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, borderRadius: 12, borderWidth: 1 },
  actionText: { flex: 1, fontSize: 14, fontFamily: 'Lexend_600SemiBold' },
  logoutButton: {
    minHeight: 50,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 8,
    borderWidth: 1,
  },
  logoutText: { fontSize: 15, fontFamily: 'Lexend_600SemiBold' },
});
