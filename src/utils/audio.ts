/**
 * floaki Jump - Audio Synthesizer (Web Audio API)
 * Zero external audio files required, runs 100% reliably in all browsers.
 */

class SoundEngine {
  private ctx: AudioContext | null = null;
  private isMuted: boolean = false;
  private musicMuted: boolean = false;
  private sfxVolume: number = 0.5;
  private musicVolume: number = 0.35;
  private musicInterval: number | null = null;
  private musicStep: number = 0;
  private isPlayingMusic: boolean = false;

  constructor() {
    // AudioContext will be initialized on first user interaction
    const savedMute = localStorage.getItem('floaki_muted');
    if (savedMute !== null) {
      this.isMuted = savedMute === 'true';
    }
    const savedMusicMute = localStorage.getItem('floaki_music_muted');
    if (savedMusicMute !== null) {
      this.musicMuted = savedMusicMute === 'true';
    }
  }

  private initContext() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  public enableAudio() {
    this.initContext();
  }

  public setMuted(muted: boolean) {
    this.isMuted = muted;
    localStorage.setItem('floaki_muted', String(muted));
  }

  public getMuted(): boolean {
    return this.isMuted;
  }

  public setMusicMuted(muted: boolean) {
    this.musicMuted = muted;
    localStorage.setItem('floaki_music_muted', String(muted));
    if (muted) {
      this.stopMusic();
    } else {
      this.startMusic();
    }
  }

  public getMusicMuted(): boolean {
    return this.musicMuted;
  }

  // JUMP SOUND (Clean cyber bounce)
  public playJump() {
    if (this.isMuted) return;
    this.initContext();
    if (!this.ctx) return;

    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(280, now);
      osc.frequency.exponentialRampToValueAtTime(620, now + 0.12);

      gain.gain.setValueAtTime(0.25 * this.sfxVolume, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(now);
      osc.stop(now + 0.15);
    } catch {
      // Audio fallback silent
    }
  }

  // SPRING SOUND (High tech boing)
  public playSpring() {
    if (this.isMuted) return;
    this.initContext();
    if (!this.ctx) return;

    try {
      const now = this.ctx.currentTime;
      const osc1 = this.ctx.createOscillator();
      const osc2 = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc1.type = 'triangle';
      osc2.type = 'sine';

      osc1.frequency.setValueAtTime(350, now);
      osc1.frequency.exponentialRampToValueAtTime(980, now + 0.22);

      osc2.frequency.setValueAtTime(700, now);
      osc2.frequency.exponentialRampToValueAtTime(1400, now + 0.22);

      gain.gain.setValueAtTime(0.3 * this.sfxVolume, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);

      osc1.connect(gain);
      osc2.connect(gain);
      gain.connect(this.ctx.destination);

      osc1.start(now);
      osc2.start(now);
      osc1.stop(now + 0.25);
      osc2.stop(now + 0.25);
    } catch {
      // Fallback
    }
  }

  // TRAMPOLINE / STAR PAD SOUND
  public playTrampoline() {
    if (this.isMuted) return;
    this.initContext();
    if (!this.ctx) return;

    try {
      const now = this.ctx.currentTime;
      const notes = [523.25, 659.25, 783.99, 1046.5]; // C5, E5, G5, C6 arpeggio
      notes.forEach((freq, idx) => {
        const osc = this.ctx!.createOscillator();
        const gain = this.ctx!.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, now + idx * 0.04);
        gain.gain.setValueAtTime(0.2 * this.sfxVolume, now + idx * 0.04);
        gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.04 + 0.15);

        osc.connect(gain);
        gain.connect(this.ctx!.destination);
        osc.start(now + idx * 0.04);
        osc.stop(now + idx * 0.04 + 0.16);
      });
    } catch {
      // Fallback
    }
  }

  // FRAGILE PLATFORM BREAK (Digital Cyber Ice Shatter)
  public playShatter() {
    if (this.isMuted) return;
    this.initContext();
    if (!this.ctx) return;

    try {
      const now = this.ctx.currentTime;
      // White noise buffer
      const bufferSize = this.ctx.sampleRate * 0.18;
      const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.3));
      }

      const noise = this.ctx.createBufferSource();
      noise.buffer = buffer;

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'highpass';
      filter.frequency.setValueAtTime(1400, now);
      filter.frequency.linearRampToValueAtTime(600, now + 0.18);

      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.35 * this.sfxVolume, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);

      noise.connect(filter);
      filter.connect(gain);
      gain.connect(this.ctx.destination);

      noise.start(now);
      noise.stop(now + 0.2);
    } catch {
      // Fallback
    }
  }

  // COLLECT GIFT / POWERUP (Festive Cyber Bell)
  public playCollectGift() {
    if (this.isMuted) return;
    this.initContext();
    if (!this.ctx) return;

    try {
      const now = this.ctx.currentTime;
      const bellFreqs = [1318.51, 1567.98, 2093.0]; // E6, G6, C7 festive chimes
      bellFreqs.forEach((freq, idx) => {
        const osc = this.ctx!.createOscillator();
        const gain = this.ctx!.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + idx * 0.06);

        gain.gain.setValueAtTime(0.28 * this.sfxVolume, now + idx * 0.06);
        gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.06 + 0.35);

        osc.connect(gain);
        gain.connect(this.ctx!.destination);
        osc.start(now + idx * 0.06);
        osc.stop(now + idx * 0.06 + 0.36);
      });
    } catch {
      // Fallback
    }
  }

  // HORN LASER SHOT (Sci-fi Holiday Laser)
  public playLaser() {
    if (this.isMuted) return;
    this.initContext();
    if (!this.ctx) return;

    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(1200, now);
      osc.frequency.exponentialRampToValueAtTime(220, now + 0.12);

      gain.gain.setValueAtTime(0.2 * this.sfxVolume, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.13);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(now);
      osc.stop(now + 0.14);
    } catch {
      // Fallback
    }
  }

  // MONSTER POP / DESTROY
  public playMonsterPop() {
    if (this.isMuted) return;
    this.initContext();
    if (!this.ctx) return;

    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'square';
      osc.frequency.setValueAtTime(450, now);
      osc.frequency.exponentialRampToValueAtTime(120, now + 0.15);

      gain.gain.setValueAtTime(0.25 * this.sfxVolume, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(now);
      osc.stop(now + 0.17);
    } catch {
      // Fallback
    }
  }

  // JETPACK ROCKET BURST (Candy-Cane Thruster)
  public playJetpackPulse() {
    if (this.isMuted) return;
    this.initContext();
    if (!this.ctx) return;

    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(140 + Math.random() * 40, now);
      osc.frequency.linearRampToValueAtTime(260 + Math.random() * 50, now + 0.1);

      gain.gain.setValueAtTime(0.12 * this.sfxVolume, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(now);
      osc.stop(now + 0.1);
    } catch {
      // Fallback
    }
  }

  // GAME OVER (Gentle descending nostalgic Christmas chime)
  public playGameOver() {
    if (this.isMuted) return;
    this.initContext();
    if (!this.ctx) return;

    try {
      const now = this.ctx.currentTime;
      const notes = [440, 392, 349.23, 293.66, 261.63]; // A4, G4, F4, D4, C4
      notes.forEach((freq, idx) => {
        const osc = this.ctx!.createOscillator();
        const gain = this.ctx!.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + idx * 0.12);
        gain.gain.setValueAtTime(0.22 * this.sfxVolume, now + idx * 0.12);
        gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.12 + 0.3);

        osc.connect(gain);
        gain.connect(this.ctx!.destination);
        osc.start(now + idx * 0.12);
        osc.stop(now + idx * 0.12 + 0.32);
      });
    } catch {
      // Fallback
    }
  }

  // RETRO 8-BIT CYBER CHRISTMAS MUSIC SEQUENCER
  // Chiptune synthesized Jingle Bells + We Wish You a Merry Christmas
  public startMusic() {
    if (this.musicMuted || this.isPlayingMusic) return;
    this.initContext();
    if (!this.ctx) return;

    this.isPlayingMusic = true;
    this.musicStep = 0;

    // Melody: Notes in Hz (0 is rest)
    // Jingle bells opening + Christmas holiday vibes
    const E4 = 329.63, G4 = 392.00, C4 = 261.63, D4 = 293.66, F4 = 349.23;
    const A4 = 440.00, B4 = 493.88, C5 = 523.25;

    const melody: { note: number; dur: number }[] = [
      // Jingle bells motif
      { note: E4, dur: 1 }, { note: E4, dur: 1 }, { note: E4, dur: 2 },
      { note: E4, dur: 1 }, { note: E4, dur: 1 }, { note: E4, dur: 2 },
      { note: E4, dur: 1 }, { note: G4, dur: 1 }, { note: C4, dur: 1.5 }, { note: D4, dur: 0.5 },
      { note: E4, dur: 4 },
      // Second phrase
      { note: F4, dur: 1 }, { note: F4, dur: 1 }, { note: F4, dur: 1.5 }, { note: F4, dur: 0.5 },
      { note: F4, dur: 1 }, { note: E4, dur: 1 }, { note: E4, dur: 1 }, { note: E4, dur: 1 },
      { note: E4, dur: 1 }, { note: D4, dur: 1 }, { note: D4, dur: 1 }, { note: E4, dur: 1 },
      { note: D4, dur: 2 }, { note: G4, dur: 2 },
      // We wish you a merry Christmas phrase
      { note: C4, dur: 1.5 }, { note: F4, dur: 1.5 }, { note: F4, dur: 0.75 }, { note: G4, dur: 0.75 }, { note: F4, dur: 0.75 }, { note: E4, dur: 0.75 },
      { note: D4, dur: 1.5 }, { note: D4, dur: 1.5 }, { note: D4, dur: 1.5 },
      { note: G4, dur: 1.5 }, { note: G4, dur: 0.75 }, { note: A4, dur: 0.75 }, { note: G4, dur: 0.75 }, { note: F4, dur: 0.75 },
      { note: E4, dur: 1.5 }, { note: C4, dur: 1.5 }, { note: C4, dur: 1.5 },
      { note: A4, dur: 1.5 }, { note: A4, dur: 0.75 }, { note: B4, dur: 0.75 }, { note: A4, dur: 0.75 }, { note: G4, dur: 0.75 },
      { note: F4, dur: 1.5 }, { note: D4, dur: 1.5 },
      { note: C4, dur: 2 }, { note: C5, dur: 2 }
    ];

    const tempoMs = 175; // Fast lively 8-bit tempo

    const playNext = () => {
      if (!this.isPlayingMusic || this.musicMuted || !this.ctx) return;
      const current = melody[this.musicStep % melody.length];
      this.musicStep++;

      const now = this.ctx.currentTime;
      const noteDuration = current.dur * (tempoMs / 1000);

      if (current.note > 0) {
        // Melodic Lead (Festive Cyber Chime: Square + Triangle mix)
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = 'triangle';
        osc.frequency.setValueAtTime(current.note, now);

        // Chime envelope
        const vol = 0.12 * this.musicVolume;
        gain.gain.setValueAtTime(vol, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + noteDuration * 0.9);

        osc.connect(gain);
        gain.connect(this.ctx.destination);

        osc.start(now);
        osc.stop(now + noteDuration);

        // Add cyber bass pulse on beat 1 or root notes
        if (current.dur >= 1.5) {
          const bassOsc = this.ctx.createOscillator();
          const bassGain = this.ctx.createGain();
          bassOsc.type = 'sine';
          bassOsc.frequency.setValueAtTime(current.note / 2, now);
          bassGain.gain.setValueAtTime(0.08 * this.musicVolume, now);
          bassGain.gain.exponentialRampToValueAtTime(0.001, now + noteDuration * 0.8);
          bassOsc.connect(bassGain);
          bassGain.connect(this.ctx.destination);
          bassOsc.start(now);
          bassOsc.stop(now + noteDuration);
        }
      }

      this.musicInterval = window.setTimeout(playNext, noteDuration * 1000);
    };

    playNext();
  }

  public stopMusic() {
    this.isPlayingMusic = false;
    if (this.musicInterval !== null) {
      clearTimeout(this.musicInterval);
      this.musicInterval = null;
    }
  }
}

export const soundManager = new SoundEngine();
