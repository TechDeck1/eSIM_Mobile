import { View, Text, StyleSheet, TouchableOpacity, Image, Linking } from 'react-native';
import { useRouter } from 'expo-router';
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
  'Switzerland 15GB - 30 Days',
  'Canada 5GB - 10 Days',
  'USA 15GB - 30 Days',
  'UK 10GB - 30 Days',
];
export function Footer() {
  const router = useRouter();
  return (
    <View style={foot.root}>
      <View style={foot.top}>
        <View style={foot.brand}>
          <Image source={require('@/assets/images/icon.png')} style={foot.logo} resizeMode="contain" />
          <Text style={foot.brandText}>Global data plans for people with somewhere to be. Simple, instant and privately affordable.</Text>
          <View style={foot.social}>
            <TouchableOpacity onPress={() => Linking.openURL('https://www.instagram.com/esimify.me')} style={foot.socialBtn}>
              <Ionicons name="logo-instagram" size={20} color={C.white} />
            </TouchableOpacity>
            <TouchableOpacity onPress={() => Linking.openURL('https://www.facebook.com/profile.php?id=61556793082022')} style={foot.socialBtn}>
              <Ionicons name="logo-facebook" size={20} color={C.white} />
            </TouchableOpacity>
          </View>
        </View>
        <View style={foot.cols}>
          <View style={foot.col}>
            <Text style={foot.h4}>Product</Text>
            {QUICK_LINKS.map((l) => (
              <Text key={l} style={foot.link} onPress={() => router.push('/destinations')}>{l}</Text>
            ))}
          </View>
          <View style={foot.col}>
            <Text style={foot.h4}>Company</Text>
            <TouchableOpacity onPress={() => router.push('/about')}><Text style={foot.link}>About us</Text></TouchableOpacity>
            <TouchableOpacity onPress={() => router.push('/become-partner')}><Text style={foot.link}>Become a Partner</Text></TouchableOpacity>
            <TouchableOpacity onPress={() => router.push('/support')}><Text style={foot.link}>Contact us</Text></TouchableOpacity>
          </View>
          <View style={foot.col}>
            <Text style={foot.h4}>Support</Text>
            <TouchableOpacity onPress={() => router.push('/welcome')}><Text style={foot.link}>Device Compatibility</Text></TouchableOpacity>
            <TouchableOpacity onPress={() => router.push('/faq')}><Text style={foot.link}>FAQs</Text></TouchableOpacity>
            <TouchableOpacity onPress={() => router.push('/support')}><Text style={foot.link}>Customer Support</Text></TouchableOpacity>
            <TouchableOpacity onPress={() => router.push('/privacy-policy')}><Text style={foot.link}>Privacy Policy</Text></TouchableOpacity>
            <TouchableOpacity onPress={() => router.push('/terms-of-service')}><Text style={foot.link}>Terms of Services</Text></TouchableOpacity>
            <TouchableOpacity onPress={() => Linking.openURL('https://www.esimify.me/cancellation-and-refund-policy')}><Text style={foot.link}>Refund Policy</Text></TouchableOpacity>
          </View>
        </View>
      </View>
      <View style={foot.bottom}>
        <Text style={foot.copy}>© 2026 eSIMify. All rights reserved.</Text>
      </View>
    </View>
  );
}

const foot = StyleSheet.create({
  root: { width: '100%', backgroundColor: C.green50, paddingHorizontal: 20, paddingTop: 32, paddingBottom: 24, marginTop: 24 },
  top: { width: '100%', flexDirection: 'row', flexWrap: 'wrap', gap: 24, alignItems: 'flex-start' },
  brand: { width: '100%', gap: 10 },
  logo: { width: 90, height: 32 },
  brandText: { width: '100%', fontSize: 13, fontFamily: 'Lexend_500Medium', color: C.gray, lineHeight: 20 },
  social: { flexDirection: 'row', gap: 10, marginTop: 4 },
  socialBtn: { width: 36, height: 36, borderRadius: 18, backgroundColor: C.primaryBtn, alignItems: 'center', justifyContent: 'center' },
  cols: { width: '100%', flexDirection: 'row', flexWrap: 'nowrap', justifyContent: 'space-between', gap: 10 },
  col: { flex: 1, gap: 10, minWidth: 0 },
  h4: { fontSize: 13, fontFamily: 'Lexend_600SemiBold', color: C.ink, marginBottom: 4 },
  link: { fontSize: 12, fontFamily: 'Lexend_500Medium', color: C.gray },
  bottom: { marginTop: 24, borderTopWidth: 1, borderTopColor: C.border, paddingTop: 16, alignItems: 'center' },
  copy: { fontSize: 12, fontFamily: 'Lexend_500Medium', color: C.gray, textAlign: 'center' },
});
