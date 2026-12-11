import { View, Text, StyleSheet, ScrollView, Pressable, Linking, useWindowDimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { NavBar } from '@/components/NavBar';
import { Footer } from '@/components/Footer';

const GREEN = '#208e63';
const SECTIONS: Record<string, { heading?: string; paragraphs?: string[]; bullets?: string[] }[]> = {
  'Customer Support': [
    { paragraphs: ["Welcome to our eSIMify.me customer support center! We're here to help make your eSIM experience seamless and hassle-free. Whether you're new to eSIM technology or have encountered a technical issue, our team is ready to assist."] },
    { heading: 'Our Support Resources', paragraphs: ['Browse our FAQs for answers about eSIM technology, device compatibility, data plans, and more. If you cannot find the answer you need, our support team is just a message away.'] },
    { heading: 'Technical Support', paragraphs: ['Need personalized assistance or have a specific inquiry? Contact our customer support team by email. We will do our best to make your eSIM experience smooth and enjoyable.'] },
  ],
  'Privacy Policy': [
    { paragraphs: ['eSIMify.me collects, uses, shares, and protects specific information about users of our website and digital platforms. This policy explains how we collect and use information transparently.', 'We are dedicated to respecting and preserving your privacy.'] },
    { heading: 'Information collection', paragraphs: ['We collect personal information when you use our website or apply for a product or service, request information, or contact us with a complaint or question. We may also receive information from partner organizations where you have allowed them to share it with us.'] },
    { heading: 'Cookies', paragraphs: ['Cookies help us understand how visitors use our website and improve it to meet their needs. You can choose to accept or reject cookies through the prompt shown in your browser.'] },
    { heading: 'Personal information we collect', bullets: ['Name, address, phone number, date of birth, and email address.', 'Payment and banking information needed to process transactions.', 'Communications with our support team and account, payment, and subscription information.', 'Service usage information such as call and message logs, network quality, browsing duration, and approximate location where applicable.'] },
    { heading: 'How we use personal information', bullets: ['Fulfill orders and keep you informed about them.', 'Manage your account, payments, and customer support requests.', 'Provide information about products and services where permitted.', 'Maintain network quality, prevent fraud, and recover debts.', 'Understand how customers use our services and improve them.'] },
    { heading: 'Sharing personal information', paragraphs: ['We may share information with service partners fulfilling your order, fraud-prevention or credit agencies, debt recovery agencies, law enforcement, regulators, courts, public authorities, or emergency services when permitted or required. We may also share information to protect against fraud, theft, or other threats.'] },
    { heading: 'Keeping information secure', paragraphs: ['We use measures intended to protect your information against unauthorized access, loss, or destruction. Service providers who handle information for us must follow appropriate safeguards. Internet communications may still be vulnerable to risks outside our control.'] },
    { heading: 'Your privacy rights', paragraphs: ['Contact our customer support team if you believe information we hold is inaccurate and needs to be changed. We will post updates to this policy on our website.'] },
  ],
  'Terms of Service': [
    { paragraphs: ['These terms and conditions apply to our services. Please read and understand them before using our products and services.'] },
    { heading: 'Nature of Service', paragraphs: ['eSIMify.me offers eSIM technology for compatible devices. An eSIM is not a physical card; device compatibility information is available on our website.'] },
    { heading: 'Rates', paragraphs: ['Plan rates vary by service and destination. Plan features and conditions are listed with each offer. Rates may change, and service will stop when the plan data is used or its validity expires.'] },
    { heading: 'Payment', paragraphs: ['You are responsible for applicable charges incurred when paying for our services. Contact us in writing about a billing dispute with the relevant details so we can review it.'] },
    { heading: 'eSIM service and usage', paragraphs: ['Purchasing and activating an eSIM plan signifies your agreement to these terms. We work to provide reliable service, but coverage and quality may vary, especially when using overseas networks. Plans are for personal use and may not be resold or used for abusive, illegal, fraudulent, nuisance, or criminal activities.'] },
    { heading: 'Roaming', paragraphs: ['Use plans in accordance with the provider’s fair usage policy and plan inclusions. Review your plan carefully to avoid charges for services that are not included.'] },
    { heading: 'Loss of eSIM', paragraphs: ['Tell us promptly if your eSIM is lost, stolen, or destroyed. Replacement activation codes may incur a separate charge.'] },
    { heading: 'Changes and suspension', paragraphs: ['We may update these terms or our services. Where appropriate, we will provide notice of material changes. We may suspend service if these terms are breached, a plan expires, or payment or network misuse concerns arise. You may end your agreement by notifying us in writing.'] },
    { heading: 'Personal data and entire agreement', paragraphs: ['We may provide required personal information to authorities where local law requires it. These terms, our Privacy Policy, and our Cancellation and Refund Policy make up the agreement governing your use of our services.'] },
  ],
  'Cancellation & Refund Policy': [
    { heading: 'Cancelling your order', paragraphs: ['To request cancellation, contact our support team with your order number and a valid reason. If you have difficulty activating an eSIM or recharge, contact support for assistance.'] },
    { heading: 'Refunds', paragraphs: ['Refund eligibility depends on the circumstances. If you believe you qualify, contact us through our website or support team with your order details.', 'For a device compatibility issue, 40% of the total amount may be deducted.', 'Approved refunds are typically processed within a few business days. Contact support if you have questions or encounter a discrepancy.'] },
  ],
};

export function PublicInfoPage({ title }: { title: keyof typeof SECTIONS }) {
  const router = useRouter();
  const wide = useWindowDimensions().width >= 768;
  return <SafeAreaView style={s.root} edges={['top', 'left', 'right']}>
    <NavBar />
    <ScrollView showsVerticalScrollIndicator={false}>
      <View style={[s.banner, wide && s.bannerWide]}>
        <Text style={[s.title, wide && s.titleWide]} accessibilityRole="header">{title}</Text>
        <View style={s.breadcrumb}>
          <Pressable onPress={() => router.replace('/welcome')} accessibilityRole="link"><Text style={s.crumbLink}>Home</Text></Pressable>
          <Ionicons name="chevron-forward" size={13} color="#667085" />
          <Text style={s.crumbCurrent}>{title}</Text>
        </View>
      </View>
      <View style={[s.content, wide && s.contentWide]}>
        {SECTIONS[title].map((section, i) => <View key={`${section.heading ?? 'intro'}-${i}`} style={s.section}>
          {section.heading && <Text style={s.heading}>{section.heading}</Text>}
          {section.paragraphs?.map((p, j) => <Text key={j} style={s.paragraph}>{p}</Text>)}
          {section.bullets?.map((item, j) => <View key={j} style={s.bulletRow}><Text style={s.bullet}>•</Text><Text style={s.bulletText}>{item}</Text></View>)}
          {section.heading === 'Our Support Resources' && <Pressable onPress={() => router.push('/faq')} style={s.action}><Ionicons name="help-circle-outline" size={20} color={GREEN}/><Text style={s.actionText}>Browse FAQs</Text><Ionicons name="arrow-forward" size={16} color={GREEN}/></Pressable>}
          {section.heading === 'Technical Support' && <Pressable onPress={() => Linking.openURL('mailto:support@esimify.me').catch(() => {})} style={s.action}><Ionicons name="mail-outline" size={20} color={GREEN}/><Text style={s.actionText}>support@esimify.me</Text><Ionicons name="arrow-forward" size={16} color={GREEN}/></Pressable>}
        </View>)}
      </View>
      <Footer />
    </ScrollView>
  </SafeAreaView>;
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#fff' },
  banner: { alignItems: 'center', backgroundColor: 'rgba(32,142,99,0.12)', paddingVertical: 32, paddingHorizontal: 20 },
  bannerWide: { paddingVertical: 56 },
  title: { fontSize: 28, fontFamily: 'Lexend_600SemiBold', color: '#16201c', textAlign: 'center' },
  titleWide: { fontSize: 42 },
  breadcrumb: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 12 },
  crumbLink: { fontSize: 14, fontFamily: 'Lexend_500Medium', color: GREEN },
  crumbCurrent: { fontSize: 14, fontFamily: 'Lexend_500Medium', color: '#667085' },
  content: { width: '100%', alignSelf: 'center', paddingHorizontal: 20, paddingTop: 24, paddingBottom: 16 },
  contentWide: { maxWidth: 960, paddingTop: 40 },
  section: { padding: 18, borderWidth: 1, borderColor: '#eaece9', borderRadius: 14, marginBottom: 14, backgroundColor: '#fff' },
  heading: { fontSize: 19, lineHeight: 27, fontFamily: 'Lexend_600SemiBold', color: '#16201c', marginBottom: 10 },
  paragraph: { fontSize: 14, lineHeight: 23, fontFamily: 'Lexend_500Medium', color: '#667085', marginBottom: 10 },
  bulletRow: { flexDirection: 'row', gap: 10, marginBottom: 9 },
  bullet: { color: GREEN, fontSize: 18, lineHeight: 23 },
  bulletText: { flex: 1, fontSize: 14, lineHeight: 22, fontFamily: 'Lexend_500Medium', color: '#667085' },
  action: { flexDirection: 'row', alignItems: 'center', gap: 9, alignSelf: 'flex-start', borderRadius: 10, backgroundColor: '#f2faf5', paddingHorizontal: 13, paddingVertical: 11, marginTop: 4 },
  actionText: { color: GREEN, fontSize: 14, fontFamily: 'Lexend_600SemiBold' },
});
