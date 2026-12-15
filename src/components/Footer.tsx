import { View, Text, StyleSheet, TouchableOpacity, Image, Linking } from 'react-native';
import { usePathname, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

const C = {
  green50: '#f2faf5',
  ink: '#16201c',
  gray: '#667085',
  border: '#eaece9',
  white: '#ffffff',
  primaryBtn: '#208e63',
};

const QUICK_LINKS = [
  { country: 'Switzerland', productId: 'prod_VPLt9XEvPypXwW', label: 'Switzerland 15GB - 30 Days' },
  { country: 'Canada', productId: 'prod_VPLNG4zn4Ky0hI', label: 'Canada 5GB - 10 Days' },
  { country: 'USA', productId: 'prod_VPLuy6zs1K1RYC', label: 'USA 15GB - 30 Days' },
  { country: 'UK', productId: 'prod_VPLaOxzFw34gv2', label: 'UK 10GB - 30 Days' },
];
export function Footer() {
  const router = useRouter();
  const pathname = usePathname();
  const openDeviceCompatibility = () => {
    if (pathname === '/supported-devices') {
      router.setParams({ __visit: String(Date.now()) });
      return;
    }
    router.push('/supported-devices');
  };
  return (
    <View style={foot.root}>
      <View style={foot.content}>
        <View style={foot.brand}>
          <View style={foot.brandTop}>
            <Image source={require('@/assets/images/esimifyme.png')} style={foot.logo} resizeMode="contain" />
            <View style={foot.social}>
              <TouchableOpacity accessibilityRole="link" accessibilityLabel="Instagram" onPress={() => Linking.openURL('https://www.instagram.com/esimify.me')} style={foot.socialBtn}>
                <Ionicons name="logo-instagram" size={18} color={C.white} />
              </TouchableOpacity>
              <TouchableOpacity accessibilityRole="link" accessibilityLabel="Facebook" onPress={() => Linking.openURL('https://www.facebook.com/profile.php?id=61556793082022')} style={foot.socialBtn}>
                <Ionicons name="logo-facebook" size={18} color={C.white} />
              </TouchableOpacity>
            </View>
          </View>
          <Text style={foot.brandText}>Global data plans for people with somewhere to be. Simple, instant and privately affordable.</Text>
        </View>
        <View style={foot.productSection}>
          <Text style={foot.h4}>Popular plans</Text>
          <View style={foot.productGrid}>
            {QUICK_LINKS.map((link) => (
              <TouchableOpacity
                key={link.productId}
                style={foot.productLink}
                onPress={() => router.push({
                  pathname: `/travel-esim-${link.country.toLowerCase()}`,
                  params: { productId: link.productId },
                } as never)}
                accessibilityRole="link"
              >
                <Text style={foot.productLinkText}>{link.label}</Text>
                <Ionicons name="arrow-forward" size={14} color={C.primaryBtn} />
              </TouchableOpacity>
            ))}
          </View>
        </View>
        <View style={foot.utilityColumns}>
          <View style={foot.col}>
            <Text style={foot.h4}>Company</Text>
            <TouchableOpacity onPress={() => router.push('/about')}><Text style={foot.link}>About us</Text></TouchableOpacity>
            <TouchableOpacity onPress={() => router.push('/blogs')}><Text style={foot.link}>Blog</Text></TouchableOpacity>
            <TouchableOpacity onPress={() => router.push('/become-partner')}><Text style={foot.link}>Become a Partner</Text></TouchableOpacity>
            <TouchableOpacity onPress={() => router.push('/support')}><Text style={foot.link}>Contact us</Text></TouchableOpacity>
          </View>
          <View style={foot.col}>
            <Text style={foot.h4}>Support</Text>
            <TouchableOpacity onPress={openDeviceCompatibility}><Text style={foot.link}>Device Compatibility</Text></TouchableOpacity>
            <TouchableOpacity onPress={() => router.push('/faq')}><Text style={foot.link}>FAQs</Text></TouchableOpacity>
            <TouchableOpacity onPress={() => router.push('/customer-support')}><Text style={foot.link}>Customer Support</Text></TouchableOpacity>
          </View>
        </View>
      </View>
      <View style={foot.bottom}>
        <View style={foot.legalRow}>
          <TouchableOpacity onPress={() => router.push('/privacy-policy')}><Text style={foot.legalLink}>Privacy Policy</Text></TouchableOpacity>
          <Text style={foot.separator}> | </Text>
          <TouchableOpacity onPress={() => router.push('/terms-of-service')}><Text style={foot.legalLink}>Terms of Service</Text></TouchableOpacity>
          <Text style={foot.separator}> | </Text>
          <TouchableOpacity onPress={() => router.push('/cancellation-and-refund-policy')}><Text style={foot.legalLink}>Refund Policy</Text></TouchableOpacity>
        </View>
        <Text style={foot.copy}>© 2026 eSIMify.me. All rights reserved.</Text>
      </View>
    </View>
  );
}

const foot = StyleSheet.create({
  root: { width: '100%', backgroundColor: C.green50, paddingHorizontal: 18, paddingTop: 26, paddingBottom: 20, marginTop: 24, borderTopWidth: 1, borderTopColor: C.border },
  content: { width: '100%', gap: 24 },
  brand: { width: '100%', gap: 10, padding: 16, borderRadius: 16, backgroundColor: C.green50 },
  brandTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  logo: { width: 116, height: 30 },
  brandText: { width: '100%', fontSize: 12, fontFamily: 'Lexend_500Medium', color: C.gray, lineHeight: 18 },
  social: { flexDirection: 'row', gap: 8 },
  socialBtn: { width: 32, height: 32, borderRadius: 16, backgroundColor: C.primaryBtn, alignItems: 'center', justifyContent: 'center' },
  productSection: { gap: 11 },
  productGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  productLink: { width: '47%', minHeight: 48, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 5, paddingHorizontal: 10, paddingVertical: 8, borderRadius: 10, borderWidth: 1, borderColor: C.border, backgroundColor: C.white },
  productLinkText: { flex: 1, color: C.gray, fontSize: 10, lineHeight: 14, fontFamily: 'Lexend_500Medium' },
  utilityColumns: { flexDirection: 'row', justifyContent: 'space-between', gap: 18 },
  col: { flex: 1, gap: 10, minWidth: 0 },
  h4: { fontSize: 13, fontFamily: 'Lexend_600SemiBold', color: C.ink, marginBottom: 2 },
  link: { fontSize: 12, lineHeight: 17, fontFamily: 'Lexend_500Medium', color: C.gray },
  bottom: { marginTop: 22, marginHorizontal: -18, marginBottom: -20, paddingHorizontal: 18, paddingTop: 14, paddingBottom: 20, borderTopWidth: 1, borderTopColor: C.border, backgroundColor: C.white, alignItems: 'center', gap: 10 },
  legalRow: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', alignItems: 'center' },
  legalLink: { fontSize: 12, fontFamily: 'Lexend_500Medium', color: C.primaryBtn },
  separator: { fontSize: 12, fontFamily: 'Lexend_500Medium', color: C.gray },
  copy: { fontSize: 12, fontFamily: 'Lexend_500Medium', color: C.gray, textAlign: 'center' },
});
