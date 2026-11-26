import { View, Text, StyleSheet, ScrollView, TouchableOpacity, FlatList } from 'react-native';
import { useRouter } from 'expo-router';
import { useTheme } from '@/theme';
import { useStore } from '@/store';
import { useESimPlans } from '@/hooks/use-esim-plans';
import { formatPrice } from '@/utils';
import type { ESimPlan } from '@/types/esim';

function PlanCard({ plan }: { plan: ESimPlan }) {
  const theme = useTheme();
  const router = useRouter();
  return (
    <TouchableOpacity
      style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border }]}
      onPress={() => router.push(`/(tabs)/esims`)}
    >
      <Text style={[styles.cardCountry, { color: theme.text }]}>{plan.country}</Text>
      <Text style={[styles.cardData, { color: theme.primary }]}>{plan.dataGB} GB</Text>
      <Text style={[styles.cardValidity, { color: theme.textSecondary }]}>
        {plan.validityDays} days
      </Text>
      <Text style={[styles.cardPrice, { color: theme.text }]}>{formatPrice(plan.priceUsd)}</Text>
    </TouchableOpacity>
  );
}

export default function HomeScreen() {
  const theme = useTheme();
  const { user } = useStore();
  const { plans, loading } = useESimPlans();

  return (
    <ScrollView style={{ flex: 1, backgroundColor: theme.ground }}>
      <View style={styles.header}>
        <Text style={[styles.greeting, { color: theme.textSecondary }]}>Hello,</Text>
        <Text style={[styles.name, { color: theme.text }]}>{user?.firstName ?? 'Guest'}</Text>
      </View>

      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: theme.text }]}>Popular Plans</Text>
        {loading ? (
          <Text style={[styles.hint, { color: theme.textSecondary }]}>Loading plans…</Text>
        ) : (
          <FlatList
            data={plans}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => <PlanCard plan={item} />}
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.plansList}
            scrollEnabled={false}
          />
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  header: { paddingHorizontal: 24, paddingTop: 60, paddingBottom: 24 },
  greeting: { fontSize: 14, fontFamily: 'Lexend_500Medium' },
  name: { fontSize: 28, fontFamily: 'Lexend_600SemiBold' },
  section: { paddingHorizontal: 24, gap: 12 },
  sectionTitle: { fontSize: 18, fontFamily: 'Lexend_600SemiBold' },
  hint: { fontSize: 14, fontFamily: 'Lexend_500Medium' },
  plansList: { gap: 12, paddingBottom: 24 },
  card: {
    width: 160,
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    gap: 4,
  },
  cardCountry: { fontSize: 13, fontFamily: 'Lexend_500Medium' },
  cardData: { fontSize: 24, fontFamily: 'Lexend_600SemiBold' },
  cardValidity: { fontSize: 12, fontFamily: 'Lexend_500Medium' },
  cardPrice: { fontSize: 16, fontFamily: 'Lexend_600SemiBold', marginTop: 8 },
});
