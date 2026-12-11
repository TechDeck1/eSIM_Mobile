import { useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { requestPasswordResetOtp } from '@/services/authService';

export default function ForgotPasswordScreen() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function onSubmit() {
    const normalizedEmail = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      setError(normalizedEmail ? 'Enter a valid email address.' : 'Enter your email address.');
      return;
    }
    setError('');
    setLoading(true);
    try {
      const requestedAt = await requestPasswordResetOtp(normalizedEmail);
      router.replace({ pathname: '/reset-password', params: { email: normalizedEmail.toLowerCase(), requestedAt: String(requestedAt) } });
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : 'Unable to process request. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <View style={styles.header}>
          <Pressable onPress={() => router.back()} hitSlop={10} accessibilityLabel="Go back">
            <Ionicons name="arrow-back" size={24} color="#16201c" />
          </Pressable>
          <Text style={styles.headerTitle}>Forgot Password</Text>
          <View style={styles.headerSpacer} />
        </View>
        <View style={styles.content}>
          <View style={styles.iconWrap}><Ionicons name="lock-closed-outline" size={30} color="#157a49" /></View>
          <Text style={styles.title}>Reset your password</Text>
          <Text style={styles.description}>
            Enter your registered email address and we will send you a verification code to reset your password.
          </Text>
          <TextInput
              style={styles.input}
              value={email}
              onChangeText={(value) => { setEmail(value); setError(''); }}
              placeholder="Email address"
              placeholderTextColor="#98A2B3"
              keyboardType="email-address"
              autoCapitalize="none"
              autoComplete="email"
              textContentType="emailAddress"
              returnKeyType="send"
              onSubmitEditing={() => void onSubmit()}
          />
          {!!error && <Text style={styles.error} accessibilityRole="alert">{error}</Text>}
          <Pressable style={styles.submit} onPress={() => void onSubmit()} disabled={loading}>
            {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.submitText}>Send verification code</Text>}
          </Pressable>
          <Pressable onPress={() => router.replace('/(auth)/login')} style={styles.backToLogin}>
            <Text style={styles.linkText}>Remembered your password? Sign in</Text>
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  safeArea: { flex: 1, backgroundColor: '#fff' },
  header: { minHeight: 64, paddingHorizontal: 20, paddingTop: 8, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  headerTitle: { color: '#16201c', fontSize: 17, fontFamily: 'Lexend_600SemiBold' },
  headerSpacer: { width: 24 },
  content: { flex: 1, justifyContent: 'center', padding: 24, gap: 16 },
  iconWrap: { width: 64, height: 64, borderRadius: 32, alignItems: 'center', justifyContent: 'center', alignSelf: 'center', backgroundColor: '#EAF5EE' },
  title: { color: '#16201c', fontSize: 24, textAlign: 'center', fontFamily: 'Lexend_600SemiBold' },
  description: { color: '#667085', fontSize: 14, lineHeight: 22, textAlign: 'center', fontFamily: 'Lexend_500Medium', marginBottom: 8 },
  input: { borderWidth: 1, borderColor: '#EAECE9', borderRadius: 12, paddingHorizontal: 16, paddingVertical: 14, color: '#16201c', fontSize: 15, fontFamily: 'Lexend_500Medium' },
  error: { color: '#DC2626', fontSize: 13, fontFamily: 'Lexend_500Medium' },
  submit: { minHeight: 52, marginTop: 4, borderRadius: 12, alignItems: 'center', justifyContent: 'center', backgroundColor: '#157a49' },
  submitText: { color: '#fff', fontSize: 15, fontFamily: 'Lexend_600SemiBold' },
  backToLogin: { alignSelf: 'center', marginTop: 8, padding: 8 },
  linkText: { color: '#157a49', fontSize: 14, fontFamily: 'Lexend_600SemiBold' },
});
