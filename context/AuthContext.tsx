import { createContext, useContext, useEffect, useState } from 'react';
import { Platform, NativeModules } from 'react-native';
import {
  User,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut as firebaseSignOut,
  sendPasswordResetEmail,
  GoogleAuthProvider,
  signInWithCredential,
  signInWithPopup,
} from 'firebase/auth';
import { auth, db } from '@/lib/firebase';
import { doc, getDoc, setDoc } from 'firebase/firestore';

interface AuthContextType {
  user: User | null;
  loading: boolean;
  isAuthenticated: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  signInWithGoogle: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | null>(null);

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser);
      if (firebaseUser) {
        try {
          const userDocRef = doc(db, 'users', firebaseUser.uid);
          const userDocSnap = await getDoc(userDocRef);
          
          if (!userDocSnap.exists()) {
            const emailPrefix = firebaseUser.email ? firebaseUser.email.split('@')[0] : 'user';
            // clean username to be alphanumeric + underscores
            let defaultUsername = emailPrefix.toLowerCase().replace(/[^a-z0-9_]/g, '');
            if (!defaultUsername) {
              defaultUsername = 'user_' + firebaseUser.uid.substring(0, 5);
            }
            
            await setDoc(userDocRef, {
              uid: firebaseUser.uid,
              email: firebaseUser.email,
              displayName: firebaseUser.displayName || emailPrefix,
              username: defaultUsername,
              username_lowercase: defaultUsername,
              visibility: 'PRIVATE',
              pinHash: null,
              createdAt: new Date().toISOString(),
            });
          }
        } catch (e) {
          console.warn('Failed to sync user profile:', e);
        }
      }
      setLoading(false);
    });
    return unsubscribe;
  }, []);

  useEffect(() => {
    if (Platform.OS !== 'web' && !!NativeModules.RNGoogleSignin) {
      try {
        const { GoogleSignin } = require('@react-native-google-signin/google-signin');
        GoogleSignin.configure({
          webClientId: process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID,
        });
      } catch (e) {
        console.warn('Failed to configure Google Sign-In:', e);
      }
    }
  }, []);

  const signIn = async (email: string, password: string) => {
    await signInWithEmailAndPassword(auth, email, password);
  };

  const signUp = async (email: string, password: string) => {
    await createUserWithEmailAndPassword(auth, email, password);
  };

  const signOut = async () => {
    await firebaseSignOut(auth);
  };

  const resetPassword = async (email: string) => {
    await sendPasswordResetEmail(auth, email);
  };

  const signInWithGoogle = async () => {
    if (Platform.OS === 'web') {
      const provider = new GoogleAuthProvider();
      await signInWithPopup(auth, provider);
    } else {
      if (!NativeModules.RNGoogleSignin) {
        throw new Error('Google Sign-In is only supported on a development build (custom client) or production app, not on Expo Go. Please run npx expo run:android or run:ios to build and test.');
      }
      try {
        const { GoogleSignin } = require('@react-native-google-signin/google-signin');
        await GoogleSignin.hasPlayServices({ showPlayServicesUpdate: true });
        const userInfo = await GoogleSignin.signIn();
        
        const idToken = userInfo.data?.idToken || userInfo.idToken;
        if (!idToken) {
          throw new Error('Google Sign-In failed: No ID Token returned.');
        }

        const credential = GoogleAuthProvider.credential(idToken);
        await signInWithCredential(auth, credential);
      } catch (error: any) {
        // Intercept native module errors when running in Expo Go or misconfigured builds
        if (error.message?.includes('DEVELOPER_ERROR')) {
          throw new Error('DEVELOPER_ERROR: You MUST add your Android SHA-1 fingerprint to your Firebase Console under Project Settings -> Android App. Your debug SHA-1 is 5E:8F:16:06:2E:A3:CD:2C:4A:0D:54:78:76:BA:A6:F3:8C:AB:F6:25. After adding it, download google-services.json and rebuild the app.');
        }
        if (error.message?.includes('GoogleSignin') || error.message?.includes('Cannot read property')) {
          throw new Error('Google Sign-In is only supported on a development build (custom client) or production app, not on Expo Go. Please run npx expo run:android or run:ios to build and test.');
        }
        throw error;
      }
    }
  };

  return (
    <AuthContext.Provider value={{ user, loading, isAuthenticated: !!user, signIn, signUp, signOut, resetPassword, signInWithGoogle }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};
