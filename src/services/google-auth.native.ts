import { Platform } from 'react-native';
import {
  GoogleAuthProvider,
  signInWithCredential,
  signOut as firebaseSignOut,
} from 'firebase/auth';
import { firebaseAuth, GOOGLE_IOS_CLIENT_ID, GOOGLE_WEB_CLIENT_ID } from '@/config/firebase';

let isConfigured = false;
type GoogleSigninModule = typeof import('@react-native-google-signin/google-signin');
let loadedGoogleSignin: GoogleSigninModule | null = null;

async function loadGoogleSignin() {
  if (loadedGoogleSignin) return loadedGoogleSignin;
  try {
    loadedGoogleSignin = await import('@react-native-google-signin/google-signin');
    return loadedGoogleSignin;
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    if (message.includes('RNGoogleSignin')) {
      throw new Error(
        'Google Sign-In is not installed in this app build. Create and install a new Expo development build, then try again.',
      );
    }
    throw error;
  }
}

export async function getFirebaseGoogleToken(): Promise<string | null> {
  if (!GOOGLE_WEB_CLIENT_ID) {
    throw new Error('Google Sign-In is missing EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID.');
  }
  if (Platform.OS === 'ios' && !GOOGLE_IOS_CLIENT_ID) {
    throw new Error('Google Sign-In is missing EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID.');
  }

  const { GoogleSignin, isSuccessResponse } = await loadGoogleSignin();

  if (!isConfigured) {
    GoogleSignin.configure({
      webClientId: GOOGLE_WEB_CLIENT_ID,
      ...(GOOGLE_IOS_CLIENT_ID ? { iosClientId: GOOGLE_IOS_CLIENT_ID } : {}),
    });
    isConfigured = true;
  }

  await GoogleSignin.hasPlayServices();
  const result = await GoogleSignin.signIn();
  if (!isSuccessResponse(result)) return null;

  const googleIdToken = result.data.idToken;
  if (!googleIdToken) {
    throw new Error('Google did not return an ID token. Check the mobile OAuth client configuration.');
  }

  const credential = GoogleAuthProvider.credential(googleIdToken);
  const firebaseResult = await signInWithCredential(firebaseAuth, credential);
  return firebaseResult.user.getIdToken();
}

export async function clearGoogleAuth(): Promise<void> {
  // A development binary without the Google Sign-In native module must be able
  // to log out normally. Only call the native API if sign-in loaded it already.
  const providerSignOut = loadedGoogleSignin?.GoogleSignin.signOut().catch(() => undefined);
  await Promise.all([providerSignOut, firebaseSignOut(firebaseAuth).catch(() => undefined)]);
}
