/**
 * Floaki Jump - Bestenliste (Leaderboard Table)
 */

import React from 'react';
import { Trophy } from 'lucide-react';
import { LeaderboardEntry } from '../types/game';

export const DEFAULT_LEADERBOARD: LeaderboardEntry[] = [
  { id: 'seed-1', name: 'PolarsternFlo', score: 18420, altitudeMeters: 1228 },
  { id: 'seed-2', name: 'CyberRentier', score: 14890, altitudeMeters: 993 },
  { id: 'seed-3', name: 'NeonElf_99', score: 11350, altitudeMeters: 757 },
  { id: 'seed-4', name: 'KeksCrusher', score: 9740, altitudeMeters: 649 },
  { id: 'seed-5', name: 'FrostByte', score: 7120, altitudeMeters: 475 },
  { id: 'seed-6', name: 'SternenSprung', score: 4680, altitudeMeters: 312 },
  { id: 'seed-7', name: 'EisLaser', score: 2340, altitudeMeters: 156 },
];

interface LeaderboardProps {
  entries: LeaderboardEntry[];
}

export const Leaderboard: React.FC<LeaderboardProps> = ({ entries }) => {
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
        <span className="text-xs text-slate-400">Top {sortedEntries.length}</span>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="text-[11px] font-semibold text-slate-400 border-b border-slate-800/80">
              <th className="py-2 pr-2 w-10">Rang</th>
              <th className="py-2 pr-2">Name</th>
              <th className="py-2 pr-3 text-right">Höhe</th>
              <th className="py-2 text-right">Punkte</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/60 text-sm">
            {sortedEntries.map((entry, index) => {
              const rank = index + 1;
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
                  className={entry.isPlayer ? 'bg-emerald-500/10' : ''}
                >
                  <td className={`py-2.5 pr-2 font-mono tabular-nums text-xs ${rankColor}`}>
                    {rank}.
                  </td>
                  <td className="py-2.5 pr-2 max-w-[130px] truncate font-medium text-slate-100">
                    {entry.name}
                  </td>
                  <td className="py-2.5 pr-3 text-right font-mono tabular-nums text-xs text-slate-400">
                    {entry.altitudeMeters.toLocaleString()} m
                  </td>
                  <td
                    className={`py-2.5 text-right font-mono tabular-nums font-bold ${
                      entry.isPlayer ? 'text-emerald-400' : 'text-white'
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
    </section>
  );
};
