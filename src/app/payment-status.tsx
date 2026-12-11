import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Animated, Easing, Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { getGuestMobilePaymentStatus, getMobilePaymentStatus, type MobilePaymentStatus } from '@/services/checkoutService';

export default function PaymentStatusScreen() {
  const { paymentIntentId, guestEmail, paymentIntentClientSecret } = useLocalSearchParams<{
    paymentIntentId?: string;
    guestEmail?: string;
    paymentIntentClientSecret?: string;
  }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [status, setStatus] = useState<MobilePaymentStatus['status']>('pending');
  const [checkFailed, setCheckFailed] = useState(false);
  const successScale = useRef(new Animated.Value(0.35)).current;
  const successOpacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!paymentIntentId) return;
    let active = true;
    let timer: ReturnType<typeof setTimeout> | undefined;

    const poll = async () => {
      try {
        const result = guestEmail && paymentIntentClientSecret
          ? await getGuestMobilePaymentStatus(paymentIntentId, guestEmail, paymentIntentClientSecret)
          : await getMobilePaymentStatus(paymentIntentId);
        if (!active) return;
        setStatus(result.status);
        setCheckFailed(false);
        // Keep polling only while the API has not reached a terminal result.
        if (result.status === 'pending') timer = setTimeout(poll, 2000);
      } catch {
        if (!active) return;
        // Retry transient network errors while the result is unknown.
        setCheckFailed(true);
        timer = setTimeout(poll, 2000);
      }
    };

    void poll();
    return () => {
      active = false;
      if (timer) clearTimeout(timer);
    };
  }, [paymentIntentId, guestEmail, paymentIntentClientSecret]);

  useEffect(() => {
    if (status !== 'succeeded') return;
    Animated.parallel([
      Animated.spring(successScale, { toValue: 1, speed: 14, bounciness: 8, useNativeDriver: true }),
      Animated.timing(successOpacity, { toValue: 1, duration: 260, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
    ]).start();
  }, [status, successOpacity, successScale]);

  const isPending = status === 'pending';
  const isSuccess = status === 'succeeded';
  const isGuest = Boolean(guestEmail && paymentIntentClientSecret);

  return (
    <View style={[styles.screen, { paddingTop: insets.top + 24, paddingBottom: insets.bottom + 24 }]}>
      <View style={styles.content}>
        <Animated.View style={[styles.iconWrap, isPending ? styles.pendingIcon : isSuccess ? styles.successIcon : styles.failedIcon, isSuccess && { transform: [{ scale: successScale }], opacity: successOpacity }]}>
          <Ionicons name={isPending ? 'time-outline' : isSuccess ? 'checkmark' : 'close'} size={42} color={isPending ? '#C58B12' : '#fff'} />
        </Animated.View>
        <Text style={styles.title}>{isPending ? 'Payment processing' : isSuccess ? 'eSIM purchase successful!' : 'Payment failed'}</Text>
        <Text style={styles.description}>
          {isPending
            ? checkFailed ? 'We are reconnecting to confirm your order. This screen will update automatically.' : 'We are confirming your payment and preparing your eSIM. Please keep this screen open.'
            : isSuccess ? (isGuest ? 'Your eSIM purchase is confirmed. Your eSIM details and order confirmation will be sent to your email.' : 'Your plan has been purchased successfully. Your eSIM is ready in My Plans.') : 'We could not complete this payment. You can return to the dashboard and try again.'}
        </Text>
        {isPending ? (
          <ActivityIndicator style={styles.spinner} size="small" color="#C58B12" />
        ) : (
          <View style={styles.actions}>
            {isSuccess && !isGuest && (
              <Pressable style={styles.primaryButton} onPress={() => router.replace('/(tabs)/my-plans' as never)}>
                <Text style={styles.primaryText}>View My Plans</Text>
                <Ionicons name="arrow-forward" size={18} color="#fff" />
              </Pressable>
            )}
            <Pressable style={isSuccess && !isGuest ? styles.secondaryButton : styles.primaryButton} onPress={() => router.replace(isGuest ? '/welcome' : '/(tabs)/home' as never)}>
              <Text style={isSuccess && !isGuest ? styles.secondaryText : styles.primaryText}>{isGuest ? 'Back to eSIMify.me' : 'Back to Dashboard'}</Text>
            </Pressable>
          </View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#fff', paddingHorizontal: 24, justifyContent: 'center' },
  content: { alignItems: 'center', width: '100%', maxWidth: 440, alignSelf: 'center' },
  iconWrap: { width: 88, height: 88, borderRadius: 44, alignItems: 'center', justifyContent: 'center', marginBottom: 24 },
  pendingIcon: { backgroundColor: '#FFF4D6' },
  successIcon: { backgroundColor: '#22B56A' },
  failedIcon: { backgroundColor: '#D92D20' },
  title: { color: '#172B4D', fontSize: 23, fontFamily: 'Lexend_600SemiBold', textAlign: 'center' },
  description: { color: '#667085', fontSize: 14, lineHeight: 22, textAlign: 'center', marginTop: 12, fontFamily: 'Lexend_500Medium' },
  spinner: { marginTop: 28 },
  actions: { width: '100%', gap: 12, marginTop: 30 },
  primaryButton: { minHeight: 52, borderRadius: 12, backgroundColor: '#157a49', alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: 8 },
  primaryText: { color: '#fff', fontSize: 15, fontFamily: 'Lexend_600SemiBold' },
  secondaryButton: { minHeight: 48, borderRadius: 12, borderWidth: 1, borderColor: '#D0D5DD', alignItems: 'center', justifyContent: 'center' },
  secondaryText: { color: '#344054', fontSize: 14, fontFamily: 'Lexend_600SemiBold' },
});
