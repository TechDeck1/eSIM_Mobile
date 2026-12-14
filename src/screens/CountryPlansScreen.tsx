import { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Image, KeyboardAvoidingView, LayoutAnimation, Modal, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, UIManager, View } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Footer } from '@/components/Footer';
import { NavBar } from '@/components/NavBar';
import { FaqAccordionItem } from '@/components/FaqAccordionItem';
import { useCountryPlans } from '@/hooks/use-country-plans';
import type { CountryCoverageItem, DestinationSearchResult } from '@/types/country';
import { countryImageUrl, countrySlug } from '@/utils/country';
import { searchDestinations } from '@/services/countryService';
import { useStore } from '@/store';

type CountryPlansScreenProps = {
  countryName: string;
  productId?: string;
};

const COVERAGE_PREVIEW_COUNT = 12;

if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

const theme = {
  ground: '#ffffff',
  surface: '#f7faf8',
  primary: '#108658',
  text: '#171717',
  textSecondary: '#666666',
  border: '#e5e7eb',
  error: '#b42318',
};

export function CountryPlansScreen({ countryName, productId }: CountryPlansScreenProps) {
  const router = useRouter();
  const { addToCart, openCart, cartReady, user, signIn } = useStore();
  const { country, products, coverage, loadingCountry, loadingPlans, error } = useCountryPlans(countryName);
  const [selectedId, setSelectedId] = useState('');
  const [detailsExpanded, setDetailsExpanded] = useState(false);
  const [coverageExpanded, setCoverageExpanded] = useState(false);
  const [search, setSearch] = useState('');
  const [suggestions, setSuggestions] = useState<DestinationSearchResult[]>([]);
  const [loginVisible, setLoginVisible] = useState(false);
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [loginLoading, setLoginLoading] = useState(false);
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const title = country?.countryName ?? countryName ?? 'Destination';

  useEffect(() => {
    setCoverageExpanded(false);
    setDetailsExpanded(false);
  }, [country?.countryName]);

  useEffect(() => {
    if (productId && products.some((product) => product.stripeProductId === productId)) {
      setSelectedId(productId);
    } else if (!productId) {
      setSelectedId('');
    }
  }, [productId, products]);

  useEffect(() => {
    setDetailsExpanded(false);
  }, [selectedId]);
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

  useEffect(() => {
    const term = search.trim();
    if (term.length < 2) return;

    let cancelled = false;
    const timeout = setTimeout(() => {
      searchDestinations(term)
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

  const addSelectedProduct = () => {
    if (!selectedProduct) return;
    addToCart(selectedProduct, title);
    openCart();
  };

  const handleAddToCart = () => {
    if (!selectedProduct || !cartReady) return;
    addSelectedProduct();
  };

  const handleLoginAndAdd = async () => {
    setLoginError('');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(loginEmail.trim())) {
      setLoginError('Enter a valid email address.');
      return;
    }
    if (!loginPassword) {
      setLoginError('Enter your password.');
      return;
    }
    setLoginLoading(true);
    try {
      await signIn({ email: loginEmail.trim(), password: loginPassword });
      setLoginVisible(false);
      setLoginPassword('');
      addSelectedProduct();
    } catch (loginFailure) {
      setLoginError(loginFailure instanceof Error ? loginFailure.message : 'Unable to sign in. Please try again.');
    } finally {
      setLoginLoading(false);
    }
  };

  return (
    <SafeAreaView style={[styles.root, { backgroundColor: theme.ground }]} edges={['top', 'left', 'right']}>
      <NavBar />
      <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
        <View style={styles.pageContent}>
        <View style={styles.titleRow}>
          <Pressable
            style={[styles.backButton, { backgroundColor: theme.surface, borderColor: theme.border }]}
            onPress={() => router.canGoBack() ? router.back() : router.replace('/destinations')}
            accessibilityRole="button"
            accessibilityLabel="Back to destinations"
          >
            <Ionicons name="arrow-back" size={19} color={theme.text} />
          </Pressable>
          <Text style={[styles.title, { color: theme.text }]}>
            Buy Data Only eSIM for <Text style={{ color: theme.primary }}>{title}</Text>
          </Text>
        </View>

        <View style={styles.searchContainer}>
          <View style={[styles.searchBox, { borderColor: theme.border, backgroundColor: theme.ground }]}>
            <Ionicons name="search-outline" size={19} color={theme.textSecondary} />
            <TextInput
              style={[styles.searchInput, { color: theme.text }]}
              value={search}
              onChangeText={(value) => {
                setSearch(value);
                if (value.trim().length < 2) setSuggestions([]);
              }}
              placeholder="Search eSIM plans for 170+ Countries"
              placeholderTextColor={theme.textSecondary}
              autoCorrect={false}
              autoCapitalize="none"
            />
          </View>

          {search.trim().length >= 2 && suggestions.length > 0 && (
            <View style={[styles.suggestions, { backgroundColor: theme.ground, borderColor: theme.border }]}>
              {suggestions.map((item) => (
                <Pressable
                  key={`${item.city ?? 'country'}-${item.countryCode ?? item.country}-${item.displayName}`}
                  onPress={() => selectCountry(item.country)}
                  style={[styles.suggestion, { borderBottomColor: theme.border }]}
                >
                  <Text style={[styles.body, { color: theme.text }]}>{item.displayName}</Text>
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

                <Pressable
                  style={[styles.buyButton, { backgroundColor: theme.primary, opacity: cartReady ? 1 : 0.6 }]}
                  disabled={!cartReady || !selectedProduct}
                  onPress={handleAddToCart}
                  accessibilityRole="button"
                >
                  <Ionicons name="cart-outline" size={18} color="#fff" />
                  <Text style={styles.buyButtonText}>Add to Cart</Text>
                </Pressable>

                <View style={[styles.description, { backgroundColor: theme.surface, borderColor: theme.border }]}>
                  <Pressable
                    style={styles.descriptionHeading}
                    onPress={() => {
                      LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
                      setDetailsExpanded((expanded) => !expanded);
                    }}
                    accessibilityRole="button"
                    accessibilityState={{ expanded: detailsExpanded }}
                    accessibilityLabel={detailsExpanded ? 'Hide plan details' : 'Show plan details'}
                  >
                    <View style={[styles.descriptionHeadingIcon, { backgroundColor: theme.ground }]}>
                      <Ionicons name="list-outline" size={18} color={theme.primary} />
                    </View>
                    <View style={styles.descriptionHeadingCopy}>
                      <Text style={[styles.descriptionTitle, { color: theme.text }]}>Plan details</Text>
                      <Text style={[styles.descriptionSubtitle, { color: theme.textSecondary }]}>{detailsExpanded ? 'What’s included in this plan' : 'Tap to view plan details'}</Text>
                    </View>
                    <Ionicons name={detailsExpanded ? 'chevron-up' : 'chevron-down'} size={19} color={theme.textSecondary} />
                  </Pressable>
                  {detailsExpanded && (selectedDetails.length > 0 ? selectedDetails.map((detail, index) => (
                    <View key={`${index}-${detail}`} style={[styles.detailRow, { backgroundColor: theme.ground }]}>
                      <View style={styles.detailIcon}>
                        <Ionicons name="checkmark" size={13} color={theme.primary} />
                      </View>
                      <Text style={[styles.body, styles.detailText, { color: theme.textSecondary }]}>{detail}</Text>
                    </View>
                  )) : selectedProduct?.productDescription ? (
                    <Text style={[styles.body, styles.descriptionFallback, { color: theme.textSecondary, backgroundColor: theme.ground }]}>{selectedProduct.productDescription}</Text>
                  ) : null)}
                </View>

                {coverage.length > 0 && (
                  <View style={[styles.coverage, { backgroundColor: theme.surface, borderColor: theme.border }]}>
                    <View style={styles.coverageHeader}>
                      <Text style={[styles.planName, { color: theme.text }]}>Coverage In</Text>
                      <Text style={styles.coverageCount}>{coverage.length} {coverage.length === 1 ? 'country' : 'countries'}</Text>
                    </View>
                    <View style={styles.coverageCountries}>
                      {coverage.slice(0, coverageExpanded ? undefined : COVERAGE_PREVIEW_COUNT).map((item) => (
                        <View key={item.code || item.name} style={[styles.coverageCountry, { backgroundColor: theme.ground, borderColor: theme.border }]}>
                          {!!item.flag && <Text style={styles.coverageFlag}>{item.flag}</Text>}
                          <Text style={[styles.coverageCountryText, { color: theme.text }]} numberOfLines={1}>{item.name}</Text>
                          {!!item.code && <Text style={styles.coverageCode}>{item.code}</Text>}
                        </View>
                      ))}
                    </View>
                    {coverage.length > COVERAGE_PREVIEW_COUNT && (
                      <Pressable
                        style={styles.coverageToggle}
                        onPress={() => setCoverageExpanded((expanded) => !expanded)}
                        accessibilityRole="button"
                        accessibilityState={{ expanded: coverageExpanded }}
                      >
                        <Text style={styles.coverageToggleText}>
                          {coverageExpanded ? 'Show less' : `Show all ${coverage.length} countries`}
                        </Text>
                        <Ionicons name={coverageExpanded ? 'chevron-up' : 'chevron-down'} size={16} color={theme.primary} />
                      </Pressable>
                    )}
                  </View>
                )}

              </>
            )}
          </View>
        )}
        </View>
        <HowItWorks />
        <CountryFaq coverage={coverage} />
        <Footer />
      </ScrollView>
      <Modal
        visible={loginVisible}
        transparent
        animationType="fade"
        statusBarTranslucent
        onRequestClose={() => { if (!loginLoading) setLoginVisible(false); }}
      >
        <View style={styles.loginModalBackdrop}>
          <Pressable
            style={StyleSheet.absoluteFill}
            onPress={() => { if (!loginLoading) setLoginVisible(false); }}
            accessibilityLabel="Close sign-in dialog"
          />
          <KeyboardAvoidingView style={styles.loginModalKeyboard} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
            <View style={styles.loginModalCard}>
              <View style={styles.loginModalHeader}>
                <View style={styles.loginModalIcon}><Ionicons name="cart-outline" size={22} color={theme.primary} /></View>
                <Pressable onPress={() => setLoginVisible(false)} hitSlop={10} disabled={loginLoading} accessibilityLabel="Close sign-in dialog">
                  <Ionicons name="close" size={23} color="#667085" />
                </Pressable>
              </View>
              <View style={styles.loginModalCopy}>
                <Text style={styles.loginModalTitle}>Sign in to add this plan</Text>
                <Text style={styles.loginModalSubtitle}>Sign in to your eSIMify.me account and we&apos;ll add your selected plan to the basket.</Text>
              </View>
              <TextInput
                style={styles.loginInput}
                value={loginEmail}
                onChangeText={(value) => { setLoginEmail(value); setLoginError(''); }}
                placeholder="Email address"
                placeholderTextColor="#98A2B3"
                autoCapitalize="none"
                keyboardType="email-address"
                autoComplete="email"
                editable={!loginLoading}
              />
              <View style={styles.loginPasswordWrap}>
                <TextInput
                  style={styles.loginPasswordInput}
                  value={loginPassword}
                  onChangeText={(value) => { setLoginPassword(value); setLoginError(''); }}
                  placeholder="Password"
                  placeholderTextColor="#98A2B3"
                  secureTextEntry={!showLoginPassword}
                  autoCapitalize="none"
                  autoComplete="current-password"
                  editable={!loginLoading}
                  onSubmitEditing={() => void handleLoginAndAdd()}
                  returnKeyType="done"
                />
                <Pressable onPress={() => setShowLoginPassword((visible) => !visible)} hitSlop={10} accessibilityLabel={showLoginPassword ? 'Hide password' : 'Show password'}>
                  <Ionicons name={showLoginPassword ? 'eye-off-outline' : 'eye-outline'} size={20} color="#667085" />
                </Pressable>
              </View>
              {!!loginError && <Text style={styles.loginError} accessibilityRole="alert">{loginError}</Text>}
              <Pressable style={[styles.loginSubmit, loginLoading && styles.loginSubmitDisabled]} onPress={() => void handleLoginAndAdd()} disabled={loginLoading}>
                {loginLoading ? <ActivityIndicator color="#fff" /> : <Text style={styles.loginSubmitText}>Sign In & Add to Cart</Text>}
              </Pressable>
            </View>
          </KeyboardAvoidingView>
        </View>
      </Modal>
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

function CountryFaq({ coverage }: { coverage: CountryCoverageItem[] }) {
  const [openFaq, setOpenFaq] = useState(-1);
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
      answer: coverage.length ? 'Supported destinations are listed individually in the Coverage in section above.' : 'Coverage depends on the selected plan. Check the plan details above for supported destinations.',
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
      <Text style={styles.sectionHeading}>Frequently Asked Questions</Text>
      <View style={styles.faqList}>
        {faqItems.map((item, index) => {
          const expanded = openFaq === index;
          return (
            <FaqAccordionItem
              key={item.question}
              question={item.question}
              expanded={expanded}
              onToggle={() => setOpenFaq(expanded ? -1 : index)}
              answer={<Text style={styles.faqAnswer}>{item.answer}</Text>}
            />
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
  titleRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 10 },
  backButton: { width: 38, height: 38, flexShrink: 0, alignItems: 'center', justifyContent: 'center', borderRadius: 19, borderWidth: 1 },
  title: { flex: 1, fontSize: 26, lineHeight: 35, fontFamily: 'Lexend_600SemiBold' },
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
  description: { gap: 9, padding: 14, borderRadius: 14, borderWidth: 1 },
  descriptionHeading: { flexDirection: 'row', alignItems: 'center', gap: 11, paddingBottom: 3 },
  descriptionHeadingIcon: { width: 38, height: 38, borderRadius: 11, alignItems: 'center', justifyContent: 'center' },
  descriptionHeadingCopy: { flex: 1, gap: 2 },
  descriptionTitle: { fontSize: 16, fontFamily: 'Lexend_600SemiBold' },
  descriptionSubtitle: { fontSize: 11, fontFamily: 'Lexend_500Medium' },
  detailRow: { minHeight: 42, flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 11, paddingVertical: 8, borderRadius: 9 },
  detailIcon: { width: 22, height: 22, alignItems: 'center', justifyContent: 'center', borderRadius: 11, backgroundColor: '#e6f5ec' },
  detailText: { flex: 1 },
  descriptionFallback: { padding: 12, borderRadius: 9, overflow: 'hidden' },
  planName: { fontSize: 15, fontFamily: 'Lexend_600SemiBold' },
  coverage: { borderRadius: 12, padding: 14, gap: 12, borderWidth: 1 },
  coverageHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 },
  coverageCount: { color: '#0d6efd', backgroundColor: 'rgba(13, 110, 253, 0.08)', paddingHorizontal: 12, paddingVertical: 4, overflow: 'hidden', borderRadius: 999, fontSize: 12, fontFamily: 'Lexend_600SemiBold' },
  coverageCountries: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  coverageCountry: { width: '48%', minHeight: 42, flexDirection: 'row', alignItems: 'center', gap: 7, paddingHorizontal: 9, paddingVertical: 8, borderRadius: 10, borderWidth: 1 },
  coverageFlag: { fontSize: 18, lineHeight: 22 },
  coverageCountryText: { flex: 1, fontSize: 12, lineHeight: 16, fontFamily: 'Lexend_500Medium' },
  coverageCode: { color: '#475569', backgroundColor: '#f1f5f9', overflow: 'hidden', borderRadius: 6, paddingHorizontal: 6, paddingVertical: 2, fontSize: 10, fontFamily: 'Lexend_600SemiBold' },
  coverageToggle: { alignSelf: 'center', flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 16, paddingVertical: 8, borderWidth: 1, borderColor: '#0d6efd', borderRadius: 999 },
  coverageToggleText: { color: '#0d6efd', fontSize: 13, fontFamily: 'Lexend_600SemiBold' },
  buyButton: { minHeight: 48, borderRadius: 10, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  buyButtonText: { color: '#fff', fontSize: 15, fontFamily: 'Lexend_600SemiBold' },
  loginModalBackdrop: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 20, paddingVertical: 24, backgroundColor: 'rgba(16,24,40,0.58)' },
  loginModalKeyboard: { width: '100%', maxWidth: 440, alignSelf: 'center' },
  loginModalCard: { width: '100%', padding: 24, borderWidth: 1, borderColor: '#EAECF0', borderRadius: 20, backgroundColor: '#fff', gap: 16, elevation: 20, shadowColor: '#101828', shadowOffset: { width: 0, height: 12 }, shadowOpacity: 0.2, shadowRadius: 24 },
  loginModalHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  loginModalIcon: { width: 46, height: 46, alignItems: 'center', justifyContent: 'center', borderRadius: 15, backgroundColor: '#E6F5EC' },
  loginModalCopy: { gap: 6 },
  loginModalTitle: { color: '#16201c', fontSize: 21, lineHeight: 28, fontFamily: 'Lexend_600SemiBold' },
  loginModalSubtitle: { color: '#667085', fontSize: 13, lineHeight: 20, fontFamily: 'Lexend_500Medium' },
  loginInput: { minHeight: 52, paddingHorizontal: 15, borderWidth: 1, borderColor: '#D0D5DD', borderRadius: 11, backgroundColor: '#fff', color: '#16201c', fontSize: 14, fontFamily: 'Lexend_500Medium' },
  loginPasswordWrap: { minHeight: 52, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 15, borderWidth: 1, borderColor: '#D0D5DD', borderRadius: 11, backgroundColor: '#fff' },
  loginPasswordInput: { flex: 1, minHeight: 50, color: '#16201c', fontSize: 14, fontFamily: 'Lexend_500Medium' },
  loginError: { marginTop: -8, color: '#b42318', fontSize: 12, lineHeight: 17, fontFamily: 'Lexend_500Medium' },
  loginSubmit: { minHeight: 52, alignItems: 'center', justifyContent: 'center', marginTop: 2, borderRadius: 11, backgroundColor: '#157a49' },
  loginSubmitDisabled: { opacity: 0.65 },
  loginSubmitText: { color: '#fff', fontSize: 14, fontFamily: 'Lexend_600SemiBold' },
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
  faqList: { gap: 12 },
  faqAnswer: { color: '#667085', fontSize: 14, lineHeight: 22, fontFamily: 'Lexend_500Medium' },
});
