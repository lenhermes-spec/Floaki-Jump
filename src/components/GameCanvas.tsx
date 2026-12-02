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
import { UsernameEntryModal } from './UsernameEntryModal';
import { SweepstakesModal } from './SweepstakesModal';
import { ChevronLeft, ChevronRight, Crosshair, Maximize2, Minimize2 } from 'lucide-react';

interface GameCanvasProps {
  playerProfile: PlayerProfile;
  hasUsername: boolean;
  isSweepstakesRegistered: boolean;
  isSignedIn: boolean;
  isSavingSweepstakes: boolean;
  sweepstakesError: string | null;
  leaderboardSyncStatus: 'saving' | 'saved' | 'new_best' | 'error' | null;
  onSubmitUsername: (username: string) => void;
  onEditUsername: () => void;
  onSubmitSweepstakes: (profile: PlayerProfile) => Promise<void>;
  onRoundComplete: (score: number, altitudeMeters: number) => void;
}

export const GameCanvas: React.FC<GameCanvasProps> = ({
  playerProfile,
  hasUsername,
  isSweepstakesRegistered,
  isSignedIn,
  isSavingSweepstakes,
  sweepstakesError,
  leaderboardSyncStatus,
  onSubmitUsername,
  onEditUsername,
  onSubmitSweepstakes,
  onRoundComplete,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const engineRef = useRef<GameEngine | null>(null);
  const onRoundCompleteRef = useRef(onRoundComplete);
  onRoundCompleteRef.current = onRoundComplete;
  const hasUsernameRef = useRef(hasUsername);
  hasUsernameRef.current = hasUsername;

  // React states
  const [gameState, setGameState] = useState<GameState>('MENU');
  const [stats, setStats] = useState<GameStats>({
    score: 0,
    highScore: 0,
    altitudeMeters: 0,
    monstersDefeated: 0,
    platformsBounced: 0,
    maxCombo: 0,
    elapsedSeconds: 0,
  });

  const [isPaused, setIsPaused] = useState<boolean>(false);
  const [hasShield, setHasShield] = useState<boolean>(false);
  const [hasJetpack, setHasJetpack] = useState<boolean>(false);

  // Modals
  const [showShop, setShowShop] = useState<boolean>(false);
  const [showInstructions, setShowInstructions] = useState<boolean>(false);
  const [showSweepstakes, setShowSweepstakes] = useState<boolean>(false);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [isNewHighScore, setIsNewHighScore] = useState<boolean>(false);
  const showSweepstakesRef = useRef(showSweepstakes);
  showSweepstakesRef.current = showSweepstakes;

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
    };
  }, []);

  // Keyboard Event Listeners
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (
        !hasUsernameRef.current ||
        showSweepstakesRef.current ||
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
    if (!engine || !hasUsernameRef.current) return;

    setShowShop(false);
    setShowInstructions(false);
    setShowSweepstakes(false);
    setIsNewHighScore(false);
    engine.startGame();
    setGameState('PLAYING');
    setIsPaused(false);
  };

  const handleTogglePause = () => {
    const engine = engineRef.current;
    if (!engine) return;

    engine.pauseGame();
    setIsPaused(engine.state === 'PAUSED');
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

  const handleSweepstakesSubmit = async (profile: PlayerProfile) => {
    try {
      await onSubmitSweepstakes(profile);
      setShowSweepstakes(false);
    } catch {
      // Error message is displayed inside SweepstakesModal via sweepstakesError prop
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
          hasShield={hasShield}
          hasJetpack={hasJetpack}
          onTogglePause={handleTogglePause}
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

      {/* Initial Username-Only Prompt */}
      {!hasUsername && gameState === 'MENU' && (
        <UsernameEntryModal
          initialUsername={playerProfile.username}
          onSubmit={onSubmitUsername}
        />
      )}

      {/* Start Menu Modal */}
      {hasUsername && gameState === 'MENU' && (
        <StartModal
          highScore={stats.highScore}
          username={playerProfile.username}
          isSweepstakesRegistered={isSweepstakesRegistered}
          onStartGame={handleStartOrRestart}
          onOpenShop={() => setShowShop(true)}
          onOpenInstructions={() => setShowInstructions(true)}
          onEditUsername={onEditUsername}
          onOpenSweepstakes={() => setShowSweepstakes(true)}
        />
      )}

      {/* Game Over Modal */}
      {gameState === 'GAME_OVER' && (
        <GameOverModal
          stats={stats}
          isNewHighScore={isNewHighScore}
          username={playerProfile.username}
          isSweepstakesRegistered={isSweepstakesRegistered}
          leaderboardSyncStatus={leaderboardSyncStatus}
          onRestart={handleStartOrRestart}
          onBackToMenu={() => setGameState('MENU')}
          onOpenShop={() => setShowShop(true)}
          onOpenSweepstakes={() => setShowSweepstakes(true)}
        />
      )}

      {/* Voluntary Sweepstakes Registration Modal */}
      {showSweepstakes && (
        <SweepstakesModal
          initialProfile={playerProfile}
          bestScore={Math.max(stats.score, stats.highScore)}
          isSignedIn={isSignedIn}
          isSaving={isSavingSweepstakes}
          errorMessage={sweepstakesError}
          onSubmit={handleSweepstakesSubmit}
          onClose={() => setShowSweepstakes(false)}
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
