import { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  Image,
  ImageBackground,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useTheme } from '@/theme';
import { useAuth } from '@/hooks/use-auth';
import { signinVectorUri } from '@/assets/auth-images';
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
  const { handleLogin, handleGoogleLogin, loading, error } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [validationErrors, setValidationErrors] = useState({ email: '', password: '' });
  const [loadingMessage, setLoadingMessage] = useState('Logging in...');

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
      source={{ uri: signinVectorUri }}
      style={styles.bgImage}
      resizeMode="cover"
    >
      <View style={styles.bgOverlay} />

      <KeyboardAvoidingView style={styles.content} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <View style={styles.card}>
          <Image source={require('@/assets/images/esimifyme.png')} style={styles.logo} resizeMode="contain" />

          <Text style={styles.title}>Welcome</Text>
          <Text style={styles.subtitle}>Enter your details to Sign In</Text>

          {!!error && <Text style={styles.error} accessibilityRole="alert">{error}</Text>}

          <View style={styles.inputWrap}>
            <TextInput
              style={styles.input}
              placeholder="Enter your email"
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

          <TouchableOpacity style={styles.forgotPassword} onPress={() => router.push('/forgot-password')}>
            <Text style={styles.forgotPasswordText}>Forgot password?</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.button} onPress={onSubmit} disabled={loading}>
            <Text style={styles.buttonText}>Sign In</Text>
          </TouchableOpacity>

          <SocialSignInOptions onGooglePress={() => void onGoogleSignIn()} disabled={loading} />

          <TouchableOpacity onPress={() => router.replace({ pathname: '/(auth)/register', params: { returnTo: returnPath as string } })}>
            <Text style={styles.noAccount}>
              New here? <Text style={styles.noAccountLink}>Sign up</Text>
            </Text>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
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
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  card: {
    backgroundColor: 'rgba(255, 255, 255, 0.85)',
    borderRadius: 20,
    padding: 32,
    alignItems: 'center',
    gap: 16,
  },
  logo: { width: 150, height: 42, marginBottom: 8 },
  title: { fontSize: 26, fontFamily: 'Lexend_600SemiBold', color: '#16201c', textAlign: 'center' },
  subtitle: {
    fontSize: 14,
    fontFamily: 'Lexend_500Medium',
    color: '#667085',
    textAlign: 'center',
    marginBottom: 4,
  },
  error: {
    fontSize: 13,
    fontFamily: 'Lexend_500Medium',
    color: '#DC2626',
    marginBottom: 12,
    textAlign: 'center',
  },
  fieldError: { width: '100%', marginTop: -12, color: '#DC2626', fontSize: 12, fontFamily: 'Lexend_500Medium' },
  forgotPassword: { alignSelf: 'flex-end', marginTop: -8 },
  forgotPasswordText: { color: '#157a49', fontSize: 13, fontFamily: 'Lexend_600SemiBold' },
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
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    backgroundColor: '#157a49',
    marginTop: 8,
  },
  buttonText: { color: '#fff', fontSize: 16, fontFamily: 'Lexend_600SemiBold' },
  noAccount: {
    marginTop: 10,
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
