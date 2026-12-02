/**
 * Floaki Jump - Initial Username Entry Modal
 */

import React, { useState } from 'react';
import { AtSign, ArrowRight } from 'lucide-react';
import { PROFILE_LIMITS } from '../firebase';

interface UsernameEntryModalProps {
  initialUsername: string;
  onSubmit: (username: string) => void;
}

export const UsernameEntryModal: React.FC<UsernameEntryModalProps> = ({
  initialUsername,
  onSubmit,
}) => {
  const [username, setUsername] = useState(initialUsername);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = username.trim();
    if (
      trimmed.length < PROFILE_LIMITS.USERNAME_MIN ||
      trimmed.length > PROFILE_LIMITS.USERNAME_MAX ||
      !PROFILE_LIMITS.USERNAME_REGEX.test(trimmed)
    ) {
      setError(
        'Der Username muss 2–24 Zeichen lang sein (Buchstaben, Zahlen, _, -, . oder Leerzeichen).'
      );
      return;
    }
    setError(null);
    onSubmit(trimmed);
  };

  return (
    <div className="absolute inset-0 z-30 flex items-center justify-center p-4 bg-slate-950/90 backdrop-blur-md">
      <div className="w-full max-w-md bg-slate-900/95 border border-slate-800 rounded-2xl p-6 shadow-2xl shadow-emerald-950/30 flex flex-col">
        <div className="text-center mb-4">
          <h1 className="text-4xl font-black tracking-tight text-white drop-shadow-[0_0_20px_rgba(16,185,129,0.4)]">
            Floaki <span className="text-emerald-400">Jump</span>
          </h1>
          <p className="text-xs text-slate-400 mt-1.5">
            Gib deinen Usernamen ein, um direkt loszuspielen.
          </p>
        </div>

        <div className="relative my-2 flex items-center justify-center w-28 h-28 mx-auto">
          <div className="absolute inset-0 rounded-full bg-radial from-emerald-500/20 via-cyan-500/10 to-transparent" />
          <img
            src="/assets/aistudio/floaki_unicorn.png"
            alt="Floaki das Chrom-Einhorn"
            className="w-24 h-24 object-contain drop-shadow-[0_0_16px_rgba(56,189,248,0.5)]"
          />
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 mt-2">
          <div>
            <label
              htmlFor="initial-username"
              className="block text-xs font-semibold text-slate-300 mb-1.5"
            >
              Username
            </label>
            <div className="relative">
              <AtSign className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="initial-username"
                type="text"
                required
                autoFocus
                minLength={PROFILE_LIMITS.USERNAME_MIN}
                maxLength={PROFILE_LIMITS.USERNAME_MAX}
                value={username}
                onChange={(e) => {
                  setUsername(e.target.value);
                  if (error) setError(null);
                }}
                placeholder="z.B. CyberFloaki"
                className="w-full pl-9 pr-3 py-3 bg-slate-950/80 border border-slate-700 rounded-xl text-sm text-white placeholder-slate-500 focus:outline-none focus:border-emerald-400 transition-colors"
              />
            </div>
          </div>

          {error && (
            <div
              role="alert"
              className="p-2.5 rounded-lg bg-rose-500/15 border border-rose-500/40 text-xs text-rose-300"
            >
              {error}
            </div>
          )}

          <button
            type="submit"
            className="w-full py-3.5 px-4 bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-slate-950 font-bold rounded-xl shadow-lg shadow-emerald-500/25 flex items-center justify-center gap-2 text-sm transition-all cursor-pointer"
          >
            <span>Weiter zum Spiel</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
};
