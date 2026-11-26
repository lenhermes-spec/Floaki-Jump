/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { GameCanvas } from './components/GameCanvas';
import { Leaderboard, DEFAULT_LEADERBOARD } from './components/Leaderboard';
import { LeaderboardEntry } from './types/game';

const LEADERBOARD_STORAGE_KEY = 'floaki_leaderboard_entries';

export default function App() {
  const [leaderboardEntries, setLeaderboardEntries] = useState<LeaderboardEntry[]>(() => {
    try {
      const saved = localStorage.getItem(LEADERBOARD_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as LeaderboardEntry[];
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      }
    } catch {
      // Fallback to default seeded entries
    }
    return DEFAULT_LEADERBOARD;
  });

  useEffect(() => {
    try {
      localStorage.setItem(LEADERBOARD_STORAGE_KEY, JSON.stringify(leaderboardEntries));
    } catch {
      // Ignore storage errors
    }
  }, [leaderboardEntries]);

  const handleAddLeaderboardEntry = (name: string, score: number, altitudeMeters: number) => {
    const newEntry: LeaderboardEntry = {
      id: `player-${Date.now()}`,
      name,
      score,
      altitudeMeters,
      isPlayer: true,
    };
    setLeaderboardEntries((prev) =>
      [...prev, newEntry].sort((a, b) => b.score - a.score).slice(0, 20)
    );
  };

  return (
    <div className="min-h-screen bg-[#050b14] text-slate-100 flex items-center justify-center p-4 sm:p-6 selection:bg-emerald-500 selection:text-slate-950 font-sans">
      <main className="w-full max-w-4xl flex flex-col lg:flex-row items-center lg:items-start justify-center gap-6 lg:gap-8">
        <div className="w-full max-w-[480px] flex justify-center shrink-0">
          <GameCanvas onAddLeaderboardEntry={handleAddLeaderboardEntry} />
        </div>

        <Leaderboard entries={leaderboardEntries} />
      </main>
    </div>
  );
}
