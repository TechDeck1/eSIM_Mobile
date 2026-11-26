import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Image,
  ImageBackground,
  Linking,
  Platform,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useState } from 'react';

// ─── Brand colours (mirror web theme) ────────────────────────────────────────
const C = {
  green900: '#0d5c37',
  green700: '#157a49',
  green600: '#1a9c5b',
  green500: '#22b56a',
  green100: '#e6f5ec',
  green50: '#f2faf5',
  ink: '#16201c',
  gray: '#667085',
  border: '#eaece9',
  white: '#ffffff',
  primaryBtn: '#208e63',
};

// ─── Static data ──────────────────────────────────────────────────────────────
const POPULAR = [
  { name: 'UK', flag: require('@/assets/images/flag-uk.png') },
  { name: 'USA', flag: require('@/assets/images/flag-usa.png') },
  { name: 'Australia', flag: require('@/assets/images/flag-aus.png') },
  { name: 'France', flag: require('@/assets/images/flag-france.png') },
  { name: 'UAE', flag: require('@/assets/images/flag-uae.png') },
  { name: 'India', flag: require('@/assets/images/flag-india.png') },
];

const FEATURES = [
  {
    icon: '🌐',
    title: '200+ Destinations',
    sub: 'Global coverage',
  },
  {
    icon: '⚡',
    title: 'Instant eSIM Delivery',
    sub: 'QR code in seconds',
  },
  {
    icon: '✅',
    title: 'No Roaming Charges',
    sub: 'Save more, travel more',
  },
  {
    icon: '📱',
    title: 'Works on Major Devices',
    sub: 'iOS & Android',
  },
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

function NavBar({ onLogin, onSignup }: { onLogin: () => void; onSignup: () => void }) {
  return (
    <View style={nav.bar}>
      <Image source={require('@/assets/images/icon.png')} style={nav.logo} resizeMode="contain" />
      <View style={nav.actions}>
        <TouchableOpacity onPress={onLogin} style={nav.loginBtn}>
          <Text style={nav.loginText}>Log in</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={onSignup} style={nav.signupBtn}>
          <Text style={nav.signupText}>Get Started</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const nav = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 14,
    backgroundColor: C.white,
    borderBottomWidth: 1,
    borderBottomColor: C.border,
  },
  logo: { width: 90, height: 32 },
  actions: { flexDirection: 'row', gap: 10 },
  loginBtn: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: C.border,
  },
  loginText: { fontSize: 13, fontFamily: 'Lexend_600SemiBold', color: C.ink },
  signupBtn: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 10,
    backgroundColor: C.primaryBtn,
  },
  signupText: { fontSize: 13, fontFamily: 'Lexend_600SemiBold', color: C.white },
});

function HeroSection({
  onSearch,
  onPopularPress,
  onGetStarted,
}: {
  onSearch: (q: string) => void;
  onPopularPress: (name: string) => void;
  onGetStarted: () => void;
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
        <Text style={hero.eyebrowText}>⚡  Instant eSIM. Global Connection.</Text>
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
        <View style={hero.searchRow}>
          <Text style={hero.searchIcon}>🔍</Text>
          <TextInput
            style={hero.searchInput}
            placeholder="Search a country or destination"
            placeholderTextColor="#9aa4b2"
            value={query}
            onChangeText={handleChange}
            returnKeyType="search"
          />
          <TouchableOpacity style={hero.searchGo} onPress={() => onSearch(query)}>
            <Text style={hero.searchGoArrow}>→</Text>
          </TouchableOpacity>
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

      {/* CTA button */}
      <TouchableOpacity style={hero.ctaBtn} onPress={onGetStarted}>
        <Text style={hero.ctaBtnText}>Get Started — It's Free</Text>
      </TouchableOpacity>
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
    backgroundColor: C.green100,
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 999,
    marginBottom: 20,
  },
  eyebrowText: {
    color: C.green900,
    fontSize: 12,
    fontFamily: 'Lexend_600SemiBold',
  },
  h1: {
    fontSize: 34,
    lineHeight: 42,
    fontFamily: 'Lexend_600SemiBold',
    color: C.ink,
    letterSpacing: -0.5,
    marginBottom: 14,
  },
  accent: { color: C.green600 },
  lead: {
    color: C.gray,
    fontSize: 15,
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
    height: 220,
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
  searchIcon: { fontSize: 15 },
  searchInput: {
    flex: 1,
    fontSize: 14,
    fontFamily: 'Lexend_500Medium',
    color: C.ink,
    paddingVertical: Platform.OS === 'ios' ? 8 : 6,
  },
  searchGo: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: C.green700,
    alignItems: 'center',
    justifyContent: 'center',
  },
  searchGoArrow: { color: C.white, fontSize: 18, fontFamily: 'Lexend_600SemiBold' },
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
  chipText: { fontSize: 13, fontFamily: 'Lexend_500Medium', color: C.ink },
  ctaBtn: {
    backgroundColor: C.primaryBtn,
    paddingVertical: 16,
    borderRadius: 14,
    alignItems: 'center',
  },
  ctaBtnText: { color: C.white, fontSize: 16, fontFamily: 'Lexend_600SemiBold' },
});

function FeatureStrip() {
  return (
    <View style={feat.strip}>
      {FEATURES.map((f) => (
        <View key={f.title} style={feat.item}>
          <View style={feat.iconWrap}>
            <Text style={feat.icon}>{f.icon}</Text>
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
  icon: { fontSize: 20 },
  text: { flex: 1 },
  title: { fontSize: 14, fontFamily: 'Lexend_600SemiBold', color: C.ink },
  sub: { fontSize: 12, fontFamily: 'Lexend_500Medium', color: C.gray, marginTop: 2 },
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

function PlansSection({ onGetStarted }: { onGetStarted: () => void }) {
  const plans = [
    {
      name: 'Europe Explorer',
      data: '5 GB',
      days: 15,
      price: '$9.99',
      bg: require('@/assets/images/card1.png'),
    },
    {
      name: 'Asia Connect',
      data: '3 GB',
      days: 10,
      price: '$6.99',
      bg: require('@/assets/images/card4.png'),
    },
    {
      name: 'Global Roamer',
      data: '10 GB',
      days: 30,
      price: '$19.99',
      bg: require('@/assets/images/card3.png'),
    },
  ];

  return (
    <View style={plans2.section}>
      <Text style={plans2.eyebrow}>eSIM PLANS</Text>
      <Text style={plans2.heading}>Most popular plans</Text>

      {plans.map((p) => (
        <ImageBackground
          key={p.name}
          source={p.bg}
          style={plans2.card}
          imageStyle={plans2.cardImage}
        >
          <View style={plans2.overlay} />
          <View style={plans2.cardBody}>
            <Text style={plans2.cardName}>{p.name}</Text>
            <Text style={plans2.cardMeta}>
              {p.data} · {p.days} days
            </Text>
            <View style={plans2.cardFooter}>
              <Text style={plans2.price}>{p.price}</Text>
              <TouchableOpacity style={plans2.addBtn} onPress={onGetStarted}>
                <Text style={plans2.addBtnText}>Add to basket</Text>
              </TouchableOpacity>
            </View>
          </View>
        </ImageBackground>
      ))}
    </View>
  );
}

const plans2 = StyleSheet.create({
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
  card: {
    borderRadius: 20,
    overflow: 'hidden',
    minHeight: 180,
    justifyContent: 'flex-end',
    marginBottom: 16,
  },
  cardImage: { borderRadius: 20 },
  overlay: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(0,0,0,0.42)',
    borderRadius: 20,
  },
  cardBody: { padding: 18 },
  cardName: { color: C.white, fontSize: 16, fontFamily: 'Lexend_600SemiBold' },
  cardMeta: {
    color: 'rgba(255,255,255,0.82)',
    fontSize: 13,
    fontFamily: 'Lexend_500Medium',
    marginTop: 4,
    marginBottom: 14,
  },
  cardFooter: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  price: { color: C.white, fontSize: 18, fontFamily: 'Lexend_600SemiBold' },
  addBtn: {
    backgroundColor: C.primaryBtn,
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderRadius: 10,
  },
  addBtnText: { color: C.white, fontSize: 13, fontFamily: 'Lexend_600SemiBold' },
});

function FAQSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <View style={faq.section}>
      <Text style={faq.heading}>Frequently Asked Questions</Text>
      {FAQS.map((item, i) => {
        const open = openIndex === i;
        return (
          <View key={i} style={faq.item}>
            <TouchableOpacity
              style={faq.questionRow}
              onPress={() => setOpenIndex(open ? null : i)}
              activeOpacity={0.7}
            >
              <Text style={faq.question}>{item.q}</Text>
              <Text style={[faq.chevron, open && faq.chevronOpen]}>{open ? '−' : '+'}</Text>
            </TouchableOpacity>
            {open && <Text style={faq.answer}>{item.a}</Text>}
          </View>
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
  },
  heading: {
    fontSize: 24,
    fontFamily: 'Lexend_600SemiBold',
    color: C.ink,
    marginBottom: 24,
    textAlign: 'center',
  },
  item: {
    borderBottomWidth: 1,
    borderBottomColor: C.border,
    paddingVertical: 16,
  },
  questionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  question: {
    flex: 1,
    fontSize: 15,
    fontFamily: 'Lexend_600SemiBold',
    color: C.ink,
    lineHeight: 22,
  },
  chevron: { fontSize: 22, color: C.green700, fontFamily: 'Lexend_500Medium' },
  chevronOpen: { color: C.green700 },
  answer: {
    marginTop: 12,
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
          Stay connected,{'\n'}anywhere you travel with eSIMify.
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

// ─── Main screen ──────────────────────────────────────────────────────────────
export default function WelcomeScreen() {
  const router = useRouter();

  function goLogin() {
    router.push('/(auth)/login');
  }

  function goSignup() {
    router.push('/(auth)/register');
  }

  function handleSearch(_q: string) {
    // Wire to real country search later
  }

  function handlePopular(_name: string) {
    router.push('/(auth)/register');
  }

  return (
    <SafeAreaView style={s.root} edges={['top']}>
      <NavBar onLogin={goLogin} onSignup={goSignup} />
      <ScrollView
        style={s.scroll}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={s.content}
      >
        <HeroSection onSearch={handleSearch} onPopularPress={handlePopular} onGetStarted={goSignup} />
        <FeatureStrip />
        <TrustBar />
        <HowItWorks />
        <PlansSection onGetStarted={goSignup} />
        <FAQSection />
        <CTABanner onPress={goSignup} />
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: C.white },
  scroll: { flex: 1 },
  content: { paddingBottom: 24 },
});
