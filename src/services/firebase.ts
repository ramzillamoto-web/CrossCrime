import { initializeApp, getApps, getApp } from 'firebase/app';
import {
  getAuth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
  onAuthStateChanged,
  type User as FirebaseUser,
} from 'firebase/auth';
import {
  getFirestore,
  doc,
  getDoc,
  setDoc,
  onSnapshot,
  getDocFromServer,
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';
import { CareerStats, PlayerProfile } from '../types/game';

// Initialize Firebase App singleton
const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();

// Initialize Auth
export const auth = getAuth(app);

// Initialize Firestore specifying the databaseId from config
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);

// Test connection on boot per Firebase guidelines
async function testConnection() {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.warn('Firebase client is offline or network unavailable.');
    }
  }
}
testConnection();

// Structured Firestore error handling
export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

/**
 * Register a new player with Email, Username (Callsign), and Password.
 * Saves the initial profile to Firestore /users/{userId}.
 */
export async function registerPlayer(
  email: string,
  username: string,
  password: string,
  currentLocalData?: { caseStreak?: number; careerStats?: CareerStats }
): Promise<PlayerProfile> {
  const userCredential = await createUserWithEmailAndPassword(auth, email.trim(), password);
  const user = userCredential.user;

  // Update display name
  try {
    await updateProfile(user, { displayName: username.trim() });
  } catch (profileErr) {
    console.warn('Failed to update auth display name:', profileErr);
  }

  const cleanUsername = username.trim();
  const initialProfile: PlayerProfile = {
    userId: user.uid,
    username: cleanUsername,
    email: user.email || email.trim(),
    caseStreak: currentLocalData?.caseStreak ?? 0,
    careerStats: currentLocalData?.careerStats ?? {
      xp: 250,
      casesSolved: 1,
      wordsSecured: 11,
      bonusWordsFound: 1,
      rushWins: 0,
      dailyStreak: 1,
      badges: {
        bloodhound: false,
        hawk_eye: false,
        golden_sleuth: false,
        rush_survivor: false,
        syndicate_hunter: false,
        daily_blotter: false,
      },
    },
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  const userDocPath = `users/${user.uid}`;
  try {
    await setDoc(doc(db, 'users', user.uid), initialProfile);
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, userDocPath);
  }

  return initialProfile;
}

/**
 * Sign in an existing player with email and password.
 * Retrieves their saved career progress from Firestore.
 */
export async function loginPlayer(email: string, password: string): Promise<PlayerProfile> {
  const userCredential = await signInWithEmailAndPassword(auth, email.trim(), password);
  const user = userCredential.user;

  const userDocPath = `users/${user.uid}`;
  let snap;
  try {
    snap = await getDoc(doc(db, 'users', user.uid));
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, userDocPath);
  }

  if (snap.exists()) {
    return snap.data() as PlayerProfile;
  }

  // If document doesn't exist yet, bootstrap one
  const fallbackProfile: PlayerProfile = {
    userId: user.uid,
    username: user.displayName || email.split('@')[0] || 'Detective',
    email: user.email || email.trim(),
    caseStreak: 0,
    careerStats: {
      xp: 250,
      casesSolved: 1,
      wordsSecured: 11,
      bonusWordsFound: 1,
      rushWins: 0,
      dailyStreak: 1,
      badges: {
        bloodhound: false,
        hawk_eye: false,
        golden_sleuth: false,
        rush_survivor: false,
        syndicate_hunter: false,
        daily_blotter: false,
      },
    },
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  try {
    await setDoc(doc(db, 'users', user.uid), fallbackProfile);
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, userDocPath);
  }

  return fallbackProfile;
}

/**
 * Sign out current player.
 */
export async function logoutPlayer(): Promise<void> {
  await signOut(auth);
}

/**
 * Save / sync game progress to Firestore.
 */
export async function savePlayerProgress(
  userId: string,
  data: {
    caseStreak?: number;
    careerStats?: CareerStats;
    username?: string;
  }
): Promise<void> {
  if (!userId) return;
  const userDocPath = `users/${userId}`;
  try {
    const updatePayload: Record<string, unknown> = {
      updatedAt: new Date().toISOString(),
    };
    if (typeof data.caseStreak === 'number') {
      updatePayload.caseStreak = data.caseStreak;
    }
    if (data.careerStats) {
      updatePayload.careerStats = data.careerStats;
    }
    if (data.username) {
      updatePayload.username = data.username;
    }

    await setDoc(doc(db, 'users', userId), updatePayload, { merge: true });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, userDocPath);
  }
}

/**
 * Subscribe to realtime updates for the player's profile in Firestore.
 */
export function subscribeToPlayerProfile(
  userId: string,
  onUpdate: (profile: PlayerProfile) => void,
  onError?: (error: unknown) => void
): () => void {
  const userDocPath = `users/${userId}`;
  const unsubscribe = onSnapshot(
    doc(db, 'users', userId),
    (snap) => {
      if (snap.exists()) {
        onUpdate(snap.data() as PlayerProfile);
      }
    },
    (err) => {
      onError?.(err);
      handleFirestoreError(err, OperationType.GET, userDocPath);
    }
  );
  return unsubscribe;
}

/**
 * Subscribe to Firebase Auth state changes.
 */
export function subscribeToAuth(callback: (user: FirebaseUser | null) => void): () => void {
  return onAuthStateChanged(auth, callback);
}
