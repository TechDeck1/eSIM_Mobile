import { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Image, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Footer } from '@/components/Footer';
import { NavBar } from '@/components/NavBar';
import { useCountryPlans } from '@/hooks/use-country-plans';
import type { Country } from '@/types/country';
import { countryImageUrl, countrySlug } from '@/utils/country';
import { searchCountries } from '@/services/countryService';

type CountryPlansScreenProps = {
  countryName: string;
};

const theme = {
  ground: '#ffffff',
  surface: '#f7faf8',
  primary: '#108658',
  text: '#171717',
  textSecondary: '#666666',
  border: '#e5e7eb',
  error: '#b42318',
};

export function CountryPlansScreen({ countryName }: CountryPlansScreenProps) {
  const router = useRouter();
  const { country, products, coverage, loadingCountry, loadingPlans, error } = useCountryPlans(countryName);
  const [selectedId, setSelectedId] = useState('');
  const [search, setSearch] = useState('');
  const [suggestions, setSuggestions] = useState<Country[]>([]);
  const title = country?.countryName ?? countryName ?? 'Destination';
  const selectedProduct = useMemo(
    () => products.find((item) => item.stripeProductId === selectedId) ?? products[0],
    [products, selectedId],
  );
  const selectedDetails = selectedProduct
    ? [
        selectedProduct.productbltpnt1,
        (selectedProduct.validityDays ?? selectedProduct.ValidityDays)
          ? `Valid for ${selectedProduct.validityDays ?? selectedProduct.ValidityDays} Days`
          : undefined,
        selectedProduct.productbltpnt2,
        selectedProduct.productbltpnt3,
        selectedProduct.productbltpnt4,
        selectedProduct.productbltpnt5,
        selectedProduct.productbltpnt6,
        selectedProduct.productbltpnt7,
      ].filter((item): item is string => Boolean(item))
    : [];

  useEffect(() => setSelectedId(products[0]?.stripeProductId ?? ''), [products]);

  useEffect(() => {
    const term = search.trim();
    if (term.length < 2) {
      setSuggestions([]);
      return;
    }

    let cancelled = false;
    const timeout = setTimeout(() => {
      searchCountries(term)
        .then((items) => { if (!cancelled) setSuggestions(items); })
        .catch(() => { if (!cancelled) setSuggestions([]); });
    }, 250);

    return () => {
      cancelled = true;
      clearTimeout(timeout);
    };
  }, [search]);

  const selectCountry = (name: string) => {
    setSearch('');
    setSuggestions([]);
    router.push(`/travel-esim-${countrySlug(name)}` as never);
  };

  return (
    <SafeAreaView style={[styles.root, { backgroundColor: theme.ground }]} edges={['top', 'left', 'right']}>
      <NavBar onSignin={() => router.push('/(auth)/login')} />
      <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
        <View style={styles.pageContent}>
        <Text style={[styles.title, { color: theme.text }]}>
          Buy Data Only eSIM for <Text style={{ color: theme.primary }}>{title}</Text>
        </Text>

        <View style={styles.searchContainer}>
          <View style={[styles.searchBox, { borderColor: theme.border, backgroundColor: theme.ground }]}>
            <Ionicons name="search-outline" size={19} color={theme.textSecondary} />
            <TextInput
              style={[styles.searchInput, { color: theme.text }]}
              value={search}
              onChangeText={setSearch}
              placeholder="Search eSIM plans for 170+ Countries"
              placeholderTextColor={theme.textSecondary}
              autoCorrect={false}
              autoCapitalize="none"
            />
          </View>

          {suggestions.length > 0 && (
            <View style={[styles.suggestions, { backgroundColor: theme.ground, borderColor: theme.border }]}>
              {suggestions.map((item) => (
                <Pressable
                  key={`${item.countryId}-${item.countryName}`}
                  onPress={() => selectCountry(item.countryName)}
                  style={[styles.suggestion, { borderBottomColor: theme.border }]}
                >
                  <Text style={[styles.body, { color: theme.text }]}>{item.countryName}</Text>
                  <Ionicons name="chevron-forward" size={16} color={theme.textSecondary} />
                </Pressable>
              ))}
            </View>
          )}
        </View>

        {loadingCountry ? (
          <LoadingState message={`Loading ${title}...`} />
        ) : error ? (
          <Text style={[styles.body, { color: theme.error }]}>{error}</Text>
        ) : (
          <View style={styles.countrySection}>
            {country?.countryImage ? (
              <Image source={{ uri: countryImageUrl(country.countryImage) ?? undefined }} style={styles.countryImage} resizeMode="cover" />
            ) : (
              <View style={[styles.countryImage, styles.imagePlaceholder]}>
                <Ionicons name="globe-outline" size={42} color={theme.primary} />
              </View>
            )}

            <Text style={[styles.sectionTitle, { color: theme.text }]}>
              Data Only eSIM <Text style={{ color: theme.primary }}>Plans</Text>
            </Text>

            {loadingPlans ? (
              <LoadingState message={`Loading plans for ${title}...`} />
            ) : products.length === 0 ? (
              <Text style={[styles.body, { color: theme.textSecondary }]}>No plans are currently available for {title}.</Text>
            ) : (
              <>
                {selectedProduct && (
                  <Text style={[styles.price, { color: theme.primary }]}>
                    {selectedProduct.productCurrencySymbol}{Number(selectedProduct.productPricePublic).toFixed(2)}{' '}
                    <Text style={[styles.currency, { color: theme.textSecondary }]}>{selectedProduct.productCurrency}</Text>
                  </Text>
                )}

                <View style={styles.planOptions}>
                  {products.map((product) => {
                    const selected = selectedProduct?.stripeProductId === product.stripeProductId;
                    return (
                      <Pressable
                        key={product.stripeProductId}
                        onPress={() => setSelectedId(product.stripeProductId)}
                        accessibilityRole="radio"
                        accessibilityState={{ selected }}
                        style={[styles.planOption, { borderColor: selected ? theme.primary : theme.border, backgroundColor: selected ? theme.primary : theme.ground }]}
                      >
                        <Text style={[styles.planOptionText, { color: selected ? '#ffffff' : theme.text }]}>{product.productName}</Text>
                      </Pressable>
                    );
                  })}
                </View>

                <View style={styles.description}>
                  <Text style={[styles.descriptionTitle, { color: theme.text }]}>Description</Text>
                  {selectedDetails.length > 0 ? selectedDetails.map((detail, index) => (
                    <View key={`${index}-${detail}`} style={styles.detailRow}>
                      <Ionicons name="checkmark" size={17} color={theme.primary} />
                      <Text style={[styles.body, styles.detailText, { color: theme.textSecondary }]}>{detail}</Text>
                    </View>
                  )) : selectedProduct?.productDescription ? (
                    <Text style={[styles.body, { color: theme.textSecondary }]}>{selectedProduct.productDescription}</Text>
                  ) : null}
                </View>

                {coverage.length > 0 && (
                  <View style={[styles.coverage, { backgroundColor: theme.surface }]}>
                    <Text style={[styles.planName, { color: theme.text }]}>Coverage</Text>
                    <Text style={[styles.body, { color: theme.textSecondary }]}>{coverage.join(', ')}</Text>
                  </View>
                )}

                <Pressable style={[styles.buyButton, { backgroundColor: theme.primary }]} onPress={() => router.push('/(auth)/login')}>
                  <Text style={styles.buyButtonText}>Buy Now</Text>
                  <Ionicons name="arrow-forward" size={18} color="#fff" />
                </Pressable>
              </>
            )}
          </View>
        )}
        </View>
        <HowItWorks />
        <CountryFaq coverage={coverage} />
        <Footer />
      </ScrollView>
    </SafeAreaView>
  );
}

function HowItWorks() {
  return (
    <View style={styles.howSection}>
      <Text style={styles.sectionHeading}>How it <Text style={styles.accent}>works</Text></Text>
      <View style={styles.steps}>
        <HowStep image={require('@/assets/images/qr-scan.png')} title="Scan the QR code" text="Open the Camera app and scan the QR code." />
        <HowStep image={require('@/assets/images/tap.png')} title="Tap to activate" text={'Tap the “Cellular Plan Detected” notification.'} />
        <HowStep icon="settings-outline" title="Complete Installation" text="Follow the prompts to finish setup, and make sure Data Roaming is on in Settings." />
      </View>
      <View style={styles.howImageFrame}>
        <Image source={require('@/assets/images/phone.jpg')} style={styles.howImage} resizeMode="contain" />
      </View>
    </View>
  );
}

function HowStep({ image, icon, title, text }: { image?: number; icon?: keyof typeof Ionicons.glyphMap; title: string; text: string }) {
  return (
    <View style={styles.step}>
      {image ? (
        <Image source={image} style={styles.stepIcon} resizeMode="contain" />
      ) : (
        <View style={styles.stepIconFallback}><Ionicons name={icon ?? 'checkmark-circle-outline'} size={28} color={theme.primary} /></View>
      )}
      <View style={styles.stepCopy}>
        <Text style={styles.stepTitle}>{title}</Text>
        <Text style={styles.stepText}>{text}</Text>
      </View>
    </View>
  );
}

function CountryFaq({ coverage }: { coverage: string[] }) {
  const [openFaq, setOpenFaq] = useState(0);
  const faqItems = [
    {
      question: 'How do I activate my eSIM?',
      answer: 'Open the Camera app on the device where you want to install the eSIM and scan the QR code. Tap the Cellular Plan Detected notification, follow the installation prompts, then enable Data Roaming for your new eSIM in Settings.',
    },
    {
      question: 'Does the eSIM come with a phone number?',
      answer: 'No. eSIM plans provide mobile data and do not include a phone number.',
    },
    {
      question: 'Which countries are covered?',
      answer: coverage.length ? coverage.join(', ') : 'Coverage depends on the selected plan. Check the plan details above for supported destinations.',
    },
    {
      question: 'Can I use it on more than one device?',
      answer: 'Usually, one eSIM can be installed on one device only. Some devices allow transfer, depending on the carrier.',
    },
    {
      question: 'How do I activate an eSIM using a manual activation code?',
      answer: 'If you cannot scan the QR code, open your device’s mobile or cellular settings, choose Add eSIM, and select the option to enter details manually. Enter the SM-DP+ address and activation code shown in your account, then follow the on-screen setup steps.',
    },
  ];

  return (
    <View style={styles.faqSection}>
      <Text style={styles.faqEyebrow}>FAQ</Text>
      <Text style={styles.sectionHeading}>Frequently Asked Questions</Text>
      <View style={styles.faqList}>
        {faqItems.map((item, index) => {
          const expanded = openFaq === index;
          return (
            <View key={item.question} style={styles.faqItem}>
              <Pressable
                onPress={() => setOpenFaq(expanded ? -1 : index)}
                style={styles.faqQuestion}
                accessibilityRole="button"
                accessibilityState={{ expanded }}
              >
                <Text style={styles.faqQuestionText}>{item.question}</Text>
                <Ionicons name={expanded ? 'chevron-up' : 'chevron-down'} size={18} color={theme.text} />
              </Pressable>
              {expanded && <Text style={styles.faqAnswer}>{item.answer}</Text>}
            </View>
          );
        })}
      </View>
    </View>
  );
}

function LoadingState({ message }: { message: string }) {
  return (
    <View style={styles.loadingState}>
      <ActivityIndicator color={theme.primary} />
      <Text style={[styles.body, { color: theme.textSecondary }]}>{message}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  scrollContent: { paddingBottom: 0, backgroundColor: '#ffffff' },
  pageContent: { paddingHorizontal: 20, paddingTop: 20, paddingBottom: 24, gap: 18, backgroundColor: '#ffffff' },
  title: { fontSize: 26, lineHeight: 35, fontFamily: 'Lexend_600SemiBold' },
  body: { fontSize: 14, lineHeight: 22, fontFamily: 'Lexend_500Medium' },
  searchContainer: { position: 'relative', zIndex: 10, elevation: 10 },
  searchBox: { height: 50, borderWidth: 1, borderRadius: 12, paddingHorizontal: 14, flexDirection: 'row', alignItems: 'center', gap: 10 },
  searchInput: { flex: 1, height: '100%', fontSize: 14, fontFamily: 'Lexend_500Medium' },
  suggestions: { position: 'absolute', top: 56, left: 0, right: 0, zIndex: 20, elevation: 20, borderWidth: 1, borderRadius: 12, overflow: 'hidden', shadowColor: '#000000', shadowOffset: { width: 0, height: 5 }, shadowOpacity: 0.12, shadowRadius: 10 },
  suggestion: { minHeight: 44, paddingHorizontal: 14, borderBottomWidth: StyleSheet.hairlineWidth, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  countrySection: { gap: 14 },
  countryImage: { width: '100%', height: 190, borderRadius: 16 },
  imagePlaceholder: { backgroundColor: '#eaf5ee', alignItems: 'center', justifyContent: 'center' },
  loadingState: { minHeight: 100, alignItems: 'center', justifyContent: 'center', gap: 10 },
  sectionTitle: { fontSize: 22, fontFamily: 'Lexend_600SemiBold' },
  price: { fontSize: 28, fontFamily: 'Lexend_600SemiBold' },
  currency: { fontSize: 14, fontFamily: 'Lexend_500Medium' },
  planOptions: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  planOption: { minHeight: 40, borderWidth: 1, borderRadius: 5, paddingHorizontal: 16, paddingVertical: 9, justifyContent: 'center' },
  planOptionText: { fontSize: 14, fontFamily: 'Lexend_600SemiBold' },
  description: { gap: 8 },
  descriptionTitle: { fontSize: 18, fontFamily: 'Lexend_600SemiBold' },
  detailRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 7 },
  detailText: { flex: 1 },
  planName: { fontSize: 15, fontFamily: 'Lexend_600SemiBold' },
  coverage: { borderRadius: 12, padding: 14, gap: 6 },
  buyButton: { minHeight: 48, borderRadius: 10, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  buyButtonText: { color: '#fff', fontSize: 15, fontFamily: 'Lexend_600SemiBold' },
  howSection: { padding: 20, backgroundColor: '#f7faff', gap: 18 },
  sectionHeading: { color: '#171717', fontSize: 24, lineHeight: 32, textAlign: 'center', fontFamily: 'Lexend_600SemiBold' },
  accent: { color: '#2f6bc8' },
  steps: { gap: 14 },
  step: { flexDirection: 'row', alignItems: 'center', gap: 14, backgroundColor: '#ffffff', borderRadius: 12, padding: 14 },
  stepIcon: { width: 48, height: 48 },
  stepIconFallback: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center', backgroundColor: '#ffffff', borderRadius: 24 },
  stepCopy: { flex: 1, gap: 4 },
  stepTitle: { color: '#171717', fontSize: 16, fontFamily: 'Lexend_600SemiBold' },
  stepText: { color: '#666666', fontSize: 13, lineHeight: 20, fontFamily: 'Lexend_500Medium' },
  howImageFrame: { width: '100%', aspectRatio: 612 / 920, maxHeight: 560, alignSelf: 'center', borderRadius: 10, overflow: 'hidden', backgroundColor: '#f7faff' },
  howImage: { width: '100%', height: '100%' },
  faqSection: { paddingHorizontal: 20, paddingTop: 28, paddingBottom: 8, gap: 12, backgroundColor: '#f7faff' },
  faqEyebrow: { color: '#2f6bc8', fontSize: 14, textAlign: 'center', fontFamily: 'Lexend_600SemiBold' },
  faqList: { gap: 10 },
  faqItem: { backgroundColor: '#ffffff', borderWidth: 1, borderColor: '#e5e7eb', borderRadius: 10, overflow: 'hidden' },
  faqQuestion: { minHeight: 52, paddingHorizontal: 14, paddingVertical: 12, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  faqQuestionText: { flex: 1, color: '#171717', fontSize: 14, lineHeight: 21, fontFamily: 'Lexend_600SemiBold' },
  faqAnswer: { paddingHorizontal: 14, paddingBottom: 14, color: '#555555', fontSize: 13, lineHeight: 21, fontFamily: 'Lexend_500Medium' },
});
