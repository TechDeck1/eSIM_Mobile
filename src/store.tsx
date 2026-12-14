import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import * as SecureStore from 'expo-secure-store';
import {
  clearSession,
  getAuthToken,
  getAuthUser,
  setAuthSession,
  subscribeToSessionExpiration,
} from '@/api/auth-session';
import { completeGuestOrderRegistration, facebookLogin, googleLogin, login, register, restoreUser } from '@/services/authService';
import { clearGoogleAuth } from '@/services/google-auth';
import { clearFacebookAuth } from '@/services/facebook-auth';
import type { User } from '@/types/auth';
import type { CountryProduct } from '@/types/country';
import type { CartItem } from '@/types/cart';
import { getSavedCurrency, getSupportedCurrencies, saveCurrency, type SupportedCurrency } from '@/services/currencyService';
import { getProductById } from '@/services/countryService';

const CART_STORAGE_KEY = 'esim.mobile.cart';

function productPrice(product: CountryProduct): number {
  return Number(product.productPricePublic ?? product.planType?.price) || 0;
}

type StoreState = {
  user: User | null;
  isAuthReady: boolean;
  isAuthenticated: boolean;
  signIn: (payload: { email: string; password: string }) => Promise<User>;
  signInWithGoogle: () => Promise<User | null>;
  signInWithFacebook: () => Promise<User | null>;
  signUp: (payload: { email: string; password: string; firstName: string; lastName?: string; phoneNumber?: string }) => Promise<User>;
  completeGuestOrderSignUp: (registrationToken: string) => Promise<User>;
  signOut: () => Promise<void>;
  cartItem: CartItem | null;
  cartReady: boolean;
  cartOpen: boolean;
  addToCart: (product: CountryProduct, countryName: string) => void;
  addTopUpToCart: (product: CountryProduct, countryName: string, iccid: string, confirmPlanReplacement: boolean) => void;
  removeCartItem: () => void;
  openCart: () => void;
  closeCart: () => void;
  currency: string;
  supportedCurrencies: SupportedCurrency[];
  currencyLoading: boolean;
  cartPriceRefreshing: boolean;
  cartPriceRefreshError: string;
  setCurrency: (currencyCode: string) => void;
  retryCartPriceRefresh: () => void;
};

const StoreContext = createContext<StoreState | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isAuthReady, setIsAuthReady] = useState(false);
  const [cartItem, setCartItem] = useState<CartItem | null>(null);
  const [cartReady, setCartReady] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [currency, setCurrencyState] = useState('USD');
  const [supportedCurrencies, setSupportedCurrencies] = useState<SupportedCurrency[]>([]);
  const [currencyLoading, setCurrencyLoading] = useState(true);
  const [cartPriceRefreshing, setCartPriceRefreshing] = useState(false);
  const [cartPriceRefreshError, setCartPriceRefreshError] = useState('');
  const currencyRequestSequence = useRef(0);
  const lastCartRefreshKey = useRef('');

  useEffect(() => {
    let active = true;
    Promise.all([getSupportedCurrencies(), getSavedCurrency().catch(() => null)])
      .then(([currencies, savedCurrency]) => {
        if (!active) return;
        setSupportedCurrencies(currencies);
        const saved = savedCurrency?.trim().toUpperCase();
        setCurrencyState(currencies.some((item) => item.currencyCode === saved) ? saved! : currencies.find((item) => item.currencyCode === 'USD')?.currencyCode ?? currencies[0]?.currencyCode ?? 'USD');
      })
      .catch(() => {
        if (active) setSupportedCurrencies([]);
      })
      .finally(() => { if (active) setCurrencyLoading(false); });
    return () => { active = false; };
  }, []);

  async function refreshCartPrice(currencyCode: string): Promise<void> {
    const requestSequence = ++currencyRequestSequence.current;
    const currentItem = cartItem;
    if (!currentItem) {
      setCartPriceRefreshing(false);
      setCartPriceRefreshError('');
      return;
    }
    lastCartRefreshKey.current = `${currentItem.id}:${currencyCode}`;
    setCartPriceRefreshing(true);
    setCartPriceRefreshError('');
    try {
      const product = await getProductById(currentItem.id, currencyCode);
      const planType = product?.planType as { price?: unknown; Price?: unknown } | undefined;
      const price = Number(product?.productPricePublic ?? planType?.price ?? planType?.Price);
      if (!product || !Number.isFinite(price)) throw new Error('The updated plan price was not returned.');
      if (requestSequence !== currencyRequestSequence.current) return;
      setCartItem((current) => current?.id === currentItem.id ? {
        ...current,
        price,
        currency: product.productCurrency || currencyCode,
        currencySymbol: product.productCurrencySymbol || supportedCurrencies.find((item) => item.currencyCode === currencyCode)?.symbol || currencyCode,
      } : current);
      setCartPriceRefreshError('');
    } catch (refreshError) {
      if (requestSequence === currencyRequestSequence.current) {
        setCartPriceRefreshError(refreshError instanceof Error ? refreshError.message : 'Could not update the cart price. Please retry.');
      }
    } finally {
      if (requestSequence === currencyRequestSequence.current) setCartPriceRefreshing(false);
    }
  }

  function setCurrency(currencyCode: string): void {
    const normalized = currencyCode.trim().toUpperCase();
    if (!supportedCurrencies.some((item) => item.currencyCode === normalized)) return;
    setCurrencyState(normalized);
    void saveCurrency(normalized).catch(() => undefined);
    void refreshCartPrice(normalized);
  }

  function retryCartPriceRefresh(): void {
    void refreshCartPrice(currency);
  }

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
    if (!cartReady || currencyLoading || !cartItem || cartItem.currency.trim().toUpperCase() === currency) return;
    if (lastCartRefreshKey.current === `${cartItem.id}:${currency}`) return;
    void refreshCartPrice(currency);
  }, [cartReady, currencyLoading, currency, cartItem?.id, cartItem?.currency]);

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
        setCartPriceRefreshing(false);
        setCartPriceRefreshError('');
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

  async function signInWithFacebook(): Promise<User | null> {
    const session = await facebookLogin();
    if (!session) return null;
    await setAuthSession(session.token, session.user);
    setUser(session.user);
    return session.user;
  }

  async function signOut(): Promise<void> {
    await Promise.all([clearSession(), clearGoogleAuth(), clearFacebookAuth(), SecureStore.deleteItemAsync(CART_STORAGE_KEY)]);
    setUser(null);
    setCartItem(null);
    setCartOpen(false);
    setCartPriceRefreshing(false);
    setCartPriceRefreshError('');
  }

  function addToCart(product: CountryProduct, countryName: string): void {
    setCartItem({
      id: product.stripeProductId,
      productPlanTypeUid: product.productPlanTypeUid ?? String(product.ProductPlanTypeUid ?? ''),
      countryName,
      name: product.productName?.trim() || product.planType?.name?.trim() || `${countryName} eSIM`,
      description: product.productDescription?.trim() || '',
      price: productPrice(product),
      currency: product.productCurrency || 'USD',
      currencySymbol: product.productCurrencySymbol || '$',
      quantity: 1,
    });
  }

  function addTopUpToCart(product: CountryProduct, countryName: string, iccid: string, confirmPlanReplacement: boolean): void {
    setCartItem({
      id: product.stripeProductId,
      productPlanTypeUid: product.productPlanTypeUid ?? String(product.ProductPlanTypeUid ?? ''),
      countryName,
      name: product.productName?.trim() || product.planType?.name?.trim() || `${countryName} eSIM top-up`,
      description: product.productDescription?.trim() || '',
      price: productPrice(product),
      currency: product.productCurrency || currency,
      currencySymbol: product.productCurrencySymbol || supportedCurrencies.find((item) => item.currencyCode === currency)?.symbol || '$',
      quantity: 1,
      iccid,
      confirmPlanReplacement,
    });
    setCartOpen(true);
  }

  return (
    <StoreContext.Provider
      value={{
        user,
        isAuthReady,
        isAuthenticated: user !== null,
        signIn,
        signInWithGoogle,
        signInWithFacebook,
        signUp,
        completeGuestOrderSignUp,
        signOut,
        cartItem,
        cartReady,
        cartOpen,
        addToCart,
        addTopUpToCart,
        removeCartItem: () => {
          currencyRequestSequence.current += 1;
          setCartItem(null);
          setCartPriceRefreshing(false);
          setCartPriceRefreshError('');
        },
        openCart: () => setCartOpen(true),
        closeCart: () => setCartOpen(false),
        currency,
        supportedCurrencies,
        currencyLoading,
        cartPriceRefreshing,
        cartPriceRefreshError,
        setCurrency,
        retryCartPriceRefresh,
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
