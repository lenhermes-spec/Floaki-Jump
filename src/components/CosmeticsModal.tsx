/**
 * floaki Jump - Cosmetics & Cyber-Zubehör Modal
 * Unlocked via High-Score milestones
 */

import React, { useState, useEffect } from 'react';
import { X, Trophy, Sparkles, Check, Lock } from 'lucide-react';
import { COSMETICS_LIST } from '../game/constants';
import { FloakiCosmetic } from '../types/game';

interface CosmeticsModalProps {
  highScore: number;
  activeCosmetics: {
    rudolphHorn: boolean;
    candyTrail: boolean;
    auroraAura: boolean;
  };
  onUpdateCosmetics: (cosmetics: {
    rudolphHorn: boolean;
    candyTrail: boolean;
    auroraAura: boolean;
  }) => void;
  onClose: () => void;
}

export const CosmeticsModal: React.FC<CosmeticsModalProps> = ({
  highScore,
  activeCosmetics,
  onUpdateCosmetics,
  onClose,
}) => {
  const [cosmetics, setCosmetics] = useState<FloakiCosmetic[]>([]);

  useEffect(() => {
    setCosmetics(
      COSMETICS_LIST.map((item) => ({
        ...item,
        unlocked: highScore >= item.requiredScore,
      }))
    );
  }, [highScore]);

  const toggleEquip = (itemId: string) => {
    const newCosmetics = { ...activeCosmetics };
    if (itemId === 'rudolph_laser_horn') {
      newCosmetics.rudolphHorn = !newCosmetics.rudolphHorn;
    } else if (itemId === 'candy_rocket_trail') {
      newCosmetics.candyTrail = !newCosmetics.candyTrail;
    } else if (itemId === 'aurora_borealis_aura') {
      newCosmetics.auroraAura = !newCosmetics.auroraAura;
    }
    onUpdateCosmetics(newCosmetics);
  };

  const isEquipped = (itemId: string): boolean => {
    if (itemId === 'rudolph_laser_horn') return activeCosmetics.rudolphHorn;
    if (itemId === 'candy_rocket_trail') return activeCosmetics.candyTrail;
    if (itemId === 'aurora_borealis_aura') return activeCosmetics.auroraAura;
    return false;
  };

  return (
    <div className="absolute inset-0 z-40 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md">
      <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-2xl flex flex-col max-h-[90vh]">
        {/* Modal Header */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-emerald-400" />
            <h3 className="text-lg font-bold text-white">Floaki Cyber-Zubehör</h3>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5 bg-slate-800/80 px-2.5 py-1 rounded-lg border border-amber-500/30 text-xs font-mono font-bold text-amber-300">
              <Trophy className="w-3.5 h-3.5 text-amber-400" />
              <span>Rekord: {highScore.toLocaleString()}</span>
            </div>
            <button
              onClick={onClose}
              className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Unicorn Model with Live Glow */}
        <div className="my-3 py-3 flex items-center justify-center bg-slate-950/60 rounded-xl border border-slate-800/80 relative overflow-hidden">
          <img
            src="/assets/aistudio/floaki_unicorn.png"
            alt="Floaki das Chrom-Einhorn"
            className="w-28 h-24 object-contain drop-shadow-[0_0_12px_rgba(56,189,248,0.4)]"
          />
        </div>

        {/* Item List */}
        <div className="space-y-2.5 overflow-y-auto pr-1 flex-1 py-1">
          {cosmetics.map((item) => {
            const equipped = isEquipped(item.id);
            const isUnlocked = highScore >= item.requiredScore;

            return (
              <div
                key={item.id}
                className={`p-3 rounded-xl border flex items-center justify-between gap-3 transition-colors ${
                  isUnlocked
                    ? 'bg-slate-800/50 border-slate-700/60'
                    : 'bg-slate-900/60 border-slate-800/80 opacity-80'
                }`}
              >
                <div className="flex flex-col text-left">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-bold text-white">{item.name}</span>
                    {equipped && (
                      <span className="text-[10px] font-bold text-emerald-400 bg-emerald-500/10 border border-emerald-500/30 px-1.5 py-0.5 rounded">
                        Aktiv
                      </span>
                    )}
                  </div>
                  <span className="text-xs text-slate-400 mt-0.5 leading-snug">
                    {item.description}
                  </span>
                  {!isUnlocked && (
                    <span className="text-[11px] font-mono text-amber-400 mt-1 flex items-center gap-1">
                      <Lock className="w-3 h-3" />
                      Freischaltung ab {item.requiredScore.toLocaleString()} Punkten
                    </span>
                  )}
                </div>

                {/* Equip Action */}
                <div className="shrink-0">
                  {isUnlocked ? (
                    <button
                      onClick={() => toggleEquip(item.id)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                        equipped
                          ? 'bg-emerald-500 text-slate-950 hover:bg-emerald-400'
                          : 'bg-slate-700 hover:bg-slate-600 text-slate-200'
                      }`}
                    >
                      {equipped ? 'Ausgerüstet' : 'Ausrüsten'}
                    </button>
                  ) : (
                    <div className="px-3 py-1.5 rounded-lg text-xs font-mono font-bold bg-slate-800 text-slate-500 border border-slate-700/40 flex items-center gap-1">
                      <Lock className="w-3 h-3" />
                      <span>Gesperrt</span>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Modal Close Button */}
        <button
          onClick={onClose}
          className="w-full mt-3 py-2.5 bg-slate-800 hover:bg-slate-700 text-white rounded-xl text-xs font-semibold transition-colors cursor-pointer"
        >
          Fertig
        </button>
      </div>
    </div>
  );
};
