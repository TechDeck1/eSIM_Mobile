import { FacebookAuthProvider, signInWithCredential, signOut as firebaseSignOut } from 'firebase/auth';
import { AccessToken, LoginManager } from 'react-native-fbsdk-next';
import { firebaseAuth } from '@/config/firebase';

export async function getFirebaseFacebookToken(): Promise<string | null> {
  const result = await LoginManager.logInWithPermissions(['public_profile', 'email']);
  if (result.isCancelled) return null;

  const accessToken = await AccessToken.getCurrentAccessToken();
  if (!accessToken?.accessToken) {
    throw new Error('Facebook did not return an access token. Please try again.');
  }

  const credential = FacebookAuthProvider.credential(accessToken.accessToken);
  const firebaseResult = await signInWithCredential(firebaseAuth, credential);
  return firebaseResult.user.getIdToken();
}

export async function clearFacebookAuth(): Promise<void> {
  // The native Facebook SDK may be unavailable (for example, in Expo Go or
  // when the native module has not been linked). Firebase sign-out should
  // still complete in that case.
  try {
    LoginManager.logOut();
  } catch {
    // Facebook sign-out is best-effort; Firebase is the app's auth source.
  }
  await firebaseSignOut(firebaseAuth).catch(() => undefined);
}
