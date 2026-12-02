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
  fetchPlayerProfile,
  savePlayerProfile,
  submitLeaderboardScore,
  subscribeLeaderboard,
  type User,
} from './firebase';

const USERNAME_STORAGE_KEY = 'floaki_username';

export default function App() {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [isAuthReady, setIsAuthReady] = useState<boolean>(false);

  const [playerProfile, setPlayerProfile] = useState<PlayerProfile>(() => ({
    email: '',
    name: '',
    username: localStorage.getItem(USERNAME_STORAGE_KEY) || '',
    acceptedTerms: false,
  }));
  const [hasUsername, setHasUsername] = useState<boolean>(false);
  const [isSavingSweepstakes, setIsSavingSweepstakes] = useState<boolean>(false);
  const [sweepstakesError, setSweepstakesError] = useState<string | null>(null);

  const [bestLocalRun, setBestLocalRun] = useState<{ score: number; altitudeMeters: number }>({
    score: 0,
    altitudeMeters: 0,
  });

  const [leaderboardEntries, setLeaderboardEntries] = useState<LeaderboardEntry[]>([]);
  const [isLeaderboardLoading, setIsLeaderboardLoading] = useState<boolean>(true);
  const [leaderboardError, setLeaderboardError] = useState<string | null>(null);
  const [leaderboardSyncStatus, setLeaderboardSyncStatus] = useState<
    'saving' | 'saved' | 'new_best' | 'error' | null
  >(null);

  // Listen to Firebase Auth state and load player's saved private profile if available
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setCurrentUser(user);
      setIsAuthReady(true);

      if (user) {
        try {
          const saved = await fetchPlayerProfile(user.uid);
          if (saved) {
            setPlayerProfile((prev) => ({
              email: saved.email,
              name: saved.name,
              username: prev.username || saved.username,
              acceptedTerms: saved.acceptedTerms,
            }));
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

  const handleSubmitUsername = useCallback((username: string) => {
    localStorage.setItem(USERNAME_STORAGE_KEY, username);
    setPlayerProfile((prev) => ({ ...prev, username }));
    setHasUsername(true);
  }, []);

  const handleSubmitSweepstakes = useCallback(
    async (profile: PlayerProfile) => {
      setIsSavingSweepstakes(true);
      setSweepstakesError(null);
      try {
        let user = currentUser;
        if (!user) {
          user = await signInWithGoogle();
        }
        const saved = await savePlayerProfile(user.uid, profile);
        localStorage.setItem(USERNAME_STORAGE_KEY, saved.username);
        setPlayerProfile(saved);

        // If player already achieved a score before signing up, submit it to leaderboard now
        if (bestLocalRun.score > 0) {
          const result = await submitLeaderboardScore(
            user.uid,
            saved.username,
            bestLocalRun.score,
            bestLocalRun.altitudeMeters
          );
          setLeaderboardSyncStatus(result.isNewPersonalBest ? 'new_best' : 'saved');
        }
      } catch (error) {
        const message =
          error instanceof Error
            ? error.message
            : 'Anmeldung oder Speichern fehlgeschlagen.';
        setSweepstakesError(message);
        throw error;
      } finally {
        setIsSavingSweepstakes(false);
      }
    },
    [currentUser, bestLocalRun]
  );

  const handleSignInFromLeaderboard = useCallback(async () => {
    try {
      const user = await signInWithGoogle();
      if (playerProfile.username && bestLocalRun.score > 0) {
        await submitLeaderboardScore(
          user.uid,
          playerProfile.username,
          bestLocalRun.score,
          bestLocalRun.altitudeMeters
        );
      }
    } catch {
      // Ignore canceled Google sign-in popup
    }
  }, [playerProfile.username, bestLocalRun]);

  const handleRoundComplete = useCallback(
    async (score: number, altitudeMeters: number) => {
      if (score > bestLocalRun.score) {
        setBestLocalRun({ score, altitudeMeters });
      }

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
    [currentUser, playerProfile.username, bestLocalRun.score]
  );

  const isSweepstakesRegistered = Boolean(
    currentUser &&
      playerProfile.acceptedTerms &&
      playerProfile.email &&
      playerProfile.name
  );

  return (
    <div className="min-h-screen bg-[#050b14] text-slate-100 flex items-center justify-center p-4 sm:p-6 selection:bg-emerald-500 selection:text-slate-950 font-sans">
      <main className="w-full max-w-4xl flex flex-col lg:flex-row items-center lg:items-start justify-center gap-6 lg:gap-8">
        <div className="w-full max-w-[480px] flex justify-center shrink-0">
          <GameCanvas
            playerProfile={playerProfile}
            hasUsername={hasUsername}
            isSweepstakesRegistered={isSweepstakesRegistered}
            isSignedIn={Boolean(currentUser)}
            isSavingSweepstakes={isSavingSweepstakes}
            sweepstakesError={sweepstakesError}
            leaderboardSyncStatus={leaderboardSyncStatus}
            onSubmitUsername={handleSubmitUsername}
            onEditUsername={() => setHasUsername(false)}
            onSubmitSweepstakes={handleSubmitSweepstakes}
            onRoundComplete={handleRoundComplete}
          />
        </div>

        <Leaderboard
          entries={leaderboardEntries}
          currentUserId={currentUser?.uid ?? null}
          isAuthReady={isAuthReady}
          isLoading={isLeaderboardLoading}
          error={leaderboardError}
          onSignIn={handleSignInFromLeaderboard}
        />
      </main>
    </div>
  );
}
