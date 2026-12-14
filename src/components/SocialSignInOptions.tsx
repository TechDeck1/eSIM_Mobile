import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Svg, { Path } from 'react-native-svg';

type SocialSignInOptionsProps = {
  onGooglePress: () => void;
  onFacebookPress: () => void;
  disabled?: boolean;
  heading?: 'Sign in with' | 'Sign up with';
};

export function SocialSignInOptions({ onGooglePress, onFacebookPress, disabled = false, heading = 'Sign in with' }: SocialSignInOptionsProps) {
  return (
    <View style={styles.container}>
      <View style={styles.headingGroup}>
        <Text style={styles.orText}>OR</Text>
        <View style={styles.providerHeading}>
          <View style={styles.line} />
          <Text style={styles.headingText}>{heading}</Text>
          <View style={styles.line} />
        </View>
      </View>

      <View style={styles.buttons}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Continue with Google"
          accessibilityState={{ disabled }}
          disabled={disabled}
          onPress={onGooglePress}
          style={({ pressed }) => [styles.iconButton, pressed && styles.pressed, disabled && styles.disabled]}
        >
          <Svg width={21} height={21} viewBox="0 0 48 48" accessibilityLabel="Google">
            <Path fill="#4285F4" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
            <Path fill="#34A853" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.75 7.18l7.73 6c4.5-4.23 7.06-10.47 7.06-17.65z" />
            <Path fill="#FBBC05" d="M10.53 28.59A14.4 14.4 0 0 1 9.75 24c0-1.59.27-3.13.76-4.59l-7.98-6.19A23.9 23.9 0 0 0 0 24c0 3.87.93 7.52 2.56 10.78l7.97-6.19z" />
            <Path fill="#EA4335" d="M24 48c6.48 0 11.93-2.13 15.91-5.8l-7.73-6c-2.15 1.45-4.92 2.3-8.18 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
          </Svg>
        </Pressable>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Continue with Facebook"
          accessibilityState={{ disabled }}
          disabled={disabled}
          onPress={onFacebookPress}
          style={({ pressed }) => [styles.iconButton, pressed && styles.pressed, disabled && styles.disabled]}
        >
          <Ionicons name="logo-facebook" size={21} color="#1877F2" />
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { width: '100%', gap: 12 },
  headingGroup: { width: '100%', alignItems: 'center', gap: 10 },
  providerHeading: { width: '100%', flexDirection: 'row', alignItems: 'center', gap: 12 },
  line: { flex: 1, height: 1, backgroundColor: '#B8BEC8' },
  orText: { color: '#475467', fontSize: 13, fontFamily: 'Lexend_500Medium' },
  headingText: { color: '#667085', fontSize: 13, fontFamily: 'Lexend_500Medium' },
  buttons: { flexDirection: 'row', justifyContent: 'center', gap: 8 },
  iconButton: {
    width: 38,
    height: 38,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#D9DDE3',
    borderRadius: 8,
    backgroundColor: '#FFFFFF',
    shadowColor: '#101828',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.12,
    shadowRadius: 2,
    elevation: 2,
  },
  pressed: { backgroundColor: '#F8FAFC' },
  disabled: { opacity: 0.65 },
});
