/**
 * Floaki Jump - Game Over Modal
 */

import React from 'react';
import {
  RotateCcw,
  Trophy,
  Crosshair,
  ArrowUp,
  ArrowRight,
  Home,
  Palette,
  Zap,
  Check,
  Gift,
  Clock,
} from 'lucide-react';
import { GameStats } from '../types/game';

interface GameOverModalProps {
  stats: GameStats;
  isNewHighScore: boolean;
  username: string;
  isSweepstakesRegistered: boolean;
  leaderboardSyncStatus: 'saving' | 'saved' | 'new_best' | 'error' | null;
  onRestart: () => void;
  onBackToMenu: () => void;
  onOpenShop: () => void;
  onOpenSweepstakes: () => void;
}

export const GameOverModal: React.FC<GameOverModalProps> = ({
  stats,
  isNewHighScore,
  username,
  isSweepstakesRegistered,
  leaderboardSyncStatus,
  onRestart,
  onBackToMenu,
  onOpenShop,
  onOpenSweepstakes,
}) => {
  const formatElapsedTime = (totalSeconds: number) => {
    const safeSeconds = Math.max(0, Math.floor(totalSeconds));
    const minutes = Math.floor(safeSeconds / 60);
    const seconds = safeSeconds % 60;
    return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  };

  return (
    <div className="absolute inset-0 z-30 flex items-center justify-center p-3 sm:p-4 bg-slate-950/85 backdrop-blur-md">
      <div className="w-full max-w-md max-h-full overflow-y-auto bg-slate-900/95 border border-slate-800 rounded-2xl p-5 shadow-2xl shadow-rose-950/20 flex flex-col items-center text-center">
        {/* Header Tag */}
        {isNewHighScore ? (
          <div className="mb-1.5 flex items-center gap-1.5 text-amber-300 text-xs font-bold tracking-wider uppercase">
            <Trophy className="w-4 h-4 text-amber-400" />
            <span>Neuer Rekord!</span>
          </div>
        ) : (
          <span className="text-xs text-rose-400 font-semibold tracking-wider uppercase mb-1">
            Runde Beendet
          </span>
        )}

        <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight mb-2 text-balance">
          Floaki ist gelandet!
        </h2>

        {/* Score Focus */}
        <div className="my-1.5 py-2.5 px-5 bg-slate-800/80 rounded-xl border border-slate-700/60 w-full">
          <span className="text-xs text-slate-400 uppercase tracking-wider font-semibold">
            Erreichte Punkte
          </span>
          <div className="text-3xl sm:text-4xl font-mono font-black text-emerald-400 tabular-nums drop-shadow-[0_0_12px_rgba(16,185,129,0.5)]">
            {stats.score.toLocaleString()}
          </div>
        </div>

        {/* Live Leaderboard Sync Status */}
        {stats.score > 0 && leaderboardSyncStatus && (
          <div className="w-full mb-2 text-xs flex items-center justify-center gap-1.5 text-slate-300">
            {leaderboardSyncStatus === 'saving' && (
              <span>Aktualisiere Bestenliste für {username}...</span>
            )}
            {leaderboardSyncStatus === 'new_best' && (
              <span className="text-emerald-400 font-semibold inline-flex items-center gap-1">
                <Check className="w-3.5 h-3.5 shrink-0" />
                Neuer Bestwert für {username} gespeichert!
              </span>
            )}
            {leaderboardSyncStatus === 'saved' && (
              <span className="text-slate-400 inline-flex items-center gap-1">
                <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                Bestenliste aktuell ({username})
              </span>
            )}
            {leaderboardSyncStatus === 'error' && (
              <span className="text-rose-400">Score konnte nicht gespeichert werden.</span>
            )}
          </div>
        )}

        {/* Stats Grid */}
        <div className="grid grid-cols-2 gap-2 w-full mb-3.5 text-left">
          <div className="bg-slate-800/40 p-2 rounded-lg border border-slate-700/40 flex items-center gap-2">
            <ArrowUp className="w-4 h-4 text-cyan-400 shrink-0" />
            <div>
              <div className="text-[10px] text-slate-400 uppercase font-bold">Erreichte Höhe</div>
              <div className="text-sm font-mono font-bold text-white tabular-nums">
                {stats.altitudeMeters} m
              </div>
            </div>
          </div>

          <div className="bg-slate-800/40 p-2 rounded-lg border border-slate-700/40 flex items-center gap-2">
            <Zap className="w-4 h-4 text-amber-400 shrink-0" />
            <div>
              <div className="text-[10px] text-slate-400 uppercase font-bold">Sprünge</div>
              <div className="text-sm font-mono font-bold text-amber-300 tabular-nums">
                {stats.platformsBounced}
              </div>
            </div>
          </div>

          <div className="bg-slate-800/40 p-2 rounded-lg border border-slate-700/40 flex items-center gap-2">
            <Crosshair className="w-4 h-4 text-rose-400 shrink-0" />
            <div>
              <div className="text-[10px] text-slate-400 uppercase font-bold">Tech-Monster</div>
              <div className="text-sm font-mono font-bold text-white tabular-nums">
                {stats.monstersDefeated}
              </div>
            </div>
          </div>

          <div className="bg-slate-800/40 p-2 rounded-lg border border-slate-700/40 flex items-center gap-2">
            <Clock className="w-4 h-4 text-emerald-400 shrink-0" />
            <div>
              <div className="text-[10px] text-slate-400 uppercase font-bold">Spielzeit</div>
              <div className="text-sm font-mono font-bold text-white tabular-nums">
                {formatElapsedTime(stats.elapsedSeconds)}
              </div>
            </div>
          </div>
        </div>

        {/* Prominent Voluntary Sweepstakes Callout */}
        {!isSweepstakesRegistered ? (
          <button
            type="button"
            onClick={onOpenSweepstakes}
            className="group w-full mb-3.5 p-3.5 rounded-2xl bg-gradient-to-br from-amber-500/20 via-emerald-500/15 to-slate-900 border border-amber-400/60 hover:border-amber-300 shadow-lg shadow-amber-500/15 hover:shadow-amber-500/25 text-left transition-all duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
          >
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-xl bg-amber-400/20 border border-amber-300/40 flex items-center justify-center shrink-0 text-amber-300 group-hover:scale-105 transition-transform">
                <Gift className="w-6 h-6" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-[11px] font-bold uppercase tracking-wider text-amber-300">
                  Gewinnspiel
                </div>
                <div className="text-sm font-extrabold text-white leading-snug">
                  Mit deinem Score am Gewinnspiel teilnehmen
                </div>
                <p className="text-[11px] text-slate-300 mt-0.5 leading-snug">
                  Freiwillig anmelden &amp; Gewinnchance sichern
                </p>
              </div>
              <div className="w-8 h-8 rounded-lg bg-amber-400 text-slate-950 flex items-center justify-center shrink-0 group-hover:translate-x-0.5 transition-transform">
                <ArrowRight className="w-4 h-4 stroke-[2.5]" />
              </div>
            </div>
          </button>
        ) : (
          <div className="w-full mb-3.5 py-2.5 px-3.5 rounded-xl bg-emerald-500/15 border border-emerald-400/40 text-xs text-emerald-200 flex items-center justify-center gap-2">
            <Gift className="w-4 h-4 text-amber-300 shrink-0" />
            <span className="font-medium">
              Gewinnspiel aktiv · Verbessere weiter deinen Score!
            </span>
          </div>
        )}

        {/* Action Buttons */}
        <button
          onClick={onRestart}
          className="w-full py-3 px-6 bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-slate-950 font-bold rounded-xl shadow-lg shadow-emerald-500/25 flex items-center justify-center gap-2 text-base transition-all transform active:scale-98 cursor-pointer"
        >
          <RotateCcw className="w-5 h-5" />
          <span>Nochmal spielen</span>
        </button>

        <div className="grid grid-cols-2 gap-3 w-full mt-2.5">
          <button
            onClick={onOpenShop}
            className="py-2.5 px-3 bg-slate-800/80 hover:bg-slate-800 text-slate-200 hover:text-white rounded-xl border border-slate-700/70 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
          >
            <Palette className="w-3.5 h-3.5 text-cyan-400" />
            <span>Zubehör</span>
          </button>
          <button
            onClick={onBackToMenu}
            className="py-2.5 px-3 bg-slate-800/80 hover:bg-slate-800 text-slate-200 hover:text-white rounded-xl border border-slate-700/70 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
          >
            <Home className="w-3.5 h-3.5 text-slate-400" />
            <span>Hauptmenü</span>
          </button>
        </div>
      </div>
    </div>
  );
};
