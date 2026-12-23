import { getApp, getApps, initializeApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
  type UserCredential,
} from 'firebase/auth';
import firebaseConfig from '../firebase-applet-config.json';

const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
export const auth = getAuth(app);

const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

export interface GooglePopupResult {
  ok: boolean;
  idToken?: string;
  email?: string;
  name?: string;
  photoUrl?: string;
  uid?: string;
  message?: string;
}

function mapFirebaseAuthError(err: unknown): string {
  const code = typeof err === 'object' && err !== null && 'code' in err ? String((err as { code?: unknown }).code) : '';
  switch (code) {
    case 'auth/popup-closed-by-user':
      return 'Google sign-in popup was closed before completing login.';
    case 'auth/cancelled-popup-request':
      return 'Another Google sign-in window is already open.';
    case 'auth/popup-blocked':
      return 'Popup was blocked by your browser. Please allow popups for this site and try again.';
    case 'auth/unauthorized-domain':
      return 'This domain is not authorized in Firebase Auth settings yet.';
    case 'auth/network-request-failed':
      return 'Network error while contacting Google Sign-In. Check your connection and retry.';
    default:
      return err instanceof Error && err.message
        ? err.message
        : 'Unable to complete Google Sign-In right now.';
  }
}

export async function signInWithGooglePopup(): Promise<GooglePopupResult> {
  try {
    const credential: UserCredential = await signInWithPopup(auth, googleProvider);
    const idToken = await credential.user.getIdToken(true);
    return {
      ok: true,
      idToken,
      email: credential.user.email || undefined,
      name: credential.user.displayName || undefined,
      photoUrl: credential.user.photoURL || undefined,
      uid: credential.user.uid,
    };
  } catch (err) {
    return {
      ok: false,
      message: mapFirebaseAuthError(err),
    };
  }
}

export async function signOutFirebase(): Promise<void> {
  try {
    await signOut(auth);
  } catch {
    // Non-fatal if user wasn't signed in with Firebase
  }
}
