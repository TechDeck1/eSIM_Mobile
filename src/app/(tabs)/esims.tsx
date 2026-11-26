import { View, Text, StyleSheet, FlatList, ActivityIndicator } from 'react-native';
import { useTheme } from '@/theme';
import { useESimPlans } from '@/hooks/use-esim-plans';
import { formatPrice } from '@/utils';
import type { ESimPlan } from '@/types/esim';

function PlanRow({ plan }: { plan: ESimPlan }) {
  const theme = useTheme();
  return (
    <View style={[styles.row, { borderColor: theme.border, backgroundColor: theme.surface }]}>
      <View style={styles.rowLeft}>
        <Text style={[styles.rowCountry, { color: theme.text }]}>{plan.country}</Text>
        <Text style={[styles.rowOperator, { color: theme.textSecondary }]}>{plan.operator}</Text>
      </View>
      <View style={styles.rowRight}>
        <Text style={[styles.rowData, { color: theme.primary }]}>{plan.dataGB} GB</Text>
        <Text style={[styles.rowPrice, { color: theme.text }]}>{formatPrice(plan.priceUsd)}</Text>
      </View>
    </View>
  );
}

export default function ESIMsScreen() {
  const theme = useTheme();
  const { plans, loading, error } = useESimPlans();

  return (
    <View style={[styles.container, { backgroundColor: theme.ground }]}>
      <Text style={[styles.title, { color: theme.text }]}>Browse Plans</Text>
      {loading && <ActivityIndicator color={theme.primary} style={{ marginTop: 32 }} />}
      {error && <Text style={[styles.error, { color: theme.error }]}>{error}</Text>}
      <FlatList
        data={plans}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => <PlanRow plan={item} />}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, paddingTop: 60 },
  title: { fontSize: 28, fontFamily: 'Lexend_600SemiBold', paddingHorizontal: 24, marginBottom: 16 },
  error: { fontSize: 14, fontFamily: 'Lexend_500Medium', paddingHorizontal: 24 },
  list: { paddingHorizontal: 24, gap: 12, paddingBottom: 32 },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
  },
  rowLeft: { gap: 4 },
  rowRight: { alignItems: 'flex-end', gap: 4 },
  rowCountry: { fontSize: 15, fontFamily: 'Lexend_600SemiBold' },
  rowOperator: { fontSize: 12, fontFamily: 'Lexend_500Medium' },
  rowData: { fontSize: 18, fontFamily: 'Lexend_600SemiBold' },
  rowPrice: { fontSize: 14, fontFamily: 'Lexend_500Medium' },
});
