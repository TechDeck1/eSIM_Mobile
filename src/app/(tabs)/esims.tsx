import { View, Text, StyleSheet, FlatList, ActivityIndicator, Pressable, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useTheme } from '@/theme';
import { useESimPlans } from '@/hooks/use-esim-plans';
import { formatPrice } from '@/utils';
import type { ESimPlan } from '@/types/esim';

function PlanCard({ plan }: { plan: ESimPlan }) {
  const theme = useTheme();
  const router = useRouter();
  return (
    <TouchableOpacity style={[styles.card, { borderColor: theme.border, backgroundColor: theme.surface }]} onPress={() => router.push('/destinations')}>
      <Text style={[styles.cardCountry, { color: theme.text }]}>{plan.country}</Text>
      <Text style={[styles.cardData, { color: theme.primary }]}>{plan.dataGB} GB</Text>
      <Text style={[styles.cardValidity, { color: theme.textSecondary }]}>{plan.validityDays} days</Text>
      <Text style={[styles.cardPrice, { color: theme.text }]}>{formatPrice(plan.priceUsd)}</Text>
    </TouchableOpacity>
  );
}

export default function ESIMsScreen() {
  const router = useRouter();
  const theme = useTheme();
  const { plans, loading, error } = useESimPlans();

  return (
    <View style={[styles.container, { backgroundColor: theme.ground }]}>
      <View style={styles.header}>
        <Pressable onPress={() => router.replace('/welcome')} hitSlop={10} accessibilityLabel="Back to home">
          <Ionicons name="arrow-back" size={24} color={theme.text} />
        </Pressable>
        <Text style={[styles.title, { color: theme.text }]}>Browse Plans</Text>
        <View style={styles.headerSpacer} />
      </View>
      {loading && <ActivityIndicator color={theme.primary} style={{ marginTop: 32 }} />}
      {error && <Text style={[styles.error, { color: theme.error }]}>{error}</Text>}
      <FlatList
        data={plans}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => <PlanCard plan={item} />}
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.plansList}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, paddingTop: 24 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 24, marginBottom: 16 },
  headerSpacer: { width: 24 },
  title: { fontSize: 24, fontFamily: 'Lexend_600SemiBold' },
  error: { fontSize: 14, fontFamily: 'Lexend_500Medium', paddingHorizontal: 24 },
  plansList: { gap: 12, paddingHorizontal: 24, paddingBottom: 24 },
  card: { width: 160, padding: 16, borderRadius: 12, borderWidth: 1, gap: 4 },
  cardCountry: { fontSize: 13, fontFamily: 'Lexend_500Medium' },
  cardData: { fontSize: 24, fontFamily: 'Lexend_600SemiBold' },
  cardValidity: { fontSize: 12, fontFamily: 'Lexend_500Medium' },
  cardPrice: { fontSize: 16, fontFamily: 'Lexend_600SemiBold', marginTop: 8 },
});
