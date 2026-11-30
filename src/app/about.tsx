import { View, Text, StyleSheet, ScrollView, Pressable, useWindowDimensions } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { NavBar } from '@/components/NavBar';
import { Footer } from '@/components/Footer';

const C = {
  white: '#ffffff',
  ink: '#16201c',
  gray: '#667085',
  border: '#eaece9',
  green: '#208e63',
  green100: '#e6f5ec',
};

// Bootstrap "md" breakpoint, as used by the web page
const BP_MD = 768;

const SECTIONS = [
  {
    title: 'Our Mission',
    paragraphs: [
      'At eSIMIFY, we cherish the way this world is connected and passionately work towards finding newer ways to foster this connection. Playing our part in this digitally evolving world, we strive to offer the best products and services that cater to the needs of our customers just right.',
    ],
  },
  {
    title: 'What do we offer?',
    paragraphs: [
      'We offer our customers relief from the hassle of buying and installing a SIM card onto their cellular phones. Yes, a universal problem, physical SIM card management slows down the process of seamless connectivity. Then comes eSIMIFY with an excellent solution- eSIM technology.',
      'We make eSIM technology accessible to you which eliminates physical SIM cards out of the picture. The eSIM technology makes it possible to get cellular connection and internet connectivity directly on your phone. Communication becomes hassle-free and quick, no matter where in the world you are.',
      'The eSIM service also allows quick and easy purchase of local services while allowing you to activate several plans all at once.',
    ],
  },
  {
    title: 'Welcome to the future of seamless communication',
    paragraphs: [
      'eSIMIFY is a leading online eSIM store that brings the eSIM technology technology closer to you. As a partner with leading cellular service providers, we bring you the highest quality solution powered by modern tech- eSIM technology.',
      'The eSIM technology comes as the best way to communicate when you travel across the world. No more changing of sims or buying new services every time you cross international borders.',
      'Matching the pace of digital development, we are continuously working towards bringing better and more efficient solutions for our customers.',
    ],
  },
  {
    title: 'A name you can trust',
    paragraphs: [
      'Here at eSIMIFY, we are a team of people who love to cater to your communication needs. Our company has expanded graciously adding more passionate people all along. With a deep understanding of the hesitation around eSIM technology, we welcome you to trust us because we are telecom professionals with years of experience in delivering the best solutions. It’s about time for the world’s largest mobile phone seller to come up with a phone without a physical sim card. That will be the day the eSIM technology will shine in its full glory. Our every step is dedicated to making that happen, ASAP!',
    ],
  },
];

export default function AboutScreen() {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const isWide = width >= BP_MD;

  return (
    <SafeAreaView style={s.root} edges={['top', 'left', 'right']}>
      <NavBar onSignin={() => router.push('/(auth)/login')} />
      <ScrollView contentContainerStyle={s.scroll} showsVerticalScrollIndicator={false}>
        {/* Page banner with title and breadcrumb */}
        <View style={[s.banner, isWide && s.bannerWide]}>
          <Text style={[s.h1, isWide && s.h1Wide]} accessibilityRole="header">
            About us
          </Text>
          <View style={s.breadcrumb}>
            <Pressable onPress={() => router.push('/')} accessibilityRole="link" hitSlop={12}>
              <Text style={s.crumbLink}>Home</Text>
            </Pressable>
            <Ionicons name="chevron-forward" size={13} color={C.gray} />
            <Text style={s.crumbCurrent}>About Us</Text>
          </View>
        </View>

        {/* Content: centered 10/12 column on wide screens, full width on phones */}
        <View style={[s.body, isWide && s.bodyWide]}>
          {SECTIONS.map((section) => (
            <View key={section.title} style={[s.section, isWide && s.sectionWide]}>
              <Text style={[s.h2, isWide && s.h2Wide]} accessibilityRole="header">
                {section.title}
              </Text>
              {section.paragraphs.map((paragraph, index) => (
                <Text key={index} style={[s.p, isWide && s.pWide]}>
                  {paragraph}
                </Text>
              ))}
            </View>
          ))}
        </View>
        <Footer />
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: C.white },
  scroll: { paddingBottom: 40 },

  banner: {
    alignItems: 'center',
    backgroundColor: C.green100,
    paddingVertical: 32,
    paddingHorizontal: 20,
  },
  bannerWide: { paddingVertical: 56 },
  h1: { fontSize: 28, fontFamily: 'Lexend_600SemiBold', color: C.ink, textAlign: 'center' },
  h1Wide: { fontSize: 42 },
  breadcrumb: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 12 },
  crumbLink: { fontSize: 14, fontFamily: 'Lexend_500Medium', color: C.green },
  crumbCurrent: { fontSize: 14, fontFamily: 'Lexend_500Medium', color: C.gray },

  body: { width: '100%', alignSelf: 'center', paddingHorizontal: 20, paddingTop: 24 },
  bodyWide: { width: '83.33%', maxWidth: 950, paddingTop: 48 },
  section: { marginBottom: 16, gap: 10 },
  sectionWide: { marginBottom: 24 },
  h2: { fontSize: 20, lineHeight: 28, fontFamily: 'Lexend_600SemiBold', color: C.ink },
  h2Wide: { fontSize: 26, lineHeight: 34 },
  p: { fontSize: 14, lineHeight: 23, fontFamily: 'Lexend_500Medium', color: C.gray },
  pWide: { fontSize: 16, lineHeight: 27 },
});