import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import * as SecureStore from 'expo-secure-store';
import {
  clearSession,
  getAuthToken,
  getAuthUser,
  setAuthSession,
  subscribeToSessionExpiration,
} from '@/api/auth-session';
import { completeGuestOrderRegistration, googleLogin, login, register, restoreUser } from '@/services/authService';
import { clearGoogleAuth } from '@/services/google-auth';
import type { User } from '@/types/auth';
import type { CountryProduct } from '@/types/country';
import type { CartItem } from '@/types/cart';

const CART_STORAGE_KEY = 'esim.mobile.cart';

type StoreState = {
  user: User | null;
  isAuthReady: boolean;
  isAuthenticated: boolean;
  signIn: (payload: { email: string; password: string }) => Promise<User>;
  signInWithGoogle: () => Promise<User | null>;
  signUp: (payload: { email: string; password: string; firstName: string; lastName?: string; phoneNumber?: string }) => Promise<User>;
  completeGuestOrderSignUp: (registrationToken: string) => Promise<User>;
  signOut: () => Promise<void>;
  cartItem: CartItem | null;
  cartReady: boolean;
  cartOpen: boolean;
  addToCart: (product: CountryProduct, countryName: string) => void;
  removeCartItem: () => void;
  openCart: () => void;
  closeCart: () => void;
};

const StoreContext = createContext<StoreState | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isAuthReady, setIsAuthReady] = useState(false);
  const [cartItem, setCartItem] = useState<CartItem | null>(null);
  const [cartReady, setCartReady] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);

  useEffect(() => {
    let active = true;
    SecureStore.getItemAsync(CART_STORAGE_KEY)
      .then((saved) => {
        if (!active) return;
        if (!saved) return;
        const item = JSON.parse(saved) as CartItem;
        if (item && typeof item.id === 'string' && Number.isFinite(item.price)) setCartItem({ ...item, quantity: 1 });
      })
      .catch(() => undefined)
      .finally(() => { if (active) setCartReady(true); });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (!cartReady) return;
    const persistCart = async () => {
      if (cartItem) await SecureStore.setItemAsync(CART_STORAGE_KEY, JSON.stringify(cartItem));
      else await SecureStore.deleteItemAsync(CART_STORAGE_KEY);
    };
    void persistCart().catch(() => undefined);
  }, [cartItem, cartReady]);

  useEffect(() => {
    let active = true;
    const unsubscribe = subscribeToSessionExpiration(() => {
      if (active) {
        setUser(null);
        setCartItem(null);
        setCartOpen(false);
      }
    });

    async function restoreSession() {
      try {
        const [token, cachedUser] = await Promise.all([getAuthToken(), getAuthUser()]);
        if (!token || !cachedUser) {
          await clearSession();
          return;
        }

        if (active) setUser(cachedUser);
        try {
          const validatedUser = await restoreUser(token, cachedUser);
          await setAuthSession(token, validatedUser);
          if (active) setUser(validatedUser);
        } catch {
          // Keep a saved session during temporary network failures. A rejected token
          // is cleared by the API layer when the server returns 401.
        }
      } catch {
        if (active) setUser(null);
      } finally {
        if (active) setIsAuthReady(true);
      }
    }

    void restoreSession();
    return () => {
      active = false;
      unsubscribe();
    };
  }, []);

  async function signIn(payload: { email: string; password: string }): Promise<User> {
    const session = await login(payload);
    await setAuthSession(session.token, session.user);
    setUser(session.user);
    return session.user;
  }

  async function signUp(payload: {
    email: string;
    password: string;
    firstName: string;
    lastName?: string;
    phoneNumber?: string;
  }): Promise<User> {
    const session = await register(payload);
    await setAuthSession(session.token, session.user);
    setUser(session.user);
    return session.user;
  }

  async function completeGuestOrderSignUp(registrationToken: string): Promise<User> {
    const session = await completeGuestOrderRegistration(registrationToken);
    await setAuthSession(session.token, session.user);
    setUser(session.user);
    return session.user;
  }

  async function signInWithGoogle(): Promise<User | null> {
    const session = await googleLogin();
    if (!session) return null;
    await setAuthSession(session.token, session.user);
    setUser(session.user);
    return session.user;
  }

  async function signOut(): Promise<void> {
    await Promise.all([clearSession(), clearGoogleAuth(), SecureStore.deleteItemAsync(CART_STORAGE_KEY)]);
    setUser(null);
    setCartItem(null);
    setCartOpen(false);
  }

  function addToCart(product: CountryProduct, countryName: string): void {
    setCartItem({
      id: product.stripeProductId,
      productPlanTypeUid: product.productPlanTypeUid ?? String(product.ProductPlanTypeUid ?? ''),
      countryName,
      name: product.productName?.trim() || `${countryName} eSIM`,
      description: product.productDescription?.trim() || '',
      price: Number(product.productPricePublic) || 0,
      currency: product.productCurrency || 'USD',
      currencySymbol: product.productCurrencySymbol || '$',
      quantity: 1,
    });
  }

  return (
    <StoreContext.Provider
      value={{
        user,
        isAuthReady,
        isAuthenticated: user !== null,
        signIn,
        signInWithGoogle,
        signUp,
        completeGuestOrderSignUp,
        signOut,
        cartItem,
        cartReady,
        cartOpen,
        addToCart,
        removeCartItem: () => setCartItem(null),
        openCart: () => setCartOpen(true),
        closeCart: () => setCartOpen(false),
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore(): StoreState {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used within StoreProvider');
  return ctx;
}
