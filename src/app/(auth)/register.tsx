import { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Image,
  ImageBackground,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useTheme } from '@/theme';
import { useAuth } from '@/hooks/use-auth';
import { useStore } from '@/store';
import { signupVectorUri } from '@/assets/auth-images';

export default function RegisterScreen() {
  const theme = useTheme();
  const router = useRouter();
  const { handleRegister, loading, error } = useAuth();
  const { setUser } = useStore();

  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  async function onSubmit() {
    const user = await handleRegister({ firstName, lastName, email, password });
    if (user) {
      setUser(user);
      router.replace('/(tabs)/home');
    }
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
            <Image source={require('@/assets/images/icon.png')} style={styles.logo} />

            <Text style={styles.title}>Welcome to eSIMIFY</Text>
            <Text style={styles.subtitle}>
              Join the future of connectivity with eSIMIFY - sign up now!
            </Text>

            <View style={styles.inputWrap}>
              <TextInput
                style={styles.input}
                placeholder="Enter your First name"
                placeholderTextColor={theme.textSecondary}
                value={firstName}
                onChangeText={setFirstName}
              />
            </View>
            <View style={styles.inputWrap}>
              <TextInput
                style={styles.input}
                placeholder="Enter your Last name"
                placeholderTextColor={theme.textSecondary}
                value={lastName}
                onChangeText={setLastName}
              />
            </View>
            <View style={styles.inputWrap}>
              <TextInput
                style={styles.input}
                placeholder="Enter your email"
                placeholderTextColor={theme.textSecondary}
                autoCapitalize="none"
                keyboardType="email-address"
                value={email}
                onChangeText={setEmail}
              />
            </View>
            <View style={styles.inputWrap}>
              <TextInput
                style={styles.input}
                placeholder="Enter your password"
                placeholderTextColor={theme.textSecondary}
                secureTextEntry={!showPassword}
                value={password}
                onChangeText={setPassword}
              />
              <TouchableOpacity style={styles.eyeWrap} onPress={() => setShowPassword(!showPassword)}>
                <Text style={styles.eyeText}>{showPassword ? '🙈' : '👁'}</Text>
              </TouchableOpacity>
            </View>

            {error && <Text style={styles.error}>{error}</Text>}

            <TouchableOpacity style={styles.button} onPress={onSubmit} disabled={loading}>
              {loading ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={styles.buttonText}>Sign up</Text>
              )}
            </TouchableOpacity>

            <TouchableOpacity onPress={() => router.push('/(auth)/login')}>
              <Text style={styles.haveAccount}>
                Already have an account?{' '}
                <Text style={styles.haveAccountLink}>Sign in here</Text>
              </Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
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
  logo: { width: 56, height: 56, marginBottom: 8 },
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
  eyeWrap: {
    position: 'absolute',
    right: 12,
    top: 13,
  },
  eyeText: { fontSize: 16 },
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
