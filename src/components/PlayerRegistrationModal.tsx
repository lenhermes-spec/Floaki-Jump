/**
 * Floaki Jump - Initial Player Registration Form (E-Mail, Name, Username & Consent)
 */

import React, { useState, useEffect } from 'react';
import { User, Mail, AtSign, ArrowRight, Loader2, LogOut } from 'lucide-react';
import { PlayerProfile } from '../types/game';
import { PROFILE_LIMITS, validateProfileInput } from '../firebase';

interface PlayerRegistrationModalProps {
  initialProfile: PlayerProfile;
  isSignedIn: boolean;
  isSaving: boolean;
  errorMessage: string | null;
  onSubmit: (profile: PlayerProfile) => Promise<void>;
  onSignOut?: () => Promise<void>;
}

export const PlayerRegistrationModal: React.FC<PlayerRegistrationModalProps> = ({
  initialProfile,
  isSignedIn,
  isSaving,
  errorMessage,
  onSubmit,
  onSignOut,
}) => {
  const [email, setEmail] = useState(initialProfile.email);
  const [name, setName] = useState(initialProfile.name);
  const [username, setUsername] = useState(initialProfile.username);
  const [acceptedTerms, setAcceptedTerms] = useState(Boolean(initialProfile.acceptedTerms));
  const [localError, setLocalError] = useState<string | null>(null);

  useEffect(() => {
    if (initialProfile.email && !email) setEmail(initialProfile.email);
    if (initialProfile.name && !name) setName(initialProfile.name);
    if (initialProfile.username && !username) setUsername(initialProfile.username);
    if (initialProfile.acceptedTerms) setAcceptedTerms(true);
  }, [
    initialProfile.email,
    initialProfile.name,
    initialProfile.username,
    initialProfile.acceptedTerms,
  ]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const candidate: PlayerProfile = {
      email: email.trim(),
      name: name.trim(),
      username: username.trim(),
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
    <div className="absolute inset-0 z-30 flex items-center justify-center p-3 sm:p-4 bg-slate-950/90 backdrop-blur-md">
      <div className="w-full max-w-md max-h-full overflow-y-auto bg-slate-900/95 border border-slate-800 rounded-2xl p-5 shadow-2xl shadow-emerald-950/30 flex flex-col">
        <div className="text-center mb-4">
          <h1 className="text-3xl font-black tracking-tight text-white">
            Floaki <span className="text-emerald-400">Jump</span>
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Trage deine Daten für das Spiel und die Live-Bestenliste ein.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <label
              htmlFor="player-email"
              className="block text-xs font-semibold text-slate-300 mb-1"
            >
              E-Mail-Adresse
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="player-email"
                type="email"
                required
                maxLength={PROFILE_LIMITS.EMAIL_MAX}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@beispiel.de"
                className="w-full pl-9 pr-3 py-2 bg-slate-950/80 border border-slate-700 rounded-xl text-sm text-white placeholder-slate-500 focus:outline-none focus:border-emerald-400 transition-colors"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="player-name"
              className="block text-xs font-semibold text-slate-300 mb-1"
            >
              Name
            </label>
            <div className="relative">
              <User className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="player-name"
                type="text"
                required
                maxLength={PROFILE_LIMITS.NAME_MAX}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Vor- und Nachname"
                className="w-full pl-9 pr-3 py-2 bg-slate-950/80 border border-slate-700 rounded-xl text-sm text-white placeholder-slate-500 focus:outline-none focus:border-emerald-400 transition-colors"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="player-username"
              className="block text-xs font-semibold text-slate-300 mb-1"
            >
              Username (sichtbar in der Bestenliste)
            </label>
            <div className="relative">
              <AtSign className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="player-username"
                type="text"
                required
                minLength={PROFILE_LIMITS.USERNAME_MIN}
                maxLength={PROFILE_LIMITS.USERNAME_MAX}
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="z.B. CyberFloaki"
                className="w-full pl-9 pr-3 py-2 bg-slate-950/80 border border-slate-700 rounded-xl text-sm text-white placeholder-slate-500 focus:outline-none focus:border-emerald-400 transition-colors"
              />
            </div>
          </div>

          <label
            htmlFor="player-accept-terms"
            className="flex items-start gap-2.5 p-3 rounded-xl bg-slate-950/70 border border-slate-800 cursor-pointer select-text hover:border-slate-700 transition-colors"
          >
            <input
              id="player-accept-terms"
              type="checkbox"
              checked={acceptedTerms}
              onChange={(e) => {
                setAcceptedTerms(e.target.checked);
                if (e.target.checked && localError) {
                  setLocalError(null);
                }
              }}
              className="mt-0.5 w-4 h-4 rounded border-slate-600 bg-slate-900 accent-emerald-500 shrink-0 cursor-pointer"
            />
            <span className="text-[11px] leading-relaxed text-slate-300">
              Ich habe die Teilnahmebedingungen und Datenschutzhinweise gelesen und akzeptiere diese. Ich bin damit einverstanden, dass meine Daten ausschließlich zur Durchführung des Gewinnspiels, zur Ermittlung des Gewinners und zur Kontaktaufnahme im Gewinnfall verarbeitet werden. Nach Abschluss des Gewinnspiels werden meine Daten gelöscht, sofern keine gesetzlichen Aufbewahrungspflichten bestehen.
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

          <button
            type="submit"
            disabled={isSaving || !acceptedTerms}
            className="w-full py-3 px-4 bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 disabled:opacity-50 disabled:cursor-not-allowed text-slate-950 font-bold rounded-xl shadow-lg shadow-emerald-500/20 flex items-center justify-center gap-2 text-sm transition-all cursor-pointer"
          >
            {isSaving ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Wird gespeichert...</span>
              </>
            ) : (
              <>
                <span>{isSignedIn ? 'Speichern & weiter' : 'Mit Google anmelden & weiter'}</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>

        {isSignedIn && onSignOut && (
          <button
            type="button"
            onClick={onSignOut}
            className="mt-2.5 text-xs text-slate-400 hover:text-slate-200 inline-flex items-center justify-center gap-1.5 py-1.5 transition-colors cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Konto wechseln / Abmelden</span>
          </button>
        )}
      </div>
    </div>
  );
};
