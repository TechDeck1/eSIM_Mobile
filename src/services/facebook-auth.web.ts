import {
  FacebookAuthProvider,
  signInWithPopup,
  signOut as firebaseSignOut,
} from 'firebase/auth';
import { firebaseAuth } from '@/config/firebase';

export async function getFirebaseFacebookToken(): Promise<string> {
  const result = await signInWithPopup(firebaseAuth, new FacebookAuthProvider());
  return result.user.getIdToken();
}

export async function clearFacebookAuth(): Promise<void> {
  await firebaseSignOut(firebaseAuth);
}
