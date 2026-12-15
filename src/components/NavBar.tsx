import { View, Text, StyleSheet, Image, Pressable, Animated, Dimensions, Easing, Modal, ScrollView } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter, usePathname, type Href } from 'expo-router';
import { useState } from 'react';
import { useStore } from '@/store';
import { loginHref } from '@/utils/auth-navigation';
import { SIGN_IN_METHODS } from '@/constants/auth';

const C = {
  white: '#ffffff',
  ink: '#16201c',
  border: '#eaece9',
  primaryBtn: '#208e63',
  green100: '#e6f5ec',
};

const MENU_ITEMS = [
  { label: 'Home', path: '/welcome', icon: 'home-outline' },
  { label: 'Destinations', path: '/destinations', icon: 'globe-outline' },
  { label: 'Blog', path: '/blogs', icon: 'document-text-outline' },
  { label: 'Device Compatibility', path: '/supported-devices', icon: 'phone-portrait-outline' },
  { label: 'FAQs', path: '/faq', icon: 'help-circle-outline' },
  { label: 'Customer Support', path: '/customer-support', icon: 'chatbubble-ellipses-outline' },
  { label: 'About us', path: '/about', icon: 'information-circle-outline' },
  { label: 'Become a Partner', path: '/become-partner', icon: 'people-outline' },
  { label: 'Contact Us', path: '/support', icon: 'mail-outline' },
];

const ITEM_HEIGHT = 48;

export function NavBar() {
  const router = useRouter();
  const pathname = usePathname();
  const insets = useSafeAreaInsets();
  const { user, signOut, cartItem, openCart, currency, supportedCurrencies, currencyLoading, setCurrency } = useStore();
  const [open, setOpen] = useState(false);
  const [currencyPickerOpen, setCurrencyPickerOpen] = useState(false);
  const [visible, setVisible] = useState(false); // stays true while the menu fades out
  const [accountOpen, setAccountOpen] = useState(false);
  const [accountVisible, setAccountVisible] = useState(false);
  const [barHeight, setBarHeight] = useState(0);
  // Created once. Kept in state because refs shouldn't be read during render.
  const [anim] = useState(() => new Animated.Value(0));
  const [accountAnim] = useState(() => new Animated.Value(0));
  const accountBackdropOpacity = accountAnim.interpolate({ inputRange: [0, 1], outputRange: [0, 0.35] });

  const openMenu = () => {
    setVisible(true);
    setOpen(true);
    Animated.timing(anim, { toValue: 1, duration: 200, useNativeDriver: true }).start();
  };

  const closeMenu = () => {
    setOpen(false);
    Animated.timing(anim, { toValue: 0, duration: 150, useNativeDriver: true }).start(
      ({ finished }) => {
        if (finished) setVisible(false);
      },
    );
  };

  /** Closes at once, so the menu never lingers over the next screen. */
  const resetMenu = () => {
    anim.stopAnimation();
    anim.setValue(0);
    setOpen(false);
    setVisible(false);
  };

  const openAccountMenu = () => {
    accountAnim.setValue(0);
    setAccountVisible(true);
    setAccountOpen(true);
    Animated.timing(accountAnim, { toValue: 1, duration: 320, easing: Easing.out(Easing.cubic), useNativeDriver: true }).start();
  };

  const closeAccountMenu = () => {
    setAccountOpen(false);
    Animated.timing(accountAnim, { toValue: 0, duration: 240, easing: Easing.in(Easing.cubic), useNativeDriver: true }).start(
      ({ finished }) => {
        if (finished) setAccountVisible(false);
      },
    );
  };

  const goToAccountPage = (path: string) => {
    accountAnim.stopAnimation();
    accountAnim.setValue(0);
    setAccountOpen(false);
    setAccountVisible(false);
    // Refresh the active route in place without adding a Back-history entry.
    if (pathname === path) {
      router.setParams({ __visit: String(Date.now()) });
      return;
    }
    router.push(path as Href);
  };

  const openBasketFromAccount = () => {
    accountAnim.stopAnimation();
    accountAnim.setValue(0);
    setAccountOpen(false);
    setAccountVisible(false);
    openCart();
  };

  const logout = async () => {
    accountAnim.stopAnimation();
    setAccountOpen(false);
    setAccountVisible(false);
    await signOut();
    router.replace('/welcome');
  };

  const initials = [user?.firstName, user?.lastName]
    .map((part) => part?.trim().charAt(0).toUpperCase())
    .filter(Boolean)
    .join('')
    .slice(0, 2) || user?.email.charAt(0).toUpperCase() || '?';

  const goTo = (path: string) => {
    resetMenu();
    if (path === '/welcome') {
      if (pathname === '/' || pathname === '/welcome') {
        router.setParams({ __visit: String(Date.now()) });
        return;
      }
      router.replace('/welcome');
      return;
    }
    if (pathname === path) {
      router.setParams({ __visit: String(Date.now()) });
      return;
    }
    router.push(path as Href);
  };

  const translateY = anim.interpolate({ inputRange: [0, 1], outputRange: [-12, 0] });
  // The navbar sits at the top of the safe area, so the menu starts right below it
  const menuTop = insets.top + barHeight;

  return (
    <View style={nav.wrap} onLayout={(e) => setBarHeight(e.nativeEvent.layout.height)}>
      <View style={nav.bar}>
        <Pressable
          onPress={() => goTo('/welcome')}
          onPressIn={() => router.prefetch('/welcome')}
          accessibilityRole="link"
          accessibilityLabel="Home"
        >
          <Image source={require('@/assets/images/esimifyme.png')} style={nav.logo} resizeMode="contain" />
        </Pressable>

        <View style={nav.right}>
          <Pressable
            onPress={() => setCurrencyPickerOpen(true)}
            style={({ pressed }) => [nav.currencyButton, pressed && nav.pressed]}
            accessibilityRole="button"
            accessibilityLabel={`Currency: ${currency}. Change currency`}
          >
            <Text style={nav.currencyText}>{currency}</Text>
            <Ionicons name="chevron-down" size={13} color={C.ink} />
          </Pressable>
          <Pressable
              onPress={openCart}
              style={({ pressed }) => [nav.iconBtn, pressed && nav.pressed]}
              accessibilityRole="button"
              accessibilityLabel={`Cart${cartItem ? ', 1 item' : ''}`}
            >
              <Ionicons name="cart-outline" size={22} color={C.ink} />
              {!!cartItem && <View style={nav.cartBadge}><Text style={nav.cartBadgeText}>1</Text></View>}
          </Pressable>

          {user ? (
            <Pressable
              onPress={() => { resetMenu(); openAccountMenu(); }}
              style={({ pressed }) => [nav.avatarButton, pressed && nav.pressed]}
              accessibilityRole="button"
              accessibilityLabel={`Open account menu for ${user.firstName} ${user.lastName}`}
              accessibilityState={{ expanded: accountOpen }}
            >
              <View style={nav.avatarCircle}>
                <Text style={nav.avatarText}>{initials}</Text>
              </View>
            </Pressable>
          ) : (
            <Pressable
              onPress={() => {
                resetMenu();
                router.push(loginHref(pathname));
              }}
              style={({ pressed }) => [nav.signinBtn, pressed && nav.pressed]}
              accessibilityRole="button"
            >
              <Text style={nav.signinText}>Sign in</Text>
            </Pressable>
          )}

          <Pressable
            onPress={openMenu}
            style={({ pressed }) => [nav.iconBtn, pressed && nav.pressed]}
            accessibilityRole="button"
            accessibilityLabel={open ? 'Close menu' : 'Open menu'}
            accessibilityState={{ expanded: open }}
          >
            <Ionicons name={open ? 'close' : 'menu'} size={22} color={C.ink} />
          </Pressable>
        </View>
      </View>

      <Modal visible={currencyPickerOpen} transparent animationType="fade" onRequestClose={() => setCurrencyPickerOpen(false)}>
        <View style={nav.currencyBackdrop}>
          <Pressable style={StyleSheet.absoluteFill} onPress={() => setCurrencyPickerOpen(false)} accessibilityLabel="Close currency selector" />
          <View style={nav.currencyDialog}>
            <View style={nav.currencyHeader}>
              <Text style={nav.currencyTitle}>Select currency</Text>
              <Pressable onPress={() => setCurrencyPickerOpen(false)} hitSlop={10} accessibilityLabel="Close currency selector">
                <Ionicons name="close" size={22} color={C.ink} />
              </Pressable>
            </View>
            {currencyLoading ? <Text style={nav.currencyHint}>Loading currencies…</Text> : supportedCurrencies.length === 0 ? (
              <Text style={nav.currencyHint}>Currencies are currently unavailable. Please try again later.</Text>
            ) : (
              <ScrollView style={nav.currencyList}>
                {supportedCurrencies.map((item) => {
                  const selected = item.currencyCode === currency;
                  return (
                    <Pressable
                      key={item.currencyCode}
                      style={[nav.currencyOption, selected && nav.currencyOptionSelected]}
                      onPress={() => { setCurrency(item.currencyCode); setCurrencyPickerOpen(false); }}
                      accessibilityRole="radio"
                      accessibilityState={{ selected }}
                    >
                      <Text style={nav.currencySymbol}>{item.symbol}</Text>
                      <Text style={[nav.currencyOptionText, selected && nav.currencyOptionTextSelected]}>{item.currencyCode}</Text>
                      {selected && <Ionicons name="checkmark" size={19} color={C.primaryBtn} />}
                    </Pressable>
                  );
                })}
              </ScrollView>
            )}
          </View>
        </View>
      </Modal>

      {/*
        The menu floats above the page in a Modal, so nothing underneath moves,
        and taps also work on Android.
      */}
      <Modal
        visible={visible}
        transparent
        animationType="none"
        statusBarTranslucent
        navigationBarTranslucent
        supportedOrientations={['portrait', 'landscape']}
        onRequestClose={closeMenu}
      >
        {/* Status bar and navbar area: tapping it (including the ✕) closes the menu */}
        <Pressable
          style={{ height: menuTop }}
          onPress={closeMenu}
          accessibilityRole="button"
          accessibilityLabel="Close menu"
        />

        <View style={nav.overlay}>
          <Animated.View style={[StyleSheet.absoluteFill, { opacity: anim }]}>
            <Pressable style={nav.backdrop} onPress={closeMenu} accessibilityLabel="Close menu" />
          </Animated.View>

          <Animated.View style={[nav.menu, { opacity: anim, transform: [{ translateY }] }]}>
            <ScrollView bounces={false}>
              {MENU_ITEMS.map((item) => {
                const active = pathname === item.path;
                return (
                  <Pressable
                    key={item.label}
                    onPress={() => goTo(item.path)}
                    onPressIn={() => router.prefetch(item.path as Href)}
                    style={({ pressed }) => [nav.menuItem, (active || pressed) && nav.menuItemActive]}
                    accessibilityRole="link"
                    accessibilityState={{ selected: active }}
                  >
                    <View style={nav.menuButtonContent}>
                      <Ionicons name={item.icon as keyof typeof Ionicons.glyphMap} size={19} color={active ? C.primaryBtn : C.ink} />
                      <Text style={[nav.menuText, active && nav.menuTextActive]}>{item.label}</Text>
                    </View>
                    <Ionicons name="chevron-forward" size={17} color="#98A2B3" />
                  </Pressable>
                );
              })}
            </ScrollView>
          </Animated.View>
        </View>
      </Modal>

      <Modal
        visible={accountVisible}
        transparent
        animationType="none"
        statusBarTranslucent
        navigationBarTranslucent
        onRequestClose={closeAccountMenu}
      >
        <View style={nav.accountOverlay}>
          <Animated.View style={[StyleSheet.absoluteFill, { opacity: accountBackdropOpacity }]}>
            <Pressable
              style={nav.accountBackdrop}
              onPress={closeAccountMenu}
              accessibilityRole="button"
              accessibilityLabel="Close account menu"
            />
          </Animated.View>
          <Animated.View
            style={[
              nav.accountPanel,
              {
                paddingTop: insets.top + 20,
                transform: [{ translateX: accountAnim.interpolate({ inputRange: [0, 1], outputRange: [-Dimensions.get('window').width, 0] }) }],
              },
            ]}
          >
            <ScrollView contentContainerStyle={nav.accountContent} showsVerticalScrollIndicator={false}>
              <View style={nav.accountHero}>
                <View style={nav.accountHeroTop}>
                  <Text style={nav.accountEyebrow}>YOUR ACCOUNT</Text>
                  <Pressable onPress={closeAccountMenu} hitSlop={10} style={nav.accountClose} accessibilityLabel="Close account menu">
                    <Ionicons name="close" size={20} color={C.white} />
                  </Pressable>
                </View>
                <View style={nav.accountHeroIdentity}>
                  <View style={nav.accountAvatar}>
                    <Text style={nav.accountAvatarText}>{initials}</Text>
                  </View>
                  <View style={nav.accountIdentity}>
                    <Text style={nav.accountName} numberOfLines={1}>{`${user?.firstName ?? ''} ${user?.lastName ?? ''}`.trim() || 'My Account'}</Text>
                    <Text style={nav.accountEmail} numberOfLines={1}>{user?.email}</Text>
                  </View>
                </View>
              </View>

              <Text style={nav.accountSectionLabel}>ACCOUNT</Text>
              <View style={nav.accountItems}>
                <Pressable style={({ pressed }) => [nav.accountItem, pathname === '/(tabs)/my-plans' && nav.accountItemActive, pressed && nav.accountItemPressed]} onPress={() => goToAccountPage('/(tabs)/my-plans')} accessibilityRole="button">
                  <View style={nav.accountItemIcon}><Ionicons name="albums-outline" size={20} color={C.primaryBtn} /></View>
                  <View style={nav.accountItemCopy}>
                    <Text style={nav.accountItemText}>My Plans</Text>
                    <Text style={nav.accountItemHint}>Your eSIMs and data usage</Text>
                  </View>
                  <Ionicons name="chevron-forward" size={18} color="#98A2B3" />
                </Pressable>
                <Pressable style={({ pressed }) => [nav.accountItem, pressed && nav.accountItemPressed]} onPress={openBasketFromAccount} accessibilityRole="button" accessibilityLabel={`Basket, ${cartItem?.quantity ?? 0} items`}>
                  <View style={nav.accountItemIcon}><Ionicons name="basket-outline" size={20} color={C.primaryBtn} /></View>
                  <View style={nav.accountItemCopy}>
                    <Text style={nav.accountItemText}>Basket</Text>
                    <Text style={nav.accountItemHint}>{cartItem ? 'Your selected plan is ready' : 'Your basket is empty'}</Text>
                  </View>
                  <View style={[nav.accountCartCount, !!cartItem && nav.accountCartCountActive]}>
                    <Text style={[nav.accountCartCountText, !!cartItem && nav.accountCartCountTextActive]}>{cartItem?.quantity ?? 0}</Text>
                  </View>
                  <Ionicons name="chevron-forward" size={18} color="#98A2B3" />
                </Pressable>
                <Pressable style={({ pressed }) => [nav.accountItem, pathname === '/(tabs)/profile' && nav.accountItemActive, pressed && nav.accountItemPressed]} onPress={() => goToAccountPage('/(tabs)/profile')} accessibilityRole="button">
                  <View style={nav.accountItemIcon}><Ionicons name="person-outline" size={20} color={C.primaryBtn} /></View>
                  <View style={nav.accountItemCopy}>
                    <Text style={nav.accountItemText}>Personal information</Text>
                    <Text style={nav.accountItemHint}>Manage your profile details</Text>
                  </View>
                  <Ionicons name="chevron-forward" size={18} color="#98A2B3" />
                </Pressable>
                {user?.signInMethod?.trim().toLowerCase() === SIGN_IN_METHODS.MANUAL.toLowerCase() && (
                  <Pressable style={({ pressed }) => [nav.accountItem, pressed && nav.accountItemPressed]} onPress={() => goToAccountPage('/change-password')} accessibilityRole="button">
                    <View style={nav.accountItemIcon}><Ionicons name="lock-closed-outline" size={20} color={C.primaryBtn} /></View>
                    <View style={nav.accountItemCopy}>
                      <Text style={nav.accountItemText}>Password & security</Text>
                      <Text style={nav.accountItemHint}>Change your password</Text>
                    </View>
                    <Ionicons name="chevron-forward" size={18} color="#98A2B3" />
                  </Pressable>
                )}
              </View>

              <View style={nav.accountFooter}>
                <Pressable style={({ pressed }) => [nav.accountLogout, pressed && nav.accountItemPressed]} onPress={() => void logout()} accessibilityRole="button">
                  <View style={nav.accountLogoutIcon}><Ionicons name="log-out-outline" size={19} color="#B42318" /></View>
                  <View style={nav.accountItemCopy}>
                    <Text style={[nav.accountItemText, nav.logoutText]}>Log out</Text>
                    <Text style={nav.accountItemHint}>Sign out of your account</Text>
                  </View>
                  <Ionicons name="chevron-forward" size={18} color="#B42318" />
                </Pressable>
                <Text style={nav.accountFooterNote}>eSIMify.me · Stay connected wherever you go</Text>
              </View>
            </ScrollView>
          </Animated.View>
        </View>
      </Modal>
    </View>
  );
}

const nav = StyleSheet.create({
  wrap: { backgroundColor: C.white, borderBottomWidth: 1, borderBottomColor: C.border },
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: 56,
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  logo: { width: 112, height: 32 },
  right: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  currencyButton: { minWidth: 54, minHeight: 34, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 3, paddingHorizontal: 7, borderRadius: 10, backgroundColor: C.green100 },
  currencyText: { color: C.primaryBtn, fontSize: 11, fontFamily: 'Lexend_600SemiBold' },
  currencyBackdrop: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 22, backgroundColor: 'rgba(16,24,40,0.48)' },
  currencyDialog: { width: '100%', maxWidth: 360, maxHeight: '75%', padding: 18, borderRadius: 16, backgroundColor: C.white, elevation: 16 },
  currencyHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingBottom: 12 },
  currencyTitle: { color: C.ink, fontSize: 18, fontFamily: 'Lexend_600SemiBold' },
  currencyHint: { color: '#667085', paddingVertical: 20, fontSize: 13, fontFamily: 'Lexend_500Medium' },
  currencyList: { flexGrow: 0 },
  currencyOption: { minHeight: 46, flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 10, borderRadius: 9 },
  currencyOptionSelected: { backgroundColor: C.green100 },
  currencySymbol: { width: 25, color: '#667085', fontSize: 15, fontFamily: 'Lexend_500Medium' },
  currencyOptionText: { flex: 1, color: C.ink, fontSize: 14, fontFamily: 'Lexend_500Medium' },
  currencyOptionTextSelected: { color: C.primaryBtn, fontFamily: 'Lexend_600SemiBold' },
  iconBtn: { width: 36, height: 36, alignItems: 'center', justifyContent: 'center', borderRadius: 10, backgroundColor: '#f5f7f6' },
  cartBadge: { position: 'absolute', top: -1, right: -2, minWidth: 16, height: 16, paddingHorizontal: 4, borderRadius: 8, backgroundColor: '#208e63', alignItems: 'center', justifyContent: 'center' },
  cartBadgeText: { color: '#fff', fontSize: 10, lineHeight: 13, fontFamily: 'Lexend_600SemiBold' },
  pressed: { opacity: 0.6 },
  signinBtn: { minHeight: 34, paddingHorizontal: 9, alignItems: 'center', justifyContent: 'center', borderRadius: 10, backgroundColor: C.primaryBtn },
  signinText: { fontSize: 11, fontFamily: 'Lexend_600SemiBold', color: C.white },
  avatarButton: { width: 36, height: 36, alignItems: 'center', justifyContent: 'center' },
  avatarCircle: { width: 30, height: 30, borderRadius: 15, alignItems: 'center', justifyContent: 'center', backgroundColor: C.primaryBtn },
  avatarText: { color: C.white, fontSize: 12, fontFamily: 'Lexend_600SemiBold' },
  // Clips the slide animation so the menu appears from under the navbar
  overlay: { flex: 1, overflow: 'hidden' },
  backdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.3)' },
  menu: { maxHeight: '100%', backgroundColor: C.white },
  menuItem: {
    minHeight: ITEM_HEIGHT,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginHorizontal: 12,
    marginVertical: 4,
    paddingHorizontal: 14,
    borderRadius: 10,
    backgroundColor: '#f8faf9',
  },
  menuItemActive: { backgroundColor: C.green100 },
  menuButtonContent: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  menuText: { fontSize: 14, fontFamily: 'Lexend_500Medium', color: C.ink },
  menuTextActive: { fontFamily: 'Lexend_600SemiBold', color: C.primaryBtn },
  accountOverlay: { flex: 1, flexDirection: 'row' },
  accountBackdrop: { flex: 1, backgroundColor: '#000000' },
  accountPanel: { width: '88%', maxWidth: 370, height: '100%', backgroundColor: '#F6F8F6', paddingHorizontal: 16, elevation: 20 },
  accountContent: { flexGrow: 1, paddingBottom: 24 },
  accountHero: { backgroundColor: '#176B4B', borderRadius: 22, padding: 18, marginBottom: 24 },
  accountHeroTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 18 },
  accountEyebrow: { color: '#D6F0E1', fontSize: 10, letterSpacing: 1.4, fontFamily: 'Lexend_600SemiBold' },
  accountClose: { width: 34, height: 34, alignItems: 'center', justifyContent: 'center', borderRadius: 17, backgroundColor: '#FFFFFF29' },
  accountHeroIdentity: { flexDirection: 'row', alignItems: 'center', gap: 13 },
  accountAvatar: { width: 54, height: 54, borderRadius: 27, alignItems: 'center', justifyContent: 'center', backgroundColor: C.white },
  accountAvatarText: { color: '#176B4B', fontSize: 17, fontFamily: 'Lexend_600SemiBold' },
  accountIdentity: { flex: 1, gap: 4 },
  accountName: { color: C.white, fontSize: 16, fontFamily: 'Lexend_600SemiBold' },
  accountEmail: { color: '#D6F0E1', fontSize: 12, fontFamily: 'Lexend_500Medium' },
  accountSectionLabel: { marginHorizontal: 4, marginBottom: 10, color: '#66756D', fontSize: 10, letterSpacing: 1.3, fontFamily: 'Lexend_600SemiBold' },
  accountItems: { gap: 9 },
  accountItem: { minHeight: 68, flexDirection: 'row', alignItems: 'center', gap: 11, paddingHorizontal: 11, paddingVertical: 9, borderRadius: 15, borderWidth: 1, borderColor: '#E8ECE9', backgroundColor: C.white },
  accountItemActive: { borderColor: '#B8DEC8', backgroundColor: '#F0F8F3' },
  accountItemPressed: { opacity: 0.72 },
  accountItemIcon: { width: 42, height: 42, alignItems: 'center', justifyContent: 'center', borderRadius: 13, backgroundColor: '#EAF5EE' },
  accountItemCopy: { flex: 1, gap: 3 },
  accountItemText: { color: C.ink, fontSize: 13, fontFamily: 'Lexend_600SemiBold' },
  accountItemHint: { color: '#667085', fontSize: 10, fontFamily: 'Lexend_500Medium' },
  accountCartCount: { minWidth: 23, height: 23, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 6, borderRadius: 12, backgroundColor: '#f2f4f7' },
  accountCartCountActive: { backgroundColor: C.green100 },
  accountCartCountText: { color: '#667085', fontSize: 11, fontFamily: 'Lexend_600SemiBold' },
  accountCartCountTextActive: { color: C.primaryBtn },
  accountFooter: { marginTop: 'auto', paddingTop: 24 },
  accountLogout: { minHeight: 66, flexDirection: 'row', alignItems: 'center', gap: 11, paddingHorizontal: 11, paddingVertical: 9, borderRadius: 15, borderWidth: 1, borderColor: '#F4D7D4', backgroundColor: '#FFF8F7' },
  accountLogoutIcon: { width: 42, height: 42, alignItems: 'center', justifyContent: 'center', borderRadius: 13, backgroundColor: '#FDECEB' },
  logoutText: { color: '#B42318' },
  accountFooterNote: { marginTop: 16, color: '#98A2B3', textAlign: 'center', fontSize: 10, fontFamily: 'Lexend_500Medium' },
});
