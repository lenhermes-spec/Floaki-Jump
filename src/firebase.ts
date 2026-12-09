/**
 * Floaki Jump - Firebase SDK Initialization, Auth, and Firestore Services
 */

import { initializeApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
  onAuthStateChanged,
  User,
} from 'firebase/auth';
import {
  getFirestore,
  doc,
  getDoc,
  getDocFromServer,
  setDoc,
  updateDoc,
  collection,
  query,
  where,
  limit,
  onSnapshot,
  serverTimestamp,
  Unsubscribe,
} from 'firebase/firestore';
import firebaseConfig from '../firebase-applet-config.json';
import { LeaderboardEntry, PlayerProfile } from './types/game';

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();

// Validation constants synchronized with firebase-blueprint.json & firestore.rules
export const PROFILE_LIMITS = {
  EMAIL_MIN: 3,
  EMAIL_MAX: 120,
  EMAIL_REGEX: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  NAME_MIN: 1,
  NAME_MAX: 80,
  USERNAME_MIN: 2,
  USERNAME_MAX: 24,
  USERNAME_REGEX: /^[a-zA-Z0-9_\-. ]+$/,
  SCORE_MAX: 100000000,
  ALTITUDE_MAX: 10000000,
};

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

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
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

async function testConnection() {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}

testConnection();

export { onAuthStateChanged, signOut, type User };

export async function signInWithGoogle(): Promise<User> {
  const result = await signInWithPopup(auth, googleProvider);
  return result.user;
}

export function generateRandomUsername(): string {
  const adjectives = [
    'Cyber',
    'Frost',
    'Neon',
    'Turbo',
    'Polar',
    'Pixel',
    'Stern',
    'Laser',
    'Winter',
    'Blitz',
    'Chrom',
    'Nord',
    'Astro',
    'Komet',
    'Schnee',
    'Glanz',
  ];
  const nouns = [
    'Floaki',
    'Einhorn',
    'Falke',
    'Fuchs',
    'Rentier',
    'Wichtel',
    'Drache',
    'Luchs',
    'Pinguin',
    'Pilot',
    'Gleiter',
    'Sprung',
    'Titan',
    'Ritter',
    'Stern',
    'Funken',
  ];

  const getRandInt = (max: number): number => {
    if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
      const buf = new Uint32Array(1);
      crypto.getRandomValues(buf);
      return buf[0] % max;
    }
    return Math.floor(Math.random() * max);
  };

  const adj = adjectives[getRandInt(adjectives.length)];
  const noun = nouns[getRandInt(nouns.length)];
  const num = 100 + getRandInt(9000);
  return `${adj}${noun}${num}`.slice(0, PROFILE_LIMITS.USERNAME_MAX);
}

export function validateProfileInput(input: PlayerProfile): string | null {
  const email = input.email.trim();
  const name = input.name.trim();
  const username = input.username.trim();

  if (
    email.length < PROFILE_LIMITS.EMAIL_MIN ||
    email.length > PROFILE_LIMITS.EMAIL_MAX ||
    !PROFILE_LIMITS.EMAIL_REGEX.test(email)
  ) {
    return 'Bitte gib eine gültige E-Mail-Adresse ein.';
  }

  if (name.length < PROFILE_LIMITS.NAME_MIN || name.length > PROFILE_LIMITS.NAME_MAX) {
    return 'Bitte gib deinen Namen ein (max. 80 Zeichen).';
  }

  if (
    username.length < PROFILE_LIMITS.USERNAME_MIN ||
    username.length > PROFILE_LIMITS.USERNAME_MAX ||
    !PROFILE_LIMITS.USERNAME_REGEX.test(username)
  ) {
    return 'Der Username muss 2–24 Zeichen lang sein (Buchstaben, Zahlen, _, -, . oder Leerzeichen).';
  }

  if (!input.acceptedTerms) {
    return 'Bitte akzeptiere die Teilnahmebedingungen und Datenschutzhinweise, um spielen zu dürfen.';
  }

  return null;
}

export async function fetchPlayerProfile(uid: string): Promise<PlayerProfile | null> {
  const path = `users/${uid}/private/profile`;
  try {
    const snap = await getDoc(doc(db, 'users', uid, 'private', 'profile'));
    if (!snap.exists()) {
      return null;
    }
    const data = snap.data();
    return {
      email: String(data.email ?? ''),
      name: String(data.name ?? ''),
      username: String(data.username ?? ''),
      acceptedTerms: data.acceptedTerms === true,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function savePlayerProfile(
  uid: string,
  profile: PlayerProfile
): Promise<PlayerProfile> {
  const cleanEmail = profile.email.trim().slice(0, PROFILE_LIMITS.EMAIL_MAX);
  const cleanName = profile.name.trim().slice(0, PROFILE_LIMITS.NAME_MAX);
  const cleanUsername = profile.username.trim().slice(0, PROFILE_LIMITS.USERNAME_MAX);

  const validationError = validateProfileInput({
    email: cleanEmail,
    name: cleanName,
    username: cleanUsername,
    acceptedTerms: profile.acceptedTerms,
  });
  if (validationError) {
    throw new Error(validationError);
  }

  const profilePath = `users/${uid}/private/profile`;
  const profileRef = doc(db, 'users', uid, 'private', 'profile');

  try {
    const existingSnap = await getDoc(profileRef);
    if (existingSnap.exists()) {
      await updateDoc(profileRef, {
        email: cleanEmail,
        name: cleanName,
        username: cleanUsername,
        acceptedTerms: true,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(profileRef, {
        uid,
        email: cleanEmail,
        name: cleanName,
        username: cleanUsername,
        acceptedTerms: true,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, profilePath);
  }

  // Keep existing leaderboard username synchronized if an entry already exists
  const leaderboardPath = `leaderboard/${uid}`;
  const leaderboardRef = doc(db, 'leaderboard', uid);
  try {
    const lbSnap = await getDoc(leaderboardRef);
    if (lbSnap.exists()) {
      const existingData = lbSnap.data();
      if (existingData.username !== cleanUsername) {
        await updateDoc(leaderboardRef, {
          username: cleanUsername,
          updatedAt: serverTimestamp(),
        });
      }
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, leaderboardPath);
  }

  return {
    email: cleanEmail,
    name: cleanName,
    username: cleanUsername,
    acceptedTerms: true,
  };
}

export async function submitLeaderboardScore(
  uid: string,
  username: string,
  score: number,
  altitudeMeters: number
): Promise<{ isNewPersonalBest: boolean }> {
  const cleanUsername = username.trim().slice(0, PROFILE_LIMITS.USERNAME_MAX);
  const safeScore = Math.max(0, Math.min(PROFILE_LIMITS.SCORE_MAX, Math.round(score)));
  const safeAltitude = Math.max(0, Math.min(PROFILE_LIMITS.ALTITUDE_MAX, Math.round(altitudeMeters)));

  if (!cleanUsername || (safeScore <= 0 && safeAltitude <= 0)) {
    return { isNewPersonalBest: false };
  }

  const path = `leaderboard/${uid}`;
  const ref = doc(db, 'leaderboard', uid);

  try {
    const existingSnap = await getDoc(ref);
    if (!existingSnap.exists()) {
      await setDoc(ref, {
        uid,
        username: cleanUsername,
        score: safeScore,
        altitudeMeters: safeAltitude,
        isPublic: true,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      return { isNewPersonalBest: safeAltitude > 0 };
    }

    const existingData = existingSnap.data();
    const prevScore = typeof existingData.score === 'number' ? existingData.score : 0;
    const prevAlt = typeof existingData.altitudeMeters === 'number' ? existingData.altitudeMeters : 0;
    const nextScore = Math.max(safeScore, prevScore);
    const nextAlt = Math.max(safeAltitude, prevAlt);

    if (nextAlt > prevAlt || nextScore > prevScore) {
      await updateDoc(ref, {
        username: cleanUsername,
        score: nextScore,
        altitudeMeters: nextAlt,
        updatedAt: serverTimestamp(),
      });
      return { isNewPersonalBest: nextAlt > prevAlt };
    }

    if (existingData.username !== cleanUsername) {
      await updateDoc(ref, {
        username: cleanUsername,
        updatedAt: serverTimestamp(),
      });
    }

    return { isNewPersonalBest: false };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export function subscribeLeaderboard(
  onData: (entries: LeaderboardEntry[]) => void,
  onError: (err: Error) => void
): Unsubscribe {
  const path = 'leaderboard';
  const q = query(
    collection(db, path),
    where('isPublic', '==', true),
    limit(100)
  );

  return onSnapshot(
    q,
    (snapshot) => {
      const entries: LeaderboardEntry[] = snapshot.docs
        .map((docSnap) => {
          const data = docSnap.data();
          return {
            id: docSnap.id,
            uid: String(data.uid ?? docSnap.id),
            username: String(data.username ?? 'Spieler'),
            score: typeof data.score === 'number' ? data.score : 0,
            altitudeMeters: typeof data.altitudeMeters === 'number' ? data.altitudeMeters : 0,
          };
        })
        .sort((a, b) => b.altitudeMeters - a.altitudeMeters || b.score - a.score)
        .slice(0, 25);
      onData(entries);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        onError(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    }
  );
}
