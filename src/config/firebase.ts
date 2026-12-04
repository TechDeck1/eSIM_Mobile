import { getApp, getApps, initializeApp } from 'firebase/app';
import { initializeAuth, inMemoryPersistence, getAuth } from 'firebase/auth';
import { Platform } from 'react-native';

const firebaseConfig = {
  apiKey: 'AIzaSyCpkA3nPEIR5-tS4Cormw16HmbHPrXWpKk',
  authDomain: 'esimify-me.firebaseapp.com',
  projectId: 'esimify-me',
  storageBucket: 'esimify-me.firebasestorage.app',
  messagingSenderId: '183044310286',
  appId: '1:183044310286:web:47618e22a4140a0f53835f',
  measurementId: 'G-VCKE4KNQ3S',
};

const firebaseApp = getApps().length ? getApp() : initializeApp(firebaseConfig);

export const firebaseAuth =
  Platform.OS === 'web'
    ? getAuth(firebaseApp)
    : initializeAuth(firebaseApp, { persistence: inMemoryPersistence });

export const GOOGLE_WEB_CLIENT_ID = process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID?.trim() ||'504761338462-njubiiophcrhga9lun928e8ggmo3ih1o.apps.googleusercontent.com';
export const GOOGLE_IOS_CLIENT_ID = process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID?.trim() || '';
