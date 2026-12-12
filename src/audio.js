// Orchestral, Grand Piano & Rock Guitar WebAudio Engine (Non-8-Bit Soundtrack)

const NOTE_FREQ = {};
(function buildNoteTable() {
  const names = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
  for (let oct = 1; oct <= 7; oct++) {
    for (let i = 0; i < 12; i++) {
      const midi = (oct + 1) * 12 + i;
      NOTE_FREQ[`${names[i]}${oct}`] = 440 * Math.pow(2, (midi - 69) / 12);
    }
  }
})();

function freq(note) {
  if (typeof note === 'number') return note;
  return NOTE_FREQ[note] || 0;
}

class SoundEngine {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.compressor = null;
    this.bgmGain = null;
    this.sfxGain = null;
    this.analyser = null;
    this.echoSend = null;
    this.echoDelay = null;
    this.echoFeedback = null;
    this.reverbSend = null;
    this.reverbNode = null;
    this.guitarBus = null;
    this.noiseBuffer = null;
    this.waves = {};

    this.muted = false;
    this.musicEnabled = false;
    this.intendedTrack = null;
    this.volume = 0.72;
    this.tempoMult = 1.0;
    this.beatPulse = 0;
    this.lastBeatTime = 0;
    this.glitchStutterUntil = 0;
    this.currentTrack = null;
    this.stepIndex = 0;
    this.nextNoteTime = 0;
    this.schedulerTimer = null;
    this.lastBlipTime = 0;
  }

  _makeOverdriveCurve(amount = 18) {
    const n = 512;
    const curve = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      const x = (i * 2) / n - 1;
      const asym = x >= 0 ? x : x * 0.88;
      curve[i] = Math.tanh(asym * (1 + amount * 0.14));
    }
    return curve;
  }

  _createReverbImpulse(seconds = 2.3, decay = 2.4) {
    if (!this.ctx) return null;
    const len = Math.max(1, Math.floor(this.ctx.sampleRate * seconds));
    const impulse = this.ctx.createBuffer(2, len, this.ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const data = impulse.getChannelData(ch);
      let prev1 = 0;
      let prev2 = 0;
      for (let i = 0; i < len; i++) {
        const norm = i / len;
        // Soft room pre-delay fade in first ~18ms
        const fadeIn = Math.min(1, i / (this.ctx.sampleRate * 0.018));
        const env = Math.pow(1 - norm, decay) * fadeIn;
        const white = Math.random() * 2 - 1;
        prev1 = prev1 * 0.55 + white * 0.45;
        prev2 = prev2 * 0.35 + prev1 * 0.65;
        data[i] = prev2 * env;
      }
    }
    return impulse;
  }

  _initPeriodicWaves() {
    if (!this.ctx || typeof this.ctx.createPeriodicWave !== 'function') return;
    const mk = (harms) => {
      const real = new Float32Array(harms.length + 1);
      const imag = new Float32Array(harms.length + 1);
      for (let i = 0; i < harms.length; i++) {
        imag[i + 1] = harms[i];
      }
      return this.ctx.createPeriodicWave(real, imag, { disableNormalization: false });
    };
    this.waves.piano = mk([1.0, 0.58, 0.28, 0.18, 0.09, 0.05, 0.025]);
    this.waves.strings = mk([1.0, 0.62, 0.46, 0.34, 0.24, 0.16, 0.10, 0.06, 0.03]);
    this.waves.choir = mk([1.0, 0.72, 0.44, 0.26, 0.14, 0.08, 0.04]);
    this.waves.guitar = mk([1.0, 0.82, 0.64, 0.48, 0.32, 0.21, 0.13, 0.07]);
    this.waves.bass = mk([1.0, 0.56, 0.24, 0.11, 0.04]);
  }

  ensureContext() {
    if (typeof window === 'undefined') return false;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return false;
      try {
        this.ctx = new AudioCtx();
        this.master = this.ctx.createGain();
        this.bgmGain = this.ctx.createGain();
        this.sfxGain = this.ctx.createGain();

        this.master.gain.value = this.muted ? 0 : this.volume;
        this.bgmGain.gain.value = this.musicEnabled ? 0.44 : 0;
        this.sfxGain.gain.value = 0.58;

        this._initPeriodicWaves();

        if (typeof this.ctx.createDynamicsCompressor === 'function') {
          this.compressor = this.ctx.createDynamicsCompressor();
          this.compressor.threshold.value = -13;
          this.compressor.knee.value = 18;
          this.compressor.ratio.value = 3.5;
          this.compressor.attack.value = 0.008;
          this.compressor.release.value = 0.18;
          this.compressor.connect(this.master);
        } else {
          this.compressor = this.master;
        }

        // Warm studio bus filter so BGM never sounds harsh or chiptune-brittle
        const studioBody = this.ctx.createBiquadFilter();
        studioBody.type = 'lowshelf';
        studioBody.frequency.value = 210;
        studioBody.gain.value = 2.8;
        const studioAir = this.ctx.createBiquadFilter();
        studioAir.type = 'lowpass';
        studioAir.frequency.value = 8400;
        this.bgmGain.connect(studioBody);
        studioBody.connect(studioAir);
        studioAir.connect(this.compressor);
        this.sfxGain.connect(this.compressor);

        if (typeof this.ctx.createAnalyser === 'function') {
          this.analyser = this.ctx.createAnalyser();
          this.analyser.fftSize = 128;
          this.analyser.smoothingTimeConstant = 0.8;
          this.master.connect(this.analyser);
          this.analyser.connect(this.ctx.destination);
        } else {
          this.master.connect(this.ctx.destination);
        }

        if (typeof this.ctx.createDelay === 'function') {
          this.echoSend = this.ctx.createGain();
          this.echoSend.gain.value = 0.22;
          this.echoDelay = this.ctx.createDelay(1.0);
          this.echoDelay.delayTime.value = 0.27;
          const echoTone = this.ctx.createBiquadFilter();
          echoTone.type = 'lowpass';
          echoTone.frequency.value = 2100;
          this.echoFeedback = this.ctx.createGain();
          this.echoFeedback.gain.value = 0.26;
          this.echoSend.connect(this.echoDelay);
          this.echoDelay.connect(echoTone);
          echoTone.connect(this.bgmGain);
          echoTone.connect(this.echoFeedback);
          this.echoFeedback.connect(this.echoDelay);
        }

        if (typeof this.ctx.createConvolver === 'function') {
          const impulse = this._createReverbImpulse(2.3, 2.4);
          if (impulse) {
            this.reverbSend = this.ctx.createGain();
            this.reverbSend.gain.value = 0.42;
            this.reverbNode = this.ctx.createConvolver();
            this.reverbNode.buffer = impulse;
            const reverbTone = this.ctx.createBiquadFilter();
            reverbTone.type = 'lowpass';
            reverbTone.frequency.value = 3200;
            this.reverbSend.connect(this.reverbNode);
            this.reverbNode.connect(reverbTone);
            reverbTone.connect(this.bgmGain);
          }
        }

        // Warm Tube Amp + 4x12 Cabinet Bus for Rock Guitar Lead & Power Chords
        if (typeof this.ctx.createWaveShaper === 'function') {
          this.guitarBus = this.ctx.createGain();
          this.guitarBus.gain.value = 0.72;
          const shaper = this.ctx.createWaveShaper();
          shaper.curve = this._makeOverdriveCurve(18);
          shaper.oversample = '4x';
          const hp = this.ctx.createBiquadFilter();
          hp.type = 'highpass';
          hp.frequency.value = 120;
          const midBody = this.ctx.createBiquadFilter();
          midBody.type = 'peaking';
          midBody.frequency.value = 1150;
          midBody.Q.value = 1.0;
          midBody.gain.value = 4.2;
          const cabLp = this.ctx.createBiquadFilter();
          cabLp.type = 'lowpass';
          cabLp.frequency.value = 2850;

          this.guitarBus.connect(shaper);
          shaper.connect(hp);
          hp.connect(midBody);
          midBody.connect(cabLp);
          cabLp.connect(this.bgmGain);
          if (this.echoSend) {
            const gEcho = this.ctx.createGain();
            gEcho.gain.value = 0.2;
            cabLp.connect(gEcho);
            gEcho.connect(this.echoSend);
          }
          if (this.reverbSend) {
            const gRev = this.ctx.createGain();
            gRev.gain.value = 0.34;
            cabLp.connect(gRev);
            gRev.connect(this.reverbSend);
          }
        }

        this.noiseBuffer = this._createNoiseBuffer();
      } catch {
        return false;
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return Boolean(this.ctx);
  }

  _createNoiseBuffer() {
    if (!this.ctx) return null;
    const len = this.ctx.sampleRate * 1.2;
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    return buf;
  }

  setVolume(val) {
    const v = Number(val);
    this.volume = Number.isFinite(v) ? Math.max(0, Math.min(1, v)) : 0.72;
    if (this.master && this.ctx && !this.muted) {
      this.master.gain.setTargetAtTime(this.volume, this.ctx.currentTime, 0.02);
    }
    return this.volume;
  }

  setMuted(muted) {
    this.muted = Boolean(muted);
    if (this.master && this.ctx) {
      this.master.gain.setTargetAtTime(this.muted ? 0 : this.volume, this.ctx.currentTime, 0.02);
    }
  }

  toggleMute() {
    this.setMuted(!this.muted);
    return this.muted;
  }

  setMusicEnabled(enabled) {
    this.musicEnabled = Boolean(enabled);
    if (this.bgmGain && this.ctx) {
      this.bgmGain.gain.setTargetAtTime(this.musicEnabled ? 0.44 : 0, this.ctx.currentTime, 0.02);
    }
    if (!this.musicEnabled) {
      this.stopBGM();
    } else if (this.intendedTrack && !this.currentTrack) {
      this.playBGM(this.intendedTrack);
    }
    return this.musicEnabled;
  }

  toggleMusicEnabled() {
    return this.setMusicEnabled(!this.musicEnabled);
  }

  _tone(fStart, fEnd, duration, type = 'square', gainPeak = 0.22, dest = 'sfx', delay = 0) {
    if (!this.ensureContext() || this.muted) return;
    const t0 = this.ctx.currentTime + delay;
    const t1 = t0 + Math.max(0.01, duration);
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(Math.max(20, fStart), t0);
    if (fEnd && fEnd !== fStart) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, fEnd), t1);
    }
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.linearRampToValueAtTime(gainPeak, t0 + Math.min(0.012, duration * 0.2));
    g.gain.exponentialRampToValueAtTime(0.0001, t1);
    osc.connect(g);
    g.connect(dest === 'bgm' ? this.bgmGain : this.sfxGain);
    osc.start(t0);
    osc.stop(t1 + 0.01);
  }

  _noise(duration, filterFreq = 1800, filterType = 'bandpass', gainPeak = 0.24, dest = 'sfx', delay = 0) {
    if (!this.ensureContext() || this.muted || !this.noiseBuffer) return;
    const t0 = this.ctx.currentTime + delay;
    const t1 = t0 + Math.max(0.015, duration);
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = filterType;
    filter.frequency.setValueAtTime(filterFreq, t0);

    const g = this.ctx.createGain();
    g.gain.setValueAtTime(gainPeak, t0);
    g.gain.exponentialRampToValueAtTime(0.0001, t1);

    src.connect(filter);
    filter.connect(g);
    g.connect(dest === 'bgm' ? this.bgmGain : this.sfxGain);
    src.start(t0);
    src.stop(t1 + 0.01);
  }

  // --- Classic Undertale Combat & UI SFX ---

  menuMove() {
    this._tone(520, 520, 0.038, 'triangle', 0.13);
  }

  menuSelect() {
    this._tone(660, 880, 0.05, 'triangle', 0.15, 'sfx', 0);
    this._tone(990, 990, 0.07, 'sine', 0.15, 'sfx', 0.04);
  }

  textBlip(voiceType = 'narrator') {
    if (!this.ensureContext() || this.muted) return;
    const now = this.ctx.currentTime;
    if (now - this.lastBlipTime < 0.034) return;
    this.lastBlipTime = now;

    switch (voiceType) {
      case 'sans':
        this._tone(118 + Math.random() * 14, 102, 0.046, 'sawtooth', 0.16);
        break;
      case 'papyrus':
        this._tone(335 + Math.random() * 65, 385 + Math.random() * 35, 0.046, 'sawtooth', 0.14);
        break;
      case 'gaster': {
        const f0 = 150 + Math.random() * 230;
        const f1 = 85 + Math.random() * 240;
        this._tone(f0, f1, 0.055, 'triangle', 0.14);
        break;
      }
      case 'system':
        this._tone(740, 740, 0.03, 'triangle', 0.1);
        break;
      case 'narrator':
      default:
        this._tone(430 + Math.random() * 22, 420, 0.035, 'triangle', 0.1);
        break;
    }
  }

  slash() {
    this._noise(0.18, 2200, 'highpass', 0.25, 'sfx', 0);
    this._tone(920, 210, 0.16, 'sawtooth', 0.18, 'sfx', 0);
  }

  parryClang() {
    // Sharp metallic Last Breath bone-parry * CLANG!
    this._tone(1480, 1420, 0.26, 'triangle', 0.24, 'sfx', 0);
    this._tone(2210, 2140, 0.22, 'sine', 0.18, 'sfx', 0.008);
    this._tone(990, 960, 0.18, 'sine', 0.16, 'sfx', 0);
    this._noise(0.12, 4200, 'highpass', 0.24, 'sfx', 0);
  }

  hit() {
    this._noise(0.2, 850, 'lowpass', 0.35, 'sfx', 0);
    this._tone(175, 55, 0.2, 'sawtooth', 0.26, 'sfx', 0);
  }

  hurt() {
    this._tone(260, 120, 0.09, 'sawtooth', 0.2, 'sfx', 0);
    this._noise(0.08, 1200, 'bandpass', 0.2, 'sfx', 0.01);
  }

  krTick() {
    this._tone(190, 160, 0.03, 'triangle', 0.07);
  }

  heal() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, idx) => {
      this._tone(n, n, 0.09, 'triangle', 0.18, 'sfx', idx * 0.055);
    });
  }

  save() {
    const notes = [587.33, 739.99, 880, 1174.66];
    notes.forEach((n, idx) => {
      this._tone(n, n, 0.12, 'triangle', 0.16, 'sfx', idx * 0.065);
    });
  }

  encounterAlert() {
    this._tone(784, 784, 0.08, 'triangle', 0.18, 'sfx', 0);
    this._tone(1046.5, 1046.5, 0.16, 'triangle', 0.2, 'sfx', 0.08);
  }

  slam() {
    this._tone(140, 42, 0.16, 'sawtooth', 0.34, 'sfx', 0);
    this._noise(0.14, 480, 'lowpass', 0.3, 'sfx', 0);
  }

  blasterCharge() {
    this._tone(220, 1280, 0.36, 'sawtooth', 0.15, 'sfx', 0);
    this._tone(330, 1620, 0.36, 'triangle', 0.1, 'sfx', 0);
  }

  blasterFire() {
    this._noise(0.42, 950, 'bandpass', 0.32, 'sfx', 0);
    this._tone(185, 58, 0.42, 'sawtooth', 0.3, 'sfx', 0);
    this._tone(96, 40, 0.4, 'triangle', 0.24, 'sfx', 0.02);
  }

  soulCrack() {
    this._noise(0.1, 3200, 'highpass', 0.26, 'sfx', 0);
    this._tone(320, 140, 0.12, 'sawtooth', 0.2, 'sfx', 0);
  }

  soulShatter() {
    this._noise(0.32, 2600, 'bandpass', 0.32, 'sfx', 0);
    this._tone(440, 90, 0.28, 'sawtooth', 0.22, 'sfx', 0);
    this._tone(290, 65, 0.32, 'triangle', 0.18, 'sfx', 0.05);
  }

  phaseShift() {
    this._tone(220, 880, 0.28, 'sawtooth', 0.2, 'sfx', 0);
    this._tone(440, 1174, 0.34, 'triangle', 0.16, 'sfx', 0.08);
  }

  blackout() {
    this._noise(0.05, 3600, 'highpass', 0.22, 'sfx', 0);
    this._tone(110, 75, 0.045, 'sine', 0.18, 'sfx', 0);
  }

  shieldBlock() {
    this._tone(980, 1480, 0.06, 'triangle', 0.18, 'sfx', 0);
    this._tone(1760, 1320, 0.08, 'sine', 0.15, 'sfx', 0.018);
    this._noise(0.045, 3400, 'highpass', 0.14, 'sfx', 0);
  }

  yellowShot() {
    this._tone(1280, 440, 0.075, 'triangle', 0.14, 'sfx', 0);
    this._tone(1680, 720, 0.055, 'sine', 0.1, 'sfx', 0.01);
  }

  yellowChargeShot() {
    this._tone(620, 1980, 0.14, 'sawtooth', 0.2, 'sfx', 0);
    this._tone(920, 2400, 0.11, 'triangle', 0.16, 'sfx', 0.015);
    this._noise(0.08, 3200, 'bandpass', 0.14, 'sfx', 0);
  }

  targetBreak() {
    this._noise(0.12, 2200, 'bandpass', 0.24, 'sfx', 0);
    this._tone(540, 180, 0.11, 'sawtooth', 0.18, 'sfx', 0);
    this._tone(980, 1240, 0.08, 'triangle', 0.14, 'sfx', 0.03);
  }

  graze() {
    this._tone(1420, 1980, 0.04, 'sine', 0.08, 'sfx', 0);
    this._noise(0.025, 4800, 'highpass', 0.05, 'sfx', 0);
  }

  gasterSpeak() {
    const motif = [
      [150, 260, 0.07, 0],
      [310, 130, 0.08, 0.075],
      [190, 340, 0.07, 0.155],
      [115, 78, 0.11, 0.23]
    ];
    for (const [f0, f1, dur, d] of motif) {
      this._tone(f0, f1, dur, 'sawtooth', 0.14, 'sfx', d);
      this._tone(f0 * 1.5, f1 * 0.75, dur * 0.9, 'triangle', 0.08, 'sfx', d + 0.01);
    }
    this._noise(0.24, 1400, 'bandpass', 0.09, 'sfx', 0.02);
  }

  achievement() {
    const notes = [587.33, 739.99, 880, 1174.66, 1479.98];
    notes.forEach((n, idx) => {
      this._tone(n, n, idx === notes.length - 1 ? 0.24 : 0.09, 'triangle', 0.16, 'sfx', idx * 0.06);
      this._tone(n * 2, n * 2, 0.08, 'sine', 0.07, 'sfx', idx * 0.06 + 0.015);
    });
  }

  fourthWallGlitch() {
    const cuts = [
      [1920, 410, 0.04, 0],
      [260, 1540, 0.04, 0.045],
      [1180, 180, 0.05, 0.09],
      [440, 2240, 0.05, 0.145]
    ];
    for (const [f0, f1, dur, d] of cuts) {
      this._tone(f0, f1, dur, 'sawtooth', 0.16, 'sfx', d);
    }
    this._noise(0.18, 2600, 'bandpass', 0.14, 'sfx', 0.01);
  }

  dash() {
    this._tone(340, 1180, 0.09, 'triangle', 0.18, 'sfx', 0);
    this._noise(0.08, 2800, 'highpass', 0.14, 'sfx', 0);
  }

  overdrive() {
    this._tone(293.66, 587.33, 0.11, 'sawtooth', 0.16, 'sfx', 0);
    this._tone(587.33, 1174.66, 0.15, 'triangle', 0.15, 'sfx', 0.06);
  }

  webMove() {
    this._tone(420, 660, 0.045, 'triangle', 0.12, 'sfx', 0);
  }

  rankUp() {
    [523.25, 659.25, 783.99, 1046.5].forEach((n, idx) => {
      this._tone(n, n, 0.09, 'triangle', 0.13, 'sfx', idx * 0.045);
    });
  }

  echoFlower() {
    [523.25, 659.25, 783.99, 987.77].forEach((n, idx) => {
      this._tone(n, n * 0.99, 0.22, 'sine', 0.13, 'sfx', idx * 0.09);
    });
  }

  gasterUnboundRoar() {
    this._tone(160, 48, 0.65, 'sawtooth', 0.24, 'sfx', 0);
    this._tone(240, 72, 0.55, 'triangle', 0.16, 'sfx', 0.04);
    this._noise(0.6, 620, 'lowpass', 0.22, 'sfx', 0.02);
  }

  itemThrow() {
    this._tone(1480, 420, 0.14, 'triangle', 0.18, 'sfx', 0);
    this._tone(880, 1760, 0.09, 'sine', 0.12, 'sfx', 0.05);
    this._noise(0.11, 3200, 'highpass', 0.13, 'sfx', 0);
  }

  itemBlast() {
    this._tone(190, 46, 0.28, 'sawtooth', 0.22, 'sfx', 0);
    this._noise(0.24, 1400, 'bandpass', 0.24, 'sfx', 0);
    [523.25, 659.25, 783.99, 1046.5].forEach((n, i) => {
      this._tone(n, n * 1.02, 0.11, 'triangle', 0.11, 'sfx', 0.04 + i * 0.035);
    });
  }

  chronoSlow() {
    this._tone(980, 260, 0.34, 'triangle', 0.16, 'sfx', 0);
    this._tone(985, 258, 0.34, 'sine', 0.12, 'sfx', 0.01);
  }

  ketchupPop() {
    this._tone(260, 720, 0.07, 'sine', 0.18, 'sfx', 0);
    this._tone(140, 90, 0.12, 'triangle', 0.14, 'sfx', 0.08);
  }

  critSlash() {
    this._tone(1320, 2200, 0.09, 'triangle', 0.2, 'sfx', 0);
    this._tone(880, 1760, 0.16, 'sine', 0.18, 'sfx', 0.02);
    this._tone(1760, 1760, 0.18, 'sine', 0.11, 'sfx', 0.05);
    this._noise(0.11, 3800, 'highpass', 0.18, 'sfx', 0);
  }

  overdriveBurst() {
    this._tone(140, 42, 0.36, 'sawtooth', 0.24, 'sfx', 0);
    this._noise(0.32, 1600, 'bandpass', 0.22, 'sfx', 0);
    [587.33, 739.99, 880, 1174.66, 1479.98].forEach((n, idx) => {
      this._tone(n, n * 1.01, 0.14, 'triangle', 0.13, 'sfx', 0.02 + idx * 0.032);
    });
  }

  screenFlip() {
    this._tone(580, 195, 0.26, 'triangle', 0.2, 'sfx', 0);
    this._tone(290, 95, 0.28, 'sine', 0.16, 'sfx', 0.02);
    this._noise(0.22, 1200, 'bandpass', 0.18, 'sfx', 0);
  }

  panClang() {
    this._tone(1120, 680, 0.09, 'triangle', 0.2, 'sfx', 0);
    this._tone(1680, 1540, 0.22, 'sine', 0.16, 'sfx', 0.01);
    this._noise(0.08, 3600, 'highpass', 0.14, 'sfx', 0);
  }

  setTempoMult(mult) {
    const v = Number(mult);
    this.tempoMult = Number.isFinite(v) ? Math.max(0.65, Math.min(1.45, v)) : 1.0;
    return this.tempoMult;
  }

  getBeatPulse() {
    if (!this.lastBeatTime || this.muted) return 0;
    const elapsed = (Date.now() - this.lastBeatTime) / 240;
    this.beatPulse = Math.max(0, Math.min(1, 1 - elapsed));
    return this.beatPulse;
  }

  glitchStutter(dur = 0.24) {
    this.glitchStutterUntil = Date.now() + dur * 1000;
    this.fourthWallGlitch();
  }

  transitionToBGM(trackName) {
    const resolved = TRACKS[trackName] ? trackName : 'phase1';
    this.intendedTrack = resolved;
    if (!this.musicEnabled) {
      this.stopBGM();
      return;
    }
    if (this.currentTrack === resolved) return;
    if (this.ensureContext() && !this.muted) {
      this._scheduleCrash(this.ctx.currentTime + 0.01);
    }
    this.playBGM(resolved);
  }

  getVisualizerData(outArray) {
    if (!outArray || !outArray.length) return outArray;
    if (this.analyser && this.ctx && this.ctx.state === 'running' && !this.muted) {
      this.analyser.getByteFrequencyData(outArray);
      let sum = 0;
      for (let i = 0; i < outArray.length; i++) sum += outArray[i];
      if (sum > 0) return outArray;
    }
    const pulse = this.getBeatPulse();
    const now = Date.now() * 0.006;
    const base = this.currentTrack && !this.muted ? 42 + pulse * 140 : 12;
    for (let i = 0; i < outArray.length; i++) {
      const wave = 0.5 + 0.5 * Math.sin(now + i * 0.48);
      outArray[i] = Math.min(255, Math.round(base * (0.35 + wave * 0.85)));
    }
    return outArray;
  }

  // --- Legato-Aware Orchestral & Rock Sequencer ---

  playBGM(trackName, { preview = false } = {}) {
    const resolved = TRACKS[trackName] ? trackName : 'phase1';
    if (!preview) {
      this.intendedTrack = resolved;
    }
    if (!this.musicEnabled && !preview) {
      this.stopBGM();
      return;
    }
    if (this.currentTrack === resolved) return;
    this.stopBGM();
    this.currentTrack = resolved;
    this.stepIndex = 0;
    if (!this.ensureContext()) return;
    if (this.bgmGain) {
      this.bgmGain.gain.setTargetAtTime(0.44, this.ctx.currentTime, 0.02);
    }
    this.nextNoteTime = this.ctx.currentTime + 0.05;
    this.schedulerTimer = setInterval(() => this._scheduleLoop(), 25);
  }

  stopBGM() {
    this.currentTrack = null;
    if (this.schedulerTimer) {
      clearInterval(this.schedulerTimer);
      this.schedulerTimer = null;
    }
    if (!this.musicEnabled && this.bgmGain && this.ctx) {
      this.bgmGain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.02);
    }
  }

  _scheduleLoop() {
    if (!this.ctx || !this.currentTrack) return;
    const track = TRACKS[this.currentTrack];
    if (!track) return;

    while (this.nextNoteTime < this.ctx.currentTime + 0.14) {
      this._playTrackStep(track, this.stepIndex, this.nextNoteTime);
      const effBpm = track.bpm * this.tempoMult;
      const secPerStep = 60 / effBpm / 4; // 16th-note resolution
      this.nextNoteTime += secPerStep;
      this.stepIndex = (this.stepIndex + 1) % track.length;
    }
  }

  _computeHoldSteps(arr, idx, maxSpan = 16) {
    if (!arr || !arr.length) return 1;
    let steps = 1;
    const n = arr.length;
    for (let k = 1; k < maxSpan; k++) {
      const val = arr[(idx + k) % n];
      if (val === '-') {
        steps++;
      } else {
        break;
      }
    }
    return steps;
  }

  _playTrackStep(track, idx, t) {
    if (this.muted) return;
    const effBpm = track.bpm * this.tempoMult;
    const stepSec = 60 / effBpm / 4;
    const glitchWarp = Date.now() < this.glitchStutterUntil ? (idx % 2 === 0 ? 1.055 : 0.945) : 1.0;

    // Lead melody with explicit '-' sustain duration
    const leadTok = track.lead && track.lead[idx];
    if (leadTok && leadTok !== '-') {
      const span = this._computeHoldSteps(track.lead, idx, 16);
      const dur = Math.max(stepSec * 0.85, span * stepSec * (track.leadHold || 0.96));
      this._dispatchVoice(track.leadInst || 'guitar', freq(leadTok) * glitchWarp, dur, 0.21, t, -0.1);
    }

    // Counter-melody / Piano accompaniment / Strings
    if (track.counter) {
      const ci = idx % track.counter.length;
      const cTok = track.counter[ci];
      if (cTok && cTok !== '-') {
        const span = this._computeHoldSteps(track.counter, ci, 16);
        const dur = Math.max(stepSec * 0.9, span * stepSec * 0.95);
        this._dispatchVoice(track.counterInst || 'piano', freq(cTok) * glitchWarp, dur, 0.145, t, 0.26);
      }
    }

    // Chord accompaniment (multi-note chord voiced via Piano / PowerChord / Strings)
    if (track.chords) {
      const chi = idx % track.chords.length;
      const chTok = track.chords[chi];
      if (chTok && chTok !== '-') {
        const span = this._computeHoldSteps(track.chords, chi, 32);
        const dur = Math.max(stepSec * 1.1, span * stepSec * 0.96);
        const notes = Array.isArray(chTok) ? chTok : [chTok];
        notes.forEach((n, ni) => {
          const pan = (ni - (notes.length - 1) / 2) * 0.22;
          this._dispatchVoice(track.chordInst || 'strings', freq(n) * glitchWarp, dur, 0.088, t, pan);
        });
      }
    }

    // Choir / Cathedral Pad
    if (track.pad) {
      const pi = idx % track.pad.length;
      const pTok = track.pad[pi];
      if (pTok && pTok !== '-') {
        const span = this._computeHoldSteps(track.pad, pi, 32);
        const dur = Math.max(stepSec * 4, span * stepSec * 1.04);
        const notes = Array.isArray(pTok) ? pTok : [pTok];
        for (const n of notes) {
          this._dispatchVoice(track.padInst || 'choir', freq(n) * glitchWarp, dur, 0.075, t, 0);
        }
      }
    }

    // Real electric bass / timpani anchor
    if (track.bass) {
      const bi = idx % track.bass.length;
      const bTok = track.bass[bi];
      if (bTok && bTok !== '-') {
        const span = this._computeHoldSteps(track.bass, bi, 16);
        const dur = Math.max(stepSec * 0.95, span * stepSec * 0.92);
        this._dispatchVoice(track.bassInst || 'realbass', freq(bTok) * glitchWarp, dur, 0.23, t, 0);
      }
    }

    // Acoustic Rock Drum Kit + Orchestral Timpani
    if (track.drums) {
      const d = track.drums[idx % track.drums.length];
      if (d === 'K') {
        this._scheduleKick(t);
        this.lastBeatTime = Date.now();
      } else if (d === 'S') {
        this._scheduleSnare(t);
      } else if (d === 'H') {
        this._scheduleHat(t);
      } else if (d === 'O') {
        this._scheduleOpenHat(t);
      } else if (d === 'C') {
        this._scheduleCrash(t);
        this._scheduleKick(t);
        this.lastBeatTime = Date.now();
      } else if (d === 'T') {
        this._scheduleTimpani(t, 82);
        this.lastBeatTime = Date.now();
      }
    } else if (idx % 8 === 0) {
      this.lastBeatTime = Date.now();
    }
  }

  _dispatchVoice(inst, f, dur, peak, t, pan = 0) {
    if (!f || !this.ctx) return;
    switch (inst) {
      case 'piano':
        this._playGrandPiano(f, dur, peak, t, pan);
        break;
      case 'celesta':
        this._playCelesta(f, dur, peak, t, pan);
        break;
      case 'guitar':
        this._playRockGuitar(f, dur, peak, t, pan);
        break;
      case 'powerchord':
        this._playRockPowerChord(f, dur, peak, t, pan);
        break;
      case 'realbass':
        this._playRealBass(f, dur, peak, t);
        break;
      case 'strings':
        this._playOrchestraStrings(f, dur, peak, t);
        break;
      case 'choir':
        this._playChoirPad(f, dur, peak, t);
        break;
      case 'brass':
        this._playSymphonicBrass(f, dur, peak, t, pan);
        break;
      default:
        this._playGrandPiano(f, dur, peak, t, pan);
        break;
    }
  }

  _connectPanned(node, pan, destNode) {
    const target = destNode || this.bgmGain;
    if (pan && typeof this.ctx.createStereoPanner === 'function') {
      const p = this.ctx.createStereoPanner();
      p.pan.value = Math.max(-0.85, Math.min(0.85, pan));
      node.connect(p);
      p.connect(target);
      return p;
    }
    node.connect(target);
    return target;
  }

  _scheduleNoiseTransient(centerHz, q, dur, peak, t, destNode) {
    if (!this.ctx || !this.noiseBuffer) return;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const filt = this.ctx.createBiquadFilter();
    filt.type = 'bandpass';
    filt.frequency.setValueAtTime(centerHz, t);
    filt.Q.setValueAtTime(q, t);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(Math.max(0.0001, peak), t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(filt);
    filt.connect(g);
    g.connect(destNode || this.bgmGain);
    src.start(t);
    src.stop(t + dur + 0.01);
  }

  _playGrandPiano(f, dur, peak, t, pan = 0) {
    const pDur = Math.max(0.32, dur * 1.45);
    const lp = this.ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(Math.min(4600, Math.max(1800, f * 5.2)), t);
    lp.frequency.exponentialRampToValueAtTime(Math.max(460, f * 1.7), t + pDur);

    this._connectPanned(lp, pan, this.bgmGain);
    if (this.reverbSend) {
      const rev = this.ctx.createGain();
      rev.gain.value = 0.45;
      lp.connect(rev);
      rev.connect(this.reverbSend);
    }

    // Two slightly detuned piano string unison groups + soft body harmonic
    for (const [det, amp] of [[0.9992, 0.56], [1.0009, 0.46]]) {
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      if (this.waves.piano) osc.setPeriodicWave(this.waves.piano);
      else osc.type = 'triangle';
      osc.frequency.setValueAtTime(f * det, t);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(peak * amp, t + 0.007);
      g.gain.exponentialRampToValueAtTime(Math.max(0.0001, peak * amp * 0.28), t + pDur * 0.45);
      g.gain.exponentialRampToValueAtTime(0.0001, t + pDur);
      osc.connect(g);
      g.connect(lp);
      osc.start(t);
      osc.stop(t + pDur + 0.03);
    }
    // Soft felt hammer thud (never clicks harshly)
    this._scheduleNoiseTransient(1450, 1.4, 0.012, peak * 0.14, t, lp);
  }

  _playCelesta(f, dur, peak, t, pan = 0) {
    const cDur = Math.max(0.35, dur * 1.6);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(peak * 0.72, t + 0.005);
    g.gain.exponentialRampToValueAtTime(0.0001, t + cDur);
    this._connectPanned(g, pan, this.bgmGain);
    if (this.reverbSend) g.connect(this.reverbSend);
    if (this.echoSend) g.connect(this.echoSend);

    for (const [mult, amp, dFrac] of [[1.0, 0.75, 1.0], [2.0, 0.25, 0.55]]) {
      const osc = this.ctx.createOscillator();
      const og = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f * mult, t);
      og.gain.setValueAtTime(amp, t);
      og.gain.exponentialRampToValueAtTime(0.0001, t + cDur * dFrac);
      osc.connect(og);
      og.connect(g);
      osc.start(t);
      osc.stop(t + cDur + 0.02);
    }
  }

  _playRockGuitar(f, dur, peak, t, pan = 0) {
    const dest = this.guitarBus || this.bgmGain;
    const noteDur = Math.max(0.14, dur);
    const sumG = this.ctx.createGain();
    sumG.gain.setValueAtTime(0.0001, t);
    sumG.gain.linearRampToValueAtTime(peak * 0.85, t + 0.012);
    sumG.gain.setValueAtTime(peak * 0.76, t + Math.max(0.02, noteDur * 0.65));
    sumG.gain.exponentialRampToValueAtTime(0.0001, t + noteDur);
    this._connectPanned(sumG, pan, dest);

    for (const mult of [0.997, 1.003]) {
      const osc = this.ctx.createOscillator();
      if (this.waves.guitar) osc.setPeriodicWave(this.waves.guitar);
      else osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(f * mult, t);
      if (noteDur > 0.24) {
        const lfo = this.ctx.createOscillator();
        const lfoG = this.ctx.createGain();
        lfo.frequency.setValueAtTime(5.4, t);
        lfoG.gain.setValueAtTime(0.001, t);
        lfoG.gain.linearRampToValueAtTime(f * 0.008, t + 0.18);
        lfo.connect(lfoG);
        lfoG.connect(osc.frequency);
        lfo.start(t + 0.06);
        lfo.stop(t + noteDur + 0.02);
      }
      osc.connect(sumG);
      osc.start(t);
      osc.stop(t + noteDur + 0.02);
    }
    this._scheduleNoiseTransient(2300, 1.4, 0.008, peak * 0.16, t, dest);
  }

  _playRockPowerChord(f, dur, peak, t, pan = 0) {
    const dest = this.guitarBus || this.bgmGain;
    const chDur = Math.max(0.12, dur);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(peak * 0.48, t + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, t + chDur);
    this._connectPanned(g, pan, dest);

    for (const ratio of [0.5, 0.749, 1.0]) {
      const osc = this.ctx.createOscillator();
      if (this.waves.guitar) osc.setPeriodicWave(this.waves.guitar);
      else osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(f * ratio, t);
      osc.connect(g);
      osc.start(t);
      osc.stop(t + chDur + 0.02);
    }
  }

  _playRealBass(f, dur, peak, t) {
    const bDur = Math.max(0.14, dur);
    const lp = this.ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.Q.setValueAtTime(1.4, t);
    lp.frequency.setValueAtTime(760, t);
    lp.frequency.exponentialRampToValueAtTime(190, t + bDur);
    lp.connect(this.bgmGain);

    // Warm sub sine
    const sub = this.ctx.createOscillator();
    const subG = this.ctx.createGain();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(f, t);
    subG.gain.setValueAtTime(0.0001, t);
    subG.gain.linearRampToValueAtTime(peak * 0.84, t + 0.007);
    subG.gain.exponentialRampToValueAtTime(0.0001, t + bDur);
    sub.connect(subG);
    subG.connect(this.bgmGain);
    sub.start(t);
    sub.stop(t + bDur + 0.02);

    // Woody fingered bass body
    const body = this.ctx.createOscillator();
    const bodyG = this.ctx.createGain();
    if (this.waves.bass) body.setPeriodicWave(this.waves.bass);
    else body.type = 'triangle';
    body.frequency.setValueAtTime(f, t);
    bodyG.gain.setValueAtTime(0.0001, t);
    bodyG.gain.linearRampToValueAtTime(peak * 0.56, t + 0.008);
    bodyG.gain.exponentialRampToValueAtTime(0.0001, t + bDur);
    body.connect(bodyG);
    bodyG.connect(lp);
    body.start(t);
    body.stop(t + bDur + 0.02);
  }

  _playOrchestraStrings(f, dur, peak, t) {
    const sDur = Math.max(0.35, dur * 1.15);
    const lp = this.ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(1950, t);
    lp.connect(this.bgmGain);
    if (this.reverbSend) {
      const rev = this.ctx.createGain();
      rev.gain.value = 0.65;
      lp.connect(rev);
      rev.connect(this.reverbSend);
    }

    const atk = Math.min(0.14, sDur * 0.24);
    const rel = Math.min(0.28, sDur * 0.35);
    const voices = [
      { mult: 0.994, pan: -0.45, amp: 0.25 },
      { mult: 0.998, pan: -0.18, amp: 0.30 },
      { mult: 1.0, pan: 0, amp: 0.36 },
      { mult: 1.002, pan: 0.18, amp: 0.30 },
      { mult: 1.006, pan: 0.45, amp: 0.25 }
    ];
    for (const v of voices) {
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      if (this.waves.strings) osc.setPeriodicWave(this.waves.strings);
      else osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(f * v.mult, t);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(peak * v.amp, t + atk);
      g.gain.setValueAtTime(peak * v.amp * 0.85, Math.max(t + atk, t + sDur - rel));
      g.gain.exponentialRampToValueAtTime(0.0001, t + sDur);
      osc.connect(g);
      this._connectPanned(g, v.pan, lp);
      osc.start(t);
      osc.stop(t + sDur + 0.03);
    }
  }

  _playChoirPad(f, dur, peak, t) {
    const cDur = Math.max(0.45, dur * 1.15);
    // Dual vocal formant filter bank ("Ahh / Ooh" gothic cathedral resonance)
    const f1 = this.ctx.createBiquadFilter();
    f1.type = 'bandpass';
    f1.frequency.setValueAtTime(590, t);
    f1.Q.setValueAtTime(3.2, t);
    const f2 = this.ctx.createBiquadFilter();
    f2.type = 'bandpass';
    f2.frequency.setValueAtTime(1080, t);
    f2.Q.setValueAtTime(4.0, t);

    const out = this.ctx.createGain();
    out.gain.setValueAtTime(1.25, t);
    f1.connect(out);
    f2.connect(out);
    out.connect(this.bgmGain);
    if (this.reverbSend) {
      const rev = this.ctx.createGain();
      rev.gain.value = 0.72;
      out.connect(rev);
      rev.connect(this.reverbSend);
    }

    const atk = Math.min(0.18, cDur * 0.28);
    for (const [m, pan, amp] of [[0.996, -0.3, 0.36], [1.0, 0, 0.44], [1.004, 0.3, 0.36]]) {
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      if (this.waves.choir) osc.setPeriodicWave(this.waves.choir);
      else osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(f * m, t);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(peak * amp, t + atk);
      g.gain.exponentialRampToValueAtTime(0.0001, t + cDur);
      osc.connect(g);
      this._connectPanned(g, pan, f1);
      this._connectPanned(g, pan, f2);
      osc.start(t);
      osc.stop(t + cDur + 0.03);
    }
  }

  _playSymphonicBrass(f, dur, peak, t, pan = 0) {
    const bDur = Math.max(0.2, dur);
    const lp = this.ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.Q.setValueAtTime(1.5, t);
    lp.frequency.setValueAtTime(520, t);
    lp.frequency.exponentialRampToValueAtTime(2400, t + Math.min(0.09, bDur * 0.3));
    this._connectPanned(lp, pan, this.bgmGain);
    if (this.reverbSend) lp.connect(this.reverbSend);

    for (const [m, amp] of [[1.0, 0.45], [1.004, 0.42]]) {
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      if (this.waves.strings) osc.setPeriodicWave(this.waves.strings);
      else osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(f * m, t);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(peak * amp, t + 0.025);
      g.gain.exponentialRampToValueAtTime(0.0001, t + bDur);
      osc.connect(g);
      g.connect(lp);
      osc.start(t);
      osc.stop(t + bDur + 0.02);
    }
  }

  // --- Acoustic Rock Drums & Orchestral Timpani (Zero Square Oscillators) ---

  _scheduleKick(t) {
    if (!this.ctx) return;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(142, t);
    osc.frequency.exponentialRampToValueAtTime(43, t + 0.085);
    g.gain.setValueAtTime(0.38, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.16);
    osc.connect(g);
    g.connect(this.bgmGain);
    osc.start(t);
    osc.stop(t + 0.17);
    this._scheduleNoiseTransient(1800, 1.2, 0.011, 0.12, t, this.bgmGain);
  }

  _scheduleSnare(t) {
    if (!this.ctx) return;
    const shell = this.ctx.createOscillator();
    const shellG = this.ctx.createGain();
    shell.type = 'triangle';
    shell.frequency.setValueAtTime(198, t);
    shell.frequency.exponentialRampToValueAtTime(118, t + 0.065);
    shellG.gain.setValueAtTime(0.22, t);
    shellG.gain.exponentialRampToValueAtTime(0.0001, t + 0.11);
    shell.connect(shellG);
    shellG.connect(this.bgmGain);
    shell.start(t);
    shell.stop(t + 0.12);

    if (this.noiseBuffer) {
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      const bp = this.ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(2150, t);
      bp.Q.setValueAtTime(0.75, t);
      const ng = this.ctx.createGain();
      ng.gain.setValueAtTime(0.2, t);
      ng.gain.exponentialRampToValueAtTime(0.0001, t + 0.15);
      src.connect(bp);
      bp.connect(ng);
      ng.connect(this.bgmGain);
      if (this.reverbSend) ng.connect(this.reverbSend);
      src.start(t);
      src.stop(t + 0.16);
    }
  }

  _scheduleHat(t) {
    if (!this.ctx || !this.noiseBuffer) return;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const hp = this.ctx.createBiquadFilter();
    hp.type = 'bandpass';
    hp.frequency.setValueAtTime(8400, t);
    hp.Q.setValueAtTime(1.1, t);
    const ng = this.ctx.createGain();
    ng.gain.setValueAtTime(0.075, t);
    ng.gain.exponentialRampToValueAtTime(0.0001, t + 0.042);
    src.connect(hp);
    hp.connect(ng);
    ng.connect(this.bgmGain);
    src.start(t);
    src.stop(t + 0.048);
  }

  _scheduleOpenHat(t) {
    if (!this.ctx || !this.noiseBuffer) return;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const hp = this.ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.setValueAtTime(6400, t);
    const ng = this.ctx.createGain();
    ng.gain.setValueAtTime(0.095, t);
    ng.gain.exponentialRampToValueAtTime(0.0001, t + 0.17);
    src.connect(hp);
    hp.connect(ng);
    ng.connect(this.bgmGain);
    if (this.reverbSend) ng.connect(this.reverbSend);
    src.start(t);
    src.stop(t + 0.18);
  }

  _scheduleCrash(t) {
    if (!this.ctx || !this.noiseBuffer) return;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const hp = this.ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.setValueAtTime(4200, t);
    const ng = this.ctx.createGain();
    ng.gain.setValueAtTime(0.17, t);
    ng.gain.exponentialRampToValueAtTime(0.0001, t + 0.55);
    src.connect(hp);
    hp.connect(ng);
    ng.connect(this.bgmGain);
    if (this.reverbSend) ng.connect(this.reverbSend);
    src.start(t);
    src.stop(t + 0.58);
  }

  _scheduleTimpani(t, f = 82) {
    if (!this.ctx) return;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(f * 1.35, t);
    osc.frequency.exponentialRampToValueAtTime(f, t + 0.09);
    g.gain.setValueAtTime(0.32, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.42);
    osc.connect(g);
    g.connect(this.bgmGain);
    if (this.reverbSend) g.connect(this.reverbSend);
    osc.start(t);
    osc.stop(t + 0.44);
  }
}

// ============================================================================
// EXPRESSIVE MULTI-SECTION ORCHESTRAL & ROCK ARRANGEMENTS (ZERO CHIPTUNE)
// Legend: '-' sustains the active note seamlessly into the next 16th step
// ============================================================================

const S = '-';

// --- TITLE ("FINAL CORRIDOR" — 88 BPM Haunting Solo Piano & Dark Strings) ---
const TITLE_LEAD = [
  'D5', S, S, S, 'A4', S, S, S, 'F4', S, 'G4', S, 'E4', S, S, S,
  'D4', S, S, S, 'A4', S, 'G4', S, 'F4', S, S, S, 'E4', S, S, S,
  'A#4', S, S, S, 'F4', S, S, S, 'G4', S, 'A4', S, 'E4', S, 'C#4', S,
  'D4', S, S, S, 'A4', S, S, S, 'D5', S, S, S, S, S, null, null
];
const TITLE_CHORDS = [
  ['D3', 'F3', 'A3'], S, S, S, S, S, S, S, ['C3', 'E3', 'G3'], S, S, S, S, S, S, S,
  ['A#2', 'D3', 'F3'], S, S, S, S, S, S, S, ['A2', 'C#3', 'E3'], S, S, S, S, S, S, S,
  ['G2', 'A#2', 'D3'], S, S, S, S, S, S, S, ['A2', 'E3', 'G3'], S, S, S, S, S, S, S,
  ['D3', 'F3', 'A3'], S, S, S, S, S, S, S, S, S, S, S, S, S, null, null
];
const TITLE_BASS = [
  'D2', S, S, S, S, S, S, S, 'C2', S, S, S, S, S, S, S,
  'A#1', S, S, S, S, S, S, S, 'A1', S, S, S, S, S, S, S,
  'G1', S, S, S, S, S, S, S, 'A1', S, S, S, S, S, S, S,
  'D2', S, S, S, S, S, S, S, S, S, S, S, S, S, null, null
];

// --- PHASE 1 ("SILENT VERDICT" — 132 BPM Undertale Piano + Rock Guitar + Strings) ---
const P1_LEAD = [
  'D5', S, 'F5', S, 'E5', S, 'D5', S, 'A4', S, S, S, 'C5', S, 'D5', S,
  'G5', S, S, 'F5', 'E5', S, 'C5', S, 'D5', S, S, S, S, S, null, null,
  'F5', S, 'G5', S, 'A5', S, 'G5', 'F5', 'E5', S, 'D5', S, 'C5', S, 'A4', S,
  'A#4', S, 'C5', S, 'D5', S, 'F5', S, 'E5', S, S, S, 'A4', S, null, null,
  // B-Section: Singing Guitar Solo over Symphonic Strings
  'A5', S, S, S, 'G5', S, 'F5', S, 'E5', S, 'D5', S, 'E5', S, S, S,
  'F5', S, S, S, 'G5', S, 'A5', S, 'E5', S, S, S, S, S, null, null,
  'D6', S, 'C6', S, 'A#5', S, 'A5', S, 'G5', S, 'F5', S, 'G5', S, 'A5', S,
  'F5', S, 'E5', S, 'D5', S, 'C#5', S, 'D5', S, S, S, S, S, null, null
];
const P1_COUNTER = [
  'D4', S, 'A4', S, 'F4', S, 'A4', S, 'C4', S, 'G4', S, 'E4', S, 'G4', S,
  'A#3', S, 'F4', S, 'D4', S, 'F4', S, 'A3', S, 'E4', S, 'C#4', S, 'E4', S,
  'F4', S, 'C5', S, 'A4', S, 'C5', S, 'C4', S, 'G4', S, 'E4', S, 'G4', S,
  'G3', S, 'D4', S, 'A#3', S, 'D4', S, 'A3', S, 'E4', S, 'C#4', S, 'E4', S,
  'F4', S, 'A4', S, 'C5', S, 'A4', S, 'C4', S, 'E4', S, 'G4', S, 'E4', S,
  'D4', S, 'F4', S, 'A4', S, 'F4', S, 'A3', S, 'C#4', S, 'E4', S, 'A4', S,
  'A#3', S, 'D4', S, 'F4', S, 'D4', S, 'C4', S, 'E4', S, 'G4', S, 'E4', S,
  'A3', S, 'E4', S, 'G4', S, 'E4', S, 'D4', S, 'A4', S, 'D5', S, null, null
];
const P1_CHORDS = [
  ['D3', 'A3'], S, S, S, S, S, S, S, ['C3', 'G3'], S, S, S, S, S, S, S,
  ['A#2', 'F3'], S, S, S, S, S, S, S, ['A2', 'E3'], S, S, S, S, S, S, S,
  ['F3', 'C4'], S, S, S, S, S, S, S, ['C3', 'G3'], S, S, S, S, S, S, S,
  ['G2', 'D3'], S, S, S, S, S, S, S, ['A2', 'E3'], S, S, S, S, S, S, S,
  ['F3', 'A3', 'C4'], S, S, S, S, S, S, S, ['C3', 'E3', 'G3'], S, S, S, S, S, S, S,
  ['D3', 'F3', 'A3'], S, S, S, S, S, S, S, ['A2', 'C#3', 'E3'], S, S, S, S, S, S, S,
  ['A#2', 'D3', 'F3'], S, S, S, S, S, S, S, ['C3', 'E3', 'G3'], S, S, S, S, S, S, S,
  ['A2', 'E3', 'G3'], S, S, S, S, S, S, S, ['D3', 'F3', 'A3'], S, S, S, S, S, S, S
];
const P1_BASS = [
  'D2', S, 'D2', S, S, S, 'D2', S, 'C2', S, 'C2', S, S, S, 'C2', S,
  'A#1', S, 'A#1', S, S, S, 'A#1', S, 'A1', S, 'A1', S, S, S, 'A1', S,
  'F2', S, 'F2', S, S, S, 'F2', S, 'C2', S, 'C2', S, S, S, 'C2', S,
  'G1', S, 'G1', S, S, S, 'G1', S, 'A1', S, 'A1', S, S, S, 'E2', S,
  'F2', S, S, S, 'F2', S, 'F2', S, 'C2', S, S, S, 'C2', S, 'C2', S,
  'D2', S, S, S, 'D2', S, 'D2', S, 'A1', S, S, S, 'A1', S, 'E2', S,
  'A#1', S, S, S, 'A#1', S, 'A#1', S, 'C2', S, S, S, 'C2', S, 'C2', S,
  'A1', S, S, S, 'A1', S, 'E2', S, 'D2', S, S, S, S, S, null, null
];

// --- PHASE 2 ("FRACTURED RESOLVE" — 144 BPM Last Breath Gothic Rock + Choir) ---
const P2_LEAD = [
  'E5', S, S, 'G5', 'F#5', S, 'E5', S, 'B4', S, S, S, 'D5', S, 'E5', S,
  'G5', S, 'A5', S, 'B5', S, 'A5', 'G5', 'F#5', S, S, S, 'D#5', S, 'B4', S,
  'E5', S, 'G5', S, 'B5', S, S, S, 'A5', S, 'G5', S, 'F#5', S, 'D5', S,
  'C5', S, 'D5', S, 'E5', S, 'G5', S, 'F#5', S, S, S, S, S, null, null,
  // Climactic Bridge
  'B5', S, S, S, 'A5', S, 'G5', S, 'A5', S, 'F#5', S, 'D5', S, S, S,
  'G5', S, 'A5', S, 'B5', S, 'C6', S, 'B5', S, S, S, 'F#5', S, S, S,
  'E6', S, 'D6', S, 'C6', S, 'B5', S, 'A5', S, 'G5', S, 'F#5', S, 'E5', S,
  'C5', S, 'D5', S, 'B4', S, 'D#5', S, 'E5', S, S, S, S, S, null, null
];
const P2_COUNTER = [
  'E4', S, 'B4', S, 'G4', S, 'B4', S, 'D4', S, 'A4', S, 'F#4', S, 'A4', S,
  'C4', S, 'G4', S, 'E4', S, 'G4', S, 'B3', S, 'F#4', S, 'D#4', S, 'F#4', S,
  'E4', S, 'B4', S, 'G4', S, 'B4', S, 'D4', S, 'A4', S, 'F#4', S, 'A4', S,
  'C4', S, 'G4', S, 'E4', S, 'G4', S, 'B3', S, 'F#4', S, 'B4', S, null, null,
  'E4', S, 'B4', S, 'G4', S, 'B4', S, 'D4', S, 'A4', S, 'F#4', S, 'A4', S,
  'C4', S, 'G4', S, 'E4', S, 'G4', S, 'B3', S, 'F#4', S, 'D#4', S, 'F#4', S,
  'C4', S, 'E4', S, 'G4', S, 'C5', S, 'A3', S, 'E4', S, 'A4', S, 'C5', S,
  'B3', S, 'F#4', S, 'D#4', S, 'F#4', S, 'E4', S, 'B4', S, 'E5', S, null, null
];
const P2_CHORDS = [
  'E3', S, S, S, 'E3', S, 'E3', S, 'D3', S, S, S, 'D3', S, 'D3', S,
  'C3', S, S, S, 'C3', S, 'C3', S, 'B2', S, S, S, 'B2', S, 'B2', S,
  'E3', S, S, S, 'E3', S, 'E3', S, 'D3', S, S, S, 'D3', S, 'D3', S,
  'C3', S, S, S, 'C3', S, 'A2', S, 'B2', S, S, S, S, S, S, S,
  'E3', S, S, S, 'E3', S, 'E3', S, 'D3', S, S, S, 'D3', S, 'D3', S,
  'C3', S, S, S, 'C3', S, 'C3', S, 'B2', S, S, S, S, S, S, S,
  'C3', S, S, S, 'D3', S, 'D3', S, 'A2', S, S, S, 'C3', S, 'C3', S,
  'B2', S, S, S, S, S, 'B2', S, 'E3', S, S, S, S, S, S, S
];
const P2_PAD = [
  ['E3', 'G3', 'B3'], S, S, S, S, S, S, S, ['D3', 'F#3', 'A3'], S, S, S, S, S, S, S,
  ['C3', 'E3', 'G3'], S, S, S, S, S, S, S, ['B2', 'D#3', 'F#3'], S, S, S, S, S, S, S,
  ['E3', 'B3'], S, S, S, S, S, S, S, ['D3', 'A3'], S, S, S, S, S, S, S,
  ['C3', 'G3'], S, S, S, S, S, S, S, ['B2', 'F#3'], S, S, S, S, S, S, S
];
const P2_BASS = [
  'E2', S, 'E2', S, 'E2', S, 'B2', S, 'D2', S, 'D2', S, 'D2', S, 'A2', S,
  'C2', S, 'C2', S, 'C2', S, 'G2', S, 'B1', S, 'B1', S, 'F#2', S, 'D#2', S,
  'E2', S, 'E2', S, 'E2', S, 'B2', S, 'D2', S, 'D2', S, 'D2', S, 'A2', S,
  'C2', S, 'C2', S, 'A1', S, 'C2', S, 'B1', S, S, S, 'B1', S, 'F#2', S,
  'E2', S, 'E2', S, 'E2', S, 'B2', S, 'D2', S, 'D2', S, 'D2', S, 'A2', S,
  'C2', S, 'C2', S, 'C2', S, 'G2', S, 'B1', S, S, S, 'F#2', S, 'B1', S,
  'C2', S, S, S, 'D2', S, S, S, 'A1', S, S, S, 'C2', S, S, S,
  'B1', S, S, S, 'F#2', S, 'B1', S, 'E2', S, S, S, S, S, null, null
];

// --- PHASE 3 ("AN ENIGMATIC COLLAPSE" — 152 BPM Symphonic Last Breath Climax) ---
const P3_LEAD = [
  'C#5', S, 'G#5', S, 'F#5', S, 'E5', 'D#5', 'E5', S, 'G#5', S, 'A5', S, 'G#5', S,
  'F#5', S, 'E5', S, 'D#5', S, 'C#5', S, 'G#4', S, S, S, S, S, null, null,
  'C#5', S, 'E5', S, 'G#5', S, 'C#6', S, 'B5', S, 'A5', S, 'G#5', S, S, S,
  'F#5', S, 'A5', S, 'G#5', S, 'E5', S, 'D#5', S, S, S, 'G#4', S, null, null,
  // Heroic Lament
  'A5', S, S, S, 'G#5', S, 'F#5', S, 'E5', S, 'C#5', S, 'E5', S, 'G#5', S,
  'C#6', S, S, 'B5', 'A5', S, 'G#5', S, 'D#5', S, S, S, S, S, null, null,
  'E5', S, 'F#5', S, 'G#5', S, 'A5', S, 'B5', S, 'C#6', S, 'D#6', S, 'E6', S,
  'A5', S, 'G#5', S, 'F#5', S, 'D#5', S, 'C#5', S, S, S, S, S, null, null
];
const P3_COUNTER = [
  'C#4', S, 'G#4', S, 'E4', S, 'G#4', S, 'B3', S, 'F#4', S, 'D#4', S, 'F#4', S,
  'A3', S, 'E4', S, 'C#4', S, 'E4', S, 'G#3', S, 'D#4', S, 'C4', S, 'D#4', S,
  'C#4', S, 'G#4', S, 'E4', S, 'G#4', S, 'A3', S, 'E4', S, 'C#4', S, 'E4', S,
  'F#3', S, 'C#4', S, 'A3', S, 'C#4', S, 'G#3', S, 'D#4', S, 'G#4', S, null, null,
  'A3', S, 'E4', S, 'C#4', S, 'E4', S, 'B3', S, 'F#4', S, 'D#4', S, 'F#4', S,
  'C#4', S, 'G#4', S, 'E4', S, 'G#4', S, 'G#3', S, 'D#4', S, 'C4', S, 'D#4', S,
  'A3', S, 'E4', S, 'B3', S, 'F#4', S, 'C#4', S, 'G#4', S, 'E4', S, 'G#4', S,
  'F#3', S, 'C#4', S, 'G#3', S, 'D#4', S, 'C#4', S, 'G#4', S, 'C#5', S, null, null
];
const P3_PAD = [
  ['C#3', 'E3', 'G#3'], S, S, S, S, S, S, S, ['B2', 'D#3', 'F#3'], S, S, S, S, S, S, S,
  ['A2', 'C#3', 'E3'], S, S, S, S, S, S, S, ['G#2', 'C3', 'D#3'], S, S, S, S, S, S, S,
  ['C#3', 'G#3'], S, S, S, S, S, S, S, ['A2', 'E3'], S, S, S, S, S, S, S,
  ['F#2', 'C#3'], S, S, S, S, S, S, S, ['G#2', 'D#3'], S, S, S, S, S, S, S
];
const P3_BASS = [
  'C#2', S, 'C#2', S, S, S, 'G#2', S, 'B1', S, 'B1', S, S, S, 'F#2', S,
  'A1', S, 'A1', S, S, S, 'E2', S, 'G#1', S, 'G#1', S, 'D#2', S, 'G#2', S,
  'C#2', S, 'C#2', S, 'G#2', S, 'C#2', S, 'A1', S, 'A1', S, 'E2', S, 'A1', S,
  'F#1', S, 'F#1', S, 'G#1', S, 'G#1', S, 'G#1', S, S, S, 'D#2', S, 'C2', S,
  'A1', S, S, S, 'A1', S, 'E2', S, 'B1', S, S, S, 'B1', S, 'F#2', S,
  'C#2', S, S, S, 'G#2', S, 'C#2', S, 'G#1', S, S, S, 'D#2', S, 'G#1', S,
  'A1', S, S, S, 'B1', S, S, S, 'C#2', S, S, S, 'E2', S, S, S,
  'F#1', S, S, S, 'G#1', S, S, S, 'C#2', S, S, S, S, S, null, null
];

// --- PHASE 4 ("CRACKS IN THE SCRIPT" — 158 BPM Unraveling Symphonic Rock) ---
const P4_LEAD = [
  'D5', S, 'F5', 'G#5', 'A5', S, 'D6', S, 'C#6', S, 'A#5', S, 'A5', S, 'G5', S,
  'F5', S, 'E5', S, 'D5', S, 'C#5', S, 'D5', S, 'A4', S, S, S, null, null,
  'F5', S, 'A5', S, 'C6', S, 'E6', S, 'D6', S, 'C6', S, 'A#5', S, 'A5', S,
  'G5', S, 'A5', S, 'C#6', S, 'E6', S, 'D6', S, S, S, 'A5', S, null, null,
  // Chromatic Breakdown Motif
  'D5', S, 'D#5', S, 'A5', S, 'D#5', S, 'C#5', S, 'D#5', S, 'A5', S, 'D#5', S,
  'C5', S, 'D5', S, 'G5', S, 'D5', S, 'A#4', S, 'D5', S, 'F5', S, 'E5', S,
  'A4', S, 'C#5', S, 'E5', S, 'A5', S, 'C#6', S, 'D6', S, 'E6', S, 'F6', S,
  'E6', S, 'D6', S, 'C#6', S, 'A5', S, 'D6', S, S, S, S, S, null, null
];
const P4_CHORDS = [
  ['D3', 'F3', 'A3'], S, S, S, ['D3', 'G#3'], S, S, S, ['C#3', 'E3', 'A3'], S, S, S, ['A#2', 'D3', 'F3'], S, S, S,
  ['G2', 'A#2', 'D3'], S, S, S, ['A2', 'C#3', 'E3'], S, S, S, ['D3', 'A3'], S, S, S, S, S, S, S,
  ['F3', 'A3', 'C4'], S, S, S, ['E3', 'G3', 'C4'], S, S, S, ['D3', 'F3', 'A#3'], S, S, S, ['A2', 'C#3', 'E3'], S, S, S,
  ['G2', 'D3'], S, S, S, ['A2', 'E3'], S, S, S, ['D3', 'F3', 'A3'], S, S, S, S, S, S, S
];
const P4_BASS = [
  'D2', S, 'D2', S, 'G#2', S, 'D2', S, 'C#2', S, 'C#2', S, 'A#1', S, 'A#1', S,
  'G1', S, 'G1', S, 'A1', S, 'E2', S, 'D2', S, 'A2', S, 'D2', S, 'A1', S,
  'F2', S, 'F2', S, 'E2', S, 'E2', S, 'D2', S, 'D2', S, 'A1', S, 'A1', S,
  'G1', S, 'G1', S, 'A1', S, 'E2', S, 'D2', S, S, S, 'A1', S, null, null,
  'D2', S, 'D#2', S, 'A2', S, 'D#2', S, 'C#2', S, 'D#2', S, 'A2', S, 'D#2', S,
  'C2', S, 'D2', S, 'G2', S, 'D2', S, 'A#1', S, 'D2', S, 'F2', S, 'E2', S,
  'A1', S, 'C#2', S, 'E2', S, 'A2', S, 'A#1', S, 'F2', S, 'G1', S, 'D2', S,
  'A1', S, 'E2', S, 'A1', S, 'C#2', S, 'D2', S, S, S, S, S, null, null
];

// --- PHASE 5 ("STILL STANDING" — 166 BPM F# Minor Orchestral Metal Finale) ---
const P5_LEAD = [
  'F#5', S, 'A5', S, 'C#6', S, 'F#6', S, 'E6', S, 'D6', S, 'C#6', S, 'B5', S,
  'A5', S, 'G#5', S, 'F#5', S, 'F5', S, 'F#5', S, 'C#5', S, S, S, null, null,
  'D6', S, 'C#6', S, 'B5', S, 'A5', S, 'G#5', S, 'A5', S, 'B5', S, 'C#6', S,
  'F#5', S, 'A5', S, 'C#6', S, 'F6', S, 'F#6', S, S, S, S, S, null, null,
  // Polychord Finale
  'F#5', S, 'G5', S, 'D6', S, 'G5', S, 'F5', S, 'G5', S, 'D6', S, 'G5', S,
  'E5', S, 'F#5', S, 'C#6', S, 'F#5', S, 'D5', S, 'F#5', S, 'B5', S, 'F#5', S,
  'C#5', S, 'F#5', S, 'A5', S, 'C#6', S, 'D6', S, 'E6', S, 'F#6', S, 'G#6', S,
  'A6', S, 'G#6', S, 'F#6', S, 'F6', S, 'F#6', S, S, S, S, S, null, null
];
const P5_COUNTER = [
  'F#4', S, 'C#5', S, 'A4', S, 'C#5', S, 'E4', S, 'B4', S, 'G#4', S, 'B4', S,
  'D4', S, 'A4', S, 'C#4', S, 'G#4', S, 'F#4', S, 'C#5', S, 'A4', S, 'C#5', S,
  'B3', S, 'F#4', S, 'D4', S, 'F#4', S, 'C#4', S, 'G#4', S, 'F4', S, 'G#4', S,
  'D4', S, 'A4', S, 'C#4', S, 'G#4', S, 'F#4', S, S, S, S, S, null, null,
  'F#4', S, 'G4', S, 'D5', S, 'G4', S, 'F4', S, 'G4', S, 'D5', S, 'G4', S,
  'E4', S, 'F#4', S, 'C#5', S, 'F#4', S, 'D4', S, 'F#4', S, 'B4', S, 'F#4', S,
  'C#4', S, 'G#4', S, 'F#4', S, 'C#5', S, 'D4', S, 'A4', S, 'E4', S, 'B4', S,
  'C#4', S, 'G#4', S, 'F4', S, 'G#4', S, 'F#4', S, 'C#5', S, 'F#5', S, null, null
];
const P5_PAD = [
  ['F#3', 'A3', 'C#4'], S, S, S, S, S, S, S, ['D3', 'F#3', 'A3'], S, S, S, S, S, S, S,
  ['B2', 'D3', 'F#3'], S, S, S, S, S, S, S, ['C#3', 'F3', 'G#3'], S, S, S, S, S, S, S,
  ['F#3', 'C#4'], S, S, S, S, S, S, S, ['E3', 'B3'], S, S, S, S, S, S, S,
  ['D3', 'A3'], S, S, S, S, S, S, S, ['C#3', 'G#3'], S, S, S, S, S, S, S
];
const P5_BASS = [
  'F#2', S, 'F#2', S, 'C#3', S, 'F#2', S, 'E2', S, 'E2', S, 'B2', S, 'E2', S,
  'D2', S, 'D2', S, 'C#2', S, 'G#2', S, 'F#2', S, 'C#3', S, 'F#2', S, 'C#2', S,
  'B1', S, 'B1', S, 'F#2', S, 'B1', S, 'C#2', S, 'C#2', S, 'G#2', S, 'C#2', S,
  'D2', S, 'D2', S, 'C#2', S, 'G#2', S, 'F#2', S, S, S, S, S, null, null,
  'F#2', S, 'G2', S, 'D3', S, 'G2', S, 'F2', S, 'G2', S, 'D3', S, 'G2', S,
  'E2', S, 'F#2', S, 'C#3', S, 'F#2', S, 'D2', S, 'F#2', S, 'B2', S, 'F#2', S,
  'C#2', S, 'G#2', S, 'F#2', S, 'C#3', S, 'D2', S, 'A2', S, 'E2', S, 'B2', S,
  'C#2', S, 'G#2', S, 'C#2', S, 'G#2', S, 'F#2', S, S, S, S, S, null, null
];

// --- VICTORY / ENDING ("AFTER THE CURTAIN" — 92 BPM Grand Piano & Warm Strings) ---
const VICTORY_LEAD = [
  'D5', S, 'F#5', S, 'A5', S, S, S, 'D6', S, S, S, 'C#6', S, 'B5', S,
  'A5', S, S, S, 'G5', S, 'F#5', S, 'E5', S, S, S, S, S, null, null,
  'D5', S, 'E5', S, 'F#5', S, S, S, 'A5', S, S, S, 'B5', S, 'A5', S,
  'G5', S, 'F#5', S, 'E5', S, 'D5', S, 'D5', S, S, S, S, S, null, null
];
const VICTORY_CHORDS = [
  ['D3', 'F#3', 'A3'], S, S, S, S, S, S, S, ['B2', 'D3', 'F#3'], S, S, S, S, S, S, S,
  ['G2', 'B2', 'D3'], S, S, S, S, S, S, S, ['A2', 'C#3', 'E3'], S, S, S, S, S, S, S,
  ['D3', 'F#3', 'A3'], S, S, S, S, S, S, S, ['F#2', 'A2', 'D3'], S, S, S, S, S, S, S,
  ['G2', 'B2', 'D3'], S, S, S, ['A2', 'E3'], S, S, S, ['D3', 'F#3', 'A3'], S, S, S, S, S, S, S
];

// --- GAME OVER ("DETERMINATION" — 74 BPM Gentle Solemn Piano & Strings) ---
const GAMEOVER_LEAD = [
  'C4', S, S, 'E4', S, S, 'G4', S, S, 'B4', S, S, 'A4', S, S, 'G4',
  S, S, 'E4', S, S, 'D4', S, S, 'C4', S, S, S, S, S, null, null,
  'F4', S, S, 'E4', S, S, 'D4', S, S, 'C4', S, S, 'D4', S, S, 'E4',
  S, S, 'G4', S, S, 'E4', S, S, 'C4', S, S, S, S, S, null, null
];
const GAMEOVER_CHORDS = [
  ['C3', 'E3', 'G3'], S, S, S, S, S, S, S, ['A2', 'C3', 'E3'], S, S, S, S, S, S, S,
  ['F2', 'A2', 'C3'], S, S, S, ['G2', 'B2', 'D3'], S, S, S, ['C3', 'E3', 'G3'], S, S, S, S, S, S, S
];

const TRACKS = {
  title: {
    title: 'FINAL CORRIDOR',
    subtitle: 'Title · Solo Grand Piano & Dark Chamber Strings',
    bpm: 88,
    length: TITLE_LEAD.length,
    lead: TITLE_LEAD,
    chords: TITLE_CHORDS,
    bass: TITLE_BASS,
    leadInst: 'piano',
    chordInst: 'strings',
    bassInst: 'realbass',
    leadHold: 1.05,
    drums: null
  },
  phase1: {
    title: 'SILENT VERDICT',
    subtitle: 'Phase 1 · Grand Piano, Rock Guitar & Symphonic Strings',
    bpm: 132,
    length: P1_LEAD.length,
    lead: P1_LEAD,
    counter: P1_COUNTER,
    chords: P1_CHORDS,
    bass: P1_BASS,
    leadInst: 'guitar',
    counterInst: 'piano',
    chordInst: 'strings',
    bassInst: 'realbass',
    leadHold: 0.98,
    drums: ['C', null, 'K', null, 'S', null, null, 'H', 'K', null, 'K', null, 'S', null, 'O', null]
  },
  phase2: {
    title: 'FRACTURED RESOLVE',
    subtitle: 'Phase 2 · Heavy Power Chords, Gothic Choir & Lead Guitar',
    bpm: 144,
    length: P2_LEAD.length,
    lead: P2_LEAD,
    counter: P2_COUNTER,
    chords: P2_CHORDS,
    pad: P2_PAD,
    bass: P2_BASS,
    leadInst: 'guitar',
    counterInst: 'piano',
    chordInst: 'powerchord',
    padInst: 'choir',
    bassInst: 'realbass',
    leadHold: 0.98,
    drums: ['C', null, 'K', null, 'S', null, 'K', 'H', 'K', 'K', 'S', null, 'K', null, 'O', 'S']
  },
  phase3: {
    title: 'AN ENIGMATIC COLLAPSE',
    subtitle: 'Phase 3 · Symphonic Choir, Timpani & Searing Guitar Solo',
    bpm: 152,
    length: P3_LEAD.length,
    lead: P3_LEAD,
    counter: P3_COUNTER,
    pad: P3_PAD,
    bass: P3_BASS,
    leadInst: 'guitar',
    counterInst: 'piano',
    padInst: 'choir',
    bassInst: 'realbass',
    leadHold: 1.0,
    drums: ['C', null, 'K', 'K', 'S', null, 'K', 'O', 'T', null, 'K', null, 'S', null, 'O', 'S']
  },
  phase4: {
    title: 'CRACKS IN THE SCRIPT',
    subtitle: 'Phase 4 · Dissonant Chamber Strings & Overdriven Finale',
    bpm: 158,
    length: P4_LEAD.length,
    lead: P4_LEAD,
    chords: P4_CHORDS,
    pad: P2_PAD,
    bass: P4_BASS,
    leadInst: 'guitar',
    chordInst: 'strings',
    padInst: 'choir',
    bassInst: 'realbass',
    leadHold: 0.98,
    drums: ['C', null, 'K', 'K', 'S', null, 'K', 'O', 'T', 'K', 'S', null, 'K', null, 'S', 'O']
  },
  phase5: {
    title: 'STILL STANDING',
    subtitle: 'Phase 5 · Full Symphonic Rock Climax',
    bpm: 166,
    length: P5_LEAD.length,
    lead: P5_LEAD,
    counter: P5_COUNTER,
    pad: P5_PAD,
    bass: P5_BASS,
    leadInst: 'guitar',
    counterInst: 'brass',
    padInst: 'choir',
    bassInst: 'realbass',
    leadHold: 0.98,
    drums: ['C', 'K', 'K', null, 'S', null, 'K', 'O', 'T', 'K', 'S', null, 'K', 'O', 'S', 'S']
  },
  victory: {
    title: 'AFTER THE CURTAIN',
    subtitle: 'Ending · Grand Piano & Chamber Strings',
    bpm: 92,
    length: VICTORY_LEAD.length,
    lead: VICTORY_LEAD,
    chords: VICTORY_CHORDS,
    bass: TITLE_BASS,
    leadInst: 'piano',
    chordInst: 'strings',
    bassInst: 'realbass',
    leadHold: 1.08,
    drums: ['T', null, null, null, 'S', null, null, null]
  },
  gameover: {
    title: 'DETERMINATION',
    subtitle: 'Game Over · Quiet Piano In Darkness',
    bpm: 74,
    length: GAMEOVER_LEAD.length,
    lead: GAMEOVER_LEAD,
    chords: GAMEOVER_CHORDS,
    bass: TITLE_BASS,
    leadInst: 'piano',
    chordInst: 'strings',
    bassInst: 'realbass',
    leadHold: 1.15,
    drums: null
  }
};
TRACKS.ending = TRACKS.victory;

export const TRACK_CATALOG = [
  'title',
  'phase1',
  'phase2',
  'phase3',
  'phase4',
  'phase5',
  'victory',
  'gameover'
].map((id) => ({
  id,
  title: TRACKS[id].title,
  subtitle: TRACKS[id].subtitle,
  bpm: TRACKS[id].bpm,
  leadInst: TRACKS[id].leadInst
}));

export const audio = new SoundEngine();
