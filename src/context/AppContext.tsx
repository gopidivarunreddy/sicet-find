import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import {
  DEMO_USERS,
  SEED_ADMIN_LOGS,
  SEED_CLAIMS,
  SEED_ITEMS,
  SEED_NOTIFICATIONS
} from '../data/seedData';
import {
  AdminLogEntry,
  CampusZone,
  ClaimRecord,
  ItemCategory,
  ItemReport,
  ItemType,
  NotificationItem,
  OutboxAction,
  ThemeMode,
  UserProfile,
  UserRole
} from '../types';
import { findTopMatchesForItem } from '../utils/matchingEngine';
import {
  fetchAdminLogsFromFirestore,
  fetchClaimsForUserFromFirestore,
  fetchFeedSummaryFromFirestore,
  fetchUserProfileFromFirestore,
  fetchUsersFromFirestore,
  firebaseRegister,
  firebaseResendVerification,
  firebaseSendReset,
  firebaseSignIn,
  firebaseSignInWithGoogle,
  firebaseSignOut,
  isFirebaseConfigured,
  observeFirebaseAuthState,
  reloadCurrentFirebaseUser,
  syncFeedSummaryToFirestore,
  updateItemStatusInFirestore,
  upsertClaimInFirestore,
  upsertItemInFirestore,
  upsertUserProfileInFirestore,
  writeAdminLogToFirestore
} from '../services/firebase';
import {
  loadOutbox,
  readLocalSync,
  saveOutbox,
  STORAGE_KEYS,
  writeOfflineMirror
} from '../services/offlineSync';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

export interface CreateItemInput {
  type: ItemType;
  title: string;
  category: ItemCategory;
  description: string;
  campusZone: CampusZone;
  locationDetail?: string;
  dateOccurred: string;
  photoDataUrl?: string;
  verificationQuestion?: string;
  verificationHint?: string;
  anonymous?: boolean;
  urgent?: boolean;
  extractedRollNumber?: string;
  extractedName?: string;
}

export interface SubmitClaimInput {
  item: ItemReport;
  matchedCounterpartId?: string;
  verificationAnswer: string;
  additionalNotes?: string;
}

interface ToastState {
  id: string;
  title: string;
  description?: string;
  variant: 'info' | 'success' | 'warning' | 'error';
}

interface AppContextValue {
  isLiveFirebaseMode: boolean;
  theme: ThemeMode;
  toggleTheme: () => void;
  setTheme: (mode: ThemeMode) => void;
  currentUser: UserProfile | null;
  users: UserProfile[];
  items: ItemReport[];
  claims: ClaimRecord[];
  notifications: NotificationItem[];
  adminLogs: AdminLogEntry[];
  outbox: OutboxAction[];
  isBrowserOnline: boolean;
  isJammerSimulated: boolean;
  effectiveOnline: boolean;
  isSyncingOutbox: boolean;
  lastSyncedAt: string;
  globalSearch: string;
  setGlobalSearch: (q: string) => void;
  toast: ToastState | null;
  dismissToast: () => void;
  showToast: (title: string, description?: string, variant?: ToastState['variant']) => void;
  toggleJammerMode: () => void;
  switchDemoRole: (role: UserRole) => void;
  loginWithEmail: (email: string, password: string, rememberMe?: boolean) => Promise<void>;
  loginWithGoogle: (rememberMe?: boolean) => Promise<void>;
  registerAccount: (input: {
    name: string;
    email: string;
    password: string;
    rollNumber: string;
    department: string;
    role: UserRole;
  }) => Promise<void>;
  sendPasswordReset: (email: string) => Promise<void>;
  resendVerificationEmail: () => Promise<void>;
  refreshVerificationStatus: () => Promise<void>;
  markDemoEmailVerified: () => void;
  logout: () => Promise<void>;
  createItemReport: (input: CreateItemInput) => Promise<ItemReport>;
  submitClaim: (input: SubmitClaimInput) => Promise<ClaimRecord>;
  updateClaimStatus: (claimId: string, status: 'approved' | 'rejected') => Promise<void>;
  verifyHandoverOtp: (claimId: string, enteredOtp: string) => Promise<boolean>;
  moderateItem: (
    itemId: string,
    action: 'approve' | 'flag' | 'feature' | 'toggle_urgent' | 'remove' | 'restore',
    edits?: Partial<Pick<ItemReport, 'title' | 'campusZone' | 'description'>>
  ) => Promise<void>;
  updateUserRole: (uid: string, role: UserRole) => Promise<void>;
  updateProfile: (updates: Partial<UserProfile>) => Promise<void>;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  syncOutboxNow: () => Promise<void>;
  resetDemoWorkspace: () => Promise<void>;
  canInstallPwa: boolean;
  isAppInstalled: boolean;
  triggerPwaInstall: () => Promise<void>;
}

const AppContext = createContext<AppContextValue | undefined>(undefined);

function generateOtp4(): string {
  return String(Math.floor(1000 + Math.random() * 9000));
}

function generateId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [theme, setThemeState] = useState<ThemeMode>(() =>
    readLocalSync<ThemeMode>(STORAGE_KEYS.THEME, 'midnight')
  );
  const [users, setUsers] = useState<UserProfile[]>(() =>
    readLocalSync<UserProfile[]>(STORAGE_KEYS.USERS, isFirebaseConfigured ? [] : DEMO_USERS)
  );
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(() =>
    readLocalSync<UserProfile | null>(
      STORAGE_KEYS.CURRENT_USER,
      isFirebaseConfigured ? null : DEMO_USERS[0]
    )
  );
  const [items, setItems] = useState<ItemReport[]>(() =>
    readLocalSync<ItemReport[]>(STORAGE_KEYS.ITEMS, isFirebaseConfigured ? [] : SEED_ITEMS)
  );
  const [claims, setClaims] = useState<ClaimRecord[]>(() =>
    readLocalSync<ClaimRecord[]>(STORAGE_KEYS.CLAIMS, isFirebaseConfigured ? [] : SEED_CLAIMS)
  );
  const [notifications, setNotifications] = useState<NotificationItem[]>(() =>
    readLocalSync<NotificationItem[]>(
      STORAGE_KEYS.NOTIFICATIONS,
      isFirebaseConfigured ? [] : SEED_NOTIFICATIONS
    )
  );
  const [adminLogs, setAdminLogs] = useState<AdminLogEntry[]>(() =>
    readLocalSync<AdminLogEntry[]>(
      STORAGE_KEYS.ADMIN_LOGS,
      isFirebaseConfigured ? [] : SEED_ADMIN_LOGS
    )
  );
  const [outbox, setOutbox] = useState<OutboxAction[]>(() => loadOutbox());

  const [isBrowserOnline, setIsBrowserOnline] = useState<boolean>(() =>
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );
  const [isJammerSimulated, setIsJammerSimulated] = useState<boolean>(() =>
    readLocalSync<boolean>(STORAGE_KEYS.JAMMER_SIM, false)
  );
  const [isSyncingOutbox, setIsSyncingOutbox] = useState(false);
  const [lastSyncedAt, setLastSyncedAt] = useState<string>(() =>
    readLocalSync<string>(STORAGE_KEYS.LAST_SYNCED, new Date().toISOString())
  );
  const [globalSearch, setGlobalSearch] = useState('');
  const [toast, setToast] = useState<ToastState | null>(null);
  const [installPromptEvent, setInstallPromptEvent] = useState<BeforeInstallPromptEvent | null>(null);
  const [isAppInstalled, setIsAppInstalled] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return window.matchMedia('(display-mode: standalone)').matches;
  });

  const effectiveOnline = isBrowserOnline && !isJammerSimulated;
  const toastTimerRef = useRef<number | null>(null);
  const themeRef = useRef<ThemeMode>(theme);
  themeRef.current = theme;

  const showToast = useCallback(
    (title: string, description?: string, variant: ToastState['variant'] = 'info') => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
      setToast({ id: generateId('toast'), title, description, variant });
      toastTimerRef.current = window.setTimeout(() => {
        setToast(null);
      }, 4800);
    },
    []
  );

  const dismissToast = useCallback(() => {
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    setToast(null);
  }, []);

  // Apply Midnight Crystal Glass vs Liquid Light Glass class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'midnight') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', theme === 'midnight' ? '#060A16' : '#EEF6FF');
    }
    writeOfflineMirror(STORAGE_KEYS.THEME, theme);
  }, [theme]);

  // Persist local collections seamlessly for zero-blocking offline reads
  useEffect(() => {
    writeOfflineMirror(STORAGE_KEYS.ITEMS, items);
  }, [items]);

  useEffect(() => {
    writeOfflineMirror(STORAGE_KEYS.CLAIMS, claims);
  }, [claims]);

  useEffect(() => {
    writeOfflineMirror(STORAGE_KEYS.USERS, users);
  }, [users]);

  useEffect(() => {
    writeOfflineMirror(STORAGE_KEYS.CURRENT_USER, currentUser);
  }, [currentUser]);

  useEffect(() => {
    writeOfflineMirror(STORAGE_KEYS.NOTIFICATIONS, notifications);
  }, [notifications]);

  useEffect(() => {
    writeOfflineMirror(STORAGE_KEYS.ADMIN_LOGS, adminLogs);
  }, [adminLogs]);

  useEffect(() => {
    writeOfflineMirror(STORAGE_KEYS.JAMMER_SIM, isJammerSimulated);
  }, [isJammerSimulated]);

  // Listen to PWA install prompt
  useEffect(() => {
    const onBeforeInstall = (e: Event) => {
      e.preventDefault();
      setInstallPromptEvent(e as BeforeInstallPromptEvent);
    };
    const onInstalled = () => {
      setIsAppInstalled(true);
      setInstallPromptEvent(null);
      showToast('SICET Find Installed', 'App added to your home screen for instant offline access.', 'success');
    };
    window.addEventListener('beforeinstallprompt', onBeforeInstall);
    window.addEventListener('appinstalled', onInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', onBeforeInstall);
      window.removeEventListener('appinstalled', onInstalled);
    };
  }, [showToast]);

  // Hydrate Firebase Auth state & user-scoped Firestore collections when configured
  useEffect(() => {
    if (!isFirebaseConfigured) return;
    return observeFirebaseAuthState(async (fbUser) => {
      if (!fbUser) {
        setCurrentUser(null);
        return;
      }
      const remoteProfile = await fetchUserProfileFromFirestore(fbUser.uid);
      const profile: UserProfile = remoteProfile || {
        uid: fbUser.uid,
        name: fbUser.displayName || (fbUser.email || 'sicet').split('@')[0],
        email: fbUser.email || '',
        role: 'student',
        rollNumber: (fbUser.email || 'SICET').split('@')[0].toUpperCase(),
        department: 'CSE',
        preferredTheme: themeRef.current,
        emailVerified: fbUser.emailVerified,
        createdAt: new Date().toISOString()
      };
      if (fbUser.emailVerified && !profile.emailVerified) {
        profile.emailVerified = true;
        upsertUserProfileInFirestore(profile).catch(() => {});
      }
      if (!remoteProfile) {
        upsertUserProfileInFirestore(profile).catch(() => {});
      }
      setCurrentUser(profile);
      setUsers((prev) => {
        const exists = prev.some((u) => u.uid === profile.uid);
        return exists ? prev.map((u) => (u.uid === profile.uid ? profile : u)) : [profile, ...prev];
      });

      const isStaff = profile.role === 'admin' || profile.role === 'faculty';
      const [remoteClaims, remoteLogs, remoteUsers] = await Promise.all([
        fetchClaimsForUserFromFirestore(profile.uid, isStaff),
        isStaff ? fetchAdminLogsFromFirestore() : Promise.resolve(null),
        isStaff ? fetchUsersFromFirestore() : Promise.resolve(null)
      ]);
      if (remoteClaims) {
        setClaims((prev) => {
          const pending = prev.filter((c) => c.syncState === 'pending_sync');
          const map = new Map<string, ClaimRecord>();
          remoteClaims.forEach((c) => map.set(c.id, c));
          pending.forEach((c) => map.set(c.id, c));
          return Array.from(map.values());
        });
      }
      if (remoteLogs) {
        setAdminLogs(remoteLogs);
      }
      if (remoteUsers) {
        setUsers(remoteUsers);
      }
    });
  }, []);

  // Initial silent hydration from Firestore feedSummary (1 read) if keys exist & online
  useEffect(() => {
    if (!isFirebaseConfigured || !effectiveOnline) return;
    fetchFeedSummaryFromFirestore().then((remoteItems) => {
      if (remoteItems !== null) {
        setItems((prev) => {
          const pending = prev.filter((p) => p.syncState === 'pending_sync');
          const mergedMap = new Map<string, ItemReport>();
          remoteItems.forEach((r) => mergedMap.set(r.id, r));
          pending.forEach((p) => mergedMap.set(p.id, p));
          return Array.from(mergedMap.values()).sort(
            (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
          );
        });
      }
    });
  }, [effectiveOnline]);

  // Drain Pending Sync Outbox when connectivity returns
  const syncOutboxNow = useCallback(async () => {
    const pendingQueue = loadOutbox();
    if (pendingQueue.length === 0) return;
    if (!navigator.onLine || isJammerSimulated) {
      showToast('Still in Offline Mode', 'Queued actions will sync automatically when signal returns.', 'warning');
      return;
    }

    setIsSyncingOutbox(true);
    try {
      for (const action of pendingQueue) {
        if (isFirebaseConfigured) {
          if (action.actionType === 'create_item') {
            await upsertItemInFirestore(action.payload as unknown as ItemReport);
          } else if (action.actionType === 'submit_claim' || action.actionType === 'update_claim_status' || action.actionType === 'verify_otp_recovery') {
            const p = action.payload as { claim?: ClaimRecord; item?: ItemReport };
            if (p.claim) await upsertClaimInFirestore(p.claim);
            if (p.item) await upsertItemInFirestore(p.item);
          } else if (action.actionType === 'update_profile') {
            await upsertUserProfileInFirestore(action.payload as unknown as UserProfile);
          }
        }
      }

      if (isFirebaseConfigured) {
        await syncFeedSummaryToFirestore(items);
      }

      // Mark all pending items & claims as synced
      setItems((prev) => prev.map((it) => ({ ...it, syncState: 'synced' })));
      setClaims((prev) => prev.map((cl) => ({ ...cl, syncState: 'synced' })));
      setOutbox([]);
      await saveOutbox([]);

      const syncTimestamp = new Date().toISOString();
      setLastSyncedAt(syncTimestamp);
      await writeOfflineMirror(STORAGE_KEYS.LAST_SYNCED, syncTimestamp);

      setNotifications((prev) => [
        {
          id: generateId('notif'),
          userId: currentUser?.uid || 'all',
          title: 'Campus Sync Complete',
          message: `${pendingQueue.length} offline ${pendingQueue.length === 1 ? 'report' : 'reports'} synced automatically after signal restored.`,
          type: 'sync',
          read: false,
          createdAt: syncTimestamp
        },
        ...prev
      ]);

      showToast(
        'Offline Queue Auto-Synced',
        `${pendingQueue.length} queued ${pendingQueue.length === 1 ? 'item' : 'items'} synced to SICET network.`,
        'success'
      );
    } catch (err) {
      console.warn('Outbox sync error:', err);
      showToast('Sync Deferred', 'Signal unstable — queued items stay safely stored offline.', 'warning');
    } finally {
      setIsSyncingOutbox(false);
    }
  }, [currentUser?.uid, isJammerSimulated, items, showToast]);

  // Automatically drain Pending Sync Outbox the moment connectivity returns (real online or Jammer exit)
  useEffect(() => {
    if (!effectiveOnline || outbox.length === 0 || isSyncingOutbox) return;
    const timer = window.setTimeout(() => {
      syncOutboxNow();
    }, 250);
    return () => window.clearTimeout(timer);
  }, [effectiveOnline, isSyncingOutbox, outbox.length, syncOutboxNow]);

  // Attach real browser online/offline listeners
  useEffect(() => {
    const handleOnline = () => {
      setIsBrowserOnline(true);
    };
    const handleOffline = () => {
      setIsBrowserOnline(false);
      showToast(
        'Jammer / Offline Mode Active',
        'App stays 100% usable. New reports save to Pending Sync Outbox.',
        'warning'
      );
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [showToast]);

  const setTheme = useCallback((mode: ThemeMode) => {
    setThemeState(mode);
  }, []);

  const toggleTheme = useCallback(() => {
    setThemeState((prev) => (prev === 'midnight' ? 'light' : 'midnight'));
  }, []);

  const toggleJammerMode = useCallback(() => {
    const next = !isJammerSimulated;
    setIsJammerSimulated(next);
    if (next) {
      showToast(
        'Jammer / Offline Mode Simulated',
        'Submissions now queue in Pending Sync Outbox until signal returns.',
        'warning'
      );
    } else {
      showToast('Signal Restored', 'Checking Pending Sync Outbox for auto-sync...', 'info');
    }
  }, [isJammerSimulated, showToast]);

  const enqueueAction = useCallback(
    async (action: Omit<OutboxAction, 'id' | 'createdAt' | 'status' | 'retryCount'>) => {
      const entry: OutboxAction = {
        ...action,
        id: generateId('outbox'),
        createdAt: new Date().toISOString(),
        status: 'queued',
        retryCount: 0
      };
      const updated = [entry, ...loadOutbox()];
      setOutbox(updated);
      await saveOutbox(updated);
    },
    []
  );

  const appendAdminLog = useCallback(
    async (
      action: string,
      targetType: AdminLogEntry['targetType'],
      targetId: string,
      details: string
    ) => {
      const log: AdminLogEntry = {
        id: generateId('log'),
        actorId: currentUser?.uid || 'system',
        actorName: currentUser?.name || 'SICET System',
        actorRole: currentUser?.role || 'student',
        action,
        targetType,
        targetId,
        details,
        timestamp: new Date().toISOString()
      };
      setAdminLogs((prev) => [log, ...prev]);
      if (effectiveOnline && isFirebaseConfigured) {
        writeAdminLogToFirestore(log).catch(() => {});
      }
    },
    [currentUser, effectiveOnline]
  );

  const switchDemoRole = useCallback(
    (role: UserRole) => {
      const matched = users.find((u) => u.role === role) || DEMO_USERS.find((u) => u.role === role);
      if (matched) {
        setCurrentUser(matched);
        showToast(`Switched to ${matched.name}`, `Active role: ${role.toUpperCase()} (Demo Mode)`, 'success');
      }
    },
    [showToast, users]
  );

  const loginWithEmail = useCallback(
    async (email: string, password: string, rememberMe = true) => {
      const normalized = email.trim().toLowerCase();
      if (isFirebaseConfigured && effectiveOnline) {
        const fbUser = await firebaseSignIn(normalized, password, rememberMe);
        const remoteProfile = await fetchUserProfileFromFirestore(fbUser.uid);
        const existing = remoteProfile || users.find((u) => u.email.toLowerCase() === normalized);
        const profile: UserProfile = existing || {
          uid: fbUser.uid,
          name: fbUser.displayName || normalized.split('@')[0],
          email: fbUser.email || normalized,
          role: 'student',
          rollNumber: normalized.split('@')[0].toUpperCase(),
          department: 'CSE',
          preferredTheme: theme,
          emailVerified: fbUser.emailVerified,
          createdAt: new Date().toISOString()
        };
        setCurrentUser(profile);
        if (!existing) setUsers((prev) => [profile, ...prev]);
        showToast('Signed in to SICET Find', `Welcome back, ${profile.name}`, 'success');
        return;
      }

      // Local / Offline Demo sign-in
      const localMatch = users.find((u) => u.email.toLowerCase() === normalized);
      if (localMatch) {
        setCurrentUser(localMatch);
        showToast('Signed in (Offline-Ready Mode)', `Welcome back, ${localMatch.name}`, 'success');
      } else {
        if (!password || password.length < 4) {
          throw new Error('Please enter a valid password (min 4 chars) or use 1-Click Demo Mode.');
        }
        const created: UserProfile = {
          uid: generateId('user'),
          name: normalized.split('@')[0].replace(/[._]/g, ' '),
          email: normalized,
          role: normalized.includes('admin') ? 'admin' : normalized.includes('fac') ? 'faculty' : 'student',
          rollNumber: normalized.split('@')[0].toUpperCase(),
          department: 'CSE',
          preferredTheme: theme,
          emailVerified: true,
          createdAt: new Date().toISOString(),
          demoAccount: true
        };
        setUsers((prev) => [created, ...prev]);
        setCurrentUser(created);
        showToast('Account Signed In', `Welcome, ${created.name}`, 'success');
      }
    },
    [effectiveOnline, showToast, theme, users]
  );

  const loginWithGoogle = useCallback(
    async (rememberMe = true) => {
      if (!isFirebaseConfigured || !effectiveOnline) {
        if (!isFirebaseConfigured) {
          switchDemoRole('student');
          return;
        }
        throw new Error('Internet signal is required for Google Sign-In.');
      }

      const fbUser = await firebaseSignInWithGoogle(rememberMe);
      const remoteProfile = await fetchUserProfileFromFirestore(fbUser.uid);
      const profile: UserProfile = remoteProfile || {
        uid: fbUser.uid,
        name: fbUser.displayName || (fbUser.email || 'SICET Student').split('@')[0],
        email: (fbUser.email || '').toLowerCase(),
        role: 'student',
        rollNumber: (fbUser.email || 'SICET').split('@')[0].toUpperCase(),
        department: 'CSE',
        preferredTheme: theme,
        emailVerified: fbUser.emailVerified,
        createdAt: new Date().toISOString()
      };
      if (!remoteProfile) {
        await upsertUserProfileInFirestore(profile).catch(() => {});
      }
      setCurrentUser(profile);
      setUsers((prev) => {
        const exists = prev.some((u) => u.uid === profile.uid);
        return exists ? prev.map((u) => (u.uid === profile.uid ? profile : u)) : [profile, ...prev];
      });
      showToast('Signed in with Google', `Welcome, ${profile.name}`, 'success');
    },
    [effectiveOnline, showToast, switchDemoRole, theme]
  );

  const registerAccount = useCallback(
    async (input: {
      name: string;
      email: string;
      password: string;
      rollNumber: string;
      department: string;
      role: UserRole;
    }) => {
      const normalized = input.email.trim().toLowerCase();
      let uid = generateId('sicet');
      let emailVerified = false;

      if (isFirebaseConfigured && effectiveOnline) {
        const fbUser = await firebaseRegister(normalized, input.password, input.name);
        uid = fbUser.uid;
        emailVerified = fbUser.emailVerified;
      }

      const newUser: UserProfile = {
        uid,
        name: input.name.trim(),
        email: normalized,
        role: isFirebaseConfigured ? 'student' : input.role,
        rollNumber: input.rollNumber.trim().toUpperCase(),
        department: input.department,
        preferredTheme: theme,
        emailVerified,
        createdAt: new Date().toISOString(),
        demoAccount: !isFirebaseConfigured
      };

      setUsers((prev) => [newUser, ...prev]);
      setCurrentUser(newUser);
      if (isFirebaseConfigured && effectiveOnline) {
        upsertUserProfileInFirestore(newUser).catch(() => {});
      }
      showToast(
        'SICET Account Created',
        emailVerified
          ? 'Profile active!'
          : 'Verification link prepared — check banner to verify email.',
        'success'
      );
    },
    [effectiveOnline, showToast, theme]
  );

  const sendPasswordReset = useCallback(
    async (email: string) => {
      if (isFirebaseConfigured && effectiveOnline) {
        await firebaseSendReset(email.trim());
      }
      showToast(
        'Password Reset Sent',
        `Recovery instructions prepared for ${email.trim()}.`,
        'success'
      );
    },
    [effectiveOnline, showToast]
  );

  const resendVerificationEmail = useCallback(async () => {
    if (isFirebaseConfigured && effectiveOnline) {
      await firebaseResendVerification();
    }
    showToast('Verification Email Sent', 'Check your SICET inbox and spam folder.', 'success');
  }, [effectiveOnline, showToast]);

  const refreshVerificationStatus = useCallback(async () => {
    if (!isFirebaseConfigured || !currentUser) return;
    const refreshed = await reloadCurrentFirebaseUser();
    if (refreshed?.emailVerified) {
      const updated = { ...currentUser, emailVerified: true };
      setCurrentUser(updated);
      setUsers((prev) => prev.map((u) => (u.uid === updated.uid ? updated : u)));
      await upsertUserProfileInFirestore(updated).catch(() => {});
      showToast('Email Verified', 'Your SICET campus account is now verified.', 'success');
    } else {
      showToast('Not Yet Verified', 'Click the link in your inbox, then refresh again.', 'warning');
    }
  }, [currentUser, showToast]);

  const markDemoEmailVerified = useCallback(() => {
    if (!currentUser || isFirebaseConfigured) return;
    const updated = { ...currentUser, emailVerified: true };
    setCurrentUser(updated);
    setUsers((prev) => prev.map((u) => (u.uid === updated.uid ? updated : u)));
    showToast('Email Verified', 'Your SICET campus account is now fully verified.', 'success');
  }, [currentUser, showToast]);

  const logout = useCallback(async () => {
    if (isFirebaseConfigured) {
      await firebaseSignOut().catch(() => {});
    }
    setCurrentUser(null);
    showToast('Signed Out', 'You have signed out of SICET Find.', 'info');
  }, [showToast]);

  const createItemReport = useCallback(
    async (input: CreateItemInput): Promise<ItemReport> => {
      if (isFirebaseConfigured && !currentUser) {
        showToast('Sign In Required', 'Please sign in with your SICET account to submit a report.', 'warning');
        throw new Error('Please sign in with your SICET account to submit a report.');
      }
      const nowIso = new Date().toISOString();
      const isOnlineNow = navigator.onLine && !isJammerSimulated;
      const reporter = currentUser || DEMO_USERS[0];
      const isIdCard = input.category === 'ID Cards';

      const newItem: ItemReport = {
        id: generateId('item'),
        type: input.type,
        title: input.title.trim(),
        category: input.category,
        description: input.description.trim(),
        campusZone: input.campusZone,
        locationDetail: input.locationDetail?.trim() || undefined,
        dateOccurred: input.dateOccurred || nowIso,
        createdAt: nowIso,
        updatedAt: nowIso,
        status: input.type === 'lost' ? 'lost' : 'found',
        // Found items publish immediately to campus feed while entering Admin Moderation queue
        moderationStatus: input.type === 'found' ? 'pending_review' : 'approved',
        urgent: Boolean(input.urgent || isIdCard),
        anonymous: Boolean(input.anonymous),
        reporterId: reporter.uid,
        reporterName: input.anonymous ? 'Anonymous Finder' : reporter.name,
        reporterRollNumber: input.anonymous ? undefined : reporter.rollNumber,
        reporterDepartment: input.anonymous ? 'SICET Campus' : reporter.department,
        extractedRollNumber: input.extractedRollNumber?.trim().toUpperCase() || undefined,
        extractedName: input.extractedName?.trim() || undefined,
        privacySensitive: isIdCard,
        photoDataUrl: input.photoDataUrl,
        verificationQuestion: input.verificationQuestion?.trim() || undefined,
        verificationHint: input.verificationHint?.trim() || undefined,
        syncState: isOnlineNow ? 'synced' : 'pending_sync'
      };

      const nextItems = [newItem, ...items];
      setItems(nextItems);

      // Run weighted smart matching immediately for instant feedback
      const topMatches = findTopMatchesForItem(newItem, items, 45, 2);
      if (topMatches.length > 0) {
        const best = topMatches[0];
        setNotifications((prev) => [
          {
            id: generateId('notif'),
            userId: reporter.uid,
            title: `${best.score}% Smart Match Detected!`,
            message: `"${newItem.title}" matches "${best.candidateItem.title}" (${best.candidateItem.campusZone}).`,
            type: 'match',
            relatedItemId: best.candidateItem.id,
            read: false,
            createdAt: nowIso
          },
          ...prev
        ]);
      }

      // Auto-notify matched student if a Found College ID Card matches their Roll Number
      if (newItem.type === 'found' && newItem.category === 'ID Cards' && newItem.extractedRollNumber) {
        const matchedOwner = users.find(
          (u) =>
            u.rollNumber.trim().toUpperCase() === newItem.extractedRollNumber?.trim().toUpperCase() &&
            u.uid !== reporter.uid
        );
        if (matchedOwner) {
          setNotifications((prev) => [
            {
              id: generateId('notif'),
              userId: matchedOwner.uid,
              title: `College ID Card Alert (${newItem.extractedRollNumber})`,
              message: `Your SICET ID Card was reported Found at ${newItem.campusZone}. Open to claim via 4-digit OTP.`,
              type: 'match',
              relatedItemId: newItem.id,
              read: false,
              createdAt: nowIso
            },
            ...prev
          ]);
        }
      }

      if (!isOnlineNow) {
        await enqueueAction({
          actionType: 'create_item',
          payload: newItem as unknown as Record<string, unknown>,
          label: `${input.type === 'lost' ? 'Lost' : 'Found'} Report: ${newItem.title}`
        });
        showToast(
          'Saved Offline — Will auto-sync when signal returns',
          'Displayed immediately in your campus feed via Optimistic UI.',
          'warning'
        );
      } else {
        if (isFirebaseConfigured) {
          upsertItemInFirestore(newItem)
            .then(() => syncFeedSummaryToFirestore(nextItems))
            .catch(() => {});
        }
        showToast(
          input.type === 'found' ? 'Found Item Published Live!' : 'Lost Report Published!',
          input.type === 'found'
            ? 'Live on campus feed immediately and queued for Admin verification.'
            : 'Smart Matching Engine is scanning Found reports across SICET.',
          'success'
        );
      }

      return newItem;
    },
    [currentUser, enqueueAction, isJammerSimulated, items, showToast, users]
  );

  const submitClaim = useCallback(
    async (input: SubmitClaimInput): Promise<ClaimRecord> => {
      if (isFirebaseConfigured && !currentUser) {
        showToast('Sign In Required', 'Please sign in with your SICET account to claim an item.', 'warning');
        throw new Error('Please sign in with your SICET account to claim an item.');
      }
      const nowIso = new Date().toISOString();
      const isOnlineNow = navigator.onLine && !isJammerSimulated;
      const claimant = currentUser || DEMO_USERS[0];
      const otp = generateOtp4();

      const newClaim: ClaimRecord = {
        id: generateId('claim'),
        itemId: input.item.id,
        itemTitle: input.item.title,
        itemType: input.item.type,
        itemCategory: input.item.category,
        campusZone: input.item.campusZone,
        matchedCounterpartId: input.matchedCounterpartId,
        claimantId: claimant.uid,
        claimantName: claimant.name,
        claimantRollNumber: claimant.rollNumber,
        claimantDepartment: claimant.department,
        finderId: input.item.reporterId,
        finderName: input.item.reporterName,
        verificationAnswer: input.verificationAnswer.trim(),
        additionalNotes: input.additionalNotes?.trim() || undefined,
        status: 'pending',
        handoverOtp: otp,
        createdAt: nowIso,
        updatedAt: nowIso,
        syncState: isOnlineNow ? 'synced' : 'pending_sync'
      };

      const updatedItem: ItemReport = {
        ...input.item,
        status: input.item.status === 'recovered' ? 'recovered' : 'claimed',
        updatedAt: nowIso,
        syncState: isOnlineNow ? 'synced' : 'pending_sync'
      };

      setClaims((prev) => [newClaim, ...prev]);
      setItems((prev) => prev.map((it) => (it.id === input.item.id ? updatedItem : it)));

      setNotifications((prev) => [
        {
          id: generateId('notif'),
          userId: input.item.reporterId,
          title: 'New Ownership Claim Submitted',
          message: `${claimant.name} (${claimant.rollNumber}) answered your verification question for "${input.item.title}".`,
          type: 'claim',
          relatedItemId: input.item.id,
          read: false,
          createdAt: nowIso
        },
        ...prev
      ]);

      if (!isOnlineNow) {
        await enqueueAction({
          actionType: 'submit_claim',
          payload: { claim: newClaim, item: updatedItem },
          label: `Ownership Claim: ${input.item.title}`
        });
        showToast(
          'Saved Offline — Will auto-sync when signal returns',
          'Claim queued safely in Pending Sync Outbox.',
          'warning'
        );
      } else {
        if (isFirebaseConfigured) {
          upsertClaimInFirestore(newClaim).catch(() => {});
          updateItemStatusInFirestore(input.item.id, updatedItem.status, nowIso).catch(() => {});
        }
        showToast(
          'Ownership Claim Submitted',
          'Finder & Admin Desk notified. Your 4-digit OTP activates upon approval.',
          'success'
        );
      }

      return newClaim;
    },
    [currentUser, enqueueAction, isJammerSimulated, showToast]
  );

  const updateClaimStatus = useCallback(
    async (claimId: string, status: 'approved' | 'rejected') => {
      const nowIso = new Date().toISOString();
      const target = claims.find((c) => c.id === claimId);
      if (!target) return;

      const isOnlineNow = navigator.onLine && !isJammerSimulated;
      const updatedClaim: ClaimRecord = {
        ...target,
        status,
        updatedAt: nowIso,
        syncState: isOnlineNow ? 'synced' : 'pending_sync'
      };

      setClaims((prev) => prev.map((c) => (c.id === claimId ? updatedClaim : c)));

      if (status === 'rejected') {
        const parentItem = items.find((it) => it.id === target.itemId);
        if (parentItem && parentItem.status === 'claimed') {
          const revertedItem: ItemReport = {
            ...parentItem,
            status: parentItem.type,
            updatedAt: nowIso
          };
          setItems((prev) => prev.map((it) => (it.id === parentItem.id ? revertedItem : it)));
        }
      }

      setNotifications((prev) => [
        {
          id: generateId('notif'),
          userId: target.claimantId,
          title: status === 'approved' ? 'Claim Approved! 4-Digit Handover OTP Ready' : 'Claim Declined',
          message:
            status === 'approved'
              ? `Your 4-digit Handover OTP for "${target.itemTitle}" is ${target.handoverOtp}. Show it during in-person pickup.`
              : `Your verification claim for "${target.itemTitle}" was declined. Check details and retry if needed.`,
          type: 'otp',
          relatedItemId: target.itemId,
          read: false,
          createdAt: nowIso
        },
        ...prev
      ]);

      await appendAdminLog(
        status === 'approved' ? 'APPROVED_CLAIM' : 'REJECTED_CLAIM',
        'claim',
        claimId,
        `${status.toUpperCase()} claim by ${target.claimantName} (${target.claimantRollNumber}) for "${target.itemTitle}".`
      );

      if (!isOnlineNow) {
        await enqueueAction({
          actionType: 'update_claim_status',
          payload: { claim: updatedClaim },
          label: `Claim ${status}: ${target.itemTitle}`
        });
        showToast('Saved Offline — Will auto-sync when signal returns', undefined, 'warning');
      } else {
        if (isFirebaseConfigured) {
          upsertClaimInFirestore(updatedClaim).catch(() => {});
        }
        showToast(
          status === 'approved' ? 'Claim Approved & OTP Issued' : 'Claim Rejected',
          status === 'approved'
            ? `Handover OTP ${target.handoverOtp} unlocked for ${target.claimantName}.`
            : undefined,
          status === 'approved' ? 'success' : 'info'
        );
      }
    },
    [appendAdminLog, claims, enqueueAction, isJammerSimulated, items, showToast]
  );

  const verifyHandoverOtp = useCallback(
    async (claimId: string, enteredOtp: string): Promise<boolean> => {
      const target = claims.find((c) => c.id === claimId);
      if (!target) return false;
      if (target.handoverOtp.trim() !== enteredOtp.trim()) {
        showToast('Invalid 4-Digit OTP', 'Ask the true owner to read the 4-digit OTP from their dashboard.', 'error');
        return false;
      }

      const nowIso = new Date().toISOString();
      const isOnlineNow = navigator.onLine && !isJammerSimulated;
      const recoveredClaim: ClaimRecord = {
        ...target,
        status: 'recovered',
        otpVerifiedAt: nowIso,
        updatedAt: nowIso,
        syncState: isOnlineNow ? 'synced' : 'pending_sync'
      };

      setClaims((prev) => prev.map((c) => (c.id === claimId ? recoveredClaim : c)));

      let recoveredItemSnapshot: ItemReport | undefined;
      setItems((prev) =>
        prev.map((it) => {
          if (it.id === target.itemId || (target.matchedCounterpartId && it.id === target.matchedCounterpartId)) {
            const updated: ItemReport = {
              ...it,
              status: 'recovered',
              recoveredAt: nowIso,
              recoveredClaimId: target.id,
              updatedAt: nowIso,
              syncState: isOnlineNow ? 'synced' : 'pending_sync'
            };
            if (it.id === target.itemId) recoveredItemSnapshot = updated;
            return updated;
          }
          return it;
        })
      );

      setNotifications((prev) => [
        {
          id: generateId('notif'),
          userId: target.claimantId,
          title: 'Item Recovered Successfully!',
          message: `4-digit OTP verified at ${target.campusZone}. "${target.itemTitle}" is now marked Recovered.`,
          type: 'recovery',
          relatedItemId: target.itemId,
          read: false,
          createdAt: nowIso
        },
        ...prev
      ]);

      await appendAdminLog(
        'OTP_RECOVERY_CONFIRMED',
        'claim',
        claimId,
        `4-digit Handover OTP verified for "${target.itemTitle}". Reunited with ${target.claimantName}.`
      );

      if (!isOnlineNow) {
        await enqueueAction({
          actionType: 'verify_otp_recovery',
          payload: { claim: recoveredClaim, item: recoveredItemSnapshot },
          label: `OTP Recovery: ${target.itemTitle}`
        });
        showToast('Recovery Saved Offline', 'OTP confirmed locally — will auto-sync when signal returns.', 'warning');
      } else {
        if (isFirebaseConfigured) {
          upsertClaimInFirestore(recoveredClaim).catch(() => {});
          if (recoveredItemSnapshot) upsertItemInFirestore(recoveredItemSnapshot).catch(() => {});
        }
        showToast('Handover Confirmed & Item Recovered!', 'Recovery timeline completed at SICET.', 'success');
      }

      return true;
    },
    [appendAdminLog, claims, enqueueAction, isJammerSimulated, showToast]
  );

  const moderateItem = useCallback(
    async (
      itemId: string,
      action: 'approve' | 'flag' | 'feature' | 'toggle_urgent' | 'remove' | 'restore',
      edits?: Partial<Pick<ItemReport, 'title' | 'campusZone' | 'description'>>
    ) => {
      const target = items.find((i) => i.id === itemId);
      if (!target) return;
      const nowIso = new Date().toISOString();

      const updated: ItemReport = {
        ...target,
        ...edits,
        updatedAt: nowIso,
        moderationStatus:
          action === 'approve' || action === 'restore'
            ? 'approved'
            : action === 'flag'
            ? 'flagged'
            : action === 'remove'
            ? 'removed'
            : target.moderationStatus,
        featured: action === 'feature' ? !target.featured : target.featured,
        urgent: action === 'toggle_urgent' ? !target.urgent : target.urgent
      };

      const nextItems = items.map((it) => (it.id === itemId ? updated : it));
      setItems(nextItems);

      await appendAdminLog(
        `MODERATE_${action.toUpperCase()}`,
        'item',
        itemId,
        `Performed "${action}" on "${updated.title}".`
      );

      if (effectiveOnline && isFirebaseConfigured) {
        upsertItemInFirestore(updated)
          .then(() => syncFeedSummaryToFirestore(nextItems))
          .catch(() => {});
      }

      showToast('Moderation Updated', `Action "${action}" applied to "${updated.title}".`, 'success');
    },
    [appendAdminLog, effectiveOnline, items, showToast]
  );

  const updateUserRole = useCallback(
    async (uid: string, role: UserRole) => {
      const target = users.find((u) => u.uid === uid);
      if (!target) return;
      const updated = { ...target, role };
      setUsers((prev) => prev.map((u) => (u.uid === uid ? updated : u)));
      if (currentUser?.uid === uid) {
        setCurrentUser(updated);
      }
      await appendAdminLog(
        'ROLE_UPDATED',
        'user',
        uid,
        `Assigned role "${role}" to ${target.name} (${target.rollNumber}).`
      );
      if (effectiveOnline && isFirebaseConfigured) {
        upsertUserProfileInFirestore(updated).catch(() => {});
      }
      showToast('User Role Updated', `${target.name} is now ${role.toUpperCase()}.`, 'success');
    },
    [appendAdminLog, currentUser?.uid, effectiveOnline, showToast, users]
  );

  const updateProfile = useCallback(
    async (updates: Partial<UserProfile>) => {
      if (!currentUser) return;
      const updated: UserProfile = { ...currentUser, ...updates };
      setCurrentUser(updated);
      setUsers((prev) => prev.map((u) => (u.uid === updated.uid ? updated : u)));
      if (updates.preferredTheme) {
        setThemeState(updates.preferredTheme);
      }

      if (!effectiveOnline) {
        await enqueueAction({
          actionType: 'update_profile',
          payload: updated as unknown as Record<string, unknown>,
          label: `Profile Update: ${updated.name}`
        });
        showToast('Saved Offline — Will auto-sync when signal returns', undefined, 'warning');
      } else {
        if (isFirebaseConfigured) {
          upsertUserProfileInFirestore(updated).catch(() => {});
        }
        showToast('Profile Saved', 'Your SICET profile preferences are updated.', 'success');
      }
    },
    [currentUser, effectiveOnline, enqueueAction, showToast]
  );

  const markNotificationRead = useCallback((id: string) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  }, []);

  const resetDemoWorkspace = useCallback(async () => {
    if (isFirebaseConfigured) {
      setOutbox([]);
      await saveOutbox([]);
      setIsJammerSimulated(false);
      const remoteItems = await fetchFeedSummaryFromFirestore();
      if (remoteItems !== null) setItems(remoteItems);
      showToast('Local Cache Refreshed', 'Outbox cleared and live campus feed synced.', 'success');
      return;
    }
    setUsers(DEMO_USERS);
    setCurrentUser(DEMO_USERS[0]);
    setItems(SEED_ITEMS);
    setClaims(SEED_CLAIMS);
    setNotifications(SEED_NOTIFICATIONS);
    setAdminLogs(SEED_ADMIN_LOGS);
    setOutbox([]);
    await saveOutbox([]);
    setIsJammerSimulated(false);
    showToast('SICET Demo Data Restored', 'All sample items, claims, and logs reset cleanly.', 'success');
  }, [showToast]);

  const triggerPwaInstall = useCallback(async () => {
    if (!installPromptEvent) {
      showToast(
        'Install SICET Find',
        'Use your browser menu -> "Install app" or "Add to Home Screen" for instant offline launch.',
        'info'
      );
      return;
    }
    await installPromptEvent.prompt();
    await installPromptEvent.userChoice;
    setInstallPromptEvent(null);
  }, [installPromptEvent, showToast]);

  const value = useMemo<AppContextValue>(
    () => ({
      isLiveFirebaseMode: isFirebaseConfigured,
      theme,
      toggleTheme,
      setTheme,
      currentUser,
      users,
      items,
      claims,
      notifications,
      adminLogs,
      outbox,
      isBrowserOnline,
      isJammerSimulated,
      effectiveOnline,
      isSyncingOutbox,
      lastSyncedAt,
      globalSearch,
      setGlobalSearch,
      toast,
      dismissToast,
      showToast,
      toggleJammerMode,
      switchDemoRole,
      loginWithEmail,
      loginWithGoogle,
      registerAccount,
      sendPasswordReset,
      resendVerificationEmail,
      refreshVerificationStatus,
      markDemoEmailVerified,
      logout,
      createItemReport,
      submitClaim,
      updateClaimStatus,
      verifyHandoverOtp,
      moderateItem,
      updateUserRole,
      updateProfile,
      markNotificationRead,
      markAllNotificationsRead,
      syncOutboxNow,
      resetDemoWorkspace,
      canInstallPwa: Boolean(installPromptEvent),
      isAppInstalled,
      triggerPwaInstall
    }),
    [
      adminLogs,
      claims,
      createItemReport,
      currentUser,
      dismissToast,
      effectiveOnline,
      globalSearch,
      installPromptEvent,
      isAppInstalled,
      isBrowserOnline,
      isJammerSimulated,
      isSyncingOutbox,
      items,
      lastSyncedAt,
      loginWithEmail,
      loginWithGoogle,
      logout,
      markAllNotificationsRead,
      markDemoEmailVerified,
      markNotificationRead,
      moderateItem,
      notifications,
      outbox,
      registerAccount,
      resendVerificationEmail,
      refreshVerificationStatus,
      resetDemoWorkspace,
      sendPasswordReset,
      setTheme,
      showToast,
      submitClaim,
      switchDemoRole,
      syncOutboxNow,
      theme,
      toast,
      toggleJammerMode,
      toggleTheme,
      triggerPwaInstall,
      updateClaimStatus,
      updateProfile,
      updateUserRole,
      users,
      verifyHandoverOtp
    ]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
