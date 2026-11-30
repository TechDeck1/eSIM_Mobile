import { View, Text, StyleSheet, Image, Pressable, Animated, Modal, ScrollView } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter, usePathname, type Href } from 'expo-router';
import { useState } from 'react';

const C = {
  white: '#ffffff',
  ink: '#16201c',
  border: '#eaece9',
  primaryBtn: '#208e63',
  green100: '#e6f5ec',
};

const MENU_ITEMS = [
  { label: 'Home', path: '/' },
  { label: 'About us', path: '/about' },
  { label: 'FAQs', path: '/faq' },
  { label: 'Become a Partner', path: '/welcome' }, // TODO: use the partner screen when it exists
  { label: 'Contact Us', path: '/support' },
];

const ITEM_HEIGHT = 48;

export function NavBar({ onSignin }: { onSignin: () => void }) {
  const router = useRouter();
  const pathname = usePathname();
  const insets = useSafeAreaInsets();
  const [open, setOpen] = useState(false);
  const [visible, setVisible] = useState(false); // stays true while the menu fades out
  const [barHeight, setBarHeight] = useState(0);
  // Created once. Kept in state because refs shouldn't be read during render.
  const [anim] = useState(() => new Animated.Value(0));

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

  const goTo = (path: string) => {
    resetMenu();
    if (pathname !== path) router.push(path as Href);
  };

  const translateY = anim.interpolate({ inputRange: [0, 1], outputRange: [-12, 0] });
  // The navbar sits at the top of the safe area, so the menu starts right below it
  const menuTop = insets.top + barHeight;

  return (
    <View style={nav.wrap} onLayout={(e) => setBarHeight(e.nativeEvent.layout.height)}>
      <View style={nav.bar}>
        <Pressable onPress={() => goTo('/')} accessibilityRole="link" accessibilityLabel="Home">
          <Image source={require('@/assets/images/icon.png')} style={nav.logo} resizeMode="contain" />
        </Pressable>

        <View style={nav.right}>
          <Pressable
            onPress={() => goTo('/welcome')} // TODO: use the cart screen when it exists
            style={({ pressed }) => [nav.iconBtn, pressed && nav.pressed]}
            accessibilityRole="button"
            accessibilityLabel="Cart"
          >
            <Ionicons name="cart-outline" size={22} color={C.ink} />
          </Pressable>

          <Pressable
            onPress={() => {
              resetMenu();
              onSignin();
            }}
            style={({ pressed }) => [nav.signinBtn, pressed && nav.pressed]}
            accessibilityRole="button"
          >
            <Text style={nav.signinText}>Sign in</Text>
          </Pressable>

          <Pressable
            onPress={openMenu}
            style={({ pressed }) => [nav.iconBtn, pressed && nav.pressed]}
            accessibilityRole="button"
            accessibilityLabel={open ? 'Close menu' : 'Open menu'}
            accessibilityState={{ expanded: open }}
          >
            <Ionicons name={open ? 'close' : 'menu'} size={28} color={C.ink} />
          </Pressable>
        </View>
      </View>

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
                // "Become a Partner" is a placeholder, so it is never shown as the current page
                const active = pathname === item.path && item.path !== '/welcome';
                return (
                  <Pressable
                    key={item.label}
                    onPress={() => goTo(item.path)}
                    style={({ pressed }) => [nav.menuItem, (active || pressed) && nav.menuItemActive]}
                    accessibilityRole="link"
                    accessibilityState={{ selected: active }}
                  >
                    <Text style={[nav.menuText, active && nav.menuTextActive]}>{item.label}</Text>
                  </Pressable>
                );
              })}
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
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  logo: { width: 90, height: 32 },
  right: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  iconBtn: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  pressed: { opacity: 0.6 },
  signinBtn: { paddingHorizontal: 16, paddingVertical: 9, borderRadius: 10, backgroundColor: C.primaryBtn },
  signinText: { fontSize: 13, fontFamily: 'Lexend_600SemiBold', color: C.white },
  // Clips the slide animation so the menu appears from under the navbar
  overlay: { flex: 1, overflow: 'hidden' },
  backdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.3)' },
  menu: { maxHeight: '100%', backgroundColor: C.white },
  menuItem: {
    height: ITEM_HEIGHT,
    justifyContent: 'center',
    paddingHorizontal: 20,
    borderTopWidth: 1,
    borderTopColor: C.border,
  },
  menuItemActive: { backgroundColor: C.green100 },
  menuText: { fontSize: 14, fontFamily: 'Lexend_500Medium', color: C.ink },
  menuTextActive: { fontFamily: 'Lexend_600SemiBold', color: C.primaryBtn },
});