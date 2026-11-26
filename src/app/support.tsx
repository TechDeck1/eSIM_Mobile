import { View, Text, StyleSheet, TouchableOpacity, Linking } from 'react-native';
import { useRouter } from 'expo-router';
import { useTheme } from '@/theme';
import { SUPPORT_EMAIL } from '@/config/api';

export default function SupportScreen() {
  const theme = useTheme();
  const router = useRouter();

  return (
    <View style={[styles.container, { backgroundColor: theme.ground }]}>
      <TouchableOpacity onPress={() => router.back()} style={styles.back}>
        <Text style={[styles.backText, { color: theme.primary }]}>← Back</Text>
      </TouchableOpacity>
      <Text style={[styles.title, { color: theme.text }]}>Support</Text>
      <Text style={[styles.body, { color: theme.textSecondary }]}>
        Have a question or issue? Reach out to our support team.
      </Text>
      <TouchableOpacity onPress={() => Linking.openURL(`mailto:${SUPPORT_EMAIL}`)}>
        <Text style={[styles.email, { color: theme.primary }]}>{SUPPORT_EMAIL}</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 24, paddingTop: 60 },
  back: { marginBottom: 24 },
  backText: { fontSize: 15, fontFamily: 'Lexend_500Medium' },
  title: { fontSize: 28, fontFamily: 'Lexend_600SemiBold', marginBottom: 16 },
  body: { fontSize: 15, fontFamily: 'Lexend_500Medium', lineHeight: 24, marginBottom: 12 },
  email: { fontSize: 15, fontFamily: 'Lexend_600SemiBold' },
});
