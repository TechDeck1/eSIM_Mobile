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
import { Redirect, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useStore } from '@/store';
import { changePassword } from '@/services/authService';
import { loginHref } from '@/utils/auth-navigation';

const PASSWORD_PATTERN = /^(?=.*[0-9])(?=.*[!@#$%^&*])(?=.*[A-Z])(?=.*[a-z])(?!.*\s).{5,25}$/;

export default function ChangePasswordScreen() {
  const router = useRouter();
  const { isAuthReady, user, signOut } = useStore();
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  if (!isAuthReady) return null;
  if (!user) return <Redirect href={loginHref('/change-password')} />;

  async function onSubmit() {
    setError('');
    setSuccess('');
    if (!PASSWORD_PATTERN.test(newPassword)) {
      setError('Use 5–25 characters with uppercase and lowercase letters, a number, and a special character.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setLoading(true);
    try {
      await changePassword(newPassword, confirmPassword);
      setSuccess('Password changed. Please sign in again with your new password.');
      setTimeout(() => {
        void signOut().then(() => router.replace(loginHref('/welcome')));
      }, 1200);
    } catch (changeError) {
      setError(changeError instanceof Error ? changeError.message : 'Unable to change your password.');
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
          <Text style={styles.headerTitle}>Change Password</Text>
          <View style={styles.headerSpacer} />
        </View>
        <View style={styles.content}>
          <Text style={styles.description}>Choose a new password for your eSIMify.me account.</Text>
          <TextInput
            style={styles.input}
            value={newPassword}
            onChangeText={setNewPassword}
            placeholder="New password"
            placeholderTextColor="#98A2B3"
            secureTextEntry
            autoCapitalize="none"
            autoComplete="new-password"
            textContentType="newPassword"
          />
          <TextInput
            style={styles.input}
            value={confirmPassword}
            onChangeText={setConfirmPassword}
            placeholder="Confirm new password"
            placeholderTextColor="#98A2B3"
            secureTextEntry
            autoCapitalize="none"
            autoComplete="new-password"
            textContentType="newPassword"
            onSubmitEditing={() => void onSubmit()}
            returnKeyType="done"
          />
          {!!error && <Text style={styles.error}>{error}</Text>}
          {!!success && <Text style={styles.success}>{success}</Text>}
          <Pressable style={styles.submit} onPress={() => void onSubmit()} disabled={loading}>
            {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.submitText}>Update Password</Text>}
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
  content: { padding: 24, paddingTop: 28, gap: 14 },
  description: { color: '#667085', fontSize: 14, fontFamily: 'Lexend_500Medium', marginBottom: 6 },
  input: { borderWidth: 1, borderColor: '#EAECE9', borderRadius: 12, paddingHorizontal: 16, paddingVertical: 14, color: '#16201c', fontSize: 15, fontFamily: 'Lexend_500Medium' },
  error: { color: '#DC2626', fontSize: 13, fontFamily: 'Lexend_500Medium' },
  success: { color: '#157a49', fontSize: 13, fontFamily: 'Lexend_500Medium' },
  submit: { minHeight: 52, marginTop: 6, borderRadius: 12, alignItems: 'center', justifyContent: 'center', backgroundColor: '#157a49' },
  submitText: { color: '#fff', fontSize: 15, fontFamily: 'Lexend_600SemiBold' },
});
