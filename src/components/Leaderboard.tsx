/**
 * Floaki Jump - Live Bestenliste (Firestore-backed Leaderboard Table)
 */

import React from 'react';
import { Trophy, Loader2, LogIn } from 'lucide-react';
import { LeaderboardEntry } from '../types/game';

interface LeaderboardProps {
  entries: LeaderboardEntry[];
  currentUserId: string | null;
  isAuthReady: boolean;
  isLoading: boolean;
  error: string | null;
  onSignIn: () => Promise<void>;
}

export const Leaderboard: React.FC<LeaderboardProps> = ({
  entries,
  currentUserId,
  isAuthReady,
  isLoading,
  error,
  onSignIn,
}) => {
  const sortedEntries = [...entries]
    .sort((a, b) => b.score - a.score)
    .slice(0, 10);

  return (
    <section
      aria-label="Bestenliste"
      className="w-full max-w-[480px] lg:w-[340px] shrink-0 bg-slate-900/75 border border-slate-800 rounded-2xl p-5 shadow-2xl shadow-emerald-950/20"
    >
      <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-800">
        <div className="flex items-center gap-2">
          <Trophy className="w-4 h-4 text-amber-400" />
          <h2 className="text-base font-bold text-white tracking-tight">Bestenliste</h2>
        </div>
        <span className="text-xs text-slate-400">
          {currentUserId ? `Top ${Math.max(sortedEntries.length, 10)}` : 'Live'}
        </span>
      </div>

      {!isAuthReady || isLoading ? (
        <div className="py-10 flex flex-col items-center justify-center gap-2 text-xs text-slate-400">
          <Loader2 className="w-5 h-5 animate-spin text-emerald-400" />
          <span>Lade Bestenliste...</span>
        </div>
      ) : !currentUserId ? (
        <div className="py-8 px-3 text-center flex flex-col items-center gap-3 text-xs text-slate-400">
          <p className="leading-relaxed">
            Melde dich mit Google an, um die Live-Bestenliste zu sehen und deine Scores dauerhaft zu speichern.
          </p>
          <button
            type="button"
            onClick={onSignIn}
            className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white font-semibold rounded-xl border border-slate-700 inline-flex items-center gap-2 transition-colors cursor-pointer"
          >
            <LogIn className="w-3.5 h-3.5 text-emerald-400" />
            <span>Mit Google verbinden</span>
          </button>
        </div>
      ) : error ? (
        <div className="py-6 px-3 text-center text-xs text-rose-300 bg-rose-500/10 border border-rose-500/30 rounded-xl">
          Bestenliste konnte nicht geladen werden.
        </div>
      ) : sortedEntries.length === 0 ? (
        <div className="py-10 px-3 text-center text-xs text-slate-400">
          Noch keine Scores vorhanden. Starte eine Runde und setze den ersten Rekord!
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="text-[11px] font-semibold text-slate-400 border-b border-slate-800/80">
                <th className="py-2 pr-2 w-10">Rang</th>
                <th className="py-2 pr-2">Username</th>
                <th className="py-2 pr-3 text-right">Höhe</th>
                <th className="py-2 text-right">Punkte</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 text-sm">
              {sortedEntries.map((entry, index) => {
                const rank = index + 1;
                const isCurrentPlayer = currentUserId !== null && entry.uid === currentUserId;
                const rankColor =
                  rank === 1
                    ? 'text-amber-400 font-bold'
                    : rank === 2
                      ? 'text-slate-200 font-bold'
                      : rank === 3
                        ? 'text-amber-600 font-bold'
                        : 'text-slate-400';

                return (
                  <tr
                    key={entry.id}
                    className={isCurrentPlayer ? 'bg-emerald-500/10' : ''}
                  >
                    <td className={`py-2.5 pr-2 font-mono tabular-nums text-xs ${rankColor}`}>
                      {rank}.
                    </td>
                    <td className="py-2.5 pr-2 max-w-[130px] truncate font-medium text-slate-100">
                      {entry.username}
                    </td>
                    <td className="py-2.5 pr-3 text-right font-mono tabular-nums text-xs text-slate-400">
                      {entry.altitudeMeters.toLocaleString()} m
                    </td>
                    <td
                      className={`py-2.5 text-right font-mono tabular-nums font-bold ${
                        isCurrentPlayer ? 'text-emerald-400' : 'text-white'
                      }`}
                    >
                      {entry.score.toLocaleString()}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
};
