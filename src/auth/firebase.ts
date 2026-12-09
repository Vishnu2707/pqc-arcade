/**
 * Optional sign-in with GitHub or Google via Firebase Authentication, and
 * optional progress sync to Firestore. Everything is lazy-loaded and only
 * activated when the VITE_FIREBASE_* variables are set at build time, so the
 * site stays fully static and works without any backend.
 */
import type { Auth, User } from 'firebase/auth';
import type { Firestore } from 'firebase/firestore';

const cfg = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY as string | undefined,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN as string | undefined,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID as string | undefined,
  appId: import.meta.env.VITE_FIREBASE_APP_ID as string | undefined,
};

export const authConfigured = Boolean(cfg.apiKey && cfg.authDomain && cfg.projectId && cfg.appId);

let services: Promise<{ auth: Auth; db: Firestore }> | null = null;

export function loadFirebase() {
  if (!authConfigured) return null;
  if (!services) {
    services = (async () => {
      const [{ initializeApp }, { getAuth }, { getFirestore }] = await Promise.all([
        import('firebase/app'),
        import('firebase/auth'),
        import('firebase/firestore'),
      ]);
      const app = initializeApp(cfg as Required<typeof cfg>);
      return { auth: getAuth(app), db: getFirestore(app) };
    })();
  }
  return services;
}

export interface SimpleUser {
  uid: string;
  name: string;
  photo?: string;
  provider: 'github' | 'google' | 'unknown';
}

export function toSimple(u: User): SimpleUser {
  const pid = u.providerData[0]?.providerId ?? '';
  return {
    uid: u.uid,
    name: u.displayName || u.email?.split('@')[0] || 'Learner',
    photo: u.photoURL ?? undefined,
    provider: pid.includes('github') ? 'github' : pid.includes('google') ? 'google' : 'unknown',
  };
}

export async function signIn(provider: 'github' | 'google') {
  const fb = loadFirebase();
  if (!fb) throw new Error('Sign-in is not configured');
  const { auth } = await fb;
  const { GithubAuthProvider, GoogleAuthProvider, signInWithPopup } = await import('firebase/auth');
  const p = provider === 'github' ? new GithubAuthProvider() : new GoogleAuthProvider();
  await signInWithPopup(auth, p);
}

export async function signOutUser() {
  const fb = loadFirebase();
  if (!fb) return;
  const { auth } = await fb;
  const { signOut } = await import('firebase/auth');
  await signOut(auth);
}

export async function watchUser(cb: (u: SimpleUser | null) => void) {
  const fb = loadFirebase();
  if (!fb) return () => {};
  const { auth } = await fb;
  const { onAuthStateChanged } = await import('firebase/auth');
  return onAuthStateChanged(auth, (u) => cb(u ? toSimple(u) : null));
}

export async function pullProgress(uid: string): Promise<unknown | null> {
  const fb = loadFirebase();
  if (!fb) return null;
  const { db } = await fb;
  const { doc, getDoc } = await import('firebase/firestore');
  const snap = await getDoc(doc(db, 'progress', uid));
  return snap.exists() ? snap.data().state ?? null : null;
}

export async function pushProgress(uid: string, state: unknown) {
  const fb = loadFirebase();
  if (!fb) return;
  const { db } = await fb;
  const { doc, setDoc } = await import('firebase/firestore');
  await setDoc(doc(db, 'progress', uid), { state: JSON.parse(JSON.stringify(state)), updatedAt: Date.now() });
}
