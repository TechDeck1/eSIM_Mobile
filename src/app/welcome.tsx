import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Image,
  Linking,
  Platform,
  ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NavBar } from '@/components/NavBar';
import { Footer } from '@/components/Footer';
import { FaqAccordionItem } from '@/components/FaqAccordionItem';
import { useEffect, useState } from 'react';
import { getMostPopularProducts, searchDestinations } from '@/services/countryService';
import type { CountryProduct, DestinationSearchResult } from '@/types/country';
import { countrySlug } from '@/utils/country';
import { useStore } from '@/store';

const C = {
  green900: '#0d5c37',
  green700: '#157a49',
  green600: '#1a9c5b',
  green100: '#e6f5ec',
  green50: '#f2faf5',
  ink: '#16201c',
  gray: '#667085',
  border: '#eaece9',
  white: '#ffffff',
};

const POPULAR = [
  { name: 'UK', flag: require('@/assets/images/flag-uk.png') },
  { name: 'USA', flag: require('@/assets/images/flag-usa.png') },
  { name: 'Australia', flag: require('@/assets/images/flag-aus.png') },
  { name: 'France', flag: require('@/assets/images/flag-france.png') },
  { name: 'UAE', flag: require('@/assets/images/flag-uae.png') },
  { name: 'India', flag: require('@/assets/images/flag-india.png') },
];

const FEATURES = [
  { icon: 'globe-outline', title: '200+ Destinations', sub: 'Global coverage' },
  { icon: 'flash', title: 'Instant eSIM Delivery', sub: 'QR code in seconds' },
  { icon: 'checkmark-circle-outline', title: 'No Roaming Charges', sub: 'Save more, travel more' },
  { icon: 'phone-portrait-outline', title: 'Works on Major Devices', sub: 'iOS & Android' },
];

const HOW_IT_WORKS = [
  {
    num: '01',
    title: 'Choose your destination',
    body: 'Browse eSIM plans for 200+ countries and select the data package that fits your trip.',
  },
  {
    num: '02',
    title: 'Receive your QR code',
    body: 'After purchase, your eSIM QR code is delivered instantly to your email.',
  },
  {
    num: '03',
    title: 'Scan & connect',
    body: 'Open your phone camera, scan the QR code and enable data roaming. Done!',
  },
];

const FAQS = [
  {
    q: 'How do I activate my eSIM?',
    a: 'Open your Camera app, point it at the QR code, tap "Cellular Plan Detected" and follow the on-screen prompts. Then enable Data Roaming in Settings.',
  },
  {
    q: 'Does the eSIM come with a phone number?',
    a: 'No. eSIMs only provide data plans and do not include a mobile number.',
  },
  {
    q: 'Which devices are compatible?',
    a: 'Most modern iPhones (XS and later) and Android devices that support eSIM technology work with our plans.',
  },
  {
    q: 'When does my plan start?',
    a: 'Your plan activates the first time you connect to a network using your eSIM, not at the time of purchase.',
  },
];

// ─── Sub-components ───────────────────────────────────────────────────────────

function HeroSection({
  onSearch,
  onSearchSubmit,
  onPopularPress,
  onSelectDestination,
  suggestions,
}: {
  onSearch: (q: string) => void;
  onSearchSubmit: (q: string) => void;
  onPopularPress: (name: string) => void;
  onSelectDestination: (destination: DestinationSearchResult) => void;
  suggestions: DestinationSearchResult[];
}) {
  const [query, setQuery] = useState('');

  function handleChange(text: string) {
    setQuery(text);
    onSearch(text);
  }

  return (
    <View style={hero.section}>
      {/* eyebrow */}
      <View style={hero.eyebrow}>
        <Ionicons name="flash" size={14} color={C.green900} />
        <Text style={hero.eyebrowText}>  Instant eSIM. Global Connection.</Text>
      </View>

      {/* headline */}
      <Text style={hero.h1}>
        Connect globally.{'\n'}Travel{' '}
        <Text style={hero.accent}>freely.</Text>
      </Text>

      {/* lead */}
      <Text style={hero.lead}>
        Fast, reliable and affordable eSIMs for 200+ destinations. No roaming fees. No physical
        SIM. Just instant connectivity wherever you go.
      </Text>

      {/* hero image */}
      <View style={hero.imageWrap}>
        <Image
          source={require('@/assets/images/top.png')}
          style={hero.heroImage}
          resizeMode="contain"
        />
      </View>

      {/* search card */}
      <View style={hero.searchCard}>
        <Text style={hero.searchLabel}>Where are you travelling?</Text>
        <View style={hero.searchArea}>
          <View style={hero.searchRow}>
            <Ionicons name="search-outline" size={18} color="#9aa4b2" />
            <TextInput
              style={hero.searchInput}
              placeholder="Search a country or destination"
              placeholderTextColor="#9aa4b2"
              value={query}
              onChangeText={handleChange}
              onSubmitEditing={() => onSearchSubmit(query)}
              returnKeyType="search"
              autoCorrect={false}
              autoCapitalize="none"
            />
          </View>

          {suggestions.length > 0 && (
            <View style={hero.suggestions}>
                {suggestions.map((destination, index) => (
                <TouchableOpacity
                  key={`${destination.city ?? 'country'}-${destination.countryCode ?? destination.country}-${index}`}
                  style={hero.suggestion}
                  onPress={() => onSelectDestination(destination)}
                  accessibilityRole="button"
                >
                  <Text style={hero.suggestionText}>{destination.displayName}</Text>
                  <Ionicons name="chevron-forward" size={16} color={C.gray} />
                </TouchableOpacity>
              ))}
            </View>
          )}
        </View>

        {/* popular destinations */}
        <Text style={hero.popularLabel}>Popular destinations:</Text>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={hero.popularList}
        >
          {POPULAR.map((item) => (
            <TouchableOpacity
              key={item.name}
              style={hero.chip}
              onPress={() => onPopularPress(item.name)}
            >
              <Image source={item.flag} style={hero.chipFlag} />
              <Text style={hero.chipText}>{item.name}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>
    </View>
  );
}

const hero = StyleSheet.create({
  section: {
    backgroundColor: C.white,
    paddingHorizontal: 20,
    paddingTop: 28,
    paddingBottom: 32,
  },
  eyebrow: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: C.green100,
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 999,
    marginBottom: 20,
  },
  eyebrowText: {
    color: C.green900,
    fontSize: 14,
    fontFamily: 'Lexend_600SemiBold',
  },
  h1: {
    fontSize: 38,
    lineHeight: 42,
    fontFamily: 'Lexend_600SemiBold',
    color: C.ink,
    letterSpacing: -0.5,
    marginBottom: 14,
  },
  accent: { color: C.green600 },
  lead: {
    color: C.gray,
    fontSize: 16,
    lineHeight: 24,
    fontFamily: 'Lexend_500Medium',
    marginBottom: 24,
  },
  imageWrap: {
    alignItems: 'center',
    marginBottom: 24,
  },
  heroImage: {
    width: '100%',
    height: 280,
  },
  searchCard: {
    backgroundColor: C.white,
    borderWidth: 1,
    borderColor: C.border,
    borderRadius: 20,
    padding: 20,
    shadowColor: '#101828',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.07,
    shadowRadius: 20,
    elevation: 4,
    marginBottom: 20,
  },
  searchLabel: {
    fontSize: 13,
    fontFamily: 'Lexend_600SemiBold',
    color: C.ink,
    marginBottom: 10,
  },
  searchArea: { position: 'relative', zIndex: 20, elevation: 20 },
  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: C.green50,
    borderWidth: 1,
    borderColor: C.border,
    borderRadius: 14,
    paddingLeft: 14,
    paddingRight: 6,
    paddingVertical: 6,
    gap: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    fontFamily: 'Lexend_500Medium',
    color: C.ink,
    paddingVertical: Platform.OS === 'ios' ? 8 : 6,
  },
  suggestions: {
    position: 'absolute',
    top: '100%',
    left: 0,
    right: 0,
    marginTop: 6,
    zIndex: 30,
    elevation: 30,
    backgroundColor: C.white,
    borderWidth: 1,
    borderColor: C.border,
    borderRadius: 12,
    overflow: 'hidden',
    shadowColor: '#101828',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.14,
    shadowRadius: 12,
  },
  suggestion: {
    minHeight: 46,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: C.border,
  },
  suggestionText: { color: C.ink, fontSize: 14, fontFamily: 'Lexend_500Medium' },
  popularLabel: {
    fontSize: 12,
    fontFamily: 'Lexend_500Medium',
    color: C.gray,
    marginTop: 16,
    marginBottom: 10,
  },
  popularList: { gap: 10 },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 999,
    backgroundColor: C.green50,
    borderWidth: 1,
    borderColor: C.border,
  },
  chipFlag: { width: 22, height: 22, borderRadius: 11 },
  chipText: { fontSize: 15, fontFamily: 'Lexend_500Medium', color: C.ink },
});

function FeatureStrip() {
  return (
    <View style={feat.strip}>
      {FEATURES.map((f) => (
        <View key={f.title} style={feat.item}>
          <View style={feat.iconWrap}>
            <Ionicons name={f.icon as any} size={22} color={C.green700} />
          </View>
          <View style={feat.text}>
            <Text style={feat.title}>{f.title}</Text>
            <Text style={feat.sub}>{f.sub}</Text>
          </View>
        </View>
      ))}
    </View>
  );
}

const feat = StyleSheet.create({
  strip: {
    backgroundColor: C.white,
    borderWidth: 1,
    borderColor: C.border,
    borderRadius: 20,
    marginHorizontal: 16,
    marginTop: 24,
    padding: 20,
    gap: 16,
    shadowColor: '#101828',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.05,
    shadowRadius: 16,
    elevation: 2,
  },
  item: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  iconWrap: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: C.green100,
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: { flex: 1 },
  title: { fontSize: 16, fontFamily: 'Lexend_600SemiBold', color: C.ink },
  sub: { fontSize: 14, fontFamily: 'Lexend_500Medium', color: C.gray, marginTop: 2 },
});

function TrustBar() {
  return (
    <View style={trust.bar}>
      <TouchableOpacity
        style={trust.tpBox}
        onPress={() => Linking.openURL('https://www.trustpilot.com')}
      >
        <Text style={trust.tpText}>★ Trustpilot</Text>
      </TouchableOpacity>
    </View>
  );
}

function FeaturedPlans({ products, loading, error, onBuy, onRetry, onViewAll }: {
  products: CountryProduct[];
  loading: boolean;
  error: string;
  onBuy: (product: CountryProduct) => void;
  onRetry: () => void;
  onViewAll: () => void;
}) {
  return (
    <View style={featured.section}>
      <View style={featured.headingRow}>
        <View style={featured.headingCopy}>
          <Text style={featured.eyebrow}>TRAVEL-READY CONNECTIVITY</Text>
          <Text style={featured.heading}>Popular eSIM plans</Text>
        </View>
        <TouchableOpacity onPress={onViewAll} accessibilityRole="link" style={featured.viewAll}>
          <Text style={featured.viewAllText}>View all</Text>
          <Ionicons name="arrow-forward" size={15} color={C.green700} />
        </TouchableOpacity>
      </View>
      {loading ? (
        <ActivityIndicator color={C.green700} style={{ paddingVertical: 28 }} />
      ) : error ? (
        <View style={featured.errorBox}>
          <Text style={featured.errorText}>{error}</Text>
          <TouchableOpacity onPress={onRetry}><Text style={featured.retryText}>Try again</Text></TouchableOpacity>
        </View>
      ) : (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={featured.list}>
          {products.filter((product): product is CountryProduct => !!product && typeof product === 'object').map((product, index) => {
            const plan = product.planType;
            const price = Number(product.productPricePublic ?? plan?.price);
            const dataMb = Number(plan?.dataQuotaMb);
            const data = Number.isFinite(dataMb) ? dataMb >= 1024 ? `${(dataMb / 1024).toFixed(dataMb % 1024 ? 1 : 0)} GB` : `${dataMb} MB` : product.productDescription || 'Data plan';
            return (
              <View key={`${product.stripeProductId || 'plan'}-${index}`} style={featured.card}>
                <View style={featured.cardTop}>
                  <View style={featured.badge}><Ionicons name="flash" size={12} color={C.green700} /><Text style={featured.badgeText}>Popular</Text></View>
                  {getFlagCode(product) ? (
                    <Image
                      source={{ uri: `https://flagcdn.com/w80/${getFlagCode(product)}.png` }}
                      style={featured.flag}
                      resizeMode="contain"
                      accessibilityLabel={`${getFlagCode(product).toUpperCase()} flag`}
                    />
                  ) : null}
                </View>
                <Text style={featured.planName} numberOfLines={2}>{plan?.name || product.productName || 'Travel eSIM'}</Text>
                <View style={featured.specs}>
                  <View style={featured.spec}><Ionicons name="cellular-outline" size={15} color={C.green700} /><Text style={featured.specText}>{data}</Text></View>
                  <View style={featured.spec}><Ionicons name="time-outline" size={15} color={C.green700} /><Text style={featured.specText}>{plan?.validityDays ?? '—'} days</Text></View>
                </View>
                <View style={featured.cardFooter}>
                  <View style={featured.priceWrap}>
                    <Text style={featured.priceLabel}>Price</Text>
                    <Text style={featured.price}>{product.productCurrencySymbol || '$'}{Number.isFinite(price) ? price.toFixed(2) : '—'}</Text>
                  </View>
                  <TouchableOpacity style={featured.buyButton} onPress={() => onBuy(product)} accessibilityRole="button">
                    <Text style={featured.buyButtonText}>Buy Now</Text>
                  </TouchableOpacity>
                </View>
              </View>
            );
          })}
        </ScrollView>
      )}
    </View>
  );
}

function getFlagCode(product: CountryProduct): string {
  const countriesEnabled = product.planType?.countriesEnabled ?? product.CountriesEnabled;
  const raw = Array.isArray(countriesEnabled) ? countriesEnabled[0] : countriesEnabled;
  const first = typeof raw === 'string' ? raw.split(',')[0].trim().toUpperCase() : '';

  // Most plan country lists use ISO2. Keep the product's ISO2 field as a fallback
  // for plans whose coverage list uses a code format we do not recognize here.
  if (/^[A-Z]{2}$/.test(first)) return first.toLowerCase();
  const iso3ToIso2: Record<string, string> = {
    ARE: 'ae', AUS: 'au', CAN: 'ca', CHE: 'ch', CHN: 'cn', DEU: 'de', ESP: 'es',
    FRA: 'fr', GBR: 'gb', IND: 'in', ITA: 'it', JPN: 'jp', MYS: 'my', SGP: 'sg',
    THA: 'th', TUR: 'tr', USA: 'us', VNM: 'vn',
  };
  if (/^[A-Z]{3}$/.test(first) && iso3ToIso2[first]) return iso3ToIso2[first];

  const fallback = typeof product.countryISO2Code === 'string'
    ? product.countryISO2Code.trim().toLowerCase()
    : '';
  return /^[a-z]{2}$/.test(fallback) ? fallback : '';
}

const featured = StyleSheet.create({
  section: { marginTop: 24, paddingVertical: 28, backgroundColor: C.white },
  headingRow: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', gap: 12, paddingHorizontal: 20, marginBottom: 18 },
  headingCopy: { flex: 1, gap: 5 },
  eyebrow: { color: C.green700, fontSize: 10, letterSpacing: 1, fontFamily: 'Lexend_600SemiBold' },
  heading: { color: C.ink, fontSize: 22, fontFamily: 'Lexend_600SemiBold' },
  viewAll: { flexDirection: 'row', alignItems: 'center', gap: 5, paddingVertical: 5 },
  viewAllText: { color: C.green700, fontSize: 12, fontFamily: 'Lexend_600SemiBold' },
  list: { gap: 12, paddingHorizontal: 20 },
  card: { width: 278, padding: 16, borderWidth: 1, borderColor: C.border, borderRadius: 16, backgroundColor: C.white, gap: 13, shadowColor: '#101828', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.06, shadowRadius: 10, elevation: 2 },
  cardTop: { minHeight: 26, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  badge: { flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 9, paddingVertical: 5, borderRadius: 999, backgroundColor: C.green100 },
  badgeText: { color: C.green700, fontSize: 10, fontFamily: 'Lexend_600SemiBold' },
  flag: { width: 28, height: 20, borderRadius: 2 },
  planName: { minHeight: 42, color: C.ink, fontSize: 16, lineHeight: 21, fontFamily: 'Lexend_600SemiBold' },
  specs: { flexDirection: 'row', gap: 16 },
  spec: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  specText: { color: C.gray, fontSize: 12, fontFamily: 'Lexend_500Medium' },
  cardFooter: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', gap: 10, paddingTop: 10, borderTopWidth: 1, borderTopColor: C.border },
  priceWrap: { gap: 2 },
  priceLabel: { color: C.gray, fontSize: 10, fontFamily: 'Lexend_500Medium' },
  price: { color: C.ink, fontSize: 18, fontFamily: 'Lexend_600SemiBold' },
  buyButton: { minHeight: 38, justifyContent: 'center', paddingHorizontal: 15, borderRadius: 9, backgroundColor: C.green700 },
  buyButtonText: { color: C.white, fontSize: 12, fontFamily: 'Lexend_600SemiBold' },
  errorBox: { alignItems: 'center', gap: 8, paddingHorizontal: 20, paddingVertical: 24 },
  errorText: { color: C.gray, fontSize: 13, textAlign: 'center', fontFamily: 'Lexend_500Medium' },
  retryText: { color: C.green700, fontSize: 13, fontFamily: 'Lexend_600SemiBold' },
});

const trust = StyleSheet.create({
  bar: {
    backgroundColor: C.green50,
    paddingVertical: 20,
    paddingHorizontal: 20,
    marginTop: 24,
    alignItems: 'center',
  },
  tpBox: {
    borderWidth: 2.5,
    borderColor: '#00b67a',
    borderRadius: 6,
    paddingHorizontal: 20,
    paddingVertical: 10,
    backgroundColor: C.white,
  },
  tpText: {
    fontSize: 20,
    fontFamily: 'Lexend_600SemiBold',
    color: '#191919',
  },
});

function HowItWorks() {
  return (
    <View style={hiw.section}>
      <Text style={hiw.eyebrow}>HOW IT WORKS</Text>
      <Text style={hiw.heading}>Three simple steps</Text>

      <Image
        source={require('@/assets/images/center-phone.png')}
        style={hiw.phoneImage}
        resizeMode="contain"
      />

      {HOW_IT_WORKS.map((step) => (
        <View key={step.num} style={hiw.card}>
          <View style={hiw.numBadge}>
            <Text style={hiw.numText}>{step.num}</Text>
          </View>
          <Text style={hiw.cardTitle}>{step.title}</Text>
          <Text style={hiw.cardBody}>{step.body}</Text>
        </View>
      ))}
    </View>
  );
}

const hiw = StyleSheet.create({
  section: {
    paddingHorizontal: 20,
    paddingTop: 40,
    paddingBottom: 16,
    backgroundColor: C.white,
    marginTop: 24,
  },
  eyebrow: {
    color: C.green700,
    fontSize: 11,
    fontFamily: 'Lexend_600SemiBold',
    letterSpacing: 1,
    marginBottom: 8,
  },
  heading: {
    fontSize: 26,
    fontFamily: 'Lexend_600SemiBold',
    color: C.ink,
    marginBottom: 24,
  },
  phoneImage: {
    width: '100%',
    height: 260,
    marginBottom: 28,
  },
  card: {
    backgroundColor: C.green50,
    borderRadius: 18,
    padding: 24,
    marginBottom: 14,
  },
  numBadge: {
    alignSelf: 'flex-start',
    backgroundColor: C.white,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    marginBottom: 12,
  },
  numText: { color: C.green700, fontSize: 12, fontFamily: 'Lexend_600SemiBold' },
  cardTitle: { fontSize: 17, fontFamily: 'Lexend_600SemiBold', color: C.ink, marginBottom: 8 },
  cardBody: { fontSize: 13, fontFamily: 'Lexend_500Medium', color: C.gray, lineHeight: 20 },
});

function FAQSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <View style={faq.section}>
      <Text style={faq.heading}>Frequently Asked Questions</Text>
      {FAQS.map((item, i) => {
        const open = openIndex === i;
        return (
          <FaqAccordionItem key={i} question={item.q} expanded={open} onToggle={() => setOpenIndex(open ? null : i)} answer={<Text style={faq.answer}>{item.a}</Text>} />
        );
      })}
    </View>
  );
}

const faq = StyleSheet.create({
  section: {
    paddingHorizontal: 20,
    paddingTop: 40,
    paddingBottom: 24,
    backgroundColor: C.white,
    marginTop: 24,
    gap: 12,
  },
  heading: {
    fontSize: 24,
    fontFamily: 'Lexend_600SemiBold',
    color: C.ink,
    marginBottom: 24,
    textAlign: 'center',
  },
  answer: {
    fontSize: 14,
    fontFamily: 'Lexend_500Medium',
    color: C.gray,
    lineHeight: 22,
  },
});

function CTABanner({ onPress }: { onPress: () => void }) {
  return (
    <View style={cta.banner}>
      <View style={cta.copy}>
        <Text style={cta.h2}>Ready for your next adventure?</Text>
        <Text style={cta.sub}>
          Stay connected,{'\n'}anywhere you travel with eSIMify.me.
        </Text>
      </View>
      <TouchableOpacity style={cta.btn} onPress={onPress}>
        <Text style={cta.btnText}>Explore eSIM plans</Text>
        <Text style={cta.arrow}>›</Text>
      </TouchableOpacity>
    </View>
  );
}

const cta = StyleSheet.create({
  banner: {
    backgroundColor: '#048f5f',
    marginHorizontal: 16,
    marginTop: 32,
    marginBottom: 40,
    borderRadius: 14,
    padding: 24,
    gap: 20,
  },
  copy: { gap: 6 },
  h2: { color: C.white, fontSize: 22, fontFamily: 'Lexend_600SemiBold', lineHeight: 28 },
  sub: { color: '#eafff2', fontSize: 13, fontFamily: 'Lexend_500Medium', lineHeight: 20 },
  btn: {
    backgroundColor: C.white,
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderRadius: 12,
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  btnText: { color: '#24c07a', fontSize: 15, fontFamily: 'Lexend_600SemiBold' },
  arrow: { color: '#24c07a', fontSize: 18, fontFamily: 'Lexend_600SemiBold' },
});

export default function WelcomeScreen() {
  const router = useRouter();
  const { currency, addToCart, openCart } = useStore();
  const [searchQuery, setSearchQuery] = useState('');
  const [countrySuggestions, setCountrySuggestions] = useState<DestinationSearchResult[]>([]);
  const [featuredRetry, setFeaturedRetry] = useState(0);
  const featuredRequestKey = `${currency}:${featuredRetry}`;
  const [featuredResult, setFeaturedResult] = useState<{
    key: string;
    products: CountryProduct[];
    error: string;
  }>({ key: '', products: [], error: '' });

  useEffect(() => {
    let cancelled = false;
    getMostPopularProducts(currency)
      .then((products) => {
        if (!cancelled) setFeaturedResult({ key: featuredRequestKey, products, error: '' });
      })
      .catch((loadError: unknown) => {
        if (!cancelled) {
          setFeaturedResult({
            key: featuredRequestKey,
            products: [],
            error: loadError instanceof Error ? loadError.message : 'Could not load popular plans.',
          });
        }
      });
    return () => { cancelled = true; };
  }, [currency, featuredRequestKey]);

  useEffect(() => {
    const term = searchQuery.trim();
    if (term.length < 2) {
      return;
    }

    let cancelled = false;
    const timeout = setTimeout(() => {
      searchDestinations(term)
        .then((destinations) => {
          if (!cancelled) setCountrySuggestions(destinations.slice(0, 8));
        })
        .catch(() => {
          if (!cancelled) setCountrySuggestions([]);
        });
    }, 250);

    return () => {
      cancelled = true;
      clearTimeout(timeout);
    };
  }, [searchQuery]);

function goDestinations() {
    router.push('/destinations');
  }

  function handleSearch(query: string) {
    setSearchQuery(query);
    if (query.trim().length < 2) {
      setCountrySuggestions([]);
    }
  }

  async function handleSearchSubmit(query: string) {
    const term = query.trim();
    if (term.length < 2) return;

    try {
      const destinations = await searchDestinations(term);
      const normalizedTerm = term.toLowerCase();
      const match = destinations.find((destination) =>
        [destination.displayName, destination.city, destination.country].some(
          (value) => value?.toLowerCase() === normalizedTerm,
        ),
      ) ?? (destinations.length === 1 ? destinations[0] : undefined);

      if (match) handleSelectDestination(match);
      else setCountrySuggestions(destinations.slice(0, 8));
    } catch {
      setCountrySuggestions([]);
    }
  }

  function handlePopular(name: string) {
    router.push(`/travel-plan-${countrySlug(name)}` as never);
  }

  function handleSelectDestination(destination: DestinationSearchResult) {
    setSearchQuery('');
    setCountrySuggestions([]);
    router.push(`/travel-plan-${countrySlug(destination.country)}` as never);
  }

  return (
    <SafeAreaView style={s.root} edges={['top']}>
      <NavBar />
      <ScrollView
        style={s.scroll}
        showsVerticalScrollIndicator={false}
      >
        <HeroSection
          onSearch={handleSearch}
          onSearchSubmit={handleSearchSubmit}
          onPopularPress={handlePopular}
          onSelectDestination={handleSelectDestination}
          suggestions={countrySuggestions}
        />
        <FeatureStrip />
        <TrustBar />
        <FeaturedPlans
          products={featuredResult.products}
          loading={featuredResult.key !== featuredRequestKey}
          error={featuredResult.key === featuredRequestKey ? featuredResult.error : ''}
          onRetry={() => setFeaturedRetry((value) => value + 1)}
          onViewAll={goDestinations}
          onBuy={(product) => {
            let country = product.planType?.name?.replace(/\s+\d+(?:\.\d+)?\s*GB.*$/i, '').trim() || 'Travel';
            if (product.countryISO2Code) {
              try { country = new Intl.DisplayNames(['en'], { type: 'region' }).of(product.countryISO2Code) || country; }
              catch { /* Use the country name from the plan if display names are unavailable. */ }
            }
            addToCart(product, country);
            openCart();
          }}
        />
        <HowItWorks />
        <FAQSection />
        <CTABanner onPress={goDestinations} />
        <Footer />
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: C.white },
  scroll: { flex: 1 },
});
