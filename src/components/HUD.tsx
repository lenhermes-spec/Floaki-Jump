/**
 * floaki Jump - High-Tech Christmas HUD
 */

import React from 'react';
import { Volume2, VolumeX, Music, Pause, Play, Shield, Zap, Crosshair } from 'lucide-react';
import { GameStats } from '../types/game';

interface HUDProps {
  stats: GameStats;
  isPaused: boolean;
  isMuted: boolean;
  isMusicMuted: boolean;
  hasShield: boolean;
  hasJetpack: boolean;
  onTogglePause: () => void;
  onToggleMute: () => void;
  onToggleMusic: () => void;
}

export const HUD: React.FC<HUDProps> = ({
  stats,
  isPaused,
  isMuted,
  isMusicMuted,
  hasShield,
  hasJetpack,
  onTogglePause,
  onToggleMute,
  onToggleMusic,
}) => {
  return (
    <div className="absolute top-0 left-0 right-0 p-4 pointer-events-none z-20 flex flex-col gap-2">
      {/* Top Bar Stats */}
      <div className="flex items-center justify-between text-slate-100">
        {/* Score & Altitude */}
        <div className="flex items-center gap-3 bg-slate-900/80 backdrop-blur-md px-3.5 py-1.5 rounded-lg border border-emerald-500/30 pointer-events-auto shadow-lg shadow-emerald-950/20">
          <div className="flex flex-col">
            <span className="text-[10px] tracking-wider text-emerald-400 font-bold uppercase">
              Höhe & Punkte
            </span>
            <div className="flex items-baseline gap-2 font-mono tabular-nums font-bold">
              <span className="text-xl text-white drop-shadow-[0_0_8px_rgba(16,185,129,0.5)]">
                {stats.score.toLocaleString()}
              </span>
              <span className="text-xs text-emerald-400">
                {stats.altitudeMeters} m
              </span>
            </div>
          </div>
        </div>

        {/* Tech-Monsters Defeated Indicator */}
        {stats.score >= 10000 && (
          <div className="flex items-center gap-1.5 bg-slate-900/80 backdrop-blur-md px-3 py-1.5 rounded-lg border border-rose-500/30 pointer-events-auto">
            <Crosshair className="w-3.5 h-3.5 text-rose-400 animate-pulse" />
            <span className="font-mono tabular-nums text-xs font-bold text-rose-300">
              {stats.monstersDefeated} Tech-Kills
            </span>
          </div>
        )}

        {/* Action Controls */}
        <div className="flex items-center gap-1.5 bg-slate-900/80 backdrop-blur-md p-1 rounded-lg border border-slate-800 pointer-events-auto">
          <button
            onClick={onToggleMusic}
            title={isMusicMuted ? 'Musik einschalten' : 'Musik stummschalten'}
            aria-label={isMusicMuted ? 'Musik einschalten' : 'Musik stummschalten'}
            className={`p-2 rounded-md transition-colors ${
              !isMusicMuted
                ? 'text-emerald-400 bg-emerald-500/10 hover:bg-emerald-500/20'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
            }`}
          >
            <Music className="w-4 h-4" />
          </button>

          <button
            onClick={onToggleMute}
            title={isMuted ? 'SFX einschalten' : 'SFX stummschalten'}
            aria-label={isMuted ? 'SFX einschalten' : 'SFX stummschalten'}
            className={`p-2 rounded-md transition-colors ${
              !isMuted
                ? 'text-cyan-400 bg-cyan-500/10 hover:bg-cyan-500/20'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
            }`}
          >
            {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>

          <button
            onClick={onTogglePause}
            title={isPaused ? 'Fortsetzen' : 'Pause'}
            aria-label={isPaused ? 'Fortsetzen' : 'Pause'}
            className="p-2 rounded-md text-slate-300 hover:text-white hover:bg-slate-800 transition-colors"
          >
            {isPaused ? <Play className="w-4 h-4 text-amber-400" /> : <Pause className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Active Power-Up Badges */}
      <div className="flex items-center gap-2">
        {hasJetpack && (
          <div className="flex items-center gap-1.5 bg-rose-500/20 backdrop-blur-sm border border-rose-500/50 text-rose-300 text-xs px-2.5 py-1 rounded-md animate-pulse">
            <Zap className="w-3.5 h-3.5 text-rose-400" />
            <span className="font-semibold">Jetpack Aktiv</span>
          </div>
        )}
        {hasShield && (
          <div className="flex items-center gap-1.5 bg-cyan-500/20 backdrop-blur-sm border border-cyan-500/50 text-cyan-300 text-xs px-2.5 py-1 rounded-md">
            <Shield className="w-3.5 h-3.5 text-cyan-400" />
            <span className="font-semibold">Schutzschild</span>
          </div>
        )}
      </div>
    </div>
  );
};
