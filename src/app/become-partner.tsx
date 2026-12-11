import { useState } from 'react';
import {
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { AuthLoadingOverlay } from '@/components/AuthLoadingOverlay';
import { Footer } from '@/components/Footer';
import { NavBar } from '@/components/NavBar';
import { submitAffiliatePartnerApplication } from '@/services/partnerService';
import type { AffiliatePartnerApplication } from '@/types/partner';

type FieldName = 'fullName' | 'email' | 'website' | 'linkedIn';
type FormValues = { fullName: string; email: string; address: string; website: string; linkedIn: string; shortDescription: string };
const EMPTY_FORM: FormValues = { fullName: '', email: '', address: '', website: '', linkedIn: '', shortDescription: '' };
const EMAIL_PATTERN = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
const WEBSITE_PATTERN = /^(https?:\/\/)?(www\.)?[a-z0-9-]+\.[a-z]{2,}([/\w .-]*)*\/?$/i;
const LINKEDIN_PATTERN = /^(https?:\/\/)?(www\.)?linkedin\.com\/(in|pub|company)\/[a-zA-Z0-9-]+\/?$/i;

export default function BecomePartnerScreen() {
  const router = useRouter();
  const [form, setForm] = useState<FormValues>(EMPTY_FORM);
  const [errors, setErrors] = useState<Partial<Record<FieldName, string>>>({});
  const [formError, setFormError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const change = (field: keyof FormValues, value: string) => {
    setForm((current) => ({ ...current, [field]: value }));
    if (field in errors) setErrors((current) => ({ ...current, [field]: undefined }));
    setFormError('');
    setSuccess('');
  };

  const validate = (): boolean => {
    const next: Partial<Record<FieldName, string>> = {};
    if (!form.fullName.trim() || !/^\s*\S+(\s+\S+)*\s*$/.test(form.fullName)) next.fullName = 'Enter your full name.';
    if (!form.email.trim()) next.email = 'Email is required.';
    else if (!EMAIL_PATTERN.test(form.email.trim())) next.email = 'Enter a valid email address.';
    if (form.website.trim() && !WEBSITE_PATTERN.test(form.website.trim())) next.website = 'Enter a valid website URL.';
    if (form.linkedIn.trim() && !LINKEDIN_PATTERN.test(form.linkedIn.trim())) next.linkedIn = 'Enter a valid LinkedIn profile or company URL.';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const submit = async () => {
    setSuccess('');
    setFormError('');
    if (!validate()) return;
    const [firstName, ...lastNameParts] = form.fullName.trim().split(/\s+/);
    const application: AffiliatePartnerApplication = {
      firstName,
      lastName: lastNameParts.join(' '),
      email: form.email.trim(),
      address: form.address.trim(),
      website: form.website.trim(),
      linkedIn: form.linkedIn.trim(),
      shortDescription: form.shortDescription.trim(),
    };
    setLoading(true);
    try {
      await submitAffiliatePartnerApplication(application);
      setForm(EMPTY_FORM);
      setErrors({});
      setSuccess('Thank you. We will reach you shortly.');
    } catch (error) {
      setFormError(error instanceof Error ? error.message : 'We could not send your application. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'left', 'right']}>
      <NavBar />
      <ScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          <View style={styles.page}>
            <View style={styles.illustrationCard}>
              <Image source={require('@/assets/images/beacomeAPartner.png')} style={styles.illustration} resizeMode="contain" />
              <Text style={styles.illustrationTitle}>Let’s build something together</Text>
              <Text style={styles.illustrationCopy}>Join our partner network and help more travelers stay connected wherever they go.</Text>
            </View>

            <View style={styles.intro}>
              <Text style={styles.eyebrow}>GROW WITH ESIMIFY.ME</Text>
              <Text style={styles.title}>Become a Partner</Text>
              <Text style={styles.subtitle}>Tell us a little about yourself and how you would like to work with us.</Text>
            </View>

            <View style={styles.content}>
              <View style={styles.formCard}>
                <View style={styles.formHeading}>
                  <View style={styles.headingIcon}><Ionicons name="people-outline" size={22} color="#208e63" /></View>
                  <View style={styles.headingCopy}>
                    <Text style={styles.formTitle}>Affiliate Partner</Text>
                    <Text style={styles.formSubtitle}>Submit your details and our team will get in touch.</Text>
                  </View>
                </View>

                <Field label="Full name" required value={form.fullName} placeholder="Enter your full name" error={errors.fullName} onChangeText={(value) => change('fullName', value)} autoComplete="name" />
                <Field label="Email address" required value={form.email} placeholder="you@example.com" error={errors.email} onChangeText={(value) => change('email', value)} keyboardType="email-address" autoCapitalize="none" autoComplete="email" />
                <Field label="Address" value={form.address} placeholder="Your address (optional)" onChangeText={(value) => change('address', value)} />
                <Field label="Website" value={form.website} placeholder="yourwebsite.com (optional)" error={errors.website} onChangeText={(value) => change('website', value)} autoCapitalize="none" keyboardType="url" />
                <Field label="LinkedIn URL" value={form.linkedIn} placeholder="linkedin.com/in/your-profile" error={errors.linkedIn} onChangeText={(value) => change('linkedIn', value)} autoCapitalize="none" keyboardType="url" />
                <Field label="Short description" value={form.shortDescription} placeholder="Tell us about your business or audience" onChangeText={(value) => change('shortDescription', value)} multiline />

                {!!formError && <View style={styles.messageError}><Ionicons name="alert-circle-outline" size={18} color="#b42318" /><Text style={styles.messageErrorText}>{formError}</Text></View>}
                {!!success && <View style={styles.messageSuccess}><Ionicons name="checkmark-circle-outline" size={19} color="#157a49" /><Text style={styles.messageSuccessText}>{success}</Text></View>}
                <Pressable style={({ pressed }) => [styles.submit, pressed && styles.pressed, loading && styles.disabled]} onPress={() => void submit()} disabled={loading} accessibilityRole="button">
                  <Text style={styles.submitText}>Submit Application</Text>
                  <Ionicons name="arrow-forward" size={18} color="#fff" />
                </Pressable>
                <Text style={styles.privacyNote}>Your information will only be used to follow up on your partner application.</Text>
              </View>

            </View>
          </View>
          <Footer />
        </KeyboardAvoidingView>
      </ScrollView>
      <AuthLoadingOverlay visible={loading} />
    </SafeAreaView>
  );
}

function Field({
  label, required, value, placeholder, error, multiline, onChangeText, ...inputProps
}: {
  label: string; required?: boolean; value: string; placeholder: string; error?: string; multiline?: boolean; onChangeText: (value: string) => void;
} & Pick<React.ComponentProps<typeof TextInput>, 'keyboardType' | 'autoCapitalize' | 'autoComplete'>) {
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}{required ? <Text style={styles.required}> *</Text> : null}</Text>
      <TextInput
        style={[styles.input, multiline && styles.multiline, !!error && styles.inputError]}
        value={value}
        placeholder={placeholder}
        placeholderTextColor="#98a2b3"
        onChangeText={onChangeText}
        multiline={multiline}
        textAlignVertical={multiline ? 'top' : 'center'}
        {...inputProps}
      />
      {!!error && <Text style={styles.fieldError}>{error}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#fff' },
  page: { paddingHorizontal: 20, paddingTop: 28, gap: 22 },
  intro: { alignItems: 'center', gap: 9, paddingHorizontal: 8 },
  eyebrow: { color: '#208e63', fontSize: 11, letterSpacing: 1.5, fontFamily: 'Lexend_600SemiBold' },
  title: { color: '#16201c', fontSize: 28, lineHeight: 36, textAlign: 'center', fontFamily: 'Lexend_600SemiBold' },
  subtitle: { maxWidth: 520, color: '#667085', fontSize: 14, lineHeight: 22, textAlign: 'center', fontFamily: 'Lexend_500Medium' },
  content: { width: '100%', maxWidth: 1050, alignSelf: 'center', flexDirection: 'row', flexWrap: 'wrap', gap: 18, alignItems: 'stretch' },
  formCard: { flexGrow: 1, flexBasis: 340, padding: 20, gap: 16, borderRadius: 16, borderWidth: 1, borderColor: '#eaece9', backgroundColor: '#fff', elevation: 2 },
  formHeading: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 2 },
  headingIcon: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', backgroundColor: '#e6f5ec' },
  headingCopy: { flex: 1, gap: 3 },
  formTitle: { color: '#16201c', fontSize: 19, fontFamily: 'Lexend_600SemiBold' },
  formSubtitle: { color: '#667085', fontSize: 12, lineHeight: 17, fontFamily: 'Lexend_500Medium' },
  field: { gap: 6 },
  label: { color: '#344054', fontSize: 13, fontFamily: 'Lexend_600SemiBold' },
  required: { color: '#b42318' },
  input: { minHeight: 48, paddingHorizontal: 14, borderWidth: 1, borderColor: '#d0d5dd', borderRadius: 10, color: '#16201c', fontSize: 14, fontFamily: 'Lexend_500Medium', backgroundColor: '#fff' },
  multiline: { minHeight: 112, paddingTop: 12 },
  inputError: { borderColor: '#d92d20' },
  fieldError: { color: '#b42318', fontSize: 12, fontFamily: 'Lexend_500Medium' },
  messageError: { flexDirection: 'row', alignItems: 'flex-start', gap: 8, padding: 11, borderRadius: 9, backgroundColor: '#fef3f2' },
  messageErrorText: { flex: 1, color: '#b42318', fontSize: 13, lineHeight: 18, fontFamily: 'Lexend_500Medium' },
  messageSuccess: { flexDirection: 'row', alignItems: 'center', gap: 8, padding: 11, borderRadius: 9, backgroundColor: '#ecfdf3' },
  messageSuccessText: { flex: 1, color: '#157a49', fontSize: 13, lineHeight: 18, fontFamily: 'Lexend_500Medium' },
  submit: { minHeight: 50, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 9, borderRadius: 10, backgroundColor: '#208e63' },
  submitText: { color: '#fff', fontSize: 14, fontFamily: 'Lexend_600SemiBold' },
  pressed: { opacity: 0.82 },
  disabled: { opacity: 0.6 },
  privacyNote: { color: '#667085', fontSize: 11, lineHeight: 17, textAlign: 'center', fontFamily: 'Lexend_500Medium' },
  illustrationCard: { width: '100%', maxWidth: 720, minHeight: 280, alignSelf: 'center', justifyContent: 'center', alignItems: 'center', padding: 18, borderRadius: 16, backgroundColor: '#f2faf5', gap: 10 },
  illustration: { width: '100%', height: 190 },
  illustrationTitle: { color: '#16201c', fontSize: 18, textAlign: 'center', fontFamily: 'Lexend_600SemiBold' },
  illustrationCopy: { maxWidth: 340, color: '#667085', fontSize: 13, lineHeight: 20, textAlign: 'center', fontFamily: 'Lexend_500Medium' },
});
