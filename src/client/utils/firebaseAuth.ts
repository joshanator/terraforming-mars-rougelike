import {initializeApp, FirebaseApp} from 'firebase/app';
import {
  Auth,
  GoogleAuthProvider,
  User,
  getAuth,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
} from 'firebase/auth';
import firebaseConfig from '../../../firebase-applet-config.json';

export interface FirebaseAuthUser {
  uid: string;
  displayName: string | null;
  email: string | null;
  photoURL: string | null;
}

export interface SignInResult {
  user?: FirebaseAuthUser;
  errorCode?: string;
  needsExternalBrowser?: boolean;
  errorMessage?: string;
}

const POPUP_FALLBACK_CODES = new Set([
  'auth/popup-blocked',
  'auth/popup-closed-by-user',
  'auth/cancelled-popup-request',
  'auth/unauthorized-domain',
]);

let firebaseApp: FirebaseApp | undefined;
let firebaseAuth: Auth | undefined;
let authReadyPromise: Promise<User | null> | undefined;

function hasValidFirebaseConfig(): boolean {
  return Boolean(
    firebaseConfig &&
    typeof firebaseConfig.apiKey === 'string' &&
    firebaseConfig.apiKey.length > 0 &&
    typeof firebaseConfig.projectId === 'string' &&
    firebaseConfig.projectId.length > 0,
  );
}

export function isFirebaseConfigured(): boolean {
  return hasValidFirebaseConfig();
}

function getFirebaseAuth(): Auth | undefined {
  if (!hasValidFirebaseConfig()) {
    return undefined;
  }
  if (!firebaseAuth) {
    firebaseApp = initializeApp(firebaseConfig);
    firebaseAuth = getAuth(firebaseApp);
  }
  return firebaseAuth;
}

function toAuthUser(user: User | null): FirebaseAuthUser | null {
  if (!user) {
    return null;
  }
  return {
    uid: user.uid,
    displayName: user.displayName,
    email: user.email,
    photoURL: user.photoURL,
  };
}

export function isEmbeddedWebview(): boolean {
  try {
    return window.self !== window.top;
  } catch {
    return true;
  }
}

export function getStandaloneSignInUrl(): string {
  const url = new URL(window.location.href);
  if (url.hostname === '127.0.0.1') {
    url.hostname = 'localhost';
  }
  return url.toString();
}

export function waitForAuthReady(): Promise<FirebaseAuthUser | null> {
  const auth = getFirebaseAuth();
  if (!auth) {
    return Promise.resolve(null);
  }
  if (!authReadyPromise) {
    authReadyPromise = new Promise<User | null>((resolve) => {
      const unsubscribe = onAuthStateChanged(auth, (user) => {
        unsubscribe();
        resolve(user);
      });
    });
  }
  return authReadyPromise.then(toAuthUser);
}

export function subscribeAuthState(callback: (user: FirebaseAuthUser | null) => void): () => void {
  const auth = getFirebaseAuth();
  if (!auth) {
    callback(null);
    return () => {};
  }
  return onAuthStateChanged(auth, (user) => {
    callback(toAuthUser(user));
  });
}

export async function signInWithGoogle(): Promise<SignInResult> {
  const auth = getFirebaseAuth();
  if (!auth) {
    return {errorMessage: 'Cloud sign-in is not configured.'};
  }

  // Firebase Auth pre-authorizes localhost, not 127.0.0.1.
  const standaloneUrl = new URL(window.location.href);
  if (standaloneUrl.hostname === '127.0.0.1') {
    standaloneUrl.hostname = 'localhost';
    window.location.replace(standaloneUrl.toString());
    return {};
  }

  try {
    const credential = await signInWithPopup(auth, new GoogleAuthProvider());
    return {user: toAuthUser(credential.user) ?? undefined};
  } catch (err) {
    const code = typeof (err as {code?: unknown})?.code === 'string' ?
      (err as {code: string}).code :
      undefined;
    const message = err instanceof Error ? err.message : String(err);
    const needsExternalBrowser = isEmbeddedWebview() || (code !== undefined && POPUP_FALLBACK_CODES.has(code));
    return {
      errorCode: code,
      needsExternalBrowser,
      errorMessage: message,
    };
  }
}

export async function signOutGoogle(): Promise<void> {
  const auth = getFirebaseAuth();
  if (!auth) {
    return;
  }
  await signOut(auth);
}

export async function getAuthIdToken(): Promise<string | undefined> {
  const auth = getFirebaseAuth();
  if (!auth) {
    return undefined;
  }
  await waitForAuthReady();
  const user = auth.currentUser;
  if (!user) {
    return undefined;
  }
  try {
    return await user.getIdToken();
  } catch (err) {
    console.warn('Failed to get Firebase ID token:', err);
    return undefined;
  }
}

const GUEST_ID_STORAGE_KEY = 'tm_roguelike_guest_id';

function generateGuestId(): string {
  const bytes = new Uint8Array(16);
  if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
    crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < bytes.length; i++) {
      bytes[i] = Math.floor(Math.random() * 256);
    }
  }
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

export function getOrCreateGuestId(): string | undefined {
  if (typeof window === 'undefined' || !window.localStorage) {
    return undefined;
  }
  try {
    let guestId = window.localStorage.getItem(GUEST_ID_STORAGE_KEY);
    if (!guestId || !/^[a-f0-9-]{16,64}$/.test(guestId)) {
      guestId = generateGuestId();
      window.localStorage.setItem(GUEST_ID_STORAGE_KEY, guestId);
    }
    return guestId;
  } catch {
    return undefined;
  }
}

/**
 * Wrapper around fetch() that attaches the signed-in user's Firebase Bearer token
 * and per-browser guest token on roguelike API requests so profiles stay isolated
 * across concurrent players and sync across devices when signed in.
 */
export async function roguelikeFetch(
  input: Parameters<typeof fetch>[0],
  init?: Parameters<typeof fetch>[1],
): Promise<Response> {
  const token = await getAuthIdToken();
  const headers = new Headers(init?.headers ?? undefined);
  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }
  const guestId = getOrCreateGuestId();
  if (guestId) {
    headers.set('X-Roguelike-Guest-Id', guestId);
  }
  return fetch(input, {
    ...init,
    headers,
  });
}
