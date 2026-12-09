/**
 * Floaki Jump - Optional Sweepstakes Registration Modal (Gewinnspiel + AGB Checkbox)
 */

import React, { useState, useEffect } from 'react';
import {
  User,
  Mail,
  AtSign,
  ArrowRight,
  Loader2,
  X,
  Gift,
  Trophy,
  ShieldCheck,
  FileText,
  Lock,
} from 'lucide-react';
import { PlayerProfile } from '../types/game';
import { PROFILE_LIMITS, validateProfileInput } from '../firebase';

interface SweepstakesModalProps {
  initialProfile: PlayerProfile;
  bestAltitudeMeters?: number;
  isSignedIn: boolean;
  isSaving: boolean;
  errorMessage: string | null;
  onSubmit: (profile: PlayerProfile) => Promise<void>;
  onClose: () => void;
}

export const SweepstakesModal: React.FC<SweepstakesModalProps> = ({
  initialProfile,
  bestAltitudeMeters = 0,
  isSignedIn,
  isSaving,
  errorMessage,
  onSubmit,
  onClose,
}) => {
  const [email, setEmail] = useState(initialProfile.email);
  const [name, setName] = useState(initialProfile.name);
  const assignedUsername = initialProfile.username;
  const [acceptedTerms, setAcceptedTerms] = useState(Boolean(initialProfile.acceptedTerms));
  const [localError, setLocalError] = useState<string | null>(null);

  useEffect(() => {
    if (initialProfile.email && !email) setEmail(initialProfile.email);
    if (initialProfile.name && !name) setName(initialProfile.name);
    if (initialProfile.acceptedTerms) setAcceptedTerms(true);
  }, [
    initialProfile.email,
    initialProfile.name,
    initialProfile.acceptedTerms,
  ]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const candidate: PlayerProfile = {
      email: email.trim(),
      name: name.trim(),
      username: assignedUsername.trim(),
      acceptedTerms,
    };
    const validationErr = validateProfileInput(candidate);
    if (validationErr) {
      setLocalError(validationErr);
      return;
    }
    setLocalError(null);
    await onSubmit(candidate);
  };

  const displayError = localError || errorMessage;

  return (
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
      className="absolute inset-0 z-40 flex items-center justify-center p-3 sm:p-4 bg-slate-950/90 backdrop-blur-md"
    >
      <div className="w-full max-w-md max-h-full overflow-y-auto bg-slate-900/95 border border-amber-400/35 rounded-2xl shadow-2xl shadow-amber-950/30 flex flex-col">
        {/* Festive Top Header */}
        <div className="relative px-5 pt-5 pb-4 bg-gradient-to-br from-amber-500/20 via-emerald-500/15 to-slate-900 border-b border-slate-800/80">
          <div className="pointer-events-none absolute -top-10 left-1/2 -translate-x-1/2 w-56 h-28 rounded-full bg-radial from-amber-400/25 via-emerald-400/10 to-transparent blur-xl" />

          <button
            type="button"
            onClick={onClose}
            aria-label="Schließen"
            className="absolute top-3 right-3 z-20 w-9 h-9 rounded-lg flex items-center justify-center text-slate-300 hover:text-white hover:bg-slate-800/80 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>

          <div className="relative z-10 flex flex-col items-center text-center pt-1">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-amber-400/25 to-emerald-500/20 border border-amber-300/45 flex items-center justify-center shadow-lg shadow-amber-500/15 mb-3">
              <Gift className="w-6 h-6 text-amber-300" />
            </div>

            <h2 className="text-xl font-black text-white tracking-tight text-balance">
              Floaki Jump Gewinnspiel
            </h2>
            <p className="text-xs font-semibold text-amber-300 mt-1.5 max-w-sm leading-relaxed">
              Sichere dir die Chance auf attraktive Gewinne wie FLOAK Powerbanks, Caps und exklusive Audit-Gutscheine
            </p>
            <p className="text-xs text-slate-300 mt-1 max-w-xs leading-relaxed">
              Melde dich freiwillig an und sichere dir deine Gewinnchance. Dein Score bleibt erhalten und lässt sich jederzeit verbessern.
            </p>

            {bestAltitudeMeters > 0 && (
              <div className="mt-2.5 flex items-center gap-1.5 text-xs text-amber-300 font-medium">
                <Trophy className="w-3.5 h-3.5 shrink-0" />
                <span>Aktueller Bestwert:</span>
                <span className="font-mono font-bold text-white tabular-nums">
                  {bestAltitudeMeters.toLocaleString()} m
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-5 space-y-3">
          <div>
            <div className="flex items-center justify-between mb-1">
              <span className="block text-xs font-semibold text-slate-300">
                Username (zufällig zugeordnet)
              </span>
              <span className="inline-flex items-center gap-1 text-[11px] text-slate-400">
                <Lock className="w-3 h-3" />
                <span>Fest zugeteilt</span>
              </span>
            </div>
            <div className="w-full px-3 py-2.5 bg-slate-950/60 border border-slate-800 rounded-xl text-sm text-emerald-300 font-semibold flex items-center gap-2">
              <AtSign className="w-4 h-4 text-slate-400 shrink-0" />
              <span className="truncate">{assignedUsername}</span>
            </div>
          </div>

          <div>
            <label
              htmlFor="sweepstakes-name"
              className="block text-xs font-semibold text-slate-300 mb-1"
            >
              Name
            </label>
            <div className="relative group">
              <User className="w-4 h-4 text-slate-400 group-focus-within:text-amber-300 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none transition-colors" />
              <input
                id="sweepstakes-name"
                type="text"
                required
                maxLength={PROFILE_LIMITS.NAME_MAX}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Vor- und Nachname"
                className="w-full pl-9 pr-3 py-2.5 bg-slate-950/85 border border-slate-700/80 rounded-xl text-sm text-white placeholder-slate-500 focus:outline-none focus:border-amber-400 focus:ring-1 focus:ring-amber-400/30 transition-colors"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="sweepstakes-email"
              className="block text-xs font-semibold text-slate-300 mb-1"
            >
              E-Mail-Adresse (für die Gewinnbenachrichtigung)
            </label>
            <div className="relative group">
              <Mail className="w-4 h-4 text-slate-400 group-focus-within:text-amber-300 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none transition-colors" />
              <input
                id="sweepstakes-email"
                type="email"
                required
                maxLength={PROFILE_LIMITS.EMAIL_MAX}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@beispiel.de"
                className="w-full pl-9 pr-3 py-2.5 bg-slate-950/85 border border-slate-700/80 rounded-xl text-sm text-white placeholder-slate-500 focus:outline-none focus:border-amber-400 focus:ring-1 focus:ring-amber-400/30 transition-colors"
              />
            </div>
          </div>

          <label
            htmlFor="sweepstakes-accept-terms"
            className={`flex items-start gap-2.5 p-3 rounded-xl border cursor-pointer select-text transition-colors ${
              acceptedTerms
                ? 'bg-emerald-950/35 border-emerald-500/50'
                : 'bg-slate-950/75 border-slate-700/80 hover:border-amber-400/40'
            }`}
          >
            <input
              id="sweepstakes-accept-terms"
              type="checkbox"
              checked={acceptedTerms}
              onChange={(e) => {
                setAcceptedTerms(e.target.checked);
                if (e.target.checked && localError) {
                  setLocalError(null);
                }
              }}
              className="mt-0.5 w-4 h-4 rounded border-slate-600 bg-slate-900 accent-emerald-400 shrink-0 cursor-pointer"
            />
            <span className="text-[11px] leading-relaxed text-slate-300">
              Ich habe die{' '}
              <a
                href="/assets/aistudio/Gewinnspiel_AGB_c0a22715.pdf"
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => e.stopPropagation()}
                className="text-amber-300 hover:text-amber-200 underline underline-offset-2 font-semibold"
              >
                Teilnahmebedingungen und Datenschutzhinweise
              </a>{' '}
              gelesen und akzeptiere diese. Ich bin damit einverstanden, dass meine Daten ausschließlich zur Durchführung des Gewinnspiels, zur Ermittlung des Gewinners und zur Kontaktaufnahme im Gewinnfall verarbeitet werden. Nach Abschluss des Gewinnspiels werden meine Daten gelöscht, sofern keine gesetzlichen Aufbewahrungspflichten bestehen.
              <span className="block mt-1.5">
                <a
                  href="/assets/aistudio/Gewinnspiel_AGB_c0a22715.pdf"
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(e) => e.stopPropagation()}
                  className="inline-flex items-center gap-1 text-amber-300 hover:text-amber-200 underline underline-offset-2 font-semibold"
                >
                  <FileText className="w-3.5 h-3.5 shrink-0" />
                  <span>Weitere Informationen zu den AGBs (PDF öffnen)</span>
                </a>
              </span>
            </span>
          </label>

          {displayError && (
            <div
              role="alert"
              className="p-2.5 rounded-lg bg-rose-500/15 border border-rose-500/40 text-xs text-rose-300"
            >
              {displayError}
            </div>
          )}

          <div className="flex flex-col gap-2 pt-1">
            <button
              type="submit"
              disabled={isSaving || !acceptedTerms}
              className="w-full py-3 px-4 bg-gradient-to-r from-amber-400 via-amber-300 to-emerald-400 hover:from-amber-300 hover:via-amber-200 hover:to-emerald-300 disabled:opacity-45 disabled:cursor-not-allowed text-slate-950 font-extrabold rounded-xl shadow-lg shadow-amber-500/20 flex items-center justify-center gap-2 text-sm transition-all cursor-pointer"
            >
              {isSaving ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Wird gespeichert...</span>
                </>
              ) : (
                <>
                  <ShieldCheck className="w-4 h-4 shrink-0" />
                  <span>
                    {isSignedIn ? 'Jetzt fürs Gewinnspiel anmelden' : 'Mit Google anmelden & teilnehmen'}
                  </span>
                  <ArrowRight className="w-4 h-4 shrink-0" />
                </>
              )}
            </button>

            <button
              type="button"
              onClick={onClose}
              className="w-full py-2 px-4 text-xs text-slate-400 hover:text-white transition-colors cursor-pointer"
            >
              Ohne Anmeldung weiterspielen
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
