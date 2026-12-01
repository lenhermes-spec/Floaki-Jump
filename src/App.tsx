/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useCallback } from 'react';
import { GameCanvas } from './components/GameCanvas';
import { Leaderboard } from './components/Leaderboard';
import { LeaderboardEntry, PlayerProfile } from './types/game';
import {
  auth,
  onAuthStateChanged,
  signInWithGoogle,
  signOut,
  fetchPlayerProfile,
  savePlayerProfile,
  submitLeaderboardScore,
  subscribeLeaderboard,
  type User,
} from './firebase';

export default function App() {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [isAuthReady, setIsAuthReady] = useState<boolean>(false);

  const [playerProfile, setPlayerProfile] = useState<PlayerProfile>({
    email: '',
    name: '',
    username: '',
    acceptedTerms: false,
  });
  const [isProfileConfirmed, setIsProfileConfirmed] = useState<boolean>(false);
  const [isSavingProfile, setIsSavingProfile] = useState<boolean>(false);
  const [profileError, setProfileError] = useState<string | null>(null);

  const [leaderboardEntries, setLeaderboardEntries] = useState<LeaderboardEntry[]>([]);
  const [isLeaderboardLoading, setIsLeaderboardLoading] = useState<boolean>(true);
  const [leaderboardError, setLeaderboardError] = useState<string | null>(null);
  const [leaderboardSyncStatus, setLeaderboardSyncStatus] = useState<
    'saving' | 'saved' | 'new_best' | 'error' | null
  >(null);

  // Listen to Firebase Auth state and load player's saved private profile
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setCurrentUser(user);
      setIsAuthReady(true);

      if (user) {
        try {
          const saved = await fetchPlayerProfile(user.uid);
          if (saved) {
            setPlayerProfile(saved);
          } else {
            setPlayerProfile((prev) => ({
              email: prev.email || user.email || '',
              name: prev.name || user.displayName || '',
              username: prev.username || '',
              acceptedTerms: prev.acceptedTerms,
            }));
          }
        } catch {
          setPlayerProfile((prev) => ({
            email: prev.email || user.email || '',
            name: prev.name || user.displayName || '',
            username: prev.username || '',
            acceptedTerms: prev.acceptedTerms,
          }));
        }
      } else {
        setLeaderboardEntries([]);
        setIsLeaderboardLoading(false);
      }
    });

    return () => unsubscribe();
  }, []);

  // Subscribe to live Firestore leaderboard ONLY when auth is ready and user is authenticated
  useEffect(() => {
    if (!isAuthReady || !currentUser) {
      return;
    }

    setIsLeaderboardLoading(true);
    setLeaderboardError(null);

    const unsubscribe = subscribeLeaderboard(
      (entries) => {
        setLeaderboardEntries(entries);
        setIsLeaderboardLoading(false);
      },
      (err) => {
        setLeaderboardError(err.message);
        setIsLeaderboardLoading(false);
      }
    );

    return () => unsubscribe();
  }, [isAuthReady, currentUser]);

  const handleSubmitProfile = useCallback(
    async (profile: PlayerProfile) => {
      setIsSavingProfile(true);
      setProfileError(null);
      try {
        let user = currentUser;
        if (!user) {
          user = await signInWithGoogle();
        }
        const saved = await savePlayerProfile(user.uid, profile);
        setPlayerProfile(saved);
        setIsProfileConfirmed(true);
      } catch (error) {
        const message =
          error instanceof Error
            ? error.message
            : 'Anmeldung oder Speichern fehlgeschlagen.';
        setProfileError(message);
      } finally {
        setIsSavingProfile(false);
      }
    },
    [currentUser]
  );

  const handleSignOut = useCallback(async () => {
    await signOut(auth);
    setIsProfileConfirmed(false);
    setPlayerProfile({ email: '', name: '', username: '', acceptedTerms: false });
    setLeaderboardEntries([]);
  }, []);

  const handleRoundComplete = useCallback(
    async (score: number, altitudeMeters: number) => {
      if (!currentUser || !playerProfile.username || score <= 0) {
        setLeaderboardSyncStatus(null);
        return;
      }
      setLeaderboardSyncStatus('saving');
      try {
        const result = await submitLeaderboardScore(
          currentUser.uid,
          playerProfile.username,
          score,
          altitudeMeters
        );
        setLeaderboardSyncStatus(result.isNewPersonalBest ? 'new_best' : 'saved');
      } catch {
        setLeaderboardSyncStatus('error');
      }
    },
    [currentUser, playerProfile.username]
  );

  return (
    <div className="min-h-screen bg-[#050b14] text-slate-100 flex items-center justify-center p-4 sm:p-6 selection:bg-emerald-500 selection:text-slate-950 font-sans">
      <main className="w-full max-w-4xl flex flex-col lg:flex-row items-center lg:items-start justify-center gap-6 lg:gap-8">
        <div className="w-full max-w-[480px] flex justify-center shrink-0">
          <GameCanvas
            playerProfile={playerProfile}
            isProfileConfirmed={isProfileConfirmed && playerProfile.acceptedTerms}
            isSignedIn={Boolean(currentUser)}
            isSavingProfile={isSavingProfile}
            profileError={profileError}
            leaderboardSyncStatus={leaderboardSyncStatus}
            onSubmitProfile={handleSubmitProfile}
            onEditProfile={() => setIsProfileConfirmed(false)}
            onSignOut={handleSignOut}
            onRoundComplete={handleRoundComplete}
          />
        </div>

        <Leaderboard
          entries={leaderboardEntries}
          currentUserId={currentUser?.uid ?? null}
          isAuthReady={isAuthReady}
          isLoading={isLeaderboardLoading}
          error={leaderboardError}
        />
      </main>
    </div>
  );
}
