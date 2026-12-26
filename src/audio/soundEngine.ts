import { OPENING_MELODY, midiToFreq, pickRandomMelody, type Melody } from './melodies';

type AudioContextConstructor = typeof AudioContext;

interface WebkitWindow extends Window {
  AudioContext?: AudioContextConstructor;
  webkitAudioContext?: AudioContextConstructor;
}

type BackgroundMode = 'none' | 'menu' | 'round';

interface ActiveVoice {
  osc: OscillatorNode;
  gain: GainNode;
}

const MASTER_VOLUME = 0.95;
const BGM_VOLUME = 0.52;
const SFX_VOLUME = 0.95;
const ECHO_RETURN = 0.16;
const MAX_PENDING_ACTIONS = 4;
const DEFAULT_CHORD = [60, 64, 67];

class SoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private bgmGain: GainNode | null = null;
  private bgmFilter: BiquadFilterNode | null = null;
  private sfxFilter: BiquadFilterNode | null = null;
  private echoSend: GainNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;

  private muted = false;
  private paused = false;
  private pageHidden = false;
  private visibilityBound = false;

  private currentMelody: Melody = pickRandomMelody();
  private currentChord: number[] = DEFAULT_CHORD;
  private chimeIndex = 0;

  private bgMode: BackgroundMode = 'none';
  private bgTimer: number | null = null;
  private bgStep = 0;
  private duckTimer: number | null = null;

  private activeBgVoices: Set<ActiveVoice> = new Set();
  private pendingActions: Array<() => void> = [];

  unlock(): void {
    this.bindVisibilityListener();
    const ctx = this.ensureContext();
    if (!ctx) {
      return;
    }

    // Wake mobile WebView audio pipelines reliably on first user gesture
    try {
      const silent = ctx.createBuffer(1, 1, ctx.sampleRate);
      const source = ctx.createBufferSource();
      source.buffer = silent;
      source.connect(ctx.destination);
      source.start(ctx.currentTime);
    } catch {
      // Ignore if temporarily unavailable
    }

    if (ctx.state === 'running') {
      this.onContextRunning();
      return;
    }

    this.resumeContext(ctx);
  }

  isUnlocked(): boolean {
    return this.ctx !== null && this.ctx.state === 'running';
  }

  getAudioState(): string {
    return this.ctx ? this.ctx.state : 'none';
  }

  setMuted(muted: boolean): void {
    this.muted = muted;
    if (this.ctx && this.masterGain) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setTargetAtTime(this.getTargetMasterGain(), now, 0.015);
    }

    if (muted) {
      this.clearBgTimer();
      this.stopActiveBgVoices();
      this.pendingActions.length = 0;
    } else if (this.canPlayBg()) {
      this.restoreBgmGainNow();
      this.ensureBgTimerRunning();
    }
  }

  isMuted(): boolean {
    return this.muted;
  }

  setPaused(paused: boolean): void {
    if (this.paused === paused) {
      return;
    }
    this.paused = paused;

    if (paused) {
      this.clearBgTimer();
      this.clearDuckTimer();
      if (this.ctx && this.bgmGain) {
        const now = this.ctx.currentTime;
        this.bgmGain.gain.cancelScheduledValues(now);
        this.bgmGain.gain.setTargetAtTime(0, now, 0.008); // ~25ms smooth silence
      }
    } else {
      if (this.ctx && this.bgmGain && !this.muted) {
        const now = this.ctx.currentTime;
        this.bgmGain.gain.cancelScheduledValues(now);
        this.bgmGain.gain.setTargetAtTime(BGM_VOLUME, now, 0.02);
      }
      if (this.canPlayBg()) {
        this.ensureBgTimerRunning();
      }
    }
  }

  isPaused(): boolean {
    return this.paused;
  }

  startMenuMusic(): void {
    this.bindVisibilityListener();
    if (this.bgMode === 'menu') {
      // Seamless continuity across Title <-> Select screens
      this.ensureBgTimerRunning();
      return;
    }

    // Cut any previous round music cleanly with zero trailing bleed
    this.clearBgTimer();
    this.stopActiveBgVoices();
    this.clearDuckTimer();

    this.bgMode = 'menu';
    this.bgStep = 0;
    this.currentChord = OPENING_MELODY.notes[0]?.chord ?? DEFAULT_CHORD;
    this.restoreBgmGainNow();
    this.ensureBgTimerRunning();
  }

  startRoundMusic(): string {
    this.bindVisibilityListener();

    // Immediately silence OPENING_MELODY (or prior song) so zero tail notes leak!
    this.clearBgTimer();
    this.stopActiveBgVoices();
    this.clearDuckTimer();

    this.currentMelody = pickRandomMelody(this.currentMelody.id);
    this.currentChord = this.currentMelody.notes[0]?.chord ?? DEFAULT_CHORD;
    this.chimeIndex = 0;
    this.bgMode = 'round';
    this.bgStep = 0;

    this.restoreBgmGainNow();
    this.ensureBgTimerRunning();
    return this.currentMelody.id;
  }

  isRoundMusicPlaying(): boolean {
    return this.bgMode === 'round' && !this.muted && !this.paused;
  }

  stopBackgroundMusic(): void {
    this.bgMode = 'none';
    this.clearBgTimer();
    this.stopActiveBgVoices();
    this.clearDuckTimer();
  }

  startNewMelody(): string {
    return this.startRoundMusic();
  }

  getCurrentMelodyName(): string {
    return this.currentMelody.name;
  }

  /**
   * Plays a crystalline, high-octave chime derived from the currently playing song's
   * active chord/scale so taps are ALWAYS 100% harmonious regardless of timing or speed.
   */
  playNextMelodyNote(isGolden = false): void {
    this.playWithUnlock(() => {
      const ctx = this.ctx;
      if (!ctx) {
        return;
      }

      const palette = this.getHighChordPalette();
      const midi = palette[this.chimeIndex % palette.length];
      this.chimeIndex = (this.chimeIndex + 1) % palette.length;

      const now = ctx.currentTime;
      this.duckBgm(0.84, 120);

      // Short, sparkling toy-bell / high xylophone chime floating cleanly above BGM
      this.playCrystalChime(midiToFreq(midi), now, 0.24, 0.56);

      if (isGolden) {
        const arp = [palette[0], palette[1], palette[2]];
        arp.forEach((noteMidi, idx) => {
          const start = now + 0.048 * (idx + 1);
          this.playCrystalChime(midiToFreq(noteMidi), start, 0.36, 0.44 - idx * 0.04);
        });
        this.playSparkleBell(midiToFreq(Math.min(96, palette[0] + 12)), now + 0.14, 0.48, 0.22);
      }
    });
  }

  playTreeShake(level: 1 | 2 | 3): void {
    this.playWithUnlock(() => {
      const ctx = this.ctx;
      if (!ctx || !this.sfxFilter || !this.masterGain || !this.echoSend) {
        return;
      }

      const now = ctx.currentTime;
      const pitchBoost = (level - 1) * 0.22;
      this.duckBgm(0.84, 180);

      // 1. Hollow wooden trunk thump (routed to masterGain so highpass doesn't thin it out)
      const thumpOsc = ctx.createOscillator();
      const thumpGain = ctx.createGain();
      thumpOsc.type = 'sine';
      const baseThump = 132 + level * 16;
      thumpOsc.frequency.setValueAtTime(baseThump, now);
      thumpOsc.frequency.exponentialRampToValueAtTime(76, now + 0.095);

      thumpGain.gain.setValueAtTime(0.0001, now);
      thumpGain.gain.linearRampToValueAtTime(0.24 + level * 0.035, now + 0.008);
      thumpGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.125);

      thumpOsc.connect(thumpGain);
      thumpGain.connect(this.masterGain);
      thumpOsc.start(now);
      thumpOsc.stop(now + 0.14);

      // 2. Soft leaf rustle using filtered noise
      const noise = this.createNoiseSource(ctx);
      if (noise) {
        const filter = ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.setValueAtTime(1150 + level * 220, now);
        filter.frequency.exponentialRampToValueAtTime(1900 + level * 260, now + 0.16);
        filter.Q.setValueAtTime(1.2, now);

        const rustleGain = ctx.createGain();
        const duration = 0.22 + level * 0.04;
        rustleGain.gain.setValueAtTime(0.0001, now);
        rustleGain.gain.linearRampToValueAtTime(0.14 + level * 0.03, now + 0.03);
        rustleGain.gain.exponentialRampToValueAtTime(0.02, now + duration * 0.65);
        rustleGain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

        noise.connect(filter);
        filter.connect(rustleGain);
        rustleGain.connect(this.sfxFilter);
        rustleGain.connect(this.echoSend);
        noise.start(now);
        noise.stop(now + duration + 0.02);
      }

      // 3. Cute cartoon "boing / wobble" rising with shake level
      const boingOsc = ctx.createOscillator();
      const boingFilter = ctx.createBiquadFilter();
      const boingGain = ctx.createGain();

      boingOsc.type = 'triangle';
      const startFreq = 260 * (1 + pitchBoost);
      const peakFreq = 420 * (1 + pitchBoost);
      const settleFreq = 335 * (1 + pitchBoost);

      boingOsc.frequency.setValueAtTime(startFreq, now + 0.01);
      boingOsc.frequency.exponentialRampToValueAtTime(peakFreq, now + 0.08);
      boingOsc.frequency.exponentialRampToValueAtTime(settleFreq * 0.94, now + 0.14);
      boingOsc.frequency.exponentialRampToValueAtTime(settleFreq * 1.08, now + 0.2);
      boingOsc.frequency.exponentialRampToValueAtTime(settleFreq, now + 0.26);

      boingFilter.type = 'lowpass';
      boingFilter.frequency.setValueAtTime(1950, now);

      boingGain.gain.setValueAtTime(0.0001, now + 0.01);
      boingGain.gain.linearRampToValueAtTime(0.2 + level * 0.03, now + 0.028);
      boingGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.29);

      boingOsc.connect(boingFilter);
      boingFilter.connect(boingGain);
      boingGain.connect(this.sfxFilter);
      boingGain.connect(this.echoSend);

      boingOsc.start(now + 0.01);
      boingOsc.stop(now + 0.31);
    });
  }

  playFruitDrop(): void {
    this.playWithUnlock(() => {
      const ctx = this.ctx;
      if (!ctx || !this.sfxFilter || !this.echoSend) {
        return;
      }

      const now = ctx.currentTime;
      this.duckBgm(0.86, 110);

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(380, now);
      osc.frequency.exponentialRampToValueAtTime(760, now + 0.075);
      osc.frequency.exponentialRampToValueAtTime(600, now + 0.11);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.3, now + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.13);

      osc.connect(gain);
      gain.connect(this.sfxFilter);
      gain.connect(this.echoSend);
      osc.start(now);
      osc.stop(now + 0.15);

      const dropOsc = ctx.createOscillator();
      const dropGain = ctx.createGain();
      dropOsc.type = 'sine';
      dropOsc.frequency.setValueAtTime(620, now + 0.03);
      dropOsc.frequency.exponentialRampToValueAtTime(920, now + 0.09);

      dropGain.gain.setValueAtTime(0.0001, now + 0.03);
      dropGain.gain.linearRampToValueAtTime(0.12, now + 0.04);
      dropGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.11);

      dropOsc.connect(dropGain);
      dropGain.connect(this.sfxFilter);
      dropOsc.start(now + 0.03);
      dropOsc.stop(now + 0.125);
    });
  }

  playSelect(): void {
    this.playWithUnlock(() => {
      const ctx = this.ctx;
      if (!ctx) {
        return;
      }

      const now = ctx.currentTime;
      this.duckBgm(0.82, 160);
      // Bright cheerful two-note "tın-dın" (G5 -> C6)
      this.playCrystalChime(midiToFreq(79), now, 0.24, 0.62);
      this.playCrystalChime(midiToFreq(84), now + 0.068, 0.32, 0.7);
    });
  }

  playCelebration(): void {
    this.playWithUnlock(() => {
      const ctx = this.ctx;
      if (!ctx || !this.sfxFilter || !this.masterGain || !this.echoSend) {
        return;
      }

      const now = ctx.currentTime;
      // Temporarily duck background music smoothly so the fanfare shines without clashing
      this.duckBgm(0.32, 1800);

      const fanfareNotes: ReadonlyArray<{ midi: number; offset: number; dur: number; vel: number }> = [
        { midi: 72, offset: 0.0, dur: 0.38, vel: 0.78 },
        { midi: 76, offset: 0.09, dur: 0.38, vel: 0.82 },
        { midi: 79, offset: 0.18, dur: 0.42, vel: 0.86 },
        { midi: 84, offset: 0.28, dur: 0.54, vel: 0.92 },
        { midi: 79, offset: 0.4, dur: 0.32, vel: 0.68 },
        { midi: 84, offset: 0.49, dur: 0.76, vel: 0.94 },
        { midi: 88, offset: 0.54, dur: 0.8, vel: 0.72 },
        { midi: 91, offset: 0.59, dur: 0.88, vel: 0.68 },
      ];

      for (const note of fanfareNotes) {
        this.playSfxMarimba(midiToFreq(note.midi), now + note.offset, note.dur, note.vel, 0.35);
      }

      // Warm bass punctuation directly to masterGain
      this.playStandaloneBass(midiToFreq(48), now, 0.5, 0.24);
      this.playStandaloneBass(midiToFreq(48), now + 0.49, 0.9, 0.28);

      // Sparkling chimes
      const sparkles: ReadonlyArray<{ midi: number; offset: number; gain: number }> = [
        { midi: 84, offset: 0.68, gain: 0.18 },
        { midi: 88, offset: 0.82, gain: 0.16 },
        { midi: 91, offset: 0.96, gain: 0.15 },
        { midi: 96, offset: 1.12, gain: 0.14 },
        { midi: 91, offset: 1.32, gain: 0.1 },
        { midi: 96, offset: 1.48, gain: 0.08 },
      ];

      for (const sparkle of sparkles) {
        this.playSparkleBell(midiToFreq(sparkle.midi), now + sparkle.offset, 0.48, sparkle.gain);
      }

      // Warm synthetic applause shimmer
      const clapCount = 10;
      for (let i = 0; i < clapCount; i++) {
        const time = now + 0.18 + i * 0.125 + (i % 2 === 0 ? 0.01 : -0.015);
        const decay = 1 - (i / clapCount) * 0.52;
        this.playSoftClap(ctx, time, 0.09 * decay, 1280 + (i % 3) * 320);
      }
    });
  }

  playBalloonPop(): void {
    this.playWithUnlock(() => {
      const ctx = this.ctx;
      if (!ctx || !this.sfxFilter || !this.echoSend) {
        return;
      }

      const now = ctx.currentTime;
      this.duckBgm(0.84, 130);

      const noise = this.createNoiseSource(ctx);
      if (noise) {
        const filter = ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.setValueAtTime(1020, now);
        filter.frequency.exponentialRampToValueAtTime(480, now + 0.065);
        filter.Q.setValueAtTime(1.1, now);

        const puffGain = ctx.createGain();
        puffGain.gain.setValueAtTime(0.0001, now);
        puffGain.gain.linearRampToValueAtTime(0.32, now + 0.005);
        puffGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.075);

        noise.connect(filter);
        filter.connect(puffGain);
        puffGain.connect(this.sfxFilter);
        puffGain.connect(this.echoSend);
        noise.start(now);
        noise.stop(now + 0.09);
      }

      const popOsc = ctx.createOscillator();
      const popGain = ctx.createGain();
      popOsc.type = 'sine';
      popOsc.frequency.setValueAtTime(520, now);
      popOsc.frequency.exponentialRampToValueAtTime(220, now + 0.075);

      popGain.gain.setValueAtTime(0.0001, now);
      popGain.gain.linearRampToValueAtTime(0.28, now + 0.004);
      popGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.085);

      popOsc.connect(popGain);
      popGain.connect(this.sfxFilter);
      popOsc.start(now);
      popOsc.stop(now + 0.1);

      const palette = this.getHighChordPalette();
      this.playSparkleBell(midiToFreq(palette[0]), now + 0.032, 0.34, 0.2);
      this.playSparkleBell(midiToFreq(palette[2]), now + 0.088, 0.38, 0.15);
    });
  }

  playBubblePop(): void {
    this.playWithUnlock(() => {
      const ctx = this.ctx;
      if (!ctx || !this.sfxFilter || !this.echoSend) {
        return;
      }

      const now = ctx.currentTime;
      this.duckBgm(0.84, 130);

      const bubbleOsc = ctx.createOscillator();
      const bubbleGain = ctx.createGain();
      bubbleOsc.type = 'sine';
      bubbleOsc.frequency.setValueAtTime(420, now);
      bubbleOsc.frequency.exponentialRampToValueAtTime(1180, now + 0.068);

      bubbleGain.gain.setValueAtTime(0.0001, now);
      bubbleGain.gain.linearRampToValueAtTime(0.3, now + 0.009);
      bubbleGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.088);

      bubbleOsc.connect(bubbleGain);
      bubbleGain.connect(this.sfxFilter);
      bubbleGain.connect(this.echoSend);
      bubbleOsc.start(now);
      bubbleOsc.stop(now + 0.1);

      const chimeOsc = ctx.createOscillator();
      const chimeGain = ctx.createGain();
      chimeOsc.type = 'sine';
      chimeOsc.frequency.setValueAtTime(midiToFreq(84), now + 0.03);
      chimeOsc.frequency.exponentialRampToValueAtTime(midiToFreq(96), now + 0.18);

      chimeGain.gain.setValueAtTime(0.0001, now + 0.03);
      chimeGain.gain.linearRampToValueAtTime(0.18, now + 0.048);
      chimeGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.32);

      chimeOsc.connect(chimeGain);
      chimeGain.connect(this.sfxFilter);
      chimeGain.connect(this.echoSend);
      chimeOsc.start(now + 0.03);
      chimeOsc.stop(now + 0.34);
    });
  }

  playMagicBurst(): void {
    this.playWithUnlock(() => {
      const ctx = this.ctx;
      if (!ctx) {
        return;
      }

      const now = ctx.currentTime;
      this.duckBgm(0.75, 420);

      // Ascending rainbow sparkle harp derived from current chord + scale
      const basePalette = this.getHighChordPalette();
      const arpNotes = [
        basePalette[0] - 12,
        basePalette[1] - 12,
        basePalette[2] - 12,
        basePalette[0],
        basePalette[1],
        basePalette[2],
        Math.min(96, basePalette[3]),
      ];

      arpNotes.forEach((midi, idx) => {
        const start = now + idx * 0.042;
        const freq = midiToFreq(midi);
        this.playSparkleBell(freq, start, 0.46, 0.22 - idx * 0.012);
        if (idx % 2 === 0) {
          this.playCrystalChime(freq, start, 0.28, 0.34);
        }
      });
    });
  }

  playGiggle(): void {
    this.playWithUnlock(() => {
      const ctx = this.ctx;
      if (!ctx || !this.sfxFilter || !this.echoSend) {
        return;
      }

      const now = ctx.currentTime;
      this.duckBgm(0.84, 180);

      const chirps: ReadonlyArray<{ start: number; from: number; to: number; peak: number }> = [
        { start: 0.0, from: 680, to: 900, peak: 0.22 },
        { start: 0.082, from: 790, to: 1050, peak: 0.24 },
        { start: 0.168, from: 910, to: 1210, peak: 0.26 },
      ];

      for (const chirp of chirps) {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        const t = now + chirp.start;
        osc.frequency.setValueAtTime(chirp.from, t);
        osc.frequency.exponentialRampToValueAtTime(chirp.to, t + 0.052);
        osc.frequency.exponentialRampToValueAtTime(chirp.from * 1.12, t + 0.072);

        gain.gain.setValueAtTime(0.0001, t);
        gain.gain.linearRampToValueAtTime(chirp.peak, t + 0.01);
        gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.08);

        osc.connect(gain);
        gain.connect(this.sfxFilter);
        gain.connect(this.echoSend);
        osc.start(t);
        osc.stop(t + 0.092);
      }

      const palette = this.getHighChordPalette();
      this.playSparkleBell(midiToFreq(palette[2]), now + 0.2, 0.26, 0.12);
    });
  }

  private ensureContext(): AudioContext | null {
    if (this.ctx) {
      return this.ctx;
    }

    if (typeof window === 'undefined') {
      return null;
    }

    const win = window as WebkitWindow;
    const AudioCtx = win.AudioContext ?? win.webkitAudioContext;
    if (!AudioCtx) {
      return null;
    }

    try {
      const ctx = new AudioCtx();

      // Master dynamics compressor/limiter -> destination
      const compressor = ctx.createDynamicsCompressor();
      compressor.threshold.setValueAtTime(-10, ctx.currentTime);
      compressor.knee.setValueAtTime(16, ctx.currentTime);
      compressor.ratio.setValueAtTime(6, ctx.currentTime);
      compressor.attack.setValueAtTime(0.003, ctx.currentTime);
      compressor.release.setValueAtTime(0.12, ctx.currentTime);

      const masterGain = ctx.createGain();
      masterGain.gain.setValueAtTime(this.getTargetMasterGain(), ctx.currentTime);

      // --- BGM Bus: warm lowpass 2400Hz tucked cleanly under tap chimes ---
      const bgmFilter = ctx.createBiquadFilter();
      bgmFilter.type = 'lowpass';
      bgmFilter.frequency.setValueAtTime(2400, ctx.currentTime);
      bgmFilter.Q.setValueAtTime(0.7, ctx.currentTime);

      const bgmGain = ctx.createGain();
      bgmGain.gain.setValueAtTime(this.paused ? 0 : BGM_VOLUME, ctx.currentTime);

      bgmFilter.connect(bgmGain);
      bgmGain.connect(masterGain);

      // --- SFX Bus: crisp highpass 360Hz so chimes never muddy the bass ---
      const sfxFilter = ctx.createBiquadFilter();
      sfxFilter.type = 'highpass';
      sfxFilter.frequency.setValueAtTime(360, ctx.currentTime);
      sfxFilter.Q.setValueAtTime(0.65, ctx.currentTime);

      const sfxGain = ctx.createGain();
      sfxGain.gain.setValueAtTime(SFX_VOLUME, ctx.currentTime);

      sfxFilter.connect(sfxGain);
      sfxGain.connect(masterGain);

      // --- Lightweight DelayNode echo inside try/catch (no ConvolverNode!) ---
      const echoSend = ctx.createGain();
      echoSend.gain.setValueAtTime(0.2, ctx.currentTime);

      try {
        const delay = ctx.createDelay(0.5);
        delay.delayTime.setValueAtTime(0.145, ctx.currentTime);

        const delayFilter = ctx.createBiquadFilter();
        delayFilter.type = 'lowpass';
        delayFilter.frequency.setValueAtTime(2200, ctx.currentTime);

        const delayFeedback = ctx.createGain();
        delayFeedback.gain.setValueAtTime(0.16, ctx.currentTime);

        const echoReturn = ctx.createGain();
        echoReturn.gain.setValueAtTime(ECHO_RETURN, ctx.currentTime);

        echoSend.connect(delay);
        delay.connect(delayFilter);
        delayFilter.connect(delayFeedback);
        delayFeedback.connect(delay);
        delayFilter.connect(echoReturn);
        echoReturn.connect(masterGain);
      } catch {
        // Direct dry buses continue reliably even if DelayNode fails
      }

      masterGain.connect(compressor);
      compressor.connect(ctx.destination);

      ctx.onstatechange = () => {
        if (ctx.state === 'running') {
          this.onContextRunning();
        }
      };

      this.ctx = ctx;
      this.masterGain = masterGain;
      this.bgmGain = bgmGain;
      this.bgmFilter = bgmFilter;
      this.sfxFilter = sfxFilter;
      this.echoSend = echoSend;
      this.noiseBuffer = this.createNoiseBuffer(ctx, 1.0);

      return ctx;
    } catch {
      return null;
    }
  }

  private resumeContext(ctx: AudioContext): void {
    if (ctx.state === 'running') {
      return;
    }

    // Always invoke resume() without blocking behind an earlier pending pre-gesture promise.
    try {
      void ctx
        .resume()
        .then(() => {
          if (ctx.state === 'running') {
            this.onContextRunning();
          }
        })
        .catch(() => {
          // Next user gesture will retry resume() directly
        });
    } catch {
      // Ignore transient resume error
    }
  }

  private onContextRunning(): void {
    this.flushPendingActions();
    if (this.canPlayBg()) {
      this.restoreBgmGainNow();
      this.ensureBgTimerRunning();
    }
  }

  private playWithUnlock(action: () => void): void {
    if (this.muted) {
      return;
    }

    const ctx = this.ensureContext();
    if (!ctx) {
      return;
    }

    if (ctx.state === 'running') {
      action();
      return;
    }

    if (this.pendingActions.length >= MAX_PENDING_ACTIONS) {
      this.pendingActions.shift();
    }
    this.pendingActions.push(action);
    this.resumeContext(ctx);
  }

  private flushPendingActions(): void {
    if (this.muted || this.pendingActions.length === 0) {
      this.pendingActions.length = 0;
      return;
    }

    const actions = this.pendingActions.splice(0, this.pendingActions.length);
    for (const action of actions) {
      try {
        action();
      } catch {
        // Never break remaining queued sounds
      }
    }
  }

  private bindVisibilityListener(): void {
    if (this.visibilityBound || typeof document === 'undefined') {
      return;
    }

    this.visibilityBound = true;
    this.pageHidden = document.hidden;

    document.addEventListener('visibilitychange', () => {
      this.pageHidden = document.hidden;
      if (this.pageHidden) {
        this.clearBgTimer();
      } else if (this.canPlayBg()) {
        this.ensureBgTimerRunning();
      }
    });
  }

  private getTargetMasterGain(): number {
    return this.muted ? 0 : MASTER_VOLUME;
  }

  private canPlayBg(): boolean {
    return !this.muted && !this.paused && !this.pageHidden && this.bgMode !== 'none';
  }

  private restoreBgmGainNow(): void {
    if (!this.ctx || !this.bgmGain) {
      return;
    }
    const target = this.muted || this.paused ? 0 : BGM_VOLUME;
    const now = this.ctx.currentTime;
    this.bgmGain.gain.cancelScheduledValues(now);
    this.bgmGain.gain.setTargetAtTime(target, now, 0.015);
  }

  private duckBgm(multiplier: number, durationMs: number): void {
    if (!this.ctx || !this.bgmGain || this.muted || this.paused) {
      return;
    }

    const now = this.ctx.currentTime;
    this.bgmGain.gain.cancelScheduledValues(now);
    this.bgmGain.gain.setTargetAtTime(BGM_VOLUME * multiplier, now, 0.012);

    this.clearDuckTimer();
    if (typeof window !== 'undefined') {
      this.duckTimer = window.setTimeout(() => {
        this.duckTimer = null;
        if (this.ctx && this.bgmGain && !this.muted && !this.paused) {
          const restoreTime = this.ctx.currentTime;
          this.bgmGain.gain.cancelScheduledValues(restoreTime);
          this.bgmGain.gain.setTargetAtTime(BGM_VOLUME, restoreTime, 0.06);
        }
      }, durationMs);
    }
  }

  private clearDuckTimer(): void {
    if (this.duckTimer !== null && typeof window !== 'undefined') {
      window.clearTimeout(this.duckTimer);
      this.duckTimer = null;
    }
  }

  private getActiveBgMelody(): Melody | null {
    if (this.bgMode === 'menu') {
      return OPENING_MELODY;
    }
    if (this.bgMode === 'round') {
      return this.currentMelody;
    }
    return null;
  }

  private ensureBgTimerRunning(): void {
    if (!this.canPlayBg()) {
      return;
    }

    const ctx = this.ensureContext();
    if (!ctx) {
      return;
    }

    if (ctx.state !== 'running') {
      this.resumeContext(ctx);
      return;
    }

    if (this.bgTimer !== null) {
      return;
    }

    this.scheduleNextBgStep();
  }

  private clearBgTimer(): void {
    if (this.bgTimer !== null && typeof window !== 'undefined') {
      window.clearTimeout(this.bgTimer);
      this.bgTimer = null;
    }
  }

  private stopActiveBgVoices(): void {
    if (this.activeBgVoices.size === 0) {
      return;
    }

    const ctx = this.ctx;
    const voices = Array.from(this.activeBgVoices);
    this.activeBgVoices.clear();

    if (!ctx) {
      return;
    }

    const now = ctx.currentTime;
    for (const voice of voices) {
      try {
        voice.gain.gain.cancelScheduledValues(now);
        voice.gain.gain.setValueAtTime(Math.max(0.0001, voice.gain.gain.value), now);
        voice.gain.gain.linearRampToValueAtTime(0.0001, now + 0.03);
        voice.osc.stop(now + 0.035);
      } catch {
        // Voice may already have ended
      }
    }
  }

  private scheduleNextBgStep(): void {
    if (!this.canPlayBg()) {
      this.clearBgTimer();
      return;
    }

    const ctx = this.ctx;
    if (!ctx || ctx.state !== 'running') {
      this.clearBgTimer();
      return;
    }

    const melody = this.getActiveBgMelody();
    if (!melody || melody.notes.length === 0) {
      this.clearBgTimer();
      return;
    }

    const beatMs = 60000 / melody.bpm;

    // End of melody reached: pause gently for 1 beat, then loop menu or rotate to next PD song
    if (this.bgStep >= melody.notes.length) {
      this.bgStep = 0;
      if (this.bgMode === 'round') {
        this.currentMelody = pickRandomMelody(this.currentMelody.id);
        this.currentChord = this.currentMelody.notes[0]?.chord ?? DEFAULT_CHORD;
      } else {
        this.currentChord = OPENING_MELODY.notes[0]?.chord ?? DEFAULT_CHORD;
      }

      if (typeof window !== 'undefined') {
        this.bgTimer = window.setTimeout(() => {
          this.bgTimer = null;
          this.scheduleNextBgStep();
        }, beatMs);
      }
      return;
    }

    const note = melody.notes[this.bgStep];
    this.bgStep += 1;

    if (note.chord && note.chord.length > 0) {
      this.currentChord = note.chord;
    }

    const stepMs = Math.max(80, note.beats * beatMs);
    const stepSeconds = stepMs / 1000;
    const now = ctx.currentTime;
    const isMenu = this.bgMode === 'menu';

    if (note.midi > 0) {
      const noteVel = isMenu ? 0.62 : 0.52;
      const noteDur = Math.max(0.18, stepSeconds * 0.94);
      this.playBgmMarimba(midiToFreq(note.midi), now, noteDur, noteVel);
    }

    if (note.bass && note.bass > 0) {
      const bassVel = isMenu ? 0.34 : 0.28;
      const bassDur = Math.max(0.45, stepSeconds * 2.1);
      this.playBgmBass(midiToFreq(note.bass), now, bassDur, bassVel);
    }

    if (typeof window !== 'undefined') {
      this.bgTimer = window.setTimeout(() => {
        this.bgTimer = null;
        this.scheduleNextBgStep();
      }, stepMs);
    }
  }

  /**
   * Builds a 4-note ascending crystalline palette strictly from the active song's
   * chord tones in the sweet G5–A6 register so tap chimes are ALWAYS 100% harmonic.
   */
  private getHighChordPalette(): number[] {
    const sourceChord = this.currentChord.length > 0 ? this.currentChord : DEFAULT_CHORD;
    const pcSet = new Set(sourceChord.map((m) => ((m % 12) + 12) % 12));

    const palette: number[] = [];
    for (let midi = 79; midi <= 96 && palette.length < 4; midi++) {
      if (pcSet.has(midi % 12)) {
        palette.push(midi);
      }
    }

    if (palette.length < 4) {
      const scaleSet = new Set(this.currentMelody.scale.map((pc) => ((pc % 12) + 12) % 12));
      for (let midi = 79; midi <= 96 && palette.length < 4; midi++) {
        if (scaleSet.has(midi % 12) && !palette.includes(midi)) {
          palette.push(midi);
        }
      }
      palette.sort((a, b) => a - b);
    }

    return palette.length >= 3 ? palette : [84, 88, 91, 96];
  }

  private playBgmMarimba(
    freq: number,
    startTime: number,
    duration: number,
    velocity: number,
  ): void {
    const ctx = this.ctx;
    if (!ctx || !this.bgmFilter) {
      return;
    }

    const pitchScale = Math.max(0.68, Math.min(1.12, 520 / freq));
    const bodyDuration = duration * pitchScale;

    this.scheduleTrackedBgPartial(ctx, this.bgmFilter, 'sine', freq, startTime, 0.005, bodyDuration, velocity * 0.62);
    this.scheduleTrackedBgPartial(ctx, this.bgmFilter, 'sine', freq * 2, startTime, 0.004, bodyDuration * 0.45, velocity * 0.16);
    this.scheduleTrackedBgPartial(
      ctx,
      this.bgmFilter,
      'sine',
      freq * 4,
      startTime,
      0.002,
      Math.min(0.085, bodyDuration * 0.22),
      velocity * 0.09,
    );
  }

  private playBgmBass(
    freq: number,
    startTime: number,
    duration: number,
    amplitude: number,
  ): void {
    const ctx = this.ctx;
    if (!ctx || !this.bgmFilter) {
      return;
    }

    this.scheduleTrackedBgPartial(ctx, this.bgmFilter, 'sine', freq, startTime, 0.012, duration, amplitude);
    this.scheduleTrackedBgPartial(ctx, this.bgmFilter, 'triangle', freq * 2, startTime, 0.012, duration * 0.5, amplitude * 0.2);
  }

  private scheduleTrackedBgPartial(
    ctx: AudioContext,
    destination: AudioNode,
    type: OscillatorType,
    freq: number,
    startTime: number,
    attack: number,
    decay: number,
    amplitude: number,
  ): void {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, startTime);

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(Math.max(0.0002, amplitude), startTime + attack);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + attack + decay);

    osc.connect(gain);
    gain.connect(destination);

    const voice: ActiveVoice = { osc, gain };
    this.activeBgVoices.add(voice);
    osc.onended = () => {
      this.activeBgVoices.delete(voice);
    };

    const stopTime = startTime + attack + decay + 0.025;
    osc.start(startTime);
    osc.stop(stopTime);
  }

  /**
   * Short, sparkling high-octave crystal chime / toy celesta tone routed through SFX bus.
   */
  private playCrystalChime(
    freq: number,
    startTime: number,
    duration: number,
    amplitude: number,
  ): void {
    const ctx = this.ctx;
    if (!ctx || !this.sfxFilter || !this.echoSend) {
      return;
    }

    const dry = ctx.createGain();
    dry.gain.setValueAtTime(1, startTime);
    const wet = ctx.createGain();
    wet.gain.setValueAtTime(0.24, startTime);

    dry.connect(this.sfxFilter);
    wet.connect(this.echoSend);

    this.schedulePartial(ctx, dry, 'sine', freq, startTime, 0.003, duration, amplitude);
    this.schedulePartial(ctx, wet, 'sine', freq, startTime, 0.003, duration, amplitude * 0.7);
    this.schedulePartial(ctx, dry, 'sine', freq * 2, startTime, 0.002, duration * 0.48, amplitude * 0.28);
    this.schedulePartial(ctx, dry, 'triangle', freq * 3, startTime, 0.0015, 0.045, amplitude * 0.14);
  }

  private playSfxMarimba(
    freq: number,
    startTime: number,
    duration: number,
    velocity: number,
    echoAmount: number,
  ): void {
    const ctx = this.ctx;
    if (!ctx || !this.sfxFilter || !this.echoSend) {
      return;
    }

    const pitchScale = Math.max(0.62, Math.min(1.12, 520 / freq));
    const bodyDuration = duration * pitchScale;

    const voiceDry = ctx.createGain();
    voiceDry.gain.setValueAtTime(1, startTime);
    const voiceWet = ctx.createGain();
    voiceWet.gain.setValueAtTime(echoAmount, startTime);

    voiceDry.connect(this.sfxFilter);
    voiceWet.connect(this.echoSend);

    this.schedulePartial(ctx, voiceDry, 'sine', freq, startTime, 0.004, bodyDuration, velocity * 0.62);
    this.schedulePartial(ctx, voiceWet, 'sine', freq, startTime, 0.004, bodyDuration, velocity * 0.4);
    this.schedulePartial(ctx, voiceDry, 'sine', freq * 2, startTime, 0.003, bodyDuration * 0.44, velocity * 0.18);
    this.schedulePartial(ctx, voiceDry, 'sine', freq * 4, startTime, 0.002, Math.min(0.085, bodyDuration * 0.22), velocity * 0.12);
  }

  private playStandaloneBass(
    freq: number,
    startTime: number,
    duration: number,
    amplitude: number,
  ): void {
    const ctx = this.ctx;
    if (!ctx || !this.masterGain) {
      return;
    }

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(Math.max(420, freq * 4), startTime);
    filter.connect(this.masterGain);

    this.schedulePartial(ctx, filter, 'sine', freq, startTime, 0.012, duration, amplitude);
    this.schedulePartial(ctx, filter, 'triangle', freq * 2, startTime, 0.012, duration * 0.55, amplitude * 0.2);
  }

  private playSparkleBell(
    freq: number,
    startTime: number,
    duration: number,
    amplitude: number,
  ): void {
    const ctx = this.ctx;
    if (!ctx || !this.sfxFilter || !this.echoSend) {
      return;
    }

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(Math.min(freq * 3.5, 6500), startTime);

    filter.connect(this.sfxFilter);
    filter.connect(this.echoSend);

    this.schedulePartial(ctx, filter, 'sine', freq, startTime, 0.005, duration, amplitude);
    this.schedulePartial(ctx, filter, 'sine', freq * 2, startTime, 0.004, duration * 0.48, amplitude * 0.26);
  }

  private playSoftClap(
    ctx: AudioContext,
    startTime: number,
    amplitude: number,
    centerFreq: number,
  ): void {
    if (!this.sfxFilter || !this.echoSend) {
      return;
    }

    const noise = this.createNoiseSource(ctx);
    if (!noise) {
      return;
    }

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(centerFreq, startTime);
    filter.Q.setValueAtTime(1.9, startTime);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(amplitude, startTime + 0.006);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.085);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.sfxFilter);
    gain.connect(this.echoSend);

    const offset = Math.random() * 0.5;
    noise.start(startTime, offset, 0.095);
  }

  private schedulePartial(
    ctx: AudioContext,
    destination: AudioNode,
    type: OscillatorType,
    freq: number,
    startTime: number,
    attack: number,
    decay: number,
    amplitude: number,
  ): void {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, startTime);

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(Math.max(0.0002, amplitude), startTime + attack);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + attack + decay);

    osc.connect(gain);
    gain.connect(destination);

    const stopTime = startTime + attack + decay + 0.025;
    osc.start(startTime);
    osc.stop(stopTime);
  }

  private createNoiseSource(ctx: AudioContext): AudioBufferSourceNode | null {
    if (!this.noiseBuffer) {
      this.noiseBuffer = this.createNoiseBuffer(ctx, 1.0);
    }
    const source = ctx.createBufferSource();
    source.buffer = this.noiseBuffer;
    return source;
  }

  private createNoiseBuffer(ctx: AudioContext, durationSeconds: number): AudioBuffer {
    const length = Math.max(1, Math.floor(ctx.sampleRate * durationSeconds));
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    return buffer;
  }
}

export const soundEngine = new SoundEngine();
