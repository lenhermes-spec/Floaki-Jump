/**
 * floaki Jump - How to Play & Platform Guide
 */

import React, { useEffect } from 'react';
import { X, Sparkles, Zap, Shield, Target, Crosshair, ArrowUp } from 'lucide-react';

interface InstructionsModalProps {
  onClose: () => void;
}

export const InstructionsModal: React.FC<InstructionsModalProps> = ({ onClose }) => {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  return (
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
      className="absolute inset-0 z-40 flex items-center justify-center p-3 sm:p-4 bg-slate-950/85 backdrop-blur-md"
    >
      <div className="relative w-full max-w-md max-h-full bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-2xl flex flex-col">
        {/* Header */}
        <div className="shrink-0 flex items-center justify-between pb-3 border-b border-slate-800">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-emerald-400" />
            <h3 className="text-lg font-bold text-white">Spielanleitung</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Schließen"
            title="Zurück zur Startseite"
            className="w-9 h-9 rounded-lg bg-slate-800/80 hover:bg-slate-700 border border-slate-700/80 flex items-center justify-center text-slate-200 hover:text-white transition-colors cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content list */}
        <div className="space-y-4 overflow-y-auto min-h-0 pr-1 flex-1 py-3 text-xs text-slate-300">
          {/* Objective */}
          <div>
            <h4 className="font-bold text-white uppercase text-[11px] tracking-wider text-emerald-400 mb-1">
              Ziel des Spiels
            </h4>
            <p className="leading-relaxed">
              Steuere das silberne Cyber-Einhorn <strong>Floaki</strong> so hoch wie möglich! 
              <strong> Wichtig:</strong> Je höher du kommst, desto <em>weniger Plattformen</em> erscheinen – präzises Springen ist überlebenswichtig!
            </p>
          </div>

          {/* Steuerung */}
          <div>
            <h4 className="font-bold text-white uppercase text-[11px] tracking-wider text-cyan-400 mb-1">
              Steuerung
            </h4>
            <ul className="space-y-1 list-disc list-inside text-slate-300">
              <li><strong className="text-white">← →</strong> oder <strong className="text-white">A / D</strong>: Horizontal bewegen</li>
              <li><strong className="text-white">Leertaste / Klick</strong>: Horn-Laser nach oben abfeuern</li>
              <li><strong className="text-white">Touch & Drag</strong>: Wische auf dem Display nach links/rechts</li>
              <li><strong className="text-white">Bildschirmrand</strong>: Fliege durch die Wand und erscheine auf der Gegenseite!</li>
            </ul>
          </div>

          {/* Plattformen */}
          <div>
            <h4 className="font-bold text-white uppercase text-[11px] tracking-wider text-emerald-400 mb-1.5">
              Digitale Neon-Plattformen (Stufenweiser Einstieg)
            </h4>
            <div className="space-y-2">
              <div className="flex items-center gap-2 bg-slate-950/60 p-2 rounded-lg border border-emerald-500/30">
                <div className="w-8 h-2.5 rounded-full bg-emerald-500 shadow-[0_0_8px_#10b981] shrink-0" />
                <div>
                  <span className="font-bold text-emerald-300">Neon-Tanne:</span> Solide, feste Standard-Plattform (von Beginn an).
                </div>
              </div>

              <div className="flex items-center gap-2 bg-slate-950/60 p-2 rounded-lg border border-cyan-500/30">
                <div className="w-8 h-2.5 rounded-full bg-cyan-400 shadow-[0_0_8px_#06b6d4] shrink-0" />
                <div>
                  <span className="font-bold text-cyan-300">Laser-Eis (Beweglich):</span> Gleitet horizontal (erscheint sanft ab 300 m).
                </div>
              </div>

              <div className="flex items-center gap-2 bg-slate-950/60 p-2 rounded-lg border border-rose-500/30">
                <div className="w-8 h-2.5 rounded-full bg-rose-500 shadow-[0_0_8px_#f43f5e] shrink-0" />
                <div>
                  <span className="font-bold text-rose-300">Glitch-Kristall (Zerbrechlich):</span> Erscheint ab 600 m. <strong>Gibt genau 1 Sprung</strong> und zerbricht danach sofort – kein zweiter Sprung möglich!
                </div>
              </div>
            </div>
          </div>

          {/* Tech-Monster */}
          <div>
            <h4 className="font-bold text-white uppercase text-[11px] tracking-wider text-rose-400 mb-1.5">
              Tech-Monster (ab 1.000 m)
            </h4>
            <div className="space-y-2">
              <div className="flex items-start gap-2 bg-slate-950/60 p-2 rounded-lg border border-amber-500/30">
                <span className="text-base shrink-0 mt-0.5">🍪</span>
                <div>
                  <strong className="text-amber-300">Digital Cookie:</strong> Fliegender Cyber-Keks mit Platinenbahnen. Schieße ihn mit dem Laser ab oder springe auf seinen Kopf!
                </div>
              </div>

              <div className="flex items-start gap-2 bg-slate-950/60 p-2 rounded-lg border border-rose-500/30">
                <Crosshair className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                <div>
                  <strong className="text-rose-300">Ad-Blocker:</strong> Hexagonales Schutzschild. Absoluter Berührungs-Alarm ohne Schild!
                </div>
              </div>
            </div>
          </div>

          {/* Gadgets */}
          <div>
            <h4 className="font-bold text-white uppercase text-[11px] tracking-wider text-amber-400 mb-1.5">
              High-Tech Gadgets
            </h4>
            <div className="grid grid-cols-2 gap-2">
              <div className="flex items-start gap-1.5 bg-slate-950/50 p-2 rounded-lg border border-slate-800">
                <Zap className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                <span><strong>Zuckerstangen-Jetpack:</strong> Zieht Floaki sekundenlang rasant nach oben</span>
              </div>
              <div className="flex items-start gap-1.5 bg-slate-950/50 p-2 rounded-lg border border-slate-800">
                <Shield className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
                <span><strong>Sternen-Schild:</strong> Wehrt eine Kollision mit Tech-Monstern ab</span>
              </div>
              <div className="flex items-start gap-1.5 bg-slate-950/50 p-2 rounded-lg border border-slate-800">
                <ArrowUp className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <span><strong>Quantum-Feder:</strong> Katapultiert dich für Super-Sprünge empor</span>
              </div>
              <div className="flex items-start gap-1.5 bg-slate-950/50 p-2 rounded-lg border border-slate-800">
                <Target className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
                <span><strong>Horn-Laser:</strong> Schießt Cookies und Ad-Blocker aus der Bahn</span>
              </div>
            </div>
          </div>
        </div>

        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          className="shrink-0 w-full mt-2 py-2.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold rounded-xl text-xs transition-colors cursor-pointer"
        >
          Alles verstanden, los geht's!
        </button>
      </div>
    </div>
  );
};
