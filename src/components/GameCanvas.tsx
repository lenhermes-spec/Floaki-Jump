/**
 * Floaki Jump - GameCanvas Container Component
 */

import React, { useRef, useEffect, useState, useCallback } from 'react';
import { CANVAS_WIDTH, CANVAS_HEIGHT } from '../game/constants';
import { GameEngine } from '../game/GameEngine';
import { GameState, GameStats, PlayerProfile } from '../types/game';
import { HUD } from './HUD';
import { StartModal } from './StartModal';
import { GameOverModal } from './GameOverModal';
import { CosmeticsModal } from './CosmeticsModal';
import { InstructionsModal } from './InstructionsModal';
import { PlayerRegistrationModal } from './PlayerRegistrationModal';
import { soundManager } from '../utils/audio';
import { ChevronLeft, ChevronRight, Crosshair, Maximize2, Minimize2 } from 'lucide-react';

interface GameCanvasProps {
  playerProfile: PlayerProfile;
  isProfileConfirmed: boolean;
  isSignedIn: boolean;
  isSavingProfile: boolean;
  profileError: string | null;
  leaderboardSyncStatus: 'saving' | 'saved' | 'new_best' | 'error' | null;
  onSubmitProfile: (profile: PlayerProfile) => Promise<void>;
  onEditProfile: () => void;
  onSignOut: () => Promise<void>;
  onRoundComplete: (score: number, altitudeMeters: number) => void;
}

export const GameCanvas: React.FC<GameCanvasProps> = ({
  playerProfile,
  isProfileConfirmed,
  isSignedIn,
  isSavingProfile,
  profileError,
  leaderboardSyncStatus,
  onSubmitProfile,
  onEditProfile,
  onSignOut,
  onRoundComplete,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const engineRef = useRef<GameEngine | null>(null);
  const onRoundCompleteRef = useRef(onRoundComplete);
  onRoundCompleteRef.current = onRoundComplete;
  const isProfileConfirmedRef = useRef(isProfileConfirmed);
  isProfileConfirmedRef.current = isProfileConfirmed;

  // React states
  const [gameState, setGameState] = useState<GameState>('MENU');
  const [stats, setStats] = useState<GameStats>({
    score: 0,
    highScore: 0,
    altitudeMeters: 0,
    monstersDefeated: 0,
    platformsBounced: 0,
    maxCombo: 0,
  });

  const [isPaused, setIsPaused] = useState<boolean>(false);
  const [isMuted, setIsMuted] = useState<boolean>(soundManager.getMuted());
  const [isMusicMuted, setIsMusicMuted] = useState<boolean>(soundManager.getMusicMuted());
  const [hasShield, setHasShield] = useState<boolean>(false);
  const [hasJetpack, setHasJetpack] = useState<boolean>(false);

  // Modals
  const [showShop, setShowShop] = useState<boolean>(false);
  const [showInstructions, setShowInstructions] = useState<boolean>(false);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [isNewHighScore, setIsNewHighScore] = useState<boolean>(false);

  // Initialize GameEngine
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const dpr = window.devicePixelRatio || 1;
    canvas.width = CANVAS_WIDTH * dpr;
    canvas.height = CANVAS_HEIGHT * dpr;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.scale(dpr, dpr);
    }

    const engine = new GameEngine(
      canvas,
      (updatedStats) => {
        setStats(updatedStats);
        if (engineRef.current) {
          setHasShield(engineRef.current.player.hasShield);
          setHasJetpack(engineRef.current.player.hasJetpack);
        }
      },
      (finalStats) => {
        setGameState('GAME_OVER');
        setIsNewHighScore(finalStats.score > 0 && finalStats.score >= finalStats.highScore);
        onRoundCompleteRef.current(finalStats.score, finalStats.altitudeMeters);
      }
    );

    engineRef.current = engine;
    setStats({ ...engine.stats });

    return () => {
      engine.destroy();
      soundManager.stopMusic();
    };
  }, []);

  // Keyboard Event Listeners
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (
        !isProfileConfirmedRef.current ||
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement
      ) {
        return;
      }
      const engine = engineRef.current;
      if (!engine) return;

      if (e.code === 'ArrowLeft' || e.code === 'KeyA') {
        engine.setKey('left', true);
      } else if (e.code === 'ArrowRight' || e.code === 'KeyD') {
        engine.setKey('right', true);
      } else if (e.code === 'Space') {
        e.preventDefault();
        engine.setKey('shoot', true);
      } else if (e.code === 'KeyP' || e.code === 'Escape') {
        if (engine.state === 'PLAYING' || engine.state === 'PAUSED') {
          engine.pauseGame();
          setIsPaused(engine.state === 'PAUSED');
        }
      } else if (e.code === 'Enter') {
        if (engine.state === 'GAME_OVER' || engine.state === 'MENU') {
          handleStartOrRestart();
        }
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      const engine = engineRef.current;
      if (!engine) return;

      if (e.code === 'ArrowLeft' || e.code === 'KeyA') {
        engine.setKey('left', false);
      } else if (e.code === 'ArrowRight' || e.code === 'KeyD') {
        engine.setKey('right', false);
      } else if (e.code === 'Space') {
        engine.setKey('shoot', false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, []);

  // Pointer & Mouse interactions
  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const engine = engineRef.current;
    if (!engine) return;

    if (engine.state === 'PLAYING') {
      const rect = e.currentTarget.getBoundingClientRect();
      const scaleX = CANVAS_WIDTH / rect.width;
      const clientX = (e.clientX - rect.left) * scaleX;
      engine.setPointerTarget(clientX);
      engine.triggerShoot();
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const engine = engineRef.current;
    if (!engine || engine.state !== 'PLAYING') return;

    const rect = e.currentTarget.getBoundingClientRect();
    const scaleX = CANVAS_WIDTH / rect.width;
    const clientX = (e.clientX - rect.left) * scaleX;
    engine.setPointerTarget(clientX);
  };

  const handlePointerUp = () => {
    const engine = engineRef.current;
    if (!engine) return;
    engine.setPointerTarget(null);
  };

  // Actions
  const handleStartOrRestart = () => {
    const engine = engineRef.current;
    if (!engine || !isProfileConfirmedRef.current) return;

    setShowShop(false);
    setShowInstructions(false);
    setIsNewHighScore(false);
    engine.startGame();
    setGameState('PLAYING');
    setIsPaused(false);

    if (!isMusicMuted) {
      soundManager.startMusic();
    }
  };

  const handleTogglePause = () => {
    const engine = engineRef.current;
    if (!engine) return;

    engine.pauseGame();
    setIsPaused(engine.state === 'PAUSED');
  };

  const handleToggleMute = () => {
    const nextMuted = !isMuted;
    soundManager.setMuted(nextMuted);
    setIsMuted(nextMuted);
  };

  const handleToggleMusic = () => {
    const nextMusicMuted = !isMusicMuted;
    soundManager.setMusicMuted(nextMusicMuted);
    setIsMusicMuted(nextMusicMuted);
  };

  const handleUpdateCosmetics = (cosmetics: {
    rudolphHorn: boolean;
    candyTrail: boolean;
    auroraAura: boolean;
  }) => {
    if (engineRef.current) {
      engineRef.current.setEquippedCosmetics(cosmetics);
    }
  };

  const toggleFullscreen = useCallback(() => {
    if (!containerRef.current) return;
    if (!document.fullscreenElement) {
      containerRef.current.requestFullscreen().then(() => setIsFullscreen(true)).catch(() => {});
    } else {
      document.exitFullscreen().then(() => setIsFullscreen(false)).catch(() => {});
    }
  }, []);

  return (
    <div
      ref={containerRef}
      className="relative w-full max-w-[480px] aspect-[480/760] max-h-[820px] rounded-2xl overflow-hidden bg-slate-950 border-2 border-slate-800 shadow-2xl shadow-emerald-950/40 select-none touch-none flex flex-col"
    >
      {/* Game Canvas */}
      <canvas
        ref={canvasRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerLeave={handlePointerUp}
        className="w-full h-full object-contain cursor-crosshair"
        style={{ width: '100%', height: '100%' }}
      />

      {/* Cyber Scanlines Overlay */}
      <div className="absolute inset-0 pointer-events-none scanlines opacity-40 z-10" />

      {/* In-Game HUD */}
      {gameState === 'PLAYING' && (
        <HUD
          stats={stats}
          isPaused={isPaused}
          isMuted={isMuted}
          isMusicMuted={isMusicMuted}
          hasShield={hasShield}
          hasJetpack={hasJetpack}
          onTogglePause={handleTogglePause}
          onToggleMute={handleToggleMute}
          onToggleMusic={handleToggleMusic}
        />
      )}

      {/* On-Screen Mobile Touch Controls */}
      {gameState === 'PLAYING' && (
        <div className="absolute bottom-3 left-0 right-0 px-4 flex items-center justify-between z-20 pointer-events-none">
          <div className="flex gap-2 pointer-events-auto">
            <button
              onPointerDown={() => engineRef.current?.setKey('left', true)}
              onPointerUp={() => engineRef.current?.setKey('left', false)}
              onPointerLeave={() => engineRef.current?.setKey('left', false)}
              className="w-12 h-12 rounded-xl bg-slate-900/70 border border-slate-700/80 active:bg-emerald-500/30 text-white flex items-center justify-center backdrop-blur-sm shadow-md"
              aria-label="Links bewegen"
            >
              <ChevronLeft className="w-6 h-6" />
            </button>
            <button
              onPointerDown={() => engineRef.current?.setKey('right', true)}
              onPointerUp={() => engineRef.current?.setKey('right', false)}
              onPointerLeave={() => engineRef.current?.setKey('right', false)}
              className="w-12 h-12 rounded-xl bg-slate-900/70 border border-slate-700/80 active:bg-emerald-500/30 text-white flex items-center justify-center backdrop-blur-sm shadow-md"
              aria-label="Rechts bewegen"
            >
              <ChevronRight className="w-6 h-6" />
            </button>
          </div>

          <div className="flex gap-2 pointer-events-auto">
            <button
              onClick={() => engineRef.current?.triggerShoot()}
              className="w-12 h-12 rounded-xl bg-cyan-950/70 border border-cyan-500/50 active:bg-cyan-500/40 text-cyan-300 flex items-center justify-center backdrop-blur-sm shadow-md"
              aria-label="Horn-Laser abfeuern"
              title="Horn-Laser"
            >
              <Crosshair className="w-6 h-6" />
            </button>
          </div>
        </div>
      )}

      {/* Fullscreen Button in corner */}
      <button
        onClick={toggleFullscreen}
        title={isFullscreen ? 'Vollbild beenden' : 'Vollbild'}
        className="absolute bottom-3 right-3 p-1.5 rounded-lg bg-slate-900/60 hover:bg-slate-900 text-slate-400 hover:text-white border border-slate-800 z-20 pointer-events-auto transition-colors hidden sm:flex"
      >
        {isFullscreen ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
      </button>

      {/* Initial Player Registration Modal (E-Mail, Name, Username) */}
      {!isProfileConfirmed && gameState === 'MENU' && (
        <PlayerRegistrationModal
          initialProfile={playerProfile}
          isSignedIn={isSignedIn}
          isSaving={isSavingProfile}
          errorMessage={profileError}
          onSubmit={onSubmitProfile}
          onSignOut={isSignedIn ? onSignOut : undefined}
        />
      )}

      {/* Start Menu Modal */}
      {isProfileConfirmed && gameState === 'MENU' && (
        <StartModal
          highScore={stats.highScore}
          username={playerProfile.username}
          onStartGame={handleStartOrRestart}
          onOpenShop={() => setShowShop(true)}
          onOpenInstructions={() => setShowInstructions(true)}
          onEditProfile={onEditProfile}
        />
      )}

      {/* Game Over Modal */}
      {gameState === 'GAME_OVER' && (
        <GameOverModal
          stats={stats}
          isNewHighScore={isNewHighScore}
          username={playerProfile.username}
          leaderboardSyncStatus={leaderboardSyncStatus}
          onRestart={handleStartOrRestart}
          onBackToMenu={() => setGameState('MENU')}
          onOpenShop={() => setShowShop(true)}
        />
      )}

      {/* Cosmetics & Accessories Shop */}
      {showShop && (
        <CosmeticsModal
          highScore={stats.highScore}
          activeCosmetics={engineRef.current?.activeCosmetics || {
            rudolphHorn: false,
            candyTrail: false,
            auroraAura: false,
          }}
          onUpdateCosmetics={handleUpdateCosmetics}
          onClose={() => setShowShop(false)}
        />
      )}

      {/* Instructions Modal */}
      {showInstructions && (
        <InstructionsModal onClose={() => setShowInstructions(false)} />
      )}
    </div>
  );
};
