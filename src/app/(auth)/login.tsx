import { useEffect, useState } from 'react';
import * as SecureStore from 'expo-secure-store';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  Image,
  ScrollView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useTheme } from '@/theme';
import { useAuth } from '@/hooks/use-auth';
import { SocialSignInOptions } from '@/components/SocialSignInOptions';
import { AuthLoadingOverlay } from '@/components/AuthLoadingOverlay';
import { useAuthBackToWelcome } from '@/hooks/use-auth-back-to-welcome';
import { safeAuthReturnPath } from '@/utils/auth-navigation';

export default function LoginScreen() {
  useAuthBackToWelcome();
  const theme = useTheme();
  const router = useRouter();
  const { returnTo } = useLocalSearchParams<{ returnTo?: string | string[] }>();
  const returnPath = safeAuthReturnPath(returnTo);
  const { handleLogin, handleGoogleLogin, handleFacebookLogin, loading, error } = useAuth();

  const [email, setEmail] = useState('');
  const [rememberEmail, setRememberEmail] = useState(false);
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [validationErrors, setValidationErrors] = useState({ email: '', password: '' });
  const [loadingMessage, setLoadingMessage] = useState('Logging in...');

  useEffect(() => {
    let active = true;
    const loadRememberedEmail = async () => {
      try {
        const savedEmail = Platform.OS === 'web'
          ? globalThis.localStorage?.getItem('esim.mobile.remembered-email')
          : await SecureStore.getItemAsync('esim.mobile.remembered-email');
        if (active && savedEmail) {
          setEmail(savedEmail);
          setRememberEmail(true);
        }
      } catch { /* Login still works when local storage is unavailable. */ }
    };
    void loadRememberedEmail();
    return () => { active = false; };
  }, []);

  async function persistRememberedEmail(value: string | null) {
    try {
      if (Platform.OS === 'web') {
        if (value) globalThis.localStorage?.setItem('esim.mobile.remembered-email', value);
        else globalThis.localStorage?.removeItem('esim.mobile.remembered-email');
      } else if (value) {
        await SecureStore.setItemAsync('esim.mobile.remembered-email', value);
      } else {
        await SecureStore.deleteItemAsync('esim.mobile.remembered-email');
      }
    } catch { /* Never block sign-in because remembered-email storage is unavailable. */ }
  }

  async function onSubmit() {
    const nextErrors = { email: '', password: '' };
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      nextErrors.email = email.trim() ? 'Enter a valid email address.' : 'Enter your email address.';
    }
    if (!password) {
      nextErrors.password = 'Enter your password.';
    }
    setValidationErrors(nextErrors);
    if (nextErrors.email || nextErrors.password) {
      return;
    }
    setLoadingMessage('Logging in...');
    const user = await handleLogin({ email, password });
    if (user) {
      await persistRememberedEmail(rememberEmail ? email.trim() : null);
      router.replace(returnPath);
    }
  }

  async function onGoogleSignIn() {
    setLoadingMessage('Signing in with Google...');
    const user = await handleGoogleLogin();
    if (user) router.replace(returnPath);
  }

  async function onFacebookSignIn() {
    setLoadingMessage('Signing in with Facebook...');
    const user = await handleFacebookLogin();
    if (user) router.replace(returnPath);
  }

  return (
    <View style={styles.bgImage}>
      <KeyboardAvoidingView style={styles.content} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
        <View style={styles.card}>
          <Image source={require('@/assets/images/esimifyme.png')} style={styles.logo} resizeMode="contain" />

          <Text style={styles.eyebrow}>YOUR TRAVEL ACCOUNT</Text>
          <Text style={styles.title}>Welcome back</Text>
          <Text style={styles.subtitle}>Sign in to manage your eSIMs and plans.</Text>

          {!!error && <Text style={styles.error} accessibilityRole="alert">{error}</Text>}

          <Text style={styles.fieldLabel}>Email address</Text>
          <View style={styles.inputWrap}>
            <TextInput
              style={styles.input}
              placeholder="name@example.com"
              placeholderTextColor={theme.textSecondary}
              autoCapitalize="none"
              keyboardType="email-address"
              multiline={false}
              numberOfLines={1}
              value={email}
              onChangeText={(value) => {
                setEmail(value);
                setValidationErrors((current) => ({ ...current, email: '' }));
              }}
            />
          </View>
          {!!validationErrors.email && <Text style={styles.fieldError}>{validationErrors.email}</Text>}
          <Text style={styles.fieldLabel}>Password</Text>
          <View style={styles.inputWrap}>
            <TextInput
              style={styles.input}
              placeholder="Enter your password"
              placeholderTextColor={theme.textSecondary}
              secureTextEntry={!showPassword}
              multiline={false}
              numberOfLines={1}
              value={password}
              onChangeText={(value) => {
                setPassword(value);
                setValidationErrors((current) => ({ ...current, password: '' }));
              }}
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
          {!!validationErrors.password && <Text style={styles.fieldError}>{validationErrors.password}</Text>}

          <View style={styles.optionsRow}>
            <TouchableOpacity
              style={styles.rememberOption}
              onPress={() => {
                setRememberEmail((remember) => {
                  const next = !remember;
                  if (!next) void persistRememberedEmail(null);
                  return next;
                });
              }}
              accessibilityRole="checkbox"
              accessibilityState={{ checked: rememberEmail }}
            >
              <Ionicons name={rememberEmail ? 'checkbox' : 'square-outline'} size={18} color={rememberEmail ? '#157a49' : '#667085'} />
              <Text style={styles.rememberText}>Remember me</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => router.push('/forgot-password')}>
              <Text style={styles.forgotPasswordText}>Forgot password?</Text>
            </TouchableOpacity>
          </View>

          <TouchableOpacity style={styles.button} onPress={onSubmit} disabled={loading}>
            <Text style={styles.buttonText}>Sign In</Text>
          </TouchableOpacity>

          <SocialSignInOptions onGooglePress={() => void onGoogleSignIn()} onFacebookPress={() => void onFacebookSignIn()} disabled={loading} />

          <TouchableOpacity onPress={() => router.replace({ pathname: '/(auth)/register', params: { returnTo: returnPath as string } })}>
            <Text style={styles.noAccount}>
              New here? <Text style={styles.noAccountLink}>Sign up</Text>
            </Text>
          </TouchableOpacity>
        </View>
        </ScrollView>
      </KeyboardAvoidingView>
      <AuthLoadingOverlay visible={loading} />
    </View>
  );
}

const styles = StyleSheet.create({
  bgImage: {
    flex: 1,
    width: '100%',
    height: '100%',
    backgroundColor: '#eff7f1',
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
  },
  scrollContent: { flexGrow: 1, justifyContent: 'center', paddingVertical: 24 },
  card: {
    width: '100%',
    maxWidth: 440,
    alignSelf: 'center',
    backgroundColor: '#ffffff',
    borderColor: '#e5ece7',
    borderWidth: 1,
    borderRadius: 24,
    paddingHorizontal: 26,
    paddingVertical: 28,
    alignItems: 'center',
    gap: 12,
    shadowColor: '#174d32',
    shadowOffset: { width: 0, height: 9 },
    shadowOpacity: 0.16,
    shadowRadius: 18,
    elevation: 9,
  },
  logo: { width: 142, height: 40, marginBottom: 2 },
  eyebrow: { color: '#157a49', backgroundColor: '#e6f5ec', overflow: 'hidden', paddingHorizontal: 11, paddingVertical: 5, borderRadius: 999, fontSize: 10, letterSpacing: 1, fontFamily: 'Lexend_600SemiBold' },
  title: { fontSize: 28, lineHeight: 34, fontFamily: 'Lexend_600SemiBold', color: '#16201c', textAlign: 'center' },
  subtitle: {
    fontSize: 14,
    lineHeight: 20,
    fontFamily: 'Lexend_500Medium',
    color: '#667085',
    textAlign: 'center',
    marginBottom: 8,
  },
  error: {
    width: '100%',
    padding: 11,
    borderRadius: 10,
    backgroundColor: '#fef3f2',
    fontSize: 12,
    fontFamily: 'Lexend_500Medium',
    color: '#DC2626',
    marginBottom: 12,
    textAlign: 'center',
  },
  fieldLabel: { width: '100%', marginTop: 2, marginBottom: -6, color: '#344054', fontSize: 12, fontFamily: 'Lexend_600SemiBold' },
  fieldError: { width: '100%', marginTop: -8, color: '#DC2626', fontSize: 12, fontFamily: 'Lexend_500Medium' },
  optionsRow: { width: '100%', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8, marginTop: -1 },
  rememberOption: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingVertical: 4 },
  rememberText: { color: '#667085', fontSize: 12, fontFamily: 'Lexend_500Medium' },
  forgotPasswordText: { color: '#157a49', fontSize: 13, fontFamily: 'Lexend_600SemiBold' },
  inputWrap: {
    position: 'relative',
    width: '100%',
    height: 54,
    borderWidth: 1,
    borderColor: '#dce7e0',
    borderRadius: 13,
    backgroundColor: '#f8faf9',
  },
  input: {
    width: '100%',
    height: 52,
    borderWidth: 0,
    borderRadius: 13,
    paddingHorizontal: 14,
    paddingRight: 48,
    paddingVertical: 0,
    textAlignVertical: 'center',
    flexShrink: 1,
    minWidth: 0,
    fontSize: 15,
    fontFamily: 'Lexend_500Medium',
    color: '#16201c',
  },
  eyeWrap: {
    position: 'absolute',
    right: 12,
    top: 0,
    bottom: 0,
    justifyContent: 'center',
  },
  button: {
    width: '100%',
    minHeight: 54,
    paddingVertical: 15,
    borderRadius: 13,
    alignItems: 'center',
    backgroundColor: '#157a49',
    marginTop: 4,
  },
  buttonText: { color: '#fff', fontSize: 15, fontFamily: 'Lexend_600SemiBold' },
  noAccount: {
    marginTop: 4,
    fontSize: 13,
    fontFamily: 'Lexend_500Medium',
    color: '#667085',
    textAlign: 'center',
  },
  noAccountLink: {
    color: '#157a49',
    fontFamily: 'Lexend_600SemiBold',
  },
});
