import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { useTheme } from '@/theme';

export default function AboutScreen() {
  const theme = useTheme();
  const router = useRouter();

  return (
    <View style={[styles.container, { backgroundColor: theme.ground }]}>
      <TouchableOpacity onPress={() => router.back()} style={styles.back}>
        <Text style={[styles.backText, { color: theme.primary }]}>← Back</Text>
      </TouchableOpacity>
      <Text style={[styles.title, { color: theme.text }]}>About</Text>
      <Text style={[styles.body, { color: theme.textSecondary }]}>
        eSIM Mobile lets you purchase and activate eSIM data plans for over 190 countries without
        swapping physical SIM cards.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 24, paddingTop: 60 },
  back: { marginBottom: 24 },
  backText: { fontSize: 15, fontFamily: 'Lexend_500Medium' },
  title: { fontSize: 28, fontFamily: 'Lexend_600SemiBold', marginBottom: 16 },
  body: { fontSize: 15, fontFamily: 'Lexend_500Medium', lineHeight: 24 },
});
