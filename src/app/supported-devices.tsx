import { useCallback, useEffect, useMemo, useRef, useState, type ComponentRef } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { NavBar } from '@/components/NavBar';
import { Footer } from '@/components/Footer';
import { getSupportedDevices, type SupportedDeviceCategory } from '@/services/deviceService';

type DeviceItem = { type: string; brand: string; name: string; note: string };

const PAGE_SIZE = 24;
const TYPE_LABELS: Record<string, string> = {
  PHONE: 'Phones',
  SMARTWATCH: 'Smartwatches',
  TABLET: 'Tablets',
  LAPTOP: 'Laptops',
  CAR: 'Cars',
};

function flattenDevices(categories: SupportedDeviceCategory[]): DeviceItem[] {
  const seen = new Set<string>();
  const devices: DeviceItem[] = [];
  for (const category of categories) {
    for (const brand of category.brands ?? []) {
      for (const model of brand.models ?? []) {
        const raw = (model.model ?? '').trim();
        if (!raw || !brand.brand) continue;
        const noteStart = raw.indexOf(' (');
        const name = noteStart >= 0 ? raw.slice(0, noteStart).trim() : raw;
        const note = noteStart >= 0 ? raw.slice(noteStart + 2).replace(/\)\s*$/, '').trim() : '';
        const key = `${category.type}|${brand.brand}|${raw}`.toLowerCase();
        if (seen.has(key)) continue;
        seen.add(key);
        devices.push({ type: category.type, brand: brand.brand, name, note });
      }
    }
  }
  return devices;
}

export default function SupportedDevicesScreen() {
  const { __visit } = useLocalSearchParams<{ __visit?: string | string[] }>();
  const scrollRef = useRef<ComponentRef<typeof ScrollView>>(null);
  const [devices, setDevices] = useState<DeviceItem[]>([]);
  const [types, setTypes] = useState<string[]>([]);
  const [selectedType, setSelectedType] = useState('');
  const [selectedBrand, setSelectedBrand] = useState('All');
  const [search, setSearch] = useState('');
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadDevices = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const response = await getSupportedDevices();
      const loaded = flattenDevices(response);
      const availableTypes = response.map((category) => category.type).filter(Boolean);
      setDevices(loaded);
      setTypes(availableTypes);
      setSelectedType(availableTypes.includes('PHONE') ? 'PHONE' : availableTypes[0] ?? '');
      setSelectedBrand('All');
      setSearch('');
      setVisibleCount(PAGE_SIZE);
    } catch {
      setError('We could not load the device list. Please check your connection and try again.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    scrollRef.current?.scrollTo({ y: 0, animated: false });
    void loadDevices();
  }, [__visit, loadDevices]);

  const brands = useMemo(() => [
    'All',
    ...Array.from(new Set(devices.filter((device) => device.type === selectedType).map((device) => device.brand))),
  ], [devices, selectedType]);
  const isSearching = search.trim().length > 0;
  const results = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (term) {
      return devices.filter((device) =>
        device.name.toLowerCase().includes(term) ||
        device.brand.toLowerCase().includes(term) ||
        `${device.brand} ${device.name}`.toLowerCase().includes(term),
      );
    }
    return devices.filter((device) =>
      device.type === selectedType && (selectedBrand === 'All' || device.brand === selectedBrand),
    );
  }, [devices, search, selectedBrand, selectedType]);

  useEffect(() => { setVisibleCount(PAGE_SIZE); }, [search, selectedBrand, selectedType]);

  const typeLabel = (type: string) => TYPE_LABELS[type] ?? type;

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
      <NavBar />
      <ScrollView ref={scrollRef} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
        <View style={styles.page}>
          <View style={styles.hero}>
            <View style={styles.heroCopy}>
              <View style={styles.badge}>
                <Ionicons name="flash" size={14} color={COLORS.greenDark} />
                <Text style={styles.badgeText}>eSIM compatibility</Text>
              </View>
              <Text style={styles.title}>Is your device eSIM ready?</Text>
              <Text style={styles.subtitle}>Search your phone, watch, tablet or laptop to see if it works with eSIM before you travel.</Text>
            </View>

            <View style={styles.searchCard}>
              <Text style={styles.searchLabel}>Check your device</Text>
              <View style={styles.searchBox}>
                <Ionicons name="search-outline" size={19} color={COLORS.muted} />
                <TextInput
                  value={search}
                  onChangeText={setSearch}
                  placeholder="Search a device, e.g. iPhone 15 or Galaxy S25"
                  placeholderTextColor="#8a9a92"
                  style={styles.searchInput}
                  autoCapitalize="none"
                  autoCorrect={false}
                  editable={!loading && !error}
                  returnKeyType="search"
                />
                {!!search && <Pressable onPress={() => setSearch('')} hitSlop={8} accessibilityLabel="Clear search" style={styles.clearButton}>
                  <Ionicons name="close" size={17} color="#fff" />
                </Pressable>}
              </View>

              {!loading && !error && !isSearching && <>
                <Text style={styles.filterHint}>Browse by device type:</Text>
                <View style={styles.chips}>
                  {types.map((type) => {
                    const count = devices.filter((device) => device.type === type).length;
                    const active = selectedType === type;
                    return <Pressable key={type} onPress={() => { setSelectedType(type); setSelectedBrand('All'); }} style={[styles.chip, active && styles.chipActive]}>
                      <Text style={[styles.chipText, active && styles.chipTextActive]}>{typeLabel(type)}</Text>
                      <Text style={[styles.count, active && styles.countActive]}>{count}</Text>
                    </Pressable>;
                  })}
                </View>
                {brands.length > 2 && <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.brandChips}>
                  {brands.map((brand) => {
                    const active = brand === selectedBrand;
                    return <Pressable key={brand} onPress={() => setSelectedBrand(brand)} style={[styles.chip, styles.smallChip, active && styles.chipActive]}>
                      <Text style={[styles.chipText, styles.smallChipText, active && styles.chipTextActive]}>{brand}</Text>
                    </Pressable>;
                  })}
                </ScrollView>}
              </>}
            </View>
          </View>

          {loading ? (
            <View style={styles.state}>
              <ActivityIndicator size="large" color={COLORS.green} />
              <Text style={styles.stateText}>Loading supported devices…</Text>
            </View>
          ) : error ? (
            <View style={styles.state}>
              <Ionicons name="cloud-offline-outline" size={30} color={COLORS.red} />
              <Text style={styles.errorText}>{error}</Text>
              <Pressable style={styles.primaryButton} onPress={() => void loadDevices()}><Text style={styles.primaryButtonText}>Try again</Text></Pressable>
            </View>
          ) : <>
            {isSearching && <View style={[styles.banner, results.length ? styles.bannerGood : styles.bannerBad]}>
              <Ionicons name={results.length ? 'checkmark-circle-outline' : 'alert-circle-outline'} size={20} color={results.length ? COLORS.greenDark : COLORS.red} />
              <Text style={[styles.bannerText, !results.length && styles.bannerTextBad]}>
                {results.length
                  ? `Good news! We found ${results.length} compatible ${results.length === 1 ? 'device' : 'devices'} matching “${search.trim()}”.`
                  : `No match for “${search.trim()}”. Your device may not support eSIM, or it may be listed under a different name. Try a shorter search.`}
              </Text>
            </View>}

            {!isSearching && !!results.length && <Text style={styles.resultsMeta}>Showing {Math.min(visibleCount, results.length)} of {results.length} devices</Text>}
            {!!results.length && <View style={styles.deviceGrid}>
              {results.slice(0, visibleCount).map((device) => <View key={`${device.type}|${device.brand}|${device.name}|${device.note}`} style={styles.deviceCard}>
                <View style={styles.deviceInfo}>
                  <Text style={styles.deviceBrand}>{device.brand}{isSearching ? ` · ${typeLabel(device.type)}` : ''}</Text>
                  <Text style={styles.deviceName}>{device.name}</Text>
                  {!!device.note && <Text style={styles.deviceNote}>{device.note}</Text>}
                </View>
                <View style={styles.checkCircle}><Ionicons name="checkmark" size={17} color={COLORS.green} /></View>
              </View>)}
            </View>}

            {!isSearching && !results.length && <Text style={styles.emptyResults}>No devices found in this category.</Text>}
            {visibleCount < results.length && <Pressable style={styles.moreButton} onPress={() => setVisibleCount((count) => count + PAGE_SIZE)}>
              <Text style={styles.moreButtonText}>Show more devices</Text>
            </Pressable>}
            <Text style={styles.disclaimer}>*Your device must also be carrier-unlocked to use an eSIM. Some regional versions of the models listed may not support eSIM.</Text>
          </>}
        </View>
        <Footer />
      </ScrollView>
    </SafeAreaView>
  );
}

const COLORS = {
  green: '#1a9b5b',
  greenDark: '#0f6b40',
  mint: '#eaf7f0',
  mintBorder: '#d3eddf',
  ink: '#101c16',
  muted: '#6b7a72',
  line: '#e6ebe8',
  red: '#c0392b',
};

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#fff' },
  page: { paddingHorizontal: 20, paddingTop: 34, paddingBottom: 28, backgroundColor: '#fff' },
  hero: { gap: 24 },
  heroCopy: { gap: 12 },
  badge: { alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 15, paddingVertical: 9, borderRadius: 999, backgroundColor: COLORS.mint },
  badgeText: { color: COLORS.greenDark, fontSize: 13, fontFamily: 'Lexend_600SemiBold' },
  title: { maxWidth: 560, color: COLORS.ink, fontSize: 36, lineHeight: 42, letterSpacing: -0.4, fontFamily: 'Lexend_600SemiBold' },
  subtitle: { color: COLORS.muted, fontSize: 15, lineHeight: 23, fontFamily: 'Lexend_500Medium' },
  searchCard: { padding: 18, backgroundColor: '#fff', borderWidth: 1, borderColor: COLORS.line, borderRadius: 22, shadowColor: '#101c16', shadowOpacity: 0.05, shadowRadius: 15, shadowOffset: { width: 0, height: 6 }, elevation: 2 },
  searchLabel: { marginBottom: 12, color: COLORS.ink, fontSize: 15, fontFamily: 'Lexend_600SemiBold' },
  searchBox: { minHeight: 54, flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 14, borderWidth: 1, borderColor: COLORS.mintBorder, borderRadius: 14, backgroundColor: COLORS.mint },
  searchInput: { flex: 1, minWidth: 0, height: 52, paddingVertical: 0, color: COLORS.ink, fontSize: 14, fontFamily: 'Lexend_500Medium' },
  clearButton: { width: 30, height: 30, borderRadius: 15, alignItems: 'center', justifyContent: 'center', backgroundColor: COLORS.green },
  filterHint: { marginTop: 19, marginBottom: 10, color: COLORS.muted, fontSize: 13, fontFamily: 'Lexend_500Medium' },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { minHeight: 38, flexDirection: 'row', alignItems: 'center', gap: 7, paddingHorizontal: 12, borderWidth: 1, borderColor: COLORS.line, borderRadius: 999, backgroundColor: '#fff' },
  chipActive: { borderColor: COLORS.green, backgroundColor: COLORS.green },
  chipText: { color: COLORS.ink, fontSize: 12, fontFamily: 'Lexend_500Medium' },
  chipTextActive: { color: '#fff', fontFamily: 'Lexend_600SemiBold' },
  count: { minWidth: 22, overflow: 'hidden', paddingHorizontal: 6, paddingVertical: 2, borderRadius: 99, backgroundColor: COLORS.mint, color: COLORS.greenDark, textAlign: 'center', fontSize: 10, fontFamily: 'Lexend_600SemiBold' },
  countActive: { backgroundColor: 'rgba(255,255,255,0.22)', color: '#fff' },
  brandChips: { gap: 8, marginTop: 14, paddingTop: 14, borderTopWidth: 1, borderTopColor: COLORS.line },
  smallChip: { minHeight: 34, paddingHorizontal: 12 },
  smallChipText: { fontSize: 12 },
  state: { alignItems: 'center', justifyContent: 'center', gap: 14, paddingVertical: 48, paddingHorizontal: 16 },
  stateText: { color: COLORS.muted, fontSize: 14, fontFamily: 'Lexend_500Medium' },
  errorText: { color: COLORS.red, textAlign: 'center', fontSize: 14, lineHeight: 21, fontFamily: 'Lexend_500Medium' },
  primaryButton: { paddingHorizontal: 25, paddingVertical: 12, borderRadius: 999, backgroundColor: COLORS.green },
  primaryButtonText: { color: '#fff', fontSize: 14, fontFamily: 'Lexend_600SemiBold' },
  banner: { flexDirection: 'row', alignItems: 'flex-start', gap: 10, marginTop: 24, padding: 14, borderRadius: 14, borderWidth: 1 },
  bannerGood: { borderColor: COLORS.mintBorder, backgroundColor: COLORS.mint },
  bannerBad: { borderColor: '#f6d3ce', backgroundColor: '#fdeeec' },
  bannerText: { flex: 1, color: COLORS.greenDark, fontSize: 13, lineHeight: 20, fontFamily: 'Lexend_500Medium' },
  bannerTextBad: { color: COLORS.red },
  resultsMeta: { marginTop: 24, color: COLORS.muted, fontSize: 13, fontFamily: 'Lexend_500Medium' },
  deviceGrid: { gap: 12, marginTop: 18 },
  deviceCard: { minHeight: 94, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12, padding: 16, borderWidth: 1, borderColor: COLORS.line, borderRadius: 17, backgroundColor: '#fff' },
  deviceInfo: { flex: 1, minWidth: 0 },
  deviceBrand: { color: COLORS.green, fontSize: 12, fontFamily: 'Lexend_600SemiBold' },
  deviceName: { marginTop: 4, color: COLORS.ink, fontSize: 15, lineHeight: 20, fontFamily: 'Lexend_600SemiBold' },
  deviceNote: { marginTop: 5, color: COLORS.muted, fontSize: 12, lineHeight: 17, fontFamily: 'Lexend_500Medium' },
  checkCircle: { width: 30, height: 30, borderRadius: 15, alignItems: 'center', justifyContent: 'center', backgroundColor: COLORS.mint },
  emptyResults: { marginTop: 24, color: COLORS.muted, fontSize: 14, textAlign: 'center', fontFamily: 'Lexend_500Medium' },
  moreButton: { alignSelf: 'center', marginTop: 24, paddingHorizontal: 25, paddingVertical: 12, borderWidth: 1, borderColor: COLORS.green, borderRadius: 999, backgroundColor: '#fff' },
  moreButtonText: { color: COLORS.greenDark, fontSize: 14, fontFamily: 'Lexend_600SemiBold' },
  disclaimer: { marginTop: 32, color: COLORS.muted, fontSize: 12, lineHeight: 19, fontFamily: 'Lexend_500Medium' },
});
