import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Animated,
  Dimensions,
  Easing,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AddressCollectionMode, CollectionMode, useStripe } from '@stripe/stripe-react-native';
import { useStore } from '@/store';
import { getSupportedDeviceNames } from '@/services/deviceService';
import { getCountries } from '@/services/countryService';
import { clearGuestCheckoutAttempt, createGuestMobilePaymentIntent, createMobilePaymentIntent, getCheckoutProfileDetails, validateGuestCheckoutEmail } from '@/services/checkoutService';
import { getProfile } from '@/services/profileService';
import { AuthLoadingOverlay } from '@/components/AuthLoadingOverlay';
import type { BillingAddress } from '@/types/checkout';
import type { Country } from '@/types/country';

const EMPTY_ADDRESS: BillingAddress = {
  email: '', firstName: '', lastName: '', company: '', addressLine1: '', addressLine2: '',
  city: '', state: '', country: '', postalCode: '',
};

export function CartDrawer() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { user, isAuthReady, cartItem, cartReady, cartOpen, closeCart, removeCartItem, currency, currencyLoading, cartPriceRefreshing, cartPriceRefreshError, retryCartPriceRefresh } = useStore();
  const { initPaymentSheet, presentPaymentSheet } = useStripe();
  const [slide] = useState(() => new Animated.Value(0));
  const [deviceCheckerOpen, setDeviceCheckerOpen] = useState(false);
  const [deviceLoading, setDeviceLoading] = useState(false);
  const [deviceError, setDeviceError] = useState('');
  const [deviceQuery, setDeviceQuery] = useState('');
  const [deviceNames, setDeviceNames] = useState<string[]>([]);
  const [address, setAddress] = useState<BillingAddress>(EMPTY_ADDRESS);
  const [countries, setCountries] = useState<Country[]>([]);
  const [loading, setLoading] = useState(false);
  const [formReady, setFormReady] = useState(false);
  const [formError, setFormError] = useState('');
  const [guestEmail, setGuestEmail] = useState('');
  const panelWidth = Dimensions.get('window').width;

  useEffect(() => {
    let active = true;
    setFormReady(false);
    if (!user?.email) {
      setAddress(EMPTY_ADDRESS);
      setFormReady(true);
      void getCountries().then((availableCountries) => {
        if (active) setCountries(availableCountries);
      }).catch(() => undefined);
      return () => { active = false; };
    }
    Promise.all([
      getCountries().catch(() => []),
      getCheckoutProfileDetails().catch(() => null),
      getProfile(user.email).catch(() => null),
    ]).then(([availableCountries, saved, profile]) => {
      if (!active) return;
      setCountries(availableCountries);
      setAddress({
        email: saved?.email ?? profile?.email ?? user.email,
        firstName: saved?.firstName ?? profile?.firstName ?? user.firstName ?? '',
        lastName: saved?.lastName ?? profile?.lastName ?? user.lastName ?? '',
        company: '',
        addressLine1: saved?.address ?? '',
        addressLine2: '',
        city: saved?.city ?? '',
        state: saved?.state ?? '',
        country: saved?.country ?? '',
        postalCode: saved?.zipCode ?? '',
      });
      setFormReady(true);
    });
    return () => { active = false; };
  }, [user]);

  useEffect(() => {
    if (cartOpen) {
      slide.setValue(0);
      Animated.timing(slide, { toValue: 1, duration: 320, easing: Easing.out(Easing.cubic), useNativeDriver: true }).start();
      return;
    }
    slide.setValue(0);
  }, [cartOpen, slide]);

  const animateClose = (afterClose?: () => void) => {
    Animated.timing(slide, { toValue: 0, duration: 260, easing: Easing.out(Easing.cubic), useNativeDriver: true })
      .start(({ finished }) => {
        if (finished) {
          closeCart();
          afterClose?.();
        }
      });
  };
  const handleClose = () => {
    setFormError('');
    animateClose();
  };

  const toggleDeviceChecker = () => {
    const opening = !deviceCheckerOpen;
    setDeviceCheckerOpen(opening);
    if (!opening || deviceNames.length || deviceLoading) return;
    setDeviceLoading(true);
    setDeviceError('');
    getSupportedDeviceNames()
      .then(setDeviceNames)
      .catch(() => setDeviceError('We could not load compatible devices. Please try again.'))
      .finally(() => setDeviceLoading(false));
  };

  const retryDevices = () => {
    setDeviceLoading(true);
    setDeviceError('');
    getSupportedDeviceNames()
      .then(setDeviceNames)
      .catch(() => setDeviceError('We could not load compatible devices. Please try again.'))
      .finally(() => setDeviceLoading(false));
  };

  const subtotal = cartItem?.price ?? 0;
  const cartCurrencyMismatch = !!cartItem && cartItem.currency.trim().toUpperCase() !== currency;
  const translateX = slide.interpolate({ inputRange: [0, 1], outputRange: [panelWidth, 0] });
  const backdropOpacity = slide.interpolate({ inputRange: [0, 1], outputRange: [0, 0.38] });

  const continueToPayment = async () => {
    if (!cartItem) return;
    setFormError('');
    if (currencyLoading || cartPriceRefreshing || cartCurrencyMismatch) return;
    if (cartPriceRefreshError) {
      setFormError('Update the plan price for your selected currency before checkout.');
      return;
    }
    if (!formReady) return;
    setLoading(true);
    try {
      if (!user) {
        const normalizedEmail = guestEmail.trim().toLowerCase();
        if (!/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(normalizedEmail)) {
          throw new Error('Enter a valid email address to continue.');
        }
        const validation = await validateGuestCheckoutEmail(normalizedEmail);
        if (!validation.valid) throw new Error(validation.message || 'Please use a non-temporary email address.');
      }
      const paymentIntent = user
        ? await createMobilePaymentIntent(cartItem, address)
        : await createGuestMobilePaymentIntent(cartItem, guestEmail);
      const guestStatusParams: Record<string, string> = !user ? {
        guestEmail: guestEmail.trim().toLowerCase(),
        paymentIntentClientSecret: paymentIntent.clientSecret,
      } : {};
      const statusRouteParams: Record<string, string> = { paymentIntentId: paymentIntent.paymentIntentId, ...guestStatusParams };
      const returnQuery = new URLSearchParams(statusRouteParams).toString();
      const initialization = await initPaymentSheet({
        merchantDisplayName: 'eSIMify.me',
        paymentIntentClientSecret: paymentIntent.clientSecret,
        allowsDelayedPaymentMethods: false,
        returnURL: `esim://payment-status?${returnQuery}`,
        defaultBillingDetails: {
          name: [address.firstName, address.lastName].filter(Boolean).join(' ').trim(),
          email: address.email || guestEmail.trim().toLowerCase(),
          address: {
            city: address.city,
            country: countries.find((country) => country.countryName === address.country)?.countryCode,
            line1: address.addressLine1,
            line2: address.addressLine2,
            postalCode: address.postalCode,
            state: address.state,
          },
        },
        billingDetailsCollectionConfiguration: {
          name: CollectionMode.ALWAYS,
          address: AddressCollectionMode.FULL,
          attachDefaultsToPaymentMethod: true,
        },
      });
      if (initialization.error) throw new Error(initialization.error.message);

      const result = await presentPaymentSheet();
      if (result.error) {
        if (result.error.code !== 'Canceled') {
          animateClose(() => router.replace({
            pathname: '/payment-status',
            params: statusRouteParams,
          } as never));
        }
        return;
      }

      if (!user) void clearGuestCheckoutAttempt();
      removeCartItem();
      animateClose(() => router.replace({
        pathname: '/payment-status',
        params: statusRouteParams,
      } as never));
    } catch (error) {
      setFormError(error instanceof Error ? error.message : 'Unable to start checkout. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (!isAuthReady) return null;

  return (
    <Modal visible={cartOpen} transparent animationType="none" statusBarTranslucent navigationBarTranslucent onRequestClose={handleClose}>
      <View style={styles.overlay}>
        <Animated.View style={[StyleSheet.absoluteFill, { opacity: backdropOpacity }]}>
          <Pressable style={styles.backdrop} onPress={handleClose} accessibilityLabel="Close basket" />
        </Animated.View>
        <Animated.View style={[styles.panel, { width: panelWidth, paddingTop: insets.top + 8, paddingBottom: insets.bottom + 16, transform: [{ translateX }] }]}>
          <>
              <View style={styles.header}>
                <View style={styles.headerTitleWrap}>
                  <Ionicons name="basket-outline" size={25} color="#157a49" />
                  <Text style={styles.headerTitle}>Your Basket</Text>
                  <View style={styles.countBadge}><Text style={styles.countText}>{cartItem ? '1' : '0'}</Text></View>
                </View>
                <Pressable onPress={handleClose} hitSlop={10} accessibilityLabel="Close basket">
                  <Ionicons name="close" size={25} color="#667085" />
                </Pressable>
              </View>

              {!cartReady ? (
                <ActivityIndicator style={styles.loading} color="#157a49" />
              ) : !cartItem ? (
                <View style={styles.empty}>
                  <Ionicons name="cart-outline" size={42} color="#98A2B3" />
                  <Text style={styles.emptyTitle}>Your basket is empty</Text>
                  <Text style={styles.emptyText}>Choose a plan and add it to your basket.</Text>
                </View>
              ) : (
                <>
                  <ScrollView style={styles.items} contentContainerStyle={styles.itemsContent}>
                    {!user && (
                      <View style={styles.guestEmailCard}>
                        <Text style={styles.guestEmailTitle}>Checkout as a guest</Text>
                        <Text style={styles.guestEmailHint}>Enter your email to receive your eSIM and order confirmation. No account is required.</Text>
                        <TextInput
                          value={guestEmail}
                          onChangeText={(value) => { setGuestEmail(value); setFormError(''); }}
                          placeholder="you@example.com"
                          placeholderTextColor="#98A2B3"
                          style={styles.guestEmailInput}
                          keyboardType="email-address"
                          autoCapitalize="none"
                          autoCorrect={false}
                          autoComplete="email"
                          textContentType="emailAddress"
                          editable={!loading}
                          accessibilityLabel="Email address for guest checkout"
                        />
                      </View>
                    )}
                    <View style={styles.itemCard}>
                      <View style={styles.itemIcon}><Ionicons name="globe-outline" size={23} color="#157a49" /></View>
                      <View style={styles.itemDetails}>
                        <Text style={styles.country}>{cartItem.countryName}</Text>
                        <Text style={styles.productName}>{cartItem.name}</Text>
                        {!!cartItem.description && <Text style={styles.description} numberOfLines={3}>{cartItem.description}</Text>}
                        <View style={styles.itemFooter}>
                          <Text style={styles.singleQuantity}>Quantity: 1</Text>
                          <Text style={styles.price}>{cartItem.currencySymbol}{cartItem.price.toFixed(2)}</Text>
                        </View>
                      </View>
                    </View>
                    {(currencyLoading || cartPriceRefreshing || cartCurrencyMismatch) && (
                      <View style={styles.priceRefreshing}>
                        {cartPriceRefreshing ? <ActivityIndicator size="small" color="#208e63" /> : null}
                        <Text style={styles.priceRefreshingText}>{currencyLoading ? 'Loading selected currency…' : `Updating price for ${currency}…`}</Text>
                      </View>
                    )}
                    {!!cartPriceRefreshError && (
                      <View style={styles.priceRefreshError}>
                        <Text style={styles.priceRefreshErrorText}>We couldn’t refresh this item for your selected currency. Retry before checkout.</Text>
                        <Pressable onPress={retryCartPriceRefresh} disabled={cartPriceRefreshing} accessibilityRole="button">
                          <Text style={styles.priceRetry}>Retry</Text>
                        </Pressable>
                      </View>
                    )}

                    <View style={styles.compatibilityCard}>
                      <View style={styles.compatibilityHeading}>
                        <View style={styles.compatibilityCopy}>
                          <Text style={styles.compatibilityTitle}>Check your device before you buy</Text>
                          <Text style={styles.compatibilitySubtitle}>Optional · Search by device model</Text>
                        </View>
                        <Pressable onPress={toggleDeviceChecker} style={styles.compatibilityToggle}>
                          <Text style={styles.compatibilityToggleText}>{deviceCheckerOpen ? 'Close' : 'Check'}</Text>
                        </Pressable>
                      </View>
                      {deviceCheckerOpen && (
                        <View style={styles.compatibilityPanel}>
                          <TextInput
                            value={deviceQuery}
                            onChangeText={setDeviceQuery}
                            placeholder="e.g. iPhone 15 or Galaxy S25"
                            placeholderTextColor="#98A2B3"
                            style={styles.deviceSearch}
                            autoCapitalize="none"
                          />
                          {deviceLoading && <Text style={styles.deviceMessage}>Loading compatible devices...</Text>}
                          {!!deviceError && (
                            <View style={styles.deviceErrorRow}>
                              <Text style={styles.deviceError}>{deviceError}</Text>
                              <Pressable onPress={retryDevices}><Text style={styles.retryText}>Try again</Text></Pressable>
                            </View>
                          )}
                          {!deviceLoading && !deviceError && !!deviceQuery.trim() && (() => {
                            const matches = deviceNames.filter((name) => name.toLowerCase().includes(deviceQuery.trim().toLowerCase())).slice(0, 8);
                            return matches.length ? (
                              <View style={styles.deviceResults}>{matches.map((name) => (
                                <View key={name} style={styles.deviceResult}><Ionicons name="checkmark-circle-outline" size={16} color="#157a49" /><Text style={styles.deviceName}>{name}</Text></View>
                              ))}</View>
                            ) : <Text style={styles.deviceMessage}>No matching model found. Try a shorter model name.</Text>;
                          })()}
                          <Text style={styles.deviceNote}>Your device must also be carrier-unlocked. Some regional versions may not support eSIM.</Text>
                        </View>
                      )}
                    </View>
                  </ScrollView>

                  <View style={styles.summary}>
                    <View style={styles.totalRow}>
                      <Text style={styles.totalLabel}>Subtotal</Text>
                      <Text style={styles.totalAmount}>{cartItem.currencySymbol}{subtotal.toFixed(2)} {cartItem.currency}</Text>
                    </View>
                    <View style={styles.totalRow}>
                      <Text style={styles.totalLabelStrong}>Total</Text>
                      <Text style={styles.totalAmountStrong}>{cartItem.currencySymbol}{subtotal.toFixed(2)} {cartItem.currency}</Text>
                    </View>
                    {!!formError && <View style={styles.formError}><Ionicons name="alert-circle-outline" size={18} color="#b42318" /><Text style={styles.formErrorText}>{formError}</Text></View>}
                    <View style={styles.totalRow}><Text style={styles.totalLabel}>Payable Amount</Text><Text style={styles.totalValue}>{cartItem.currencySymbol}{cartItem.price.toFixed(2)} {cartItem.currency}</Text></View>

                    {/* Buttons are stacked so "Continue to Payment" always has the full width. */}
                    <View style={styles.actionsColumn}>
                      {!formReady ? (
                        <View style={styles.formLoading}>
                          <ActivityIndicator color="#208e63" />
                        </View>
                      ) : (
                        <Pressable
                          style={({ pressed }) => [styles.continueButton, (pressed || loading || currencyLoading || cartCurrencyMismatch || cartPriceRefreshing || !!cartPriceRefreshError) && styles.pressed]}
                          onPress={() => void continueToPayment()}
                          disabled={loading || currencyLoading || cartCurrencyMismatch || cartPriceRefreshing || !!cartPriceRefreshError}
                          accessibilityRole="button"
                          accessibilityLabel="Continue to payment"
                        >
                          {loading ? (
                            <ActivityIndicator color="#fff" />
                          ) : (
                            <>
                              <Text style={styles.continueText} numberOfLines={1}>Continue to Payment</Text>
                              <Ionicons name="arrow-forward" size={18} color="#fff" />
                            </>
                          )}
                        </Pressable>
                      )}
                      <Pressable
                        style={({ pressed }) => [styles.deleteButton, pressed && styles.pressed]}
                        onPress={() => {
                          removeCartItem();
                          void clearGuestCheckoutAttempt();
                        }}
                        disabled={loading}
                        accessibilityRole="button"
                        accessibilityLabel="Delete item"
                      >
                        <Ionicons name="trash-outline" size={17} color="#B42318" />
                        <Text style={styles.deleteText} numberOfLines={1}>Delete Item</Text>
                      </Pressable>
                    </View>
                  </View>
                </>
              )}
          </>
        </Animated.View>
      </View>
      <AuthLoadingOverlay visible={loading} />
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: { flex: 1, flexDirection: 'row', justifyContent: 'flex-end' },
  backdrop: { flex: 1, backgroundColor: '#101828' },
  panel: { height: '100%', backgroundColor: '#fff', elevation: 20 },
  header: { minHeight: 58, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 22, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: '#EAECF0' },
  headerTitleWrap: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  headerTitle: { color: '#16201c', fontSize: 19, fontFamily: 'Lexend_600SemiBold' },
  countBadge: { minWidth: 22, height: 22, paddingHorizontal: 5, borderRadius: 11, alignItems: 'center', justifyContent: 'center', backgroundColor: '#157a49' },
  countText: { color: '#fff', fontSize: 11, fontFamily: 'Lexend_600SemiBold' },
  loading: { marginTop: 36 },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 32, gap: 10 },
  emptyTitle: { color: '#16201c', fontSize: 17, fontFamily: 'Lexend_600SemiBold' },
  emptyText: { color: '#667085', fontSize: 14, fontFamily: 'Lexend_500Medium', textAlign: 'center' },
  items: { flex: 1 },
  itemsContent: { padding: 20 },
  itemCard: { flexDirection: 'row', gap: 13, padding: 15, borderWidth: 1, borderColor: '#EAECF0', borderRadius: 14 },
  itemIcon: { width: 42, height: 42, borderRadius: 21, alignItems: 'center', justifyContent: 'center', backgroundColor: '#E6F5EC' },
  itemDetails: { flex: 1, gap: 5 },
  country: { color: '#667085', fontSize: 12, fontFamily: 'Lexend_500Medium' },
  productName: { color: '#16201c', fontSize: 15, fontFamily: 'Lexend_600SemiBold' },
  description: { color: '#667085', fontSize: 12, lineHeight: 17, fontFamily: 'Lexend_500Medium' },
  itemFooter: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 5 },
  singleQuantity: { color: '#667085', fontSize: 12, fontFamily: 'Lexend_500Medium' },
  price: { color: '#16201c', fontSize: 14, fontFamily: 'Lexend_600SemiBold' },
  priceRefreshing: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 12, padding: 11, borderRadius: 9, backgroundColor: '#f2faf5' },
  priceRefreshingText: { flex: 1, color: '#176b42', fontSize: 12, fontFamily: 'Lexend_500Medium' },
  priceRefreshError: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 12, padding: 11, borderRadius: 9, backgroundColor: '#fef3f2' },
  priceRefreshErrorText: { flex: 1, color: '#b42318', fontSize: 12, lineHeight: 17, fontFamily: 'Lexend_500Medium' },
  priceRetry: { color: '#157a49', fontSize: 12, fontFamily: 'Lexend_600SemiBold' },
  compatibilityCard: { marginTop: 14, padding: 14, borderWidth: 1, borderColor: '#EAECF0', borderRadius: 12, backgroundColor: '#fff' },
  compatibilityHeading: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  compatibilityCopy: { flex: 1, gap: 4 },
  compatibilityTitle: { color: '#16201c', fontSize: 13, fontFamily: 'Lexend_600SemiBold' },
  compatibilitySubtitle: { color: '#667085', fontSize: 11, fontFamily: 'Lexend_500Medium' },
  compatibilityToggle: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 8, backgroundColor: '#208e63' },
  compatibilityToggleText: { color: '#fff', fontSize: 11, fontFamily: 'Lexend_600SemiBold' },
  compatibilityPanel: { gap: 10, marginTop: 14 },
  deviceSearch: { height: 42, paddingHorizontal: 12, borderWidth: 1, borderColor: '#D0D5DD', borderRadius: 8, color: '#16201c', fontSize: 12, fontFamily: 'Lexend_500Medium' },
  deviceMessage: { color: '#667085', fontSize: 12, lineHeight: 17, fontFamily: 'Lexend_500Medium' },
  deviceErrorRow: { gap: 8 },
  deviceError: { color: '#B42318', fontSize: 12, lineHeight: 17, fontFamily: 'Lexend_500Medium' },
  retryText: { color: '#208e63', fontSize: 12, fontFamily: 'Lexend_600SemiBold' },
  deviceResults: { gap: 8 },
  deviceResult: { flexDirection: 'row', alignItems: 'center', gap: 7 },
  deviceName: { flex: 1, color: '#344054', fontSize: 12, fontFamily: 'Lexend_500Medium' },
  deviceNote: { color: '#667085', fontSize: 11, lineHeight: 16, fontFamily: 'Lexend_500Medium' },
  summary: { padding: 20, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: '#EAECF0', gap: 15 },
  totalRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  actionsColumn: { gap: 10, alignSelf: 'stretch' },
  totalLabel: { color: '#667085', fontSize: 14, fontFamily: 'Lexend_500Medium' },
  totalAmount: { color: '#344054', fontSize: 14, fontFamily: 'Lexend_500Medium' },
  totalLabelStrong: { color: '#16201c', fontSize: 16, fontFamily: 'Lexend_600SemiBold' },
  totalAmountStrong: { color: '#16201c', fontSize: 16, fontFamily: 'Lexend_600SemiBold' },
  deleteButton: { minHeight: 46, alignSelf: 'stretch', alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: 8, paddingHorizontal: 16, borderRadius: 12, backgroundColor: '#FEF3F2' },
  deleteText: { color: '#B42318', fontSize: 14, fontFamily: 'Lexend_600SemiBold' },
  formLoading: { minHeight: 52, alignItems: 'center', justifyContent: 'center' },
  guestEmailCard: { gap: 8, padding: 15, marginBottom: 14, borderWidth: 1, borderColor: '#d7eadf', borderRadius: 13, backgroundColor: '#f6fbf8' },
  guestEmailTitle: { color: '#16201c', fontSize: 15, fontFamily: 'Lexend_600SemiBold' },
  guestEmailHint: { color: '#667085', fontSize: 12, lineHeight: 18, fontFamily: 'Lexend_500Medium' },
  guestEmailInput: { height: 46, paddingHorizontal: 13, borderWidth: 1, borderColor: '#d0d5dd', borderRadius: 9, backgroundColor: '#fff', color: '#16201c', fontSize: 14, fontFamily: 'Lexend_500Medium' },
  readonlyCard: { padding: 18, borderRadius: 14, borderWidth: 1, borderColor: '#eaece9', backgroundColor: '#fff', gap: 17 },
  sectionTitle: { color: '#16201c', fontSize: 18, fontFamily: 'Lexend_600SemiBold' },
  readonlyGrid: { gap: 10 },
  readonlyRow: { flexDirection: 'row', justifyContent: 'space-between', gap: 10, paddingVertical: 6, borderBottomWidth: 1, borderBottomColor: '#f0f0f0' },
  readonlyLabel: { color: '#667085', fontSize: 13, fontFamily: 'Lexend_500Medium' },
  readonlyValue: { color: '#16201c', fontSize: 14, fontFamily: 'Lexend_500Medium' },
  addressNote: { color: '#667085', fontSize: 12, lineHeight: 18, fontFamily: 'Lexend_500Medium' },
  formError: { flexDirection: 'row', alignItems: 'flex-start', gap: 8, padding: 11, borderRadius: 9, backgroundColor: '#fef3f2' },
  formErrorText: { flex: 1, color: '#b42318', fontSize: 12, lineHeight: 18, fontFamily: 'Lexend_500Medium' },
  totalValue: { color: '#16201c', fontSize: 16, fontFamily: 'Lexend_600SemiBold' },
  continueButton: { minHeight: 52, alignSelf: 'stretch', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, paddingHorizontal: 18, borderRadius: 12, backgroundColor: '#208e63' },
  continueText: { flexShrink: 1, color: '#fff', fontSize: 15, fontFamily: 'Lexend_600SemiBold' },
  pressed: { opacity: 0.8 },
  paymentSuccess: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 28, gap: 16 },
  paymentSuccessIcon: { width: 68, height: 68, borderRadius: 34, alignItems: 'center', justifyContent: 'center', backgroundColor: '#157a49' },
  paymentSuccessTitle: { color: '#16201c', fontSize: 24, textAlign: 'center', fontFamily: 'Lexend_600SemiBold' },
  paymentSuccessText: { maxWidth: 300, color: '#667085', fontSize: 14, lineHeight: 22, textAlign: 'center', fontFamily: 'Lexend_500Medium' },
  successHomeButton: { minHeight: 46, justifyContent: 'center', paddingHorizontal: 20 },
  successHomeText: { color: '#157a49', fontSize: 14, fontFamily: 'Lexend_600SemiBold' },
});
