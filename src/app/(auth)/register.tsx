import { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  Modal,
  Pressable,
  ScrollView,
  Image,
  ImageBackground,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useTheme } from '@/theme';
import { useAuth } from '@/hooks/use-auth';
import { signupVectorUri } from '@/assets/auth-images';
import { GoogleSignInButton } from '@/components/GoogleSignInButton';
import { AuthLoadingOverlay } from '@/components/AuthLoadingOverlay';
import { useAuthBackToWelcome } from '@/hooks/use-auth-back-to-welcome';
import { safeAuthReturnPath } from '@/utils/auth-navigation';

const PHONE_COUNTRIES = [
  { name: 'United States', flag: '🇺🇸', iso: 'US', dialCode: '+1' },
  { name: 'Canada', flag: '🇨🇦', iso: 'CA', dialCode: '+1' },
  { name: 'United Kingdom', flag: '🇬🇧', iso: 'GB', dialCode: '+44' },
  { name: 'India', flag: '🇮🇳', iso: 'IN', dialCode: '+91' },
  { name: 'Australia', flag: '🇦🇺', iso: 'AU', dialCode: '+61' },
  { name: 'New Zealand', flag: '🇳🇿', iso: 'NZ', dialCode: '+64' },
  { name: 'United Arab Emirates', flag: '🇦🇪', iso: 'AE', dialCode: '+971' },
  { name: 'Saudi Arabia', flag: '🇸🇦', iso: 'SA', dialCode: '+966' },
  { name: 'France', flag: '🇫🇷', iso: 'FR', dialCode: '+33' },
  { name: 'Germany', flag: '🇩🇪', iso: 'DE', dialCode: '+49' },
  { name: 'Spain', flag: '🇪🇸', iso: 'ES', dialCode: '+34' },
  { name: 'Italy', flag: '🇮🇹', iso: 'IT', dialCode: '+39' },
  { name: 'Netherlands', flag: '🇳🇱', iso: 'NL', dialCode: '+31' },
  { name: 'Switzerland', flag: '🇨🇭', iso: 'CH', dialCode: '+41' },
  { name: 'Sweden', flag: '🇸🇪', iso: 'SE', dialCode: '+46' },
  { name: 'Norway', flag: '🇳🇴', iso: 'NO', dialCode: '+47' },
  { name: 'Denmark', flag: '🇩🇰', iso: 'DK', dialCode: '+45' },
  { name: 'Finland', flag: '🇫🇮', iso: 'FI', dialCode: '+358' },
  { name: 'Ireland', flag: '🇮🇪', iso: 'IE', dialCode: '+353' },
  { name: 'Portugal', flag: '🇵🇹', iso: 'PT', dialCode: '+351' },
  { name: 'Belgium', flag: '🇧🇪', iso: 'BE', dialCode: '+32' },
  { name: 'Austria', flag: '🇦🇹', iso: 'AT', dialCode: '+43' },
  { name: 'Japan', flag: '🇯🇵', iso: 'JP', dialCode: '+81' },
  { name: 'China', flag: '🇨🇳', iso: 'CN', dialCode: '+86' },
  { name: 'Hong Kong', flag: '🇭🇰', iso: 'HK', dialCode: '+852' },
  { name: 'South Korea', flag: '🇰🇷', iso: 'KR', dialCode: '+82' },
  { name: 'Thailand', flag: '🇹🇭', iso: 'TH', dialCode: '+66' },
  { name: 'Malaysia', flag: '🇲🇾', iso: 'MY', dialCode: '+60' },
  { name: 'Indonesia', flag: '🇮🇩', iso: 'ID', dialCode: '+62' },
  { name: 'Philippines', flag: '🇵🇭', iso: 'PH', dialCode: '+63' },
  { name: 'Vietnam', flag: '🇻🇳', iso: 'VN', dialCode: '+84' },
  { name: 'Pakistan', flag: '🇵🇰', iso: 'PK', dialCode: '+92' },
  { name: 'Bangladesh', flag: '🇧🇩', iso: 'BD', dialCode: '+880' },
  { name: 'Sri Lanka', flag: '🇱🇰', iso: 'LK', dialCode: '+94' },
  { name: 'Nepal', flag: '🇳🇵', iso: 'NP', dialCode: '+977' },
  { name: 'Nigeria', flag: '🇳🇬', iso: 'NG', dialCode: '+234' },
  { name: 'Ghana', flag: '🇬🇭', iso: 'GH', dialCode: '+233' },
  { name: 'Kenya', flag: '🇰🇪', iso: 'KE', dialCode: '+254' },
  { name: 'South Africa', flag: '🇿🇦', iso: 'ZA', dialCode: '+27' },
  { name: 'Egypt', flag: '🇪🇬', iso: 'EG', dialCode: '+20' },
  { name: 'Morocco', flag: '🇲🇦', iso: 'MA', dialCode: '+212' },
  { name: 'Brazil', flag: '🇧🇷', iso: 'BR', dialCode: '+55' },
  { name: 'Mexico', flag: '🇲🇽', iso: 'MX', dialCode: '+52' },
  { name: 'Argentina', flag: '🇦🇷', iso: 'AR', dialCode: '+54' },
  { name: 'Chile', flag: '🇨🇱', iso: 'CL', dialCode: '+56' },
  { name: 'Colombia', flag: '🇨🇴', iso: 'CO', dialCode: '+57' },
  { name: 'Turkey', flag: '🇹🇷', iso: 'TR', dialCode: '+90' },
  { name: 'Israel', flag: '🇮🇱', iso: 'IL', dialCode: '+972' },
];

export default function RegisterScreen() {
  useAuthBackToWelcome();
  const theme = useTheme();
  const router = useRouter();
  const { returnTo } = useLocalSearchParams<{ returnTo?: string | string[] }>();
  const returnPath = safeAuthReturnPath(returnTo);
  const { handleRegister, handleGoogleLogin, loading, error } = useAuth();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [selectedPhoneCountry, setSelectedPhoneCountry] = useState(PHONE_COUNTRIES[0]);
  const [countryPickerVisible, setCountryPickerVisible] = useState(false);
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [validationError, setValidationError] = useState('');
  const [validationField, setValidationField] = useState<'fullName' | 'email' | 'phoneNumber' | 'password' | null>(null);
  const [loadingMessage, setLoadingMessage] = useState('Creating your account...');

  async function onSubmit() {
    const validName = /^\s*\p{L}+(?:[\s'-]\p{L}+)*\s*$/u;
    setValidationError('');
    setValidationField(null);
    if (!validName.test(fullName)) {
      setValidationField('fullName');
      setValidationError(fullName.trim() ? 'Enter your full name using letters.' : 'Enter your full name.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setValidationField('email');
      setValidationError(email.trim() ? 'Enter a valid email address.' : 'Enter your email address.');
      return;
    }
    if (phoneNumber.length < 7 || phoneNumber.length > 15) {
      setValidationField('phoneNumber');
      setValidationError('Enter a phone number with 7 to 15 digits.');
      return;
    }
    if (!password) {
      setValidationField('password');
      setValidationError('Enter your password.');
      return;
    }
    if (!/^(?=.*[0-9])(?=.*[!@#$%^&*])(?=.*[A-Z])(?=.*[a-z])(?!.*\s).{5,25}$/.test(password)) {
      setValidationField('password');
      setValidationError('Use 5–25 characters with uppercase and lowercase letters, a number, and a special character.');
      return;
    }
    setValidationError('');
    setLoadingMessage('Creating your account...');
    const nameParts = fullName.trim().split(/\s+/);
    const user = await handleRegister({
      firstName: nameParts[0],
      lastName: nameParts.slice(1).join(' '),
      email,
      password,
      phoneNumber: `${selectedPhoneCountry.dialCode}${phoneNumber}`,
    });
    if (user) {
      router.replace(returnPath);
    }
  }

  async function onGoogleSignIn() {
    setLoadingMessage('Signing in with Google...');
    const user = await handleGoogleLogin();
    if (user) router.replace(returnPath);
  }

  return (
    <ImageBackground
      source={{ uri: signupVectorUri }}
      style={styles.bgImage}
      resizeMode="cover"
    >
      <View style={styles.bgOverlay} />

      <KeyboardAvoidingView style={styles.content} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.scrollContent}>
          <View style={styles.card}>
            <Image source={require('@/assets/images/icon.png')} style={styles.logo} resizeMode="contain" />

            <Text style={styles.title}>Welcome to eSIMIFY</Text>
            <Text style={styles.subtitle}>
              Join the future of connectivity with eSIMIFY - sign up now!
            </Text>
            {!!error && <Text style={styles.error} accessibilityRole="alert">{error}</Text>}

            <View style={styles.inputWrap}>
              <TextInput
                style={styles.input}
                placeholder="Enter your full name"
                placeholderTextColor={theme.textSecondary}
                value={fullName}
                autoCapitalize="words"
                autoComplete="name"
                textContentType="name"
                onChangeText={(value) => { setFullName(value); setValidationError(''); setValidationField(null); }}
              />
            </View>
            {validationField === 'fullName' && !!validationError && <Text style={styles.fieldError}>{validationError}</Text>}
            <View style={styles.inputWrap}>
              <TextInput
                style={styles.input}
                placeholder="Enter your email"
                placeholderTextColor={theme.textSecondary}
                autoCapitalize="none"
                keyboardType="email-address"
                autoComplete="email"
                textContentType="emailAddress"
                value={email}
                onChangeText={(value) => { setEmail(value); setValidationError(''); setValidationField(null); }}
              />
            </View>
            {validationField === 'email' && !!validationError && <Text style={styles.fieldError}>{validationError}</Text>}
            <View style={[styles.inputWrap, styles.phoneRow]}>
              <Pressable
                style={styles.countryButton}
                onPress={() => setCountryPickerVisible(true)}
                accessibilityRole="button"
                accessibilityLabel={`Phone country code ${selectedPhoneCountry.name} ${selectedPhoneCountry.dialCode}`}
              >
                <Text style={styles.countryButtonText}>{selectedPhoneCountry.flag} {selectedPhoneCountry.dialCode}</Text>
                <Ionicons name="chevron-down" size={15} color="#667085" />
              </Pressable>
              <TextInput
                style={styles.phoneInput}
                placeholder="Enter your phone number"
                placeholderTextColor={theme.textSecondary}
                value={phoneNumber}
                keyboardType="phone-pad"
                autoComplete="tel-national"
                textContentType="telephoneNumber"
                maxLength={15}
                onChangeText={(value) => {
                  setPhoneNumber(value.replace(/\D/g, '').slice(0, 15));
                  setValidationError('');
                  setValidationField(null);
                }}
              />
            </View>
            {validationField === 'phoneNumber' && !!validationError && <Text style={styles.fieldError}>{validationError}</Text>}
            <View style={styles.inputWrap}>
              <TextInput
                style={[styles.input, styles.passwordInput]}
                placeholder="Enter your password"
                placeholderTextColor={theme.textSecondary}
                secureTextEntry={!showPassword}
                value={password}
                autoComplete="new-password"
                textContentType="newPassword"
                onChangeText={(value) => { setPassword(value); setValidationError(''); setValidationField(null); }}
                onSubmitEditing={onSubmit}
                returnKeyType="done"
              />
              <TouchableOpacity
                style={styles.eyeWrap}
                onPress={() => setShowPassword(!showPassword)}
                accessibilityRole="button"
                accessibilityLabel={showPassword ? 'Hide password' : 'Show password'}
              >
                <Ionicons name={showPassword ? 'eye-off-outline' : 'eye-outline'} size={21} color="#667085" />
              </TouchableOpacity>
            </View>
            {validationField === 'password' && !!validationError && <Text style={styles.fieldError}>{validationError}</Text>}

            <TouchableOpacity style={styles.button} onPress={onSubmit} disabled={loading}>
              <Text style={styles.buttonText}>Sign up</Text>
            </TouchableOpacity>

            <View style={styles.separator}>
              <View style={styles.separatorLine} />
              <Text style={styles.separatorText}>OR</Text>
              <View style={styles.separatorLine} />
            </View>

            <GoogleSignInButton onPress={() => void onGoogleSignIn()} disabled={loading} />

            <TouchableOpacity onPress={() => router.replace({ pathname: '/(auth)/login', params: { returnTo: returnPath as string } })}>
              <Text style={styles.haveAccount}>
                Already have an account?{' '}
                <Text style={styles.haveAccountLink}>Sign in here</Text>
              </Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
      <Modal
        visible={countryPickerVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setCountryPickerVisible(false)}
      >
        <View style={styles.countryModalRoot}>
          <Pressable style={styles.countryModalBackdrop} onPress={() => setCountryPickerVisible(false)} />
          <View style={styles.countryModal}>
            <View style={styles.countryModalHeader}>
              <Text style={styles.countryModalTitle}>Select country code</Text>
              <Pressable onPress={() => setCountryPickerVisible(false)} accessibilityLabel="Close country selector">
                <Ionicons name="close" size={24} color="#16201c" />
              </Pressable>
            </View>
            <ScrollView keyboardShouldPersistTaps="handled">
              {PHONE_COUNTRIES.map((country) => (
                <Pressable
                  key={country.iso}
                  style={styles.countryOption}
                  onPress={() => {
                    setSelectedPhoneCountry(country);
                    setCountryPickerVisible(false);
                    setValidationError('');
                    setValidationField(null);
                  }}
                >
                  <Text style={styles.countryOptionName}>{country.flag}  {country.name}</Text>
                  <Text style={styles.countryOptionCode}>{country.dialCode}</Text>
                </Pressable>
              ))}
            </ScrollView>
          </View>
        </View>
      </Modal>
      <AuthLoadingOverlay visible={loading} />
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  bgImage: {
    ...StyleSheet.absoluteFill,
    width: '100%',
    height: '100%',
  },
  bgOverlay: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(13, 92, 55, 0.5)',
  },
  content: {
    flex: 1,
    paddingHorizontal: 24,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingVertical: 24,
  },
  card: {
    backgroundColor: 'rgba(255, 255, 255, 0.85)',
    borderRadius: 20,
    padding: 32,
    alignItems: 'center',
    gap: 14,
  },
  logo: { width: 150, height: 42, marginBottom: 8 },
  title: { fontSize: 26, fontFamily: 'Lexend_600SemiBold', color: '#16201c', textAlign: 'center' },
  subtitle: {
    fontSize: 14,
    fontFamily: 'Lexend_500Medium',
    color: '#667085',
    textAlign: 'center',
    marginBottom: 6,
  },
  inputWrap: {
    position: 'relative',
    width: '100%',
    borderWidth: 1,
    borderColor: '#EAECE9',
    borderRadius: 12,
    backgroundColor: '#fff',
  },
  input: {
    width: '100%',
    borderWidth: 0,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 15,
    fontFamily: 'Lexend_500Medium',
    color: '#16201c',
  },
  passwordInput: { paddingRight: 48 },
  phoneRow: { minHeight: 52, flexDirection: 'row', alignItems: 'center' },
  countryButton: { minHeight: 50, flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 12, borderRightWidth: 1, borderRightColor: '#EAECE9' },
  countryButtonText: { color: '#16201c', fontSize: 14, fontFamily: 'Lexend_500Medium' },
  phoneInput: { flex: 1, minWidth: 0, paddingHorizontal: 12, paddingVertical: 14, color: '#16201c', fontSize: 15, fontFamily: 'Lexend_500Medium' },
  eyeWrap: {
    position: 'absolute',
    right: 12,
    top: 0,
    bottom: 0,
    justifyContent: 'center',
  },
  fieldError: { width: '100%', marginTop: -10, color: '#DC2626', fontSize: 12, fontFamily: 'Lexend_500Medium' },
  error: {
    fontSize: 13,
    fontFamily: 'Lexend_500Medium',
    color: '#DC2626',
    textAlign: 'center',
    marginBottom: 8,
  },
  button: {
    width: '100%',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    backgroundColor: '#157a49',
    marginTop: 4,
  },
  buttonText: { color: '#fff', fontSize: 16, fontFamily: 'Lexend_600SemiBold' },
  separator: { width: '100%', flexDirection: 'row', alignItems: 'center', gap: 12, marginVertical: 2 },
  separatorLine: { flex: 1, height: 1, backgroundColor: '#EAECE9' },
  separatorText: { color: '#98A2B3', fontSize: 11, fontFamily: 'Lexend_500Medium' },
  haveAccount: {
    marginTop: 10,
    fontSize: 13,
    fontFamily: 'Lexend_500Medium',
    color: '#667085',
    textAlign: 'center',
  },
  haveAccountLink: {
    color: '#157a49',
    fontFamily: 'Lexend_600SemiBold',
  },
  countryModalRoot: { flex: 1, justifyContent: 'flex-end' },
  countryModalBackdrop: { ...StyleSheet.absoluteFill, backgroundColor: 'rgba(0,0,0,0.4)' },
  countryModal: { maxHeight: '78%', paddingTop: 20, paddingHorizontal: 20, paddingBottom: 24, borderTopLeftRadius: 22, borderTopRightRadius: 22, backgroundColor: '#fff' },
  countryModalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingBottom: 14, borderBottomWidth: 1, borderBottomColor: '#EAECE9' },
  countryModalTitle: { color: '#16201c', fontSize: 17, fontFamily: 'Lexend_600SemiBold' },
  countryOption: { minHeight: 50, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderBottomWidth: 1, borderBottomColor: '#F2F4F7' },
  countryOptionName: { color: '#16201c', fontSize: 14, fontFamily: 'Lexend_500Medium' },
  countryOptionCode: { color: '#667085', fontSize: 14, fontFamily: 'Lexend_500Medium' },
});
