import { useEffect, useState } from 'react';
import { ActivityIndicator, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { requestGuestOrderRegistrationOtp, verifyGuestOrderRegistrationOtp } from '@/services/authService';
import { useStore } from '@/store';
import { safeAuthReturnPath } from '@/utils/auth-navigation';

export default function VerifyGuestOrderEmailScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ email?: string | string[]; requestedAt?: string | string[]; returnTo?: string | string[] }>();
  const email = Array.isArray(params.email) ? params.email[0] : params.email;
  const requestedAt = Number(Array.isArray(params.requestedAt) ? params.requestedAt[0] : params.requestedAt);
  const returnTo = safeAuthReturnPath(params.returnTo);
  const { completeGuestOrderSignUp } = useStore();
  const initialElapsed = Number.isFinite(requestedAt) && requestedAt > 0 ? Math.floor((Date.now() - requestedAt) / 1000) : 600;
  const [otp, setOtp] = useState('');
  const [secondsRemaining, setSecondsRemaining] = useState(Math.max(0, 600 - initialElapsed));
  const [resendRemaining, setResendRemaining] = useState(Math.max(0, 30 - initialElapsed));
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);

  useEffect(() => {
    if (secondsRemaining <= 0) return;
    const timer = setTimeout(() => setSecondsRemaining((value) => value - 1), 1000);
    return () => clearTimeout(timer);
  }, [secondsRemaining]);
  useEffect(() => {
    if (resendRemaining <= 0) return;
    const timer = setTimeout(() => setResendRemaining((value) => value - 1), 1000);
    return () => clearTimeout(timer);
  }, [resendRemaining]);

  async function onVerify() {
    setError('');
    if (!email || !/^\d{6}$/.test(otp)) { setError('Enter all 6 digits from the email.'); return; }
    setLoading(true);
    try {
      const { registrationToken } = await verifyGuestOrderRegistrationOtp(email, otp);
      await completeGuestOrderSignUp(registrationToken);
      router.replace(returnTo);
    } catch (verifyError) {
      const message = verifyError instanceof Error ? verifyError.message : 'The code could not be verified.';
      setError(message);
      if (/expired|too many/i.test(message)) { setSecondsRemaining(0); setResendRemaining(0); }
    } finally { setLoading(false); }
  }

  async function onResend() {
    if (!email || resendRemaining > 0 || resending) return;
    setError(''); setResending(true);
    try {
      const result = await requestGuestOrderRegistrationOtp(email);
      if (!result.requiresVerification) throw new Error('No unclaimed purchase was found for this email. Start registration again.');
      setOtp(''); setSecondsRemaining(600); setResendRemaining(30);
    } catch (resendError) { setError(resendError instanceof Error ? resendError.message : 'Unable to resend the code.'); }
    finally { setResending(false); }
  }

  return <SafeAreaView style={styles.safe} edges={['top', 'left', 'right']}>
    <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <View style={styles.header}>
        <Pressable onPress={() => router.replace('/(auth)/register')} hitSlop={10} accessibilityLabel="Back to registration"><Ionicons name="arrow-back" size={24} color="#16201c" /></Pressable>
        <Text style={styles.headerTitle}>Verify your email</Text><View style={{ width: 24 }} />
      </View>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <View style={styles.icon}><Ionicons name="mail-open-outline" size={30} color="#157a49" /></View>
        <Text style={styles.title}>Confirm it’s you</Text>
        <Text style={styles.description}>We found a paid eSIM purchase for this email. Enter the 6-digit code we sent to {email || 'your email'} to verify ownership and finish creating your account.</Text>
        <View style={styles.boxes} accessibilityLabel="Enter 6-digit verification code">
          {Array.from({ length: 6 }, (_, index) => <View key={index} style={[styles.box, otp.length === index && styles.active]}><Text style={styles.digit}>{otp[index] ?? ''}</Text></View>)}
          <TextInput style={styles.hiddenInput} value={otp} onChangeText={(value) => { setOtp(value.replace(/\D/g, '').slice(0, 6)); setError(''); }} keyboardType="number-pad" autoComplete="one-time-code" textContentType="oneTimeCode" maxLength={6} multiline={false} numberOfLines={1} autoFocus />
        </View>
        <View style={styles.resendRow}><Text style={styles.hint}>{secondsRemaining > 0 ? `Code expires in ${Math.floor(secondsRemaining / 60)}:${String(secondsRemaining % 60).padStart(2, '0')}` : 'This code has expired.'}</Text>
          <Pressable onPress={() => void onResend()} disabled={resendRemaining > 0 || resending}>{resending ? <ActivityIndicator size="small" color="#157a49" /> : <Text style={[styles.resend, resendRemaining > 0 && styles.disabled]}>{resendRemaining > 0 ? `Resend in ${Math.floor(resendRemaining / 60)}:${String(resendRemaining % 60).padStart(2, '0')}` : 'Resend code'}</Text>}</Pressable>
        </View>
        {!!error && <Text style={styles.error} accessibilityRole="alert">{error}</Text>}
        <Pressable style={[styles.submit, loading && styles.dim]} onPress={() => void onVerify()} disabled={loading}>{loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.submitText}>Verify and continue</Text>}</Pressable>
      </ScrollView>
    </KeyboardAvoidingView>
  </SafeAreaView>;
}

const styles = StyleSheet.create({
  flex: { flex: 1 }, safe: { flex: 1, backgroundColor: '#fff' },
  header: { minHeight: 64, paddingHorizontal: 20, paddingTop: 8, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  headerTitle: { color: '#16201c', fontSize: 17, fontFamily: 'Lexend_600SemiBold' },
  content: { flexGrow: 1, justifyContent: 'center', padding: 24, gap: 14 },
  icon: { width: 58, height: 58, borderRadius: 29, alignItems: 'center', justifyContent: 'center', alignSelf: 'center', backgroundColor: '#EAF5EE' },
  title: { color: '#16201c', fontSize: 22, textAlign: 'center', fontFamily: 'Lexend_600SemiBold' },
  description: { color: '#667085', fontSize: 14, lineHeight: 22, textAlign: 'center', fontFamily: 'Lexend_500Medium' },
  boxes: { height: 62, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', position: 'relative', gap: 8 },
  box: { flex: 1, maxWidth: 46, height: 56, borderWidth: 1, borderColor: '#D0D5DD', borderRadius: 12, alignItems: 'center', justifyContent: 'center', backgroundColor: '#fff' },
  active: { borderWidth: 2, borderColor: '#157a49', backgroundColor: '#F5FBF7' }, digit: { color: '#16201c', fontSize: 22, fontFamily: 'Lexend_600SemiBold' },
  hiddenInput: { position: 'absolute', left: 0, right: 0, top: 0, height: 62, opacity: 0.02, color: 'transparent' },
  resendRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }, hint: { color: '#667085', fontSize: 12, fontFamily: 'Lexend_500Medium' },
  resend: { color: '#157a49', fontSize: 13, fontFamily: 'Lexend_600SemiBold' }, disabled: { color: '#98A2B3' },
  error: { color: '#DC2626', fontSize: 13, fontFamily: 'Lexend_500Medium' },
  submit: { minHeight: 52, width: '100%', marginTop: 4, borderRadius: 12, alignItems: 'center', justifyContent: 'center', backgroundColor: '#157a49' },
  dim: { opacity: 0.5 }, submitText: { color: '#fff', fontSize: 15, fontFamily: 'Lexend_600SemiBold' },
});
