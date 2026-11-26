/**
 * floaki Jump - Game Over Modal
 */

import React, { useState } from 'react';
import { RotateCcw, Trophy, Crosshair, ArrowUp, Home, Palette, Zap, Check } from 'lucide-react';
import { GameStats } from '../types/game';

interface GameOverModalProps {
  stats: GameStats;
  isNewHighScore: boolean;
  onRestart: () => void;
  onBackToMenu: () => void;
  onOpenShop: () => void;
  onSaveScore?: (name: string) => void;
}

export const GameOverModal: React.FC<GameOverModalProps> = ({
  stats,
  isNewHighScore,
  onRestart,
  onBackToMenu,
  onOpenShop,
  onSaveScore,
}) => {
  const [playerName, setPlayerName] = useState<string>(() => {
    return localStorage.getItem('floaki_player_name') || '';
  });
  const [scoreSaved, setScoreSaved] = useState<boolean>(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (scoreSaved || !onSaveScore || stats.score <= 0) return;
    const cleanName = playerName.trim() || 'Floaki-Spieler';
    localStorage.setItem('floaki_player_name', cleanName);
    onSaveScore(cleanName);
    setScoreSaved(true);
  };

  return (
    <div className="absolute inset-0 z-30 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md">
      <div className="w-full max-w-md bg-slate-900/95 border border-slate-800 rounded-2xl p-6 shadow-2xl shadow-rose-950/20 flex flex-col items-center text-center">
        {/* Header Tag */}
        {isNewHighScore ? (
          <div className="mb-2 px-3 py-1 rounded-full bg-amber-500/20 border border-amber-500/40 text-amber-300 text-xs font-bold tracking-wider uppercase animate-pulse flex items-center gap-1.5">
            <Trophy className="w-4 h-4 text-amber-400" />
            <span>Neuer Rekord!</span>
          </div>
        ) : (
          <span className="text-xs text-rose-400 font-semibold tracking-wider uppercase mb-1">
            Runde Beendet
          </span>
        )}

        <h2 className="text-3xl font-black text-white tracking-tight mb-2">
          Floaki ist gelandet!
        </h2>

        {/* Score Focus */}
        <div className="my-2.5 py-2.5 px-6 bg-slate-800/80 rounded-xl border border-slate-700/60 w-full">
          <span className="text-xs text-slate-400 uppercase tracking-wider font-semibold">
            Erreichte Punkte
          </span>
          <div className="text-4xl font-mono font-black text-emerald-400 tabular-nums drop-shadow-[0_0_12px_rgba(16,185,129,0.5)]">
            {stats.score.toLocaleString()}
          </div>
        </div>

        {/* Save to Leaderboard */}
        {onSaveScore && stats.score > 0 && (
          <form onSubmit={handleSave} className="w-full mb-3 flex gap-2">
            <input
              type="text"
              value={playerName}
              onChange={(e) => setPlayerName(e.target.value)}
              maxLength={18}
              disabled={scoreSaved}
              placeholder="Dein Name für Bestenliste"
              aria-label="Dein Name für die Bestenliste"
              className="flex-1 min-w-0 px-3 py-2 bg-slate-950/80 border border-slate-700 rounded-lg text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-400 disabled:opacity-60"
            />
            <button
              type="submit"
              disabled={scoreSaved}
              className={`px-3 py-2 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer flex items-center gap-1 ${
                scoreSaved
                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 cursor-default'
                  : 'bg-emerald-500 hover:bg-emerald-400 text-slate-950'
              }`}
            >
              {scoreSaved ? (
                <>
                  <Check className="w-3.5 h-3.5" />
                  <span>Eingetragen</span>
                </>
              ) : (
                <span>Eintragen</span>
              )}
            </button>
          </form>
        )}

        {/* Stats Grid */}
        <div className="grid grid-cols-2 gap-2.5 w-full mb-4 text-left">
          <div className="bg-slate-800/40 p-2.5 rounded-lg border border-slate-700/40 flex items-center gap-2.5">
            <ArrowUp className="w-4 h-4 text-cyan-400 shrink-0" />
            <div>
              <div className="text-[10px] text-slate-400 uppercase font-bold">Erreichte Höhe</div>
              <div className="text-sm font-mono font-bold text-white tabular-nums">
                {stats.altitudeMeters} m
              </div>
            </div>
          </div>

          <div className="bg-slate-800/40 p-2.5 rounded-lg border border-slate-700/40 flex items-center gap-2.5">
            <Zap className="w-4 h-4 text-amber-400 shrink-0" />
            <div>
              <div className="text-[10px] text-slate-400 uppercase font-bold">Sprünge</div>
              <div className="text-sm font-mono font-bold text-amber-300 tabular-nums">
                {stats.platformsBounced}
              </div>
            </div>
          </div>

          <div className="bg-slate-800/40 p-2.5 rounded-lg border border-slate-700/40 flex items-center gap-2.5">
            <Crosshair className="w-4 h-4 text-rose-400 shrink-0" />
            <div>
              <div className="text-[10px] text-slate-400 uppercase font-bold">Tech-Monster</div>
              <div className="text-sm font-mono font-bold text-white tabular-nums">
                {stats.monstersDefeated}
              </div>
            </div>
          </div>

          <div className="bg-slate-800/40 p-2.5 rounded-lg border border-slate-700/40 flex items-center gap-2.5">
            <Trophy className="w-4 h-4 text-yellow-400 shrink-0" />
            <div>
              <div className="text-[10px] text-slate-400 uppercase font-bold">Bester Rekord</div>
              <div className="text-sm font-mono font-bold text-white tabular-nums">
                {stats.highScore.toLocaleString()}
              </div>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <button
          onClick={onRestart}
          className="w-full py-3.5 px-6 bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-slate-950 font-bold rounded-xl shadow-lg shadow-emerald-500/25 flex items-center justify-center gap-2 text-base transition-all transform active:scale-98 cursor-pointer"
        >
          <RotateCcw className="w-5 h-5" />
          <span>Nochmal spielen</span>
        </button>

        <div className="grid grid-cols-2 gap-3 w-full mt-3">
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
