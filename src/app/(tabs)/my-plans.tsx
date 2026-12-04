import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '@/theme';
import { useStore } from '@/store';
import { getMyOrders, getUsage } from '@/services/esimService';
import type { ESimOrder, ESimUsage } from '@/types/esim';

function PlanCard({ order }: { order: ESimOrder }) {
  const theme = useTheme();
  const quota = order.dataQuotaBytes ?? (Number(order.dataQuotaMb) || 0) * 1024 * 1024;
  const used = Math.max(0, Math.min(quota, order.dataUsedBytes ?? 0));
  const remaining = Math.max(0, order.dataRemainingBytes ?? (quota - used));
  const progress = quota > 0 ? Math.min(1, used / quota) : 0;
  const activated = !order.planNeverActivated;

  return (
    <View style={[styles.card, { borderColor: theme.border, backgroundColor: theme.surface }]}>
      <View style={[styles.ribbon, { backgroundColor: statusColor(order.planStatus, theme) }]}>
        <Text style={styles.ribbonText}>{order.planStatus ?? 'INACTIVE'}</Text>
      </View>
      <View style={styles.cardTop}>
        <View style={[styles.simIcon, { backgroundColor: theme.primary + '18' }]}>
          <Ionicons name="cellular-outline" size={24} color={theme.primary} />
        </View>
        <Text style={[styles.brand, { color: theme.primary }]}>eSIMIFY</Text>
      </View>
      <Text style={[styles.planTitle, { color: theme.text }]}>{order.orderDetailProductName || order.countrySupported || 'eSIM Plan'}</Text>
      {!!order.countrySupported && <Text style={[styles.country, { color: theme.textSecondary }]}>{order.countrySupported}</Text>}

      <View style={[styles.iccidBox, { borderColor: theme.border }]}>
        <Text style={[styles.label, { color: theme.textSecondary }]}>ICCID</Text>
        <Text selectable style={[styles.iccid, { color: theme.primary }]}>{order.iccidNumber || 'Not assigned yet'}</Text>
      </View>

      <View style={styles.detailsGrid}>
        <Detail label="Validity" value={order.validityDays ? `${order.validityDays} days` : '—'} theme={theme} />
        <Detail label="Date purchased" value={formatDate(order.orderCreatedDate)} theme={theme} />
        <Detail label="Activated date" value={formatDate(order.planActivatedAt)} theme={theme} />
        <Detail label="Expiration date" value={formatDate(order.planExpirationAt)} theme={theme} />
      </View>

      {activated ? (
        <View style={styles.usageBox}>
          <View style={styles.usageHeading}>
            <Text style={[styles.usageTitle, { color: theme.text }]}>Data usage</Text>
            <Text style={[styles.usageValue, { color: theme.primary }]}>{formatData(used)} / {formatData(quota)}</Text>
          </View>
          <View style={[styles.progressTrack, { backgroundColor: theme.border }]}>
            <View style={[styles.progressFill, { width: `${progress * 100}%`, backgroundColor: theme.primary }]} />
          </View>
          <Text style={[styles.remaining, { color: theme.textSecondary }]}>{formatData(remaining)} remaining</Text>
        </View>
      ) : (
        <View style={styles.activateNotice}>
          <Ionicons name="alert-circle" size={18} color="#9A6700" />
          <Text style={styles.activateText}>Activate your plan first to view data usage.</Text>
        </View>
      )}
    </View>
  );
}

export default function MyPlansScreen() {
  const router = useRouter();
  const theme = useTheme();
  const { user } = useStore();
  const userEmail = user?.email;
  const [orders, setOrders] = useState<ESimOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  const loadOrders = useCallback(async (isRefresh = false) => {
    if (!userEmail) return;
    if (isRefresh) setRefreshing(true);
    try {
      const result = await getMyOrders(userEmail);
      const hydrated = await Promise.all(result.map(async (order): Promise<ESimOrder> => {
        if (!order.productPlanTypeUid) return { ...order, planStatus: 'INACTIVE', planNeverActivated: true };
        let usage: ESimUsage | null = null;
        try { usage = await getUsage(order.productPlanTypeUid); } catch { /* Orders remain visible when live usage is offline. */ }
        const start = usage?.start_time;
        const end = usage?.end_time;
        const hasStart = !!start && Number.isFinite(Date.parse(start)) && Date.parse(start) > 0;
        const hasEnd = !!end && Number.isFinite(Date.parse(end)) && Date.parse(end) > 0;
        const status = String(usage?.network_status ?? '').toUpperCase();
        const expired = status === 'EXPIRED' || (hasEnd && Date.parse(end!) <= Date.now());
        const active = !expired && hasStart && hasEnd && status === 'ACTIVE';
        return {
          ...order,
          planStatus: expired ? 'EXPIRED' : active ? 'ACTIVE' : 'INACTIVE',
          planNeverActivated: !hasStart || !hasEnd,
          planActivatedAt: hasStart ? start : null,
          planExpirationAt: hasEnd ? end : null,
          dataQuotaBytes: usage?.data_quota_bytes,
          dataRemainingBytes: usage?.data_left_bytes,
          dataUsedBytes: usage?.data_used_bytes,
        };
      }));
      setOrders(hydrated);
      setError('');
    } catch (loadError: unknown) {
      setError(loadError instanceof Error ? loadError.message : 'Could not load your plans.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [userEmail]);

  useEffect(() => {
    const timer = setTimeout(() => { void loadOrders(); }, 0);
    return () => clearTimeout(timer);
  }, [loadOrders]);

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.ground }]} edges={['top', 'left', 'right']}>
      <View style={styles.header}>
        <Pressable onPress={() => router.replace('/welcome')} hitSlop={10} accessibilityLabel="Back to home">
          <Ionicons name="arrow-back" size={24} color={theme.text} />
        </Pressable>
        <View style={styles.headerTitleWrap}>
          <Text style={[styles.title, { color: theme.text }]}>My Plans</Text>
          <Text style={[styles.subtitle, { color: theme.textSecondary }]}>Your eSIMs and data usage</Text>
        </View>
        <Pressable onPress={() => void loadOrders(true)} hitSlop={10} accessibilityLabel="Refresh plans">
          <Ionicons name="refresh" size={21} color={theme.primary} />
        </Pressable>
      </View>
      <ScrollView
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => void loadOrders(true)} tintColor={theme.primary} />}
      >
        {loading ? <ActivityIndicator color={theme.primary} style={{ marginTop: 42 }} /> : null}
        {!!error && (
          <View style={styles.errorBox}>
            <Text style={[styles.error, { color: theme.error }]}>{error}</Text>
            <Pressable onPress={() => void loadOrders(true)}><Text style={[styles.browseLink, { color: theme.primary }]}>Try again</Text></Pressable>
          </View>
        )}
        {!loading && !error && orders.length === 0 && (
          <View style={styles.emptyState}>
            <Ionicons name="albums-outline" size={42} color={theme.primary} />
            <Text style={[styles.emptyTitle, { color: theme.text }]}>No Plans Found</Text>
            <Text style={[styles.emptyText, { color: theme.textSecondary }]}>You do not have any eSIM plans yet. Shop now to stay connected on your next trip.</Text>
            <Pressable style={[styles.shopButton, { backgroundColor: theme.primary }]} onPress={() => router.push('/destinations')}>
              <Text style={styles.shopText}>Shop Plans</Text>
            </Pressable>
          </View>
        )}
        {!error && orders.map((order, index) => <PlanCard key={order.orderId ?? order.orderNumber ?? index} order={order} />)}
      </ScrollView>
    </SafeAreaView>
  );
}

function Detail({ label, value, theme }: { label: string; value: string; theme: ReturnType<typeof useTheme> }) {
  return <View style={[styles.detail, { backgroundColor: theme.ground }]}><Text style={[styles.label, { color: theme.textSecondary }]}>{label}</Text><Text style={[styles.detailValue, { color: theme.text }]}>{value}</Text></View>;
}

function statusColor(status: ESimOrder['planStatus'], theme: ReturnType<typeof useTheme>): string {
  if (status === 'ACTIVE') return '#16824a';
  if (status === 'EXPIRED') return '#c62828';
  return theme.textSecondary;
}

function formatDate(value?: string | null): string {
  if (!value) return '—';
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? '—' : date.toLocaleDateString();
}

function formatData(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 MB';
  const gb = bytes / (1024 ** 3);
  return gb >= 1 ? `${gb.toFixed(1)} GB` : `${(bytes / (1024 ** 2)).toFixed(0)} MB`;
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { minHeight: 48, marginTop: 20, marginBottom: 8, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, gap: 16 },
  headerTitleWrap: { flex: 1, alignItems: 'center', gap: 3 },
  title: { fontSize: 22, fontFamily: 'Lexend_600SemiBold' },
  subtitle: { fontSize: 12, fontFamily: 'Lexend_500Medium' },
  list: { paddingHorizontal: 18, gap: 16, paddingTop: 8, paddingBottom: 32, flexGrow: 1 },
  card: { position: 'relative', overflow: 'hidden', padding: 18, borderRadius: 14, borderWidth: 1, gap: 13, elevation: 2 },
  ribbon: { position: 'absolute', top: 17, left: -43, zIndex: 2, width: 160, paddingVertical: 4, transform: [{ rotate: '-45deg' }] },
  ribbonText: { color: '#fff', textAlign: 'center', fontSize: 10, letterSpacing: 1, fontFamily: 'Lexend_600SemiBold' },
  cardTop: { minHeight: 54, flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between' },
  simIcon: { width: 42, height: 42, borderRadius: 21, alignItems: 'center', justifyContent: 'center' },
  brand: { borderRadius: 12, overflow: 'hidden', paddingHorizontal: 10, paddingVertical: 5, fontSize: 11, fontFamily: 'Lexend_600SemiBold' },
  planTitle: { fontSize: 18, lineHeight: 24, fontFamily: 'Lexend_600SemiBold' },
  country: { marginTop: -10, fontSize: 13, fontFamily: 'Lexend_500Medium' },
  iccidBox: { gap: 4, padding: 11, borderWidth: 1, borderRadius: 9 },
  label: { fontSize: 10, letterSpacing: 0.5, textTransform: 'uppercase', fontFamily: 'Lexend_500Medium' },
  iccid: { fontSize: 13, fontFamily: 'Lexend_600SemiBold' },
  detailsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  detail: { width: '48%', minHeight: 58, justifyContent: 'center', gap: 5, padding: 9, borderRadius: 8 },
  detailValue: { fontSize: 12, fontFamily: 'Lexend_600SemiBold' },
  usageBox: { gap: 8, paddingTop: 2 },
  usageHeading: { flexDirection: 'row', justifyContent: 'space-between', gap: 8 },
  usageTitle: { fontSize: 13, fontFamily: 'Lexend_600SemiBold' },
  usageValue: { fontSize: 12, fontFamily: 'Lexend_600SemiBold' },
  progressTrack: { height: 7, borderRadius: 4, overflow: 'hidden' },
  progressFill: { height: '100%', borderRadius: 4 },
  remaining: { fontSize: 11, fontFamily: 'Lexend_500Medium', textAlign: 'right' },
  activateNotice: { minHeight: 42, flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 10, borderWidth: 1, borderColor: '#f5c97a', borderRadius: 8, backgroundColor: '#fffbf0' },
  activateText: { flex: 1, color: '#7a4c00', fontSize: 12, lineHeight: 17, fontFamily: 'Lexend_500Medium' },
  errorBox: { alignItems: 'center', gap: 12, padding: 16 },
  error: { fontSize: 14, textAlign: 'center', fontFamily: 'Lexend_500Medium' },
  emptyState: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 13, padding: 24 },
  emptyTitle: { fontSize: 19, fontFamily: 'Lexend_600SemiBold' },
  emptyText: { fontSize: 14, lineHeight: 21, fontFamily: 'Lexend_500Medium', textAlign: 'center' },
  shopButton: { minHeight: 46, borderRadius: 10, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 24, marginTop: 4 },
  shopText: { color: '#fff', fontSize: 14, fontFamily: 'Lexend_600SemiBold' },
  browseLink: { fontSize: 14, fontFamily: 'Lexend_600SemiBold' },
});
