/**
 * Floaki Jump - Start Menu Modal
 */

import React from 'react';
import {
  Play,
  Sparkles,
  Palette,
  HelpCircle,
  Trophy,
  Crosshair,
  UserCheck,
  Gift,
} from 'lucide-react';

interface StartModalProps {
  highScore: number;
  username: string;
  isSweepstakesRegistered: boolean;
  onStartGame: () => void;
  onOpenShop: () => void;
  onOpenInstructions: () => void;
  onEditUsername: () => void;
  onOpenSweepstakes: () => void;
}

export const StartModal: React.FC<StartModalProps> = ({
  highScore,
  username,
  isSweepstakesRegistered,
  onStartGame,
  onOpenShop,
  onOpenInstructions,
  onEditUsername,
  onOpenSweepstakes,
}) => {
  return (
    <div className="absolute inset-0 z-30 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md">
      <div className="w-full max-w-md bg-slate-900/90 border border-slate-800 rounded-2xl p-6 shadow-2xl shadow-emerald-950/30 flex flex-col items-center text-center">
        {/* Festive High-Tech Wordmark */}
        <div className="mb-2">
          <div className="flex items-center justify-center gap-1.5 text-xs text-emerald-400 font-semibold tracking-wider uppercase mb-1">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Cyber Christmas Edition</span>
          </div>
          <h1 className="text-4xl sm:text-5xl font-black tracking-tight text-white drop-shadow-[0_0_20px_rgba(16,185,129,0.6)]">
            Floaki <span className="text-emerald-400">Jump</span>
          </h1>
        </div>

        {/* Active Player Tag */}
        <div className="mt-1 mb-1 flex items-center gap-2 text-xs text-slate-300">
          <UserCheck className="w-3.5 h-3.5 text-emerald-400" />
          <span className="font-medium text-white">{username}</span>
          <span aria-hidden="true" className="text-slate-600">·</span>
          <button
            type="button"
            onClick={onEditUsername}
            className="text-emerald-400 hover:text-emerald-300 underline underline-offset-2 cursor-pointer"
          >
            Username ändern
          </button>
        </div>

        {/* Hero Floaki Unicorn Preview */}
        <div className="relative my-3 flex items-center justify-center w-36 h-36">
          <div className="absolute inset-0 rounded-full bg-radial from-emerald-500/20 via-cyan-500/10 to-transparent animate-pulse" />
          <img
            src="/assets/aistudio/floaki_unicorn.png"
            alt="Floaki das Chrom-Einhorn"
            className="w-32 h-28 object-contain drop-shadow-[0_0_16px_rgba(56,189,248,0.5)] transform -rotate-3 hover:scale-105 transition-transform"
          />
        </div>

        {/* High Score & Monster Zone Info */}
        <div className="flex items-center gap-4 text-xs text-slate-300 mb-5 bg-slate-800/80 px-4 py-2 rounded-xl border border-slate-700/60">
          <div className="flex items-center gap-1.5 font-mono">
            <Trophy className="w-3.5 h-3.5 text-amber-400" />
            <span>Rekord:</span>
            <span className="font-bold text-white tabular-nums">{highScore.toLocaleString()}</span>
          </div>
          <span className="text-slate-600">·</span>
          <div className="flex items-center gap-1.5 font-mono text-cyan-300">
            <Crosshair className="w-3.5 h-3.5 text-cyan-400" />
            <span>Tech-Monster ab 10k</span>
          </div>
        </div>

        {/* Primary Action Button */}
        <button
          onClick={onStartGame}
          className="w-full py-3.5 px-6 bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-slate-950 font-bold rounded-xl shadow-lg shadow-emerald-500/25 flex items-center justify-center gap-2 text-base transition-all transform active:scale-98 cursor-pointer"
        >
          <Play className="w-5 h-5 fill-current" />
          <span>Spiel starten</span>
        </button>

        {/* Secondary Buttons */}
        <div className="grid grid-cols-2 gap-3 w-full mt-3">
          <button
            onClick={onOpenShop}
            className="py-2.5 px-3 bg-slate-800/80 hover:bg-slate-800 text-slate-200 hover:text-white rounded-xl border border-slate-700/70 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
          >
            <Palette className="w-3.5 h-3.5 text-cyan-400" />
            <span>Floaki Zubehör</span>
          </button>
          <button
            onClick={onOpenInstructions}
            className="py-2.5 px-3 bg-slate-800/80 hover:bg-slate-800 text-slate-200 hover:text-white rounded-xl border border-slate-700/70 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
          >
            <HelpCircle className="w-3.5 h-3.5 text-emerald-400" />
            <span>Anleitung</span>
          </button>
        </div>

        {!isSweepstakesRegistered ? (
          <button
            type="button"
            onClick={onOpenSweepstakes}
            className="mt-3 text-xs text-emerald-400 hover:text-emerald-300 inline-flex items-center gap-1.5 py-1 transition-colors cursor-pointer"
          >
            <Gift className="w-3.5 h-3.5" />
            <span>Freiwillig für Gewinnspiel anmelden</span>
          </button>
        ) : (
          <span className="mt-3 text-xs text-emerald-400/90 inline-flex items-center gap-1.5 py-1">
            <Gift className="w-3.5 h-3.5" />
            <span>Für das Gewinnspiel angemeldet</span>
          </span>
        )}

        {/* Controls Info Footer */}
        <p className="text-[11px] text-slate-400 mt-3">
          Steuerung: <span className="text-slate-300 font-medium">← →</span> oder <span className="text-slate-300 font-medium">A/D</span> zum Bewegen · <span className="text-slate-300 font-medium">Leertaste / Klick</span> für Horn-Laser
        </p>
      </div>
    </div>
  );
};
