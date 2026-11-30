import React, { useRef, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  ScrollView,
  Pressable,
  ActivityIndicator,
  KeyboardAvoidingView,
  Keyboard,
  Linking,
  Platform,
  useWindowDimensions,
  TextInputProps,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { NavBar } from '@/components/NavBar';
import { Footer } from '@/components/Footer';
import { API_ENDPOINTS, SUPPORT_EMAIL } from '@/config/api';

// Fixed light colors, matching your other screens
const C = {
  white: '#ffffff',
  ink: '#16201c',
  gray: '#667085',
  placeholder: '#9aa4b2',
  border: '#d9ddd8',
  green: '#208e63',
  greenSoft: '#e6f5ec',
  red: '#dc3545',
  redSoft: '#fdecee',
};

const BP_MD = 768;

type Field = 'fname' | 'lname' | 'email' | 'message';
type Values = Record<Field, string>;

const EMPTY: Values = { fname: '', lname: '', email: '', message: '' };
const NOT_TOUCHED: Record<Field, boolean> = { fname: false, lname: false, email: false, message: false };

// Accepts the same names as the web pattern: letters ' , . - with single spaces.
// Rewritten because the web regex can freeze the app on some invalid input.
const NAME_PATTERN = /^[a-zA-Z',.-]+(?: [a-zA-Z',.-]+)*$/;
const EMAIL_PATTERN = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

// The web rule also needs at least two characters next to each other ("a b" fails)
const isValidName = (value: string) => NAME_PATTERN.test(value) && /[^ ]{2}/.test(value);

function validate(field: Field, raw: string): string | null {
  // Phone keyboards often add a trailing space, so trim first
  const value = raw.trim();
  switch (field) {
    case 'fname':
    case 'lname': {
      const label = field === 'fname' ? 'First Name' : 'Last Name';
      if (!value) return `${label} is required.`;
      return isValidName(value) ? null : 'Special characters and numbers are not allowed.';
    }
    case 'email':
      if (!value) return 'Email is required.';
      return EMAIL_PATTERN.test(value) ? null : 'Email Address is not Valid.';
    case 'message':
      return value ? null : 'Message is required.';
  }
}

/** Same body as the web's ContactUs object. */
async function submitContactForm(values: Values) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 20000);
  try {
    const response = await fetch(API_ENDPOINTS.contact.submit, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        CustomerEmail: values.email.trim(),
        firstName: values.fname.trim(),
        lastName: values.lname.trim(),
        message: values.message.trim(),
      }),
      signal: controller.signal,
    });
    const body = (await response.text()).trim();
    // The web treats an empty or null reply as a failure
    if (!response.ok || !body || body === 'null') throw new Error(`Submit failed (${response.status})`);
  } finally {
    clearTimeout(timeout);
  }
}

type FormFieldProps = TextInputProps & {
  label: string;
  error: string | null;
  inputRef?: React.Ref<React.ComponentRef<typeof TextInput>>;
};

function FormField({ label, error, inputRef, multiline, onFocus, onBlur, ...inputProps }: FormFieldProps) {
  const [focused, setFocused] = useState(false);

  return (
    <View style={s.field}>
      <Text style={s.label}>{label}*</Text>
      <TextInput
        {...inputProps}
        ref={inputRef}
        multiline={multiline}
        accessibilityLabel={label}
        placeholderTextColor={C.placeholder}
        onFocus={(e) => {
          setFocused(true);
          onFocus?.(e);
        }}
        onBlur={(e) => {
          setFocused(false);
          onBlur?.(e);
        }}
        style={[s.input, multiline && s.textarea, focused && s.inputFocused, !!error && s.inputInvalid]}
      />
      {!!error && (
        <Text style={s.errorText} accessibilityLiveRegion="polite">
          {error}
        </Text>
      )}
    </View>
  );
}

export default function SupportScreen() {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const isWide = width >= BP_MD;

  const [values, setValues] = useState<Values>(EMPTY);
  const [touched, setTouched] = useState(NOT_TOUCHED);
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const sending = useRef(false);

  const lnameRef = useRef<React.ComponentRef<typeof TextInput>>(null);
  const emailRef = useRef<React.ComponentRef<typeof TextInput>>(null);
  const messageRef = useRef<React.ComponentRef<typeof TextInput>>(null);

  const errorFor = (field: Field) => (touched[field] ? validate(field, values[field]) : null);

  const bind = (field: Field) => ({
    value: values[field],
    error: errorFor(field),
    editable: !loading,
    onChangeText: (text: string) => {
      setValues((prev) => ({ ...prev, [field]: text }));
      setStatus(null);
    },
    onBlur: () => setTouched((prev) => ({ ...prev, [field]: true })),
  });

  const onSubmit = async () => {
    if (sending.current) return; // stops double taps
    Keyboard.dismiss();

    const invalid = (Object.keys(values) as Field[]).some((f) => validate(f, values[f]));
    if (invalid) {
      setTouched({ fname: true, lname: true, email: true, message: true });
      setStatus({ type: 'error', text: 'Please fill all the fields' });
      return;
    }

    sending.current = true;
    setLoading(true);
    setStatus(null);
    try {
      await submitContactForm(values);
      setValues(EMPTY);
      setTouched(NOT_TOUCHED);
      setStatus({ type: 'success', text: 'Form submitted successfully' });
    } catch {
      // Typed text is kept so the user can retry
      setStatus({ type: 'error', text: `Failed to submit form. You can also email us at ${SUPPORT_EMAIL}.` });
    } finally {
      sending.current = false;
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={s.root} edges={['top', 'left', 'right']}>
      <NavBar onSignin={() => router.push('/(auth)/login')} />
      <KeyboardAvoidingView style={s.flex} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <ScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
          {/* Banner and breadcrumb */}
          <View style={[s.banner, isWide && s.bannerWide]}>
            <Text style={[s.title, isWide && s.titleWide]} accessibilityRole="header">
              Contact us
            </Text>
            <View style={s.breadcrumb}>
              <Pressable onPress={() => router.push('/')} accessibilityRole="link" hitSlop={12}>
                <Text style={s.crumbLink}>Home</Text>
              </Pressable>
              <Ionicons name="chevron-forward" size={13} color={C.gray} />
              <Text style={s.crumbCurrent}>Contact us</Text>
            </View>
          </View>

          {/* Form */}
          <View style={s.form}>
            <Text style={s.intro}>
              Have any questions or need assistance? Feel free to reach out to us. Our team is eager to
              support you every step of the way!
            </Text>

            <View style={isWide && s.nameRow}>
              <View style={isWide && s.flex}>
                <FormField
                  {...bind('fname')}
                  label="First Name"
                  placeholder="First Name"
                  autoComplete="given-name"
                  textContentType="givenName"
                  autoCapitalize="words"
                  returnKeyType="next"
                  submitBehavior="submit"
                  onSubmitEditing={() => lnameRef.current?.focus()}
                />
              </View>
              <View style={isWide && s.flex}>
                <FormField
                  {...bind('lname')}
                  inputRef={lnameRef}
                  label="Last Name"
                  placeholder="Last Name"
                  autoComplete="family-name"
                  textContentType="familyName"
                  autoCapitalize="words"
                  returnKeyType="next"
                  submitBehavior="submit"
                  onSubmitEditing={() => emailRef.current?.focus()}
                />
              </View>
            </View>

            <FormField
              {...bind('email')}
              inputRef={emailRef}
              label="Email"
              placeholder="name@example.com"
              keyboardType="email-address"
              autoComplete="email"
              textContentType="emailAddress"
              autoCapitalize="none"
              autoCorrect={false}
              returnKeyType="next"
              submitBehavior="submit"
              onSubmitEditing={() => messageRef.current?.focus()}
            />

            <FormField
              {...bind('message')}
              inputRef={messageRef}
              label="Message"
              placeholder="Type your message here..."
              multiline
              textAlignVertical="top"
            />

            {status && (
              <View
                style={[s.status, status.type === 'success' ? s.statusSuccess : s.statusError]}
                accessibilityRole="alert"
              >
                <Ionicons
                  name={status.type === 'success' ? 'checkmark-circle' : 'alert-circle'}
                  size={20}
                  color={status.type === 'success' ? C.green : C.red}
                />
                <Text style={s.statusText}>{status.text}</Text>
              </View>
            )}

            <Pressable
              onPress={onSubmit}
              disabled={loading}
              accessibilityRole="button"
              accessibilityState={{ disabled: loading, busy: loading }}
              style={({ pressed }) => [
                s.button,
                isWide && s.buttonWide,
                (pressed || loading) && s.buttonDim,
              ]}
            >
              {loading && <ActivityIndicator size="small" color={C.white} />}
              <Text style={s.buttonText}>{loading ? 'Sending…' : 'Submit'}</Text>
            </Pressable>

            <Pressable
              onPress={() => {
                Linking.openURL(`mailto:${SUPPORT_EMAIL}`).catch(() => {});
              }}
              style={s.emailRow}
              accessibilityRole="link"
            >
              <Ionicons name="mail-outline" size={18} color={C.green} />
              <Text style={s.emailText}>{SUPPORT_EMAIL}</Text>
            </Pressable>
          </View>

          <Footer />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: C.white },
  flex: { flex: 1 },

  banner: { alignItems: 'center', backgroundColor: C.greenSoft, paddingVertical: 32, paddingHorizontal: 20 },
  bannerWide: { paddingVertical: 56 },
  title: { fontSize: 28, fontFamily: 'Lexend_600SemiBold', color: C.ink },
  titleWide: { fontSize: 42 },
  breadcrumb: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 12 },
  crumbLink: { fontSize: 14, fontFamily: 'Lexend_500Medium', color: C.green },
  crumbCurrent: { fontSize: 14, fontFamily: 'Lexend_500Medium', color: C.gray },

  form: { width: '100%', maxWidth: 760, alignSelf: 'center', paddingHorizontal: 20, paddingVertical: 28 },
  intro: {
    fontSize: 15,
    lineHeight: 24,
    textAlign: 'center',
    fontFamily: 'Lexend_500Medium',
    color: C.gray,
    marginBottom: 24,
  },
  nameRow: { flexDirection: 'row', gap: 16 },
  field: { marginBottom: 16 },
  label: { fontSize: 13, fontFamily: 'Lexend_500Medium', color: C.gray, marginBottom: 6 },
  input: {
    minHeight: 48,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: C.border,
    borderRadius: 12,
    backgroundColor: C.white,
    // 16 keeps text comfortable to read while typing
    fontSize: 16,
    fontFamily: 'Lexend_500Medium',
    color: C.ink,
  },
  textarea: { minHeight: 120 },
  inputFocused: { borderColor: C.green },
  inputInvalid: { borderColor: C.red },
  errorText: { marginTop: 4, fontSize: 12, fontFamily: 'Lexend_500Medium', color: C.red },

  status: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 12, borderRadius: 12, marginBottom: 16 },
  statusSuccess: { backgroundColor: C.greenSoft },
  statusError: { backgroundColor: C.redSoft },
  statusText: { flex: 1, fontSize: 13, lineHeight: 19, fontFamily: 'Lexend_500Medium', color: C.ink },

  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    height: 50,
    borderRadius: 25,
    backgroundColor: C.green,
  },
  buttonWide: { alignSelf: 'flex-start', paddingHorizontal: 48 },
  buttonDim: { opacity: 0.75 },
  buttonText: { fontSize: 15, fontFamily: 'Lexend_600SemiBold', color: C.white },

  emailRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, marginTop: 24, padding: 8 },
  emailText: { fontSize: 14, fontFamily: 'Lexend_600SemiBold', color: C.green },
});
