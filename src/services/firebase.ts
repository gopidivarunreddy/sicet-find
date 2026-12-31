import { FirebaseApp, getApps, initializeApp } from 'firebase/app';
import {
  Auth,
  browserLocalPersistence,
  browserSessionPersistence,
  createUserWithEmailAndPassword,
  getAuth,
  GoogleAuthProvider,
  onAuthStateChanged,
  sendEmailVerification,
  sendPasswordResetEmail,
  setPersistence,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile as fbUpdateProfile,
  User
} from 'firebase/auth';
import {
  collection,
  doc,
  Firestore,
  getDoc,
  getDocs,
  getFirestore,
  initializeFirestore,
  limit,
  orderBy,
  persistentLocalCache,
  persistentMultipleTabManager,
  query,
  setDoc,
  updateDoc,
  where
} from 'firebase/firestore';
import { AdminLogEntry, ClaimRecord, ItemReport, ItemStatus, UserProfile } from '../types';

function stripUndefined<T>(obj: T): T {
  if (Array.isArray(obj)) {
    return obj.map((v) => stripUndefined(v)) as unknown as T;
  }
  if (obj !== null && typeof obj === 'object') {
    const out: Record<string, unknown> = {};
    Object.entries(obj as Record<string, unknown>).forEach(([k, v]) => {
      if (v !== undefined) {
        out[k] = stripUndefined(v);
      }
    });
    return out as T;
  }
  return obj;
}

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY as string | undefined,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN as string | undefined,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID as string | undefined,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET as string | undefined,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID as string | undefined,
  appId: import.meta.env.VITE_FIREBASE_APP_ID as string | undefined
};

export const isFirebaseConfigured = Boolean(
  firebaseConfig.apiKey &&
    firebaseConfig.apiKey.trim().length > 5 &&
    firebaseConfig.projectId &&
    firebaseConfig.projectId.trim().length > 2
);

let app: FirebaseApp | null = null;
let auth: Auth | null = null;
let db: Firestore | null = null;

export function getFirebaseServices(): {
  app: FirebaseApp | null;
  auth: Auth | null;
  db: Firestore | null;
} {
  if (!isFirebaseConfigured) {
    return { app: null, auth: null, db: null };
  }

  if (!app) {
    app = getApps().length > 0 ? getApps()[0] : initializeApp(firebaseConfig);
    auth = getAuth(app);
    try {
      db = initializeFirestore(app, {
        localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() })
      });
    } catch {
      db = getFirestore(app);
    }
  }

  return { app, auth, db };
}

export async function firebaseSignIn(
  email: string,
  password: string,
  rememberMe = true
): Promise<User> {
  const { auth: fbAuth } = getFirebaseServices();
  if (!fbAuth) throw new Error('Firebase Auth is not configured');
  await setPersistence(
    fbAuth,
    rememberMe ? browserLocalPersistence : browserSessionPersistence
  );
  const cred = await signInWithEmailAndPassword(fbAuth, email, password);
  return cred.user;
}

export async function firebaseSignInWithGoogle(rememberMe = true): Promise<User> {
  const { auth: fbAuth } = getFirebaseServices();
  if (!fbAuth) throw new Error('Firebase Auth is not configured');
  await setPersistence(
    fbAuth,
    rememberMe ? browserLocalPersistence : browserSessionPersistence
  );
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: 'select_account' });
  const cred = await signInWithPopup(fbAuth, provider);
  return cred.user;
}

export function observeFirebaseAuthState(callback: (user: User | null) => void): () => void {
  const { auth: fbAuth } = getFirebaseServices();
  if (!fbAuth) return () => {};
  return onAuthStateChanged(fbAuth, callback);
}

export async function fetchUserProfileFromFirestore(uid: string): Promise<UserProfile | null> {
  const { db: firestore } = getFirebaseServices();
  if (!firestore) return null;
  try {
    const snap = await getDoc(doc(firestore, 'users', uid));
    return snap.exists() ? (snap.data() as UserProfile) : null;
  } catch {
    return null;
  }
}

export async function fetchClaimsForUserFromFirestore(
  uid: string,
  isStaff: boolean
): Promise<ClaimRecord[] | null> {
  const { db: firestore } = getFirebaseServices();
  if (!firestore) return null;
  try {
    if (isStaff) {
      const snap = await getDocs(
        query(collection(firestore, 'claims'), orderBy('createdAt', 'desc'), limit(50))
      );
      return snap.docs.map((d) => d.data() as ClaimRecord);
    }
    const [asClaimant, asFinder] = await Promise.all([
      getDocs(query(collection(firestore, 'claims'), where('claimantId', '==', uid), limit(30))),
      getDocs(query(collection(firestore, 'claims'), where('finderId', '==', uid), limit(30)))
    ]);
    const map = new Map<string, ClaimRecord>();
    asClaimant.docs.forEach((d) => map.set(d.id, d.data() as ClaimRecord));
    asFinder.docs.forEach((d) => map.set(d.id, d.data() as ClaimRecord));
    return Array.from(map.values()).sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  } catch {
    return null;
  }
}

export async function fetchUsersFromFirestore(): Promise<UserProfile[] | null> {
  const { db: firestore } = getFirebaseServices();
  if (!firestore) return null;
  try {
    const snap = await getDocs(query(collection(firestore, 'users'), limit(100)));
    return snap.docs.map((d) => d.data() as UserProfile);
  } catch {
    return null;
  }
}

export async function reloadCurrentFirebaseUser(): Promise<User | null> {
  const { auth: fbAuth } = getFirebaseServices();
  if (!fbAuth?.currentUser) return null;
  await fbAuth.currentUser.reload();
  return fbAuth.currentUser;
}

export async function fetchAdminLogsFromFirestore(): Promise<AdminLogEntry[] | null> {
  const { db: firestore } = getFirebaseServices();
  if (!firestore) return null;
  try {
    const snap = await getDocs(
      query(collection(firestore, 'adminLogs'), orderBy('timestamp', 'desc'), limit(50))
    );
    return snap.docs.map((d) => d.data() as AdminLogEntry);
  } catch {
    return null;
  }
}

export async function firebaseRegister(
  email: string,
  password: string,
  displayName: string
): Promise<User> {
  const { auth: fbAuth } = getFirebaseServices();
  if (!fbAuth) throw new Error('Firebase Auth is not configured');
  const cred = await createUserWithEmailAndPassword(fbAuth, email, password);
  await fbUpdateProfile(cred.user, { displayName });
  await sendEmailVerification(cred.user);
  return cred.user;
}

export async function firebaseSendReset(email: string): Promise<void> {
  const { auth: fbAuth } = getFirebaseServices();
  if (!fbAuth) throw new Error('Firebase Auth is not configured');
  await sendPasswordResetEmail(fbAuth, email);
}

export async function firebaseResendVerification(): Promise<void> {
  const { auth: fbAuth } = getFirebaseServices();
  if (!fbAuth?.currentUser) throw new Error('No active Firebase user');
  await sendEmailVerification(fbAuth.currentUser);
}

export async function firebaseSignOut(): Promise<void> {
  const { auth: fbAuth } = getFirebaseServices();
  if (!fbAuth) return;
  await signOut(fbAuth);
}

/**
 * Spark Plan Rs. 0 optimization:
 * Loads the 50 latest active campus items in ONE Firestore read via feedSummary/activeItems.
 */
export async function fetchFeedSummaryFromFirestore(): Promise<ItemReport[] | null> {
  const { db: firestore } = getFirebaseServices();
  if (!firestore) return null;

  try {
    const summarySnap = await getDoc(doc(firestore, 'feedSummary', 'activeItems'));
    if (summarySnap.exists()) {
      const data = summarySnap.data();
      if (Array.isArray(data.items)) {
        return data.items as ItemReport[];
      }
    }
    // Cold-start fallback if feedSummary doc hasn't been created yet (index-free & rules-safe)
    const q = query(
      collection(firestore, 'items'),
      where('moderationStatus', 'in', ['approved', 'pending_review']),
      limit(50)
    );
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => d.data() as ItemReport)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  } catch (err) {
    console.warn('Firestore feed summary read skipped (using local cache):', err);
    return null;
  }
}

export async function syncFeedSummaryToFirestore(items: ItemReport[]): Promise<void> {
  const { db: firestore } = getFirebaseServices();
  if (!firestore) return;
  const active50 = items
    .filter((item) => item.moderationStatus !== 'removed')
    .slice(0, 50)
    .map((item) =>
      stripUndefined({
        ...item,
        syncState: 'synced'
      })
    );
  await setDoc(doc(firestore, 'feedSummary', 'activeItems'), {
    updatedAt: new Date().toISOString(),
    count: active50.length,
    items: active50
  });
}

export async function upsertItemInFirestore(item: ItemReport): Promise<void> {
  const { db: firestore } = getFirebaseServices();
  if (!firestore) return;
  await setDoc(
    doc(firestore, 'items', item.id),
    stripUndefined({ ...item, syncState: 'synced' }),
    { merge: true }
  );
}

export async function updateItemStatusInFirestore(
  itemId: string,
  status: ItemStatus,
  updatedAt: string
): Promise<void> {
  const { db: firestore } = getFirebaseServices();
  if (!firestore) return;
  await updateDoc(doc(firestore, 'items', itemId), {
    status,
    updatedAt,
    syncState: 'synced'
  });
}

export async function upsertClaimInFirestore(claim: ClaimRecord): Promise<void> {
  const { db: firestore } = getFirebaseServices();
  if (!firestore) return;
  await setDoc(
    doc(firestore, 'claims', claim.id),
    stripUndefined({ ...claim, syncState: 'synced' }),
    { merge: true }
  );
}

export async function upsertUserProfileInFirestore(profile: UserProfile): Promise<void> {
  const { db: firestore } = getFirebaseServices();
  if (!firestore) return;
  await setDoc(doc(firestore, 'users', profile.uid), stripUndefined(profile), { merge: true });
}

export async function writeAdminLogToFirestore(log: AdminLogEntry): Promise<void> {
  const { db: firestore } = getFirebaseServices();
  if (!firestore) return;
  await setDoc(doc(firestore, 'adminLogs', log.id), stripUndefined(log));
}
