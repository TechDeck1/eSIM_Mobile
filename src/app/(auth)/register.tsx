import { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Image,
  ImageBackground,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useTheme } from '@/theme';
import { useAuth } from '@/hooks/use-auth';
import { signupVectorUri } from '@/assets/auth-images';
import { SocialSignInOptions } from '@/components/SocialSignInOptions';
import { AuthLoadingOverlay } from '@/components/AuthLoadingOverlay';
import { useAuthBackToWelcome } from '@/hooks/use-auth-back-to-welcome';
import { safeAuthReturnPath } from '@/utils/auth-navigation';
import { requestGuestOrderRegistrationOtp, saveGuestOrderRegistrationDraft } from '@/services/authService';

export default function RegisterScreen() {
  useAuthBackToWelcome();
  const theme = useTheme();
  const router = useRouter();
  const { returnTo } = useLocalSearchParams<{ returnTo?: string | string[] }>();
  const returnPath = safeAuthReturnPath(returnTo);
  const { handleRegister, handleGoogleLogin, loading, error } = useAuth();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [validationError, setValidationError] = useState('');
  const [validationField, setValidationField] = useState<'fullName' | 'email' | 'password' | null>(null);
  const [loadingMessage, setLoadingMessage] = useState('Creating your account...');
  const [checkingGuestPurchase, setCheckingGuestPurchase] = useState(false);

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
    setCheckingGuestPurchase(true);
    try {
      const verification = await requestGuestOrderRegistrationOtp(email);
      if (verification.requiresVerification) {
        await saveGuestOrderRegistrationDraft({ firstName: nameParts[0], lastName: nameParts.slice(1).join(' '), email: email.trim(), password });
        router.push({ pathname: '/verify-guest-order-email', params: { email: email.trim(), requestedAt: String(verification.requestedAt), returnTo: returnPath as string } });
        return;
      }
    } catch (requestError) {
      setValidationField('email');
      setValidationError(requestError instanceof Error ? requestError.message : 'Unable to check purchases for this email.');
      return;
    } finally {
      setCheckingGuestPurchase(false);
    }
    const user = await handleRegister({
      firstName: nameParts[0],
      lastName: nameParts.slice(1).join(' '),
      email,
      password,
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
            <Image source={require('@/assets/images/esimifyme.png')} style={styles.logo} resizeMode="contain" />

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
                multiline={false}
                numberOfLines={1}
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
                multiline={false}
                numberOfLines={1}
                value={email}
                onChangeText={(value) => { setEmail(value); setValidationError(''); setValidationField(null); }}
              />
            </View>
            {validationField === 'email' && !!validationError && <Text style={styles.fieldError}>{validationError}</Text>}
            <View style={styles.inputWrap}>
              <TextInput
                style={[styles.input, styles.passwordInput]}
                placeholder="Enter your password"
                placeholderTextColor={theme.textSecondary}
                secureTextEntry={!showPassword}
                value={password}
                autoComplete="new-password"
                textContentType="newPassword"
                multiline={false}
                numberOfLines={1}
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

            <TouchableOpacity style={styles.button} onPress={onSubmit} disabled={loading || checkingGuestPurchase}>
              <Text style={styles.buttonText}>Sign up</Text>
            </TouchableOpacity>

            <SocialSignInOptions
              onGooglePress={() => void onGoogleSignIn()}
              disabled={loading || checkingGuestPurchase}
              heading="Sign up with"
            />

            <TouchableOpacity onPress={() => router.replace({ pathname: '/(auth)/login', params: { returnTo: returnPath as string } })}>
              <Text style={styles.haveAccount}>
                Already have an account?{' '}
                <Text style={styles.haveAccountLink}>Sign in here</Text>
              </Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
      <AuthLoadingOverlay visible={loading || checkingGuestPurchase} />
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
    height: 52,
    borderWidth: 1,
    borderColor: '#EAECE9',
    borderRadius: 12,
    backgroundColor: '#fff',
  },
  input: {
    width: '100%',
    height: 50,
    borderWidth: 0,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 0,
    textAlignVertical: 'center',
    flexShrink: 1,
    minWidth: 0,
    fontSize: 15,
    fontFamily: 'Lexend_500Medium',
    color: '#16201c',
  },
  passwordInput: { paddingRight: 48 },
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
});
