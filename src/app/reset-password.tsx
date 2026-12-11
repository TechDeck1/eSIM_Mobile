import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { completePasswordReset, requestPasswordResetOtp, verifyPasswordResetOtp } from '@/services/authService';
import { useStore } from '@/store';

const PASSWORD_PATTERN = /^(?=.*[0-9])(?=.*[!@#$%^&*])(?=.*[A-Z])(?=.*[a-z])(?!.*\s).{6,25}$/;
const PASSWORD_RULES = [
  { label: '6–25 characters', test: (value: string) => value.length >= 6 && value.length <= 25 },
  { label: 'Uppercase and lowercase letters', test: (value: string) => /[A-Z]/.test(value) && /[a-z]/.test(value) },
  { label: 'At least one number', test: (value: string) => /[0-9]/.test(value) },
  { label: 'At least one special character (!@#$%^&*)', test: (value: string) => /[!@#$%^&*]/.test(value) },
  { label: 'No spaces', test: (value: string) => !/\s/.test(value) },
];

type ResetStage = 'otp' | 'password' | 'success';

export default function ResetPasswordScreen() {
  const router = useRouter();
  const { email: emailParam, requestedAt: requestedAtParam } = useLocalSearchParams<{ email?: string | string[]; requestedAt?: string | string[] }>();
  const email = Array.isArray(emailParam) ? emailParam[0] : emailParam;
  const requestedAtValue = Array.isArray(requestedAtParam) ? requestedAtParam[0] : requestedAtParam;
  const requestedAt = Number(requestedAtValue);
  const { signOut } = useStore();
  const [stage, setStage] = useState<ResetStage>('otp');
  const [otp, setOtp] = useState('');
  const [resetToken, setResetToken] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [secondsRemaining, setSecondsRemaining] = useState(() =>
    Number.isFinite(requestedAt) && requestedAt > 0
      ? Math.max(0, 600 - Math.floor((Date.now() - requestedAt) / 1000))
      : 0,
  );
  const [resendSecondsRemaining, setResendSecondsRemaining] = useState(() =>
    Number.isFinite(requestedAt) && requestedAt > 0
      ? Math.max(0, 30 - Math.floor((Date.now() - requestedAt) / 1000))
      : 0,
  );
  const [grantSecondsRemaining, setGrantSecondsRemaining] = useState(0);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);

  useEffect(() => {
    if (stage !== 'otp' || secondsRemaining <= 0) return;
    const timer = setTimeout(() => setSecondsRemaining((remaining) => remaining - 1), 1000);
    return () => clearTimeout(timer);
  }, [secondsRemaining, stage]);

  useEffect(() => {
    if (stage !== 'otp' || resendSecondsRemaining <= 0) return;
    const timer = setTimeout(() => setResendSecondsRemaining((remaining) => remaining - 1), 1000);
    return () => clearTimeout(timer);
  }, [resendSecondsRemaining, stage]);

  useEffect(() => {
    if (stage !== 'password' || grantSecondsRemaining <= 0) return;
    const timer = setTimeout(() => setGrantSecondsRemaining((remaining) => remaining - 1), 1000);
    return () => clearTimeout(timer);
  }, [grantSecondsRemaining, stage]);

  const formattedOtpTime = `${Math.floor(secondsRemaining / 60)}:${String(secondsRemaining % 60).padStart(2, '0')}`;
  const formattedResendTime = `${Math.floor(resendSecondsRemaining / 60)}:${String(resendSecondsRemaining % 60).padStart(2, '0')}`;
  const formattedGrantTime = `${Math.floor(grantSecondsRemaining / 60)}:${String(grantSecondsRemaining % 60).padStart(2, '0')}`;
  const passwordValid = PASSWORD_PATTERN.test(newPassword);
  const confirmationValid = confirmPassword.length > 0 && newPassword === confirmPassword;

  async function onVerifyOtp() {
    setError('');
    if (!email) {
      setError('The email address is missing. Request a new verification code.');
      return;
    }
    if (!/^\d{6}$/.test(otp)) {
      setError('Enter all 6 digits from the email.');
      return;
    }
    setLoading(true);
    try {
      const result = await verifyPasswordResetOtp(email, otp);
      setResetToken(result.resetToken);
      setGrantSecondsRemaining(result.expiresInSeconds);
      setOtp('');
      setStage('password');
    } catch (verifyError) {
      const message = verifyError instanceof Error ? verifyError.message : 'The code could not be verified.';
      setError(message);
      if (/expired|too many/i.test(message)) {
        setSecondsRemaining(0);
        setResendSecondsRemaining(0);
      }
    } finally {
      setLoading(false);
    }
  }

  async function onResend() {
    if (!email || resendSecondsRemaining > 0 || resending) return;
    setError('');
    setResending(true);
    try {
      const sentAt = await requestPasswordResetOtp(email);
      setOtp('');
      const elapsed = Math.floor((Date.now() - sentAt) / 1000);
      setSecondsRemaining(Math.max(0, 600 - elapsed));
      setResendSecondsRemaining(Math.max(0, 30 - elapsed));
    } catch (resendError) {
      setError(resendError instanceof Error ? resendError.message : 'Unable to resend the code. Please try again.');
    } finally {
      setResending(false);
    }
  }

  async function onCompleteReset() {
    setError('');
    if (!PASSWORD_PATTERN.test(newPassword)) {
      setError('Meet all password requirements before continuing.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    if (!email || !resetToken || grantSecondsRemaining <= 0) {
      setError('Your verification expired. Request and verify a new code.');
      return;
    }

    setLoading(true);
    try {
      await completePasswordReset(email, resetToken, newPassword, confirmPassword);
      await signOut();
      setStage('success');
    } catch (resetError) {
      const message = resetError instanceof Error ? resetError.message : 'Unable to reset your password.';
      setError(message);
      if (/expired|verification/i.test(message)) setGrantSecondsRemaining(0);
    } finally {
      setLoading(false);
    }
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        {stage !== 'success' && <View style={styles.header}>
          <Pressable onPress={() => router.replace('/forgot-password')} hitSlop={10} accessibilityLabel="Start password reset again">
            <Ionicons name="arrow-back" size={24} color="#16201c" />
          </Pressable>
          <Text style={styles.headerTitle}>{stage === 'otp' ? 'Verify your email' : 'Create a new password'}</Text>
          <View style={styles.headerSpacer} />
        </View>}

        {stage === 'success' ? (
          <View style={styles.center}>
            <View style={styles.successIcon}><Ionicons name="checkmark" size={34} color="#fff" /></View>
            <Text style={styles.title}>Password reset successfully</Text>
            <Text style={styles.description}>Sign in with your new password to continue.</Text>
            <Pressable style={styles.submit} onPress={() => router.replace('/(auth)/login')}>
              <Text style={styles.submitText}>Go to sign in</Text>
            </Pressable>
          </View>
        ) : stage === 'otp' ? (
          <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
            <View style={styles.iconWrap}><Ionicons name="mail-open-outline" size={30} color="#157a49" /></View>
            <Text style={styles.title}>Enter your verification code</Text>
            <Text style={styles.description}>We sent a 6-digit code to {email || 'your email address'}.</Text>

            <View style={styles.otpBoxes} accessibilityLabel="Enter 6-digit verification code">
              {Array.from({ length: 6 }, (_, index) => (
                <View key={index} style={[styles.otpBox, otp.length === index && styles.otpBoxActive]}>
                  <Text style={styles.otpDigit}>{otp[index] ?? ''}</Text>
                </View>
              ))}
              <TextInput
                style={styles.hiddenOtpInput}
                value={otp}
                onChangeText={(value) => { setOtp(value.replace(/\D/g, '').slice(0, 6)); setError(''); }}
                keyboardType="number-pad"
                autoComplete="one-time-code"
                textContentType="oneTimeCode"
                maxLength={6}
                multiline={false}
                numberOfLines={1}
                autoFocus
              />
            </View>

            <View style={styles.resendRow}>
              <Text style={styles.resendHint}>{secondsRemaining > 0 ? `Code expires in ${formattedOtpTime}` : 'This code has expired.'}</Text>
              <Pressable onPress={() => void onResend()} disabled={resendSecondsRemaining > 0 || resending}>
                {resending ? <ActivityIndicator size="small" color="#157a49" /> : <Text style={[styles.resendLink, resendSecondsRemaining > 0 && styles.disabledLink]}>{resendSecondsRemaining > 0 ? `Resend in ${formattedResendTime}` : 'Resend code'}</Text>}
              </Pressable>
            </View>

            {!!error && <Text style={styles.error} accessibilityRole="alert">{error}</Text>}
            <Pressable style={styles.submit} onPress={() => void onVerifyOtp()} disabled={loading}>
              {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.submitText}>Verify code</Text>}
            </Pressable>
          </ScrollView>
        ) : (
          <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
            <View style={styles.iconWrap}><Ionicons name="lock-closed-outline" size={30} color="#157a49" /></View>
            <Text style={styles.title}>Create a new password</Text>
            <Text style={styles.description}>Code verified for {email}. Set a new password for your account.</Text>
            <Text style={[styles.grantTimer, grantSecondsRemaining <= 0 && styles.error]}>
              {grantSecondsRemaining > 0 ? `Verification expires in ${formattedGrantTime}` : 'Verification expired. Start again to request a new code.'}
            </Text>
            {grantSecondsRemaining <= 0 && <Pressable onPress={() => router.replace('/forgot-password')}>
              <Text style={styles.restartLink}>Start password reset again</Text>
            </Pressable>}

            <View style={styles.inputWrap}>
              <TextInput
                style={styles.input}
                value={newPassword}
                onChangeText={(value) => { setNewPassword(value); setError(''); }}
                placeholder="New password"
                placeholderTextColor="#98A2B3"
                secureTextEntry={!showNewPassword}
                autoCapitalize="none"
                autoComplete="new-password"
                textContentType="newPassword"
                multiline={false}
                numberOfLines={1}
              />
              <Pressable style={styles.eye} onPress={() => setShowNewPassword((value) => !value)} accessibilityLabel={showNewPassword ? 'Hide password' : 'Show password'}>
                <Ionicons name={showNewPassword ? 'eye-off-outline' : 'eye-outline'} size={21} color="#667085" />
              </Pressable>
            </View>
            <View style={styles.rules}>
              {PASSWORD_RULES.map((rule) => {
                const passed = rule.test(newPassword);
                return <View key={rule.label} style={styles.ruleRow}>
                  <Ionicons name={passed ? 'checkmark-circle' : 'ellipse-outline'} size={16} color={passed ? '#157a49' : '#98A2B3'} />
                  <Text style={[styles.ruleText, passed && styles.rulePassed]}>{rule.label}</Text>
                </View>;
              })}
            </View>
            <View style={styles.inputWrap}>
              <TextInput
                style={styles.input}
                value={confirmPassword}
                onChangeText={(value) => { setConfirmPassword(value); setError(''); }}
                placeholder="Confirm new password"
                placeholderTextColor="#98A2B3"
                secureTextEntry={!showConfirmPassword}
                autoCapitalize="none"
                autoComplete="new-password"
                textContentType="newPassword"
                onSubmitEditing={() => void onCompleteReset()}
                returnKeyType="done"
                multiline={false}
                numberOfLines={1}
              />
              <Pressable style={styles.eye} onPress={() => setShowConfirmPassword((value) => !value)} accessibilityLabel={showConfirmPassword ? 'Hide password' : 'Show password'}>
                <Ionicons name={showConfirmPassword ? 'eye-off-outline' : 'eye-outline'} size={21} color="#667085" />
              </Pressable>
            </View>
            {!!confirmPassword && <Text style={[styles.matchText, confirmationValid ? styles.rulePassed : styles.error]}>
              {confirmationValid ? 'Passwords match' : 'Passwords do not match'}
            </Text>}
            {!!error && <Text style={styles.error} accessibilityRole="alert">{error}</Text>}
            <Pressable style={[styles.submit, (!passwordValid || !confirmationValid || grantSecondsRemaining <= 0 || loading) && styles.submitDisabled]} onPress={() => void onCompleteReset()} disabled={!passwordValid || !confirmationValid || grantSecondsRemaining <= 0 || loading}>
              {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.submitText}>Reset password</Text>}
            </Pressable>
          </ScrollView>
        )}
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
  content: { flexGrow: 1, justifyContent: 'center', padding: 24, gap: 14 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 28, gap: 16 },
  iconWrap: { width: 58, height: 58, borderRadius: 29, alignItems: 'center', justifyContent: 'center', alignSelf: 'center', backgroundColor: '#EAF5EE' },
  successIcon: { width: 68, height: 68, borderRadius: 34, alignItems: 'center', justifyContent: 'center', backgroundColor: '#22B56A' },
  title: { color: '#16201c', fontSize: 22, textAlign: 'center', fontFamily: 'Lexend_600SemiBold' },
  description: { color: '#667085', fontSize: 14, lineHeight: 22, textAlign: 'center', fontFamily: 'Lexend_500Medium' },
  otpBoxes: { height: 62, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', position: 'relative', gap: 8 },
  otpBox: { flex: 1, maxWidth: 46, height: 56, borderWidth: 1, borderColor: '#D0D5DD', borderRadius: 12, alignItems: 'center', justifyContent: 'center', backgroundColor: '#fff' },
  otpBoxActive: { borderWidth: 2, borderColor: '#157a49', backgroundColor: '#F5FBF7' },
  otpDigit: { color: '#16201c', fontSize: 22, fontFamily: 'Lexend_600SemiBold' },
  hiddenOtpInput: { position: 'absolute', left: 0, right: 0, top: 0, height: 62, opacity: 0.02, color: 'transparent' },
  resendRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  resendHint: { color: '#667085', fontSize: 12, fontFamily: 'Lexend_500Medium' },
  resendLink: { color: '#157a49', fontSize: 13, fontFamily: 'Lexend_600SemiBold' },
  disabledLink: { color: '#98A2B3' },
  error: { color: '#DC2626', fontSize: 13, fontFamily: 'Lexend_500Medium' },
  grantTimer: { alignSelf: 'center', color: '#667085', fontSize: 12, fontFamily: 'Lexend_500Medium' },
  restartLink: { alignSelf: 'center', color: '#157a49', fontSize: 13, fontFamily: 'Lexend_600SemiBold' },
  inputWrap: { position: 'relative', height: 52, borderWidth: 1, borderColor: '#EAECE9', borderRadius: 12, backgroundColor: '#fff' },
  input: { height: 50, paddingHorizontal: 16, paddingRight: 48, paddingVertical: 0, textAlignVertical: 'center', color: '#16201c', fontSize: 15, fontFamily: 'Lexend_500Medium' },
  eye: { position: 'absolute', right: 12, top: 0, bottom: 0, justifyContent: 'center' },
  rules: { gap: 5, paddingHorizontal: 4 },
  ruleRow: { flexDirection: 'row', alignItems: 'center', gap: 7 },
  ruleText: { color: '#667085', fontSize: 11, fontFamily: 'Lexend_500Medium' },
  rulePassed: { color: '#157a49' },
  matchText: { fontSize: 12, fontFamily: 'Lexend_500Medium' },
  submit: { minHeight: 52, width: '100%', marginTop: 4, borderRadius: 12, alignItems: 'center', justifyContent: 'center', backgroundColor: '#157a49' },
  submitDisabled: { opacity: 0.5 },
  submitText: { color: '#fff', fontSize: 15, fontFamily: 'Lexend_600SemiBold' },
});

