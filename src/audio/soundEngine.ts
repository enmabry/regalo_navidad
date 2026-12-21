export type VoiceMood =
  | 'happy'
  | 'excited'
  | 'cheeky'
  | 'panicked'
  | 'celebrating'
  | 'smug'
  | 'loving';

class AnimalCrossingSoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private sfxGain: GainNode | null = null;
  private musicGain: GainNode | null = null;

  private isMuted = false;
  private isMusicEnabled = true;
  private musicTimer: number | null = null;
  private musicStep = 0;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;

    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      if (!AudioCtx) return null;

      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.isMuted ? 0 : 0.85;
      this.masterGain.connect(this.ctx.destination);

      this.sfxGain = this.ctx.createGain();
      this.sfxGain.gain.value = 0.9;
      this.sfxGain.connect(this.masterGain);

      this.musicGain = this.ctx.createGain();
      this.musicGain.gain.value = this.isMusicEnabled ? 0.12 : 0;
      this.musicGain.connect(this.masterGain);
    }

    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }

    return this.ctx;
  }

  public unlock() {
    const ctx = this.ensureContext();
    if (ctx && this.isMusicEnabled && this.musicTimer === null) {
      this.startCozyMusic();
    }
  }

  public getMuted() {
    return this.isMuted;
  }

  public getMusicEnabled() {
    return this.isMusicEnabled;
  }

  public setMuted(muted: boolean) {
    this.isMuted = muted;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(
        muted ? 0 : 0.85,
        this.ctx.currentTime,
        0.04
      );
    }
  }

  public setMusicEnabled(enabled: boolean) {
    this.isMusicEnabled = enabled;
    const ctx = this.ensureContext();
    if (this.musicGain && ctx) {
      this.musicGain.gain.setTargetAtTime(
        enabled ? 0.12 : 0,
        ctx.currentTime,
        0.1
      );
    }
    if (enabled && this.musicTimer === null) {
      this.startCozyMusic();
    } else if (!enabled && this.musicTimer !== null) {
      window.clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }

  /**
   * Animalese-style voice syllable synth!
   * Plays a cute formant-filtered babble syllable mapped to each spoken character.
   */
  public playAnimaleseChar(char: string, mood: VoiceMood = 'happy') {
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain || this.isMuted) return;

    const clean = char.toLowerCase();
    if (!/[a-záéíóúüñ!?]/i.test(clean)) return;

    const now = ctx.currentTime;

    // Base pitch per mood
    const moodConfig: Record<
      VoiceMood,
      { base: number; spread: number; duration: number; wave: OscillatorType }
    > = {
      happy: { base: 430, spread: 140, duration: 0.055, wave: 'triangle' },
      excited: { base: 510, spread: 190, duration: 0.052, wave: 'triangle' },
      cheeky: { base: 345, spread: 120, duration: 0.068, wave: 'sawtooth' },
      panicked: { base: 590, spread: 230, duration: 0.042, wave: 'triangle' },
      celebrating: { base: 530, spread: 180, duration: 0.055, wave: 'triangle' },
      smug: { base: 375, spread: 110, duration: 0.064, wave: 'triangle' },
      loving: { base: 405, spread: 105, duration: 0.065, wave: 'sine' },
    };

    const cfg = moodConfig[mood];
    const code = clean.charCodeAt(0);
    const vowelBoost = 'aeiouáéíóú'.includes(clean) ? 55 : 0;
    const pseudoRand = ((code * 37) % 100) / 100;
    let freq = cfg.base + pseudoRand * cfg.spread + vowelBoost;

    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc.type = cfg.wave;
    osc.frequency.setValueAtTime(freq, now);

    // Expressive pitch contour
    if (clean === '?') {
      osc.frequency.exponentialRampToValueAtTime(freq * 1.48, now + 0.09);
    } else if (clean === '!') {
      osc.frequency.exponentialRampToValueAtTime(freq * 1.32, now + 0.06);
    } else if (mood === 'cheeky') {
      osc.frequency.exponentialRampToValueAtTime(freq * 0.88, now + cfg.duration);
    } else {
      osc.frequency.exponentialRampToValueAtTime(
        freq * (1.06 + (pseudoRand - 0.5) * 0.14),
        now + cfg.duration
      );
    }

    // Formant-like bandpass filter so it sounds cute & vocal rather than beepy
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(
      'aeiouáéíóú'.includes(clean) ? 1450 : 1050,
      now
    );
    filter.Q.setValueAtTime(2.6, now);

    const peakGain = cfg.wave === 'sawtooth' ? 0.14 : 0.24;
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(peakGain, now + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + cfg.duration);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.sfxGain);

    osc.start(now);
    osc.stop(now + cfg.duration + 0.02);
  }

  /** Cozy wooden marimba pop on UI button clicks */
  public playButtonClick() {
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain || this.isMuted) return;

    const now = ctx.currentTime;
    this.playMarimbaNote(587.33, now, 0.09, 0.22); // D5
    this.playMarimbaNote(880.0, now + 0.035, 0.11, 0.16); // A5
  }

  /** Soft leaf tap on hover / selection */
  public playSoftPop(pitch = 660) {
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain || this.isMuted) return;

    const now = ctx.currentTime;
    this.playMarimbaNote(pitch, now, 0.08, 0.16);
  }

  /** Dialogue advance bubble sound */
  public playDialogueAdvance() {
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain || this.isMuted) return;

    const now = ctx.currentTime;
    this.playMarimbaNote(523.25, now, 0.07, 0.18); // C5
    this.playMarimbaNote(659.25, now + 0.045, 0.09, 0.18); // E5
  }

  /** Playful boing / cheeky insistence sound */
  public playCheekyBoing(level = 1) {
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain || this.isMuted) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    const startFreq = level === 1 ? 320 : 280;
    osc.frequency.setValueAtTime(startFreq, now);
    osc.frequency.exponentialRampToValueAtTime(startFreq * 1.65, now + 0.11);
    osc.frequency.exponentialRampToValueAtTime(startFreq * 1.15, now + 0.22);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.24, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.24);

    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.25);
  }

  /** Wooden roulette peg tick! Pitch rises gently with speedRatio (0..1) */
  public playWheelTick(speedRatio = 0.2) {
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain || this.isMuted) return;

    const now = ctx.currentTime;
    const clamped = Math.max(0, Math.min(1, speedRatio));
    const freq = 520 + clamped * 520;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, now);
    osc.frequency.exponentialRampToValueAtTime(freq * 0.45, now + 0.032);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.22, now + 0.004);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.038);

    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.045);
  }

  /** Animal Crossing item-get / prize reveal jingle! */
  public playPrizeFanfare() {
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain || this.isMuted) return;

    const now = ctx.currentTime;
    // Cozy rising major-9th glockenspiel + marimba fanfare
    const notes = [
      { f: 523.25, t: 0.0, d: 0.14 }, // C5
      { f: 659.25, t: 0.09, d: 0.14 }, // E5
      { f: 783.99, t: 0.18, d: 0.14 }, // G5
      { f: 987.77, t: 0.27, d: 0.16 }, // B5
      { f: 1046.5, t: 0.37, d: 0.45 }, // C6
      { f: 1318.5, t: 0.37, d: 0.45 }, // E6 (harmony)
    ];

    notes.forEach((n) => {
      this.playBellNote(n.f, now + n.t, n.d, 0.19);
    });
  }

  /** Huge festive celebration fanfare for "TODOS LOS PREMIOS!" */
  public playGrandFinaleFanfare() {
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain || this.isMuted) return;

    const now = ctx.currentTime;
    const notes = [
      { f: 523.25, t: 0.0, d: 0.12 }, // C5
      { f: 659.25, t: 0.08, d: 0.12 }, // E5
      { f: 783.99, t: 0.16, d: 0.12 }, // G5
      { f: 1046.5, t: 0.25, d: 0.16 }, // C6
      { f: 880.0, t: 0.38, d: 0.12 }, // A5
      { f: 987.77, t: 0.48, d: 0.12 }, // B5
      { f: 1046.5, t: 0.58, d: 0.65 }, // C6
      { f: 1318.51, t: 0.58, d: 0.65 }, // E6
      { f: 1567.98, t: 0.58, d: 0.65 }, // G6
    ];

    notes.forEach((n) => {
      this.playBellNote(n.f, now + n.t, n.d, 0.2);
    });

    // Sparkly sleigh shimmer
    [2093, 2349, 2637, 3136].forEach((f, idx) => {
      this.playBellNote(f, now + 0.65 + idx * 0.055, 0.25, 0.08);
    });
  }

  /** Cozy postal swoosh when submitting address */
  public playMailSent() {
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain || this.isMuted) return;

    const now = ctx.currentTime;
    this.playMarimbaNote(523.25, now, 0.1, 0.18);
    this.playMarimbaNote(659.25, now + 0.07, 0.1, 0.18);
    this.playMarimbaNote(783.99, now + 0.14, 0.16, 0.2);
  }

  /** Playful cheeky twist reveal chime */
  public playPlotTwist() {
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain || this.isMuted) return;

    const now = ctx.currentTime;
    this.playBellNote(587.33, now, 0.12, 0.18); // D5
    this.playBellNote(739.99, now + 0.1, 0.12, 0.18); // F#5
    this.playBellNote(880.0, now + 0.2, 0.32, 0.22); // A5
    this.playBellNote(1174.66, now + 0.26, 0.35, 0.16); // D6
  }

  /** Soft wooden tick when swapping two sprites in the match-3 mini-game */
  public playSwap() {
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain || this.isMuted) return;

    const now = ctx.currentTime;
    this.playMarimbaNote(493.88, now, 0.06, 0.15); // B4
    this.playMarimbaNote(659.25, now + 0.03, 0.07, 0.14); // E5
  }

  /** Ascending festive Candy-Crush style match chime that rises with combo level */
  public playMatchCombo(comboLevel = 1, isBigMatch = false) {
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain || this.isMuted) return;

    const now = ctx.currentTime;
    // Pentatonic major steps rising with combo
    const baseNotes = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66];
    const idx = Math.min(Math.max(0, comboLevel - 1), baseNotes.length - 1);
    const root = baseNotes[idx];

    this.playBellNote(root, now, 0.15, 0.2);
    this.playBellNote(root * 1.25, now + 0.055, 0.18, 0.18);
    this.playBellNote(root * 1.5, now + 0.11, 0.24, 0.19);
    if (isBigMatch || comboLevel >= 2) {
      this.playBellNote(root * 2, now + 0.16, 0.32, 0.16);
    }
  }

  private playMarimbaNote(
    freq: number,
    startTime: number,
    duration: number,
    volume: number
  ) {
    if (!this.ctx || !this.sfxGain) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, startTime);

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(volume, startTime + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(startTime);
    osc.stop(startTime + duration + 0.02);
  }

  private playBellNote(
    freq: number,
    startTime: number,
    duration: number,
    volume: number,
    dest?: AudioNode
  ) {
    if (!this.ctx) return;
    const target = dest || this.sfxGain;
    if (!target) return;

    const osc1 = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc1.type = 'sine';
    osc2.type = 'triangle';
    osc1.frequency.setValueAtTime(freq, startTime);
    osc2.frequency.setValueAtTime(freq * 2, startTime);

    const osc2Gain = this.ctx.createGain();
    osc2Gain.gain.value = 0.22;

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(volume, startTime + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    osc1.connect(gain);
    osc2.connect(osc2Gain);
    osc2Gain.connect(gain);
    gain.connect(target);

    osc1.start(startTime);
    osc2.start(startTime);
    osc1.stop(startTime + duration + 0.03);
    osc2.stop(startTime + duration + 0.03);
  }

  /**
   * Gentle Animal Crossing Winter / Toy Day Music Box Loop
   * Soft kalimba + bell waltz in F major / C major
   */
  private startCozyMusic() {
    if (this.musicTimer !== null) return;

    // 32-step gentle winter village melody (Hz, 0 = rest)
    const melody = [
      523.25, 0, 659.25, 783.99, 659.25, 0, 587.33, 523.25,
      440.0, 0, 523.25, 659.25, 587.33, 0, 0, 0,
      587.33, 0, 698.46, 880.0, 783.99, 0, 659.25, 587.33,
      523.25, 0, 587.33, 659.25, 523.25, 0, 0, 0,
    ];

    const bass = [
      261.63, 0, 0, 0, 196.0, 0, 0, 0,
      220.0, 0, 0, 0, 196.0, 0, 0, 0,
      174.61, 0, 0, 0, 261.63, 0, 0, 0,
      196.0, 0, 0, 0, 261.63, 0, 0, 0,
    ];

    this.musicTimer = window.setInterval(() => {
      if (!this.ctx || !this.musicGain || this.isMuted || !this.isMusicEnabled) {
        return;
      }
      if (this.ctx.state !== 'running') return;

      const now = this.ctx.currentTime;
      const idx = this.musicStep % melody.length;
      const mNote = melody[idx];
      const bNote = bass[idx];

      if (mNote > 0) {
        this.playBellNote(mNote, now, 0.55, 0.35, this.musicGain);
      }
      if (bNote > 0) {
        this.playBellNote(bNote, now, 0.9, 0.25, this.musicGain);
      }

      this.musicStep += 1;
    }, 460);
  }
}

export const soundEngine = new AnimalCrossingSoundEngine();
