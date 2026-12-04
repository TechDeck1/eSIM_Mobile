import {
  GoogleAuthProvider,
  signInWithPopup,
  signOut as firebaseSignOut,
} from 'firebase/auth';
import { firebaseAuth } from '@/config/firebase';

export async function getFirebaseGoogleToken(): Promise<string> {
  const result = await signInWithPopup(firebaseAuth, new GoogleAuthProvider());
  return result.user.getIdToken();
}

export async function clearGoogleAuth(): Promise<void> {
  await firebaseSignOut(firebaseAuth);
}
