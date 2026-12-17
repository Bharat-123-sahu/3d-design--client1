/**
 * Procedural Audio Synthesizer for tactile, joyful micro-interactions.
 * Zero external audio files required; generated dynamically via Web Audio API.
 */
class SoundEffectsManager {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.initialized = false;
    // Check local storage for mute preference
    if (typeof localStorage !== "undefined") {
      this.muted = localStorage.getItem("bharat_portfolio_muted") === "true";
    }
  }

  _init() {
    if (this.ctx || typeof window === "undefined") return;
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (AudioContextClass) {
      this.ctx = new AudioContextClass();
      this.initialized = true;
    }
  }

  /**
   * Opening the sound device can hold the page for seconds on a busy computer,
   * so it happens while the site is loading and not on the first click. It stays
   * silent until a click resumes it.
   */
  warmUp() {
    if (!this.muted) this._init();
  }

  toggleMute() {
    this.muted = !this.muted;
    if (typeof localStorage !== "undefined") {
      localStorage.setItem("bharat_portfolio_muted", String(this.muted));
    }
    window.dispatchEvent(
      new CustomEvent("soundMuteChanged", { detail: { muted: this.muted } }),
    );
    if (!this.muted) {
      this.pipChirp();
    }
    return this.muted;
  }

  isMuted() {
    return this.muted;
  }

  recoveryChime() {
    if (this.muted) return;
    this._init();
    if (!this.ctx) return;
    this.ctx.resume().catch(() => {});
    const now = this.ctx.currentTime;
    [261.63, 329.63, 392, 523.25].forEach((frequency, index) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      const start = now + index * 0.13;
      osc.type = "sine";
      osc.frequency.setValueAtTime(frequency, start);
      gain.gain.setValueAtTime(0, start);
      gain.gain.linearRampToValueAtTime(0.065, start + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.65);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.onended = () => { osc.disconnect(); gain.disconnect(); };
      osc.start(start);
      osc.stop(start + 0.7);
    });
  }

  /**
   * Juicy squash-and-stretch cartoon boing / bubble pop for the 3D Jelly Ball.
   */
  jellyBoing(pitchMultiplier = 1.0) {
    if (this.muted) return;
    this._init();
    if (!this.ctx) return;
    if (this.ctx.state === "suspended") this.ctx.resume().catch(() => {});

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = "sine";
    // Pitch envelope: frequency sweeps rapidly downward and then bounces back
    const baseFreq = 260 * pitchMultiplier;
    osc.frequency.setValueAtTime(baseFreq * 1.8, now);
    osc.frequency.exponentialRampToValueAtTime(baseFreq * 0.7, now + 0.08);
    osc.frequency.exponentialRampToValueAtTime(baseFreq * 1.1, now + 0.16);
    osc.frequency.exponentialRampToValueAtTime(baseFreq * 0.9, now + 0.28);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.09, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.32);

    osc.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start(now);
    osc.stop(now + 0.35);
  }

  /**
   * Crisp, tactile pop when a sticker attaches to the 3D surface.
   */
  stickerPop() {
    if (this.muted) return;
    this._init();
    if (!this.ctx) return;
    if (this.ctx.state === "suspended") this.ctx.resume().catch(() => {});

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = "triangle";
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.exponentialRampToValueAtTime(880, now + 0.04);
    osc.frequency.exponentialRampToValueAtTime(320, now + 0.12);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.08, now + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);

    osc.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start(now);
    osc.stop(now + 0.15);
  }

  /**
   * Cheerful high-pitch pip chirp / squeak when clicking or interacting with Pip!
   */
  pipChirp() {
    if (this.muted) return;
    this._init();
    if (!this.ctx) return;
    if (this.ctx.state === "suspended") this.ctx.resume().catch(() => {});

    const now = this.ctx.currentTime;
    // Two gentle harmonic chimes
    [0, 0.07].forEach((delay, idx) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = "sine";
      const startFreq = idx === 0 ? 680 : 920;
      const endFreq = idx === 0 ? 880 : 1240;

      osc.frequency.setValueAtTime(startFreq, now + delay);
      osc.frequency.exponentialRampToValueAtTime(endFreq, now + delay + 0.08);

      gain.gain.setValueAtTime(0.001, now + delay);
      gain.gain.linearRampToValueAtTime(0.18, now + delay + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, now + delay + 0.12);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(now + delay);
      osc.stop(now + delay + 0.13);
    });
  }

  /**
   * Sparkle chime for star bursts.
   */
  sparkleChime() {
    if (this.muted) return;
    this._init();
    if (!this.ctx) return;
    if (this.ctx.state === "suspended") this.ctx.resume().catch(() => {});

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = "sine";
    const notes = [1046.5, 1318.5, 1567.98, 2093.0]; // C6, E6, G6, C7
    const freq = notes[Math.floor(Math.random() * notes.length)];
    osc.frequency.setValueAtTime(freq, now);
    osc.frequency.exponentialRampToValueAtTime(freq * 1.25, now + 0.18);

    gain.gain.setValueAtTime(0.12, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);

    osc.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start(now);
    osc.stop(now + 0.24);
  }

  /**
   * Subtle Dragon Ball Super lightning rumble / zap.
   */
  thunderZap() {
    if (this.muted) return;
    this._init();
    if (!this.ctx) return;
    if (this.ctx.state === "suspended") this.ctx.resume().catch(() => {});

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(140, now);
    osc.frequency.exponentialRampToValueAtTime(45, now + 0.25);

    gain.gain.setValueAtTime(0.2, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);

    osc.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start(now);
    osc.stop(now + 0.38);
  }

  /**
   * Three soft strokes of big wings: filtered noise, no samples to download.
   */
  wingBeat() {
    if (this.muted) return;
    this._init();
    if (!this.ctx) return;
    if (this.ctx.state === "suspended") this.ctx.resume().catch(() => {});

    const { ctx } = this;
    const length = Math.floor(ctx.sampleRate * 0.3);
    const noise = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = noise.getChannelData(0);
    for (let i = 0; i < length; i++) data[i] = Math.random() * 2 - 1;
    [0.12, 0.44, 0.74].forEach((delay, i) => {
      const at = ctx.currentTime + delay;
      const source = ctx.createBufferSource();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();
      source.buffer = noise;
      filter.type = "bandpass";
      filter.Q.value = 0.8;
      filter.frequency.setValueAtTime(260, at);
      filter.frequency.exponentialRampToValueAtTime(820, at + 0.1);
      filter.frequency.exponentialRampToValueAtTime(180, at + 0.28);
      gain.gain.setValueAtTime(0.001, at);
      gain.gain.linearRampToValueAtTime(0.22 - i * 0.06, at + 0.08);
      gain.gain.exponentialRampToValueAtTime(0.001, at + 0.28);
      source.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      source.onended = () => [source, filter, gain].forEach((node) => node.disconnect());
      source.start(at);
      source.stop(at + 0.3);
    });
  }

  /** A pitched note: [start, frequency, length, volume, shape, slide to]. */
  _note([at, from, length, volume, type = "sine", to = from]) {
    const { ctx } = this;
    const start = ctx.currentTime + at;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(from, start);
    osc.frequency.exponentialRampToValueAtTime(to, start + length);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.linearRampToValueAtTime(volume, start + Math.min(0.02, length / 3));
    gain.gain.exponentialRampToValueAtTime(0.0001, start + length);
    osc.connect(gain).connect(ctx.destination);
    osc.onended = () => [osc, gain].forEach((node) => node.disconnect());
    osc.start(start);
    osc.stop(start + length + 0.02);
  }

  /** Filtered noise: [start, length, volume, from Hz, to Hz]. */
  _rush([at, length, volume, from, to]) {
    const { ctx } = this;
    const start = ctx.currentTime + at;
    const frames = Math.floor(ctx.sampleRate * length);
    const buffer = ctx.createBuffer(1, frames, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < frames; i++) data[i] = Math.random() * 2 - 1;
    const source = ctx.createBufferSource();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();
    source.buffer = buffer;
    filter.type = "bandpass";
    filter.Q.value = 0.7;
    filter.frequency.setValueAtTime(from, start);
    filter.frequency.exponentialRampToValueAtTime(to, start + length);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.linearRampToValueAtTime(volume, start + length * 0.35);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + length);
    source.connect(filter).connect(gain).connect(ctx.destination);
    source.onended = () => [source, filter, gain].forEach((node) => node.disconnect());
    source.start(start);
  }

  /** The sound of each design's entrance. */
  entrance(id) {
    if (this.muted) return;
    this._init();
    if (!this.ctx) return;
    this.ctx.resume().catch(() => {});
    const { notes = [], rushes = [] } = ENTRANCES[id] ?? ENTRANCES.original;
    notes.forEach((note) => this._note(note));
    rushes.forEach((rush) => this._rush(rush));
  }
}

const chord = (at, list, length, volume, type) => list.map((f, i) => [at + i * 0.05, f, length, volume, type]);
const ENTRANCES = {
  original: { notes: [[0, 90, 1.3, 0.12, "sawtooth", 520], ...chord(1.25, [392, 494, 587, 784], 0.9, 0.05)], rushes: [[0, 1.6, 0.12, 200, 3200]] },
  garud: { notes: [[0.9, 70, 0.5, 0.22, "sine", 45], ...chord(1.2, [294, 440, 588, 740], 1.6, 0.06, "triangle")], rushes: [[0, 0.9, 0.1, 160, 420]] },
  yantra: { notes: [[0.62, 120, 0.22, 0.2, "square", 50], [1.1, 900, 0.05, 0.05, "square"], [1.2, 900, 0.05, 0.05, "square"], [1.3, 1200, 0.08, 0.05, "square"]], rushes: [[0, 0.7, 0.14, 300, 900], [1.4, 0.9, 0.14, 1400, 240]] },
  rail: { notes: [[0, 370, 0.5, 0.07, "sawtooth", 350], [0, 466, 0.5, 0.06, "sawtooth", 440], ...[0.5, 0.62, 0.95, 1.07, 1.4, 1.52].map((at) => [at, 95, 0.09, 0.16, "triangle", 60])], rushes: [[0, 1.9, 0.2, 500, 260]] },
  circuit: { notes: [60, 90, 120, 180].map((f, i) => [i * 0.2, f * 2, 0.3, 0.05, "square", f * 4]).concat([[1.1, 1318, 0.5, 0.06], [1.2, 1976, 0.6, 0.05]]) },
  eagle: { rushes: [[0, 1.3, 0.2, 300, 900], [1.1, 1.3, 0.2, 900, 240]], notes: chord(1.2, [330, 415, 494], 1, 0.04) },
  phoenix: { rushes: [[0, 1.4, 0.24, 180, 900], [1.1, 1, 0.16, 1600, 400]], notes: [[0.2, 60, 1, 0.14, "sawtooth", 160]] },
  origami: { rushes: [0, 0.15, 0.3, 0.45, 0.6, 1.4, 1.55, 1.7].map((at) => [at, 0.12, 0.12, 2400, 5200]), notes: chord(1.1, [523, 659, 784], 0.5, 0.05, "triangle") },
  pop: { notes: [[0, 180, 0.16, 0.14, "triangle", 520], [0.16, 240, 0.16, 0.14, "triangle", 700], [0.45, 130, 0.3, 0.2, "square", 60], ...chord(0.9, [523, 659, 784, 1046], 0.3, 0.06, "square")] },
  truck: { notes: [0, 0.26, 0.52].map((at) => [at, 1100, 0.14, 0.05, "square"]).concat([[0.95, 311, 0.55, 0.08, "sawtooth"], [0.95, 392, 0.55, 0.08, "sawtooth"], [1.5, 70, 1.1, 0.12, "sawtooth", 130]]) },
  sea: { rushes: [[0, 1.2, 0.2, 900, 220]], notes: [0.5, 0.64, 0.82, 1.0, 1.2, 1.45, 1.7].map((at, i) => [at, 300 + i * 70, 0.12, 0.07, "sine", 700 + i * 110]) },
  arcade: { notes: [0, 0.1, 0.2, 0.3, 0.4, 0.5].map((at, i) => [at, 130 + (i % 3) * 40, 0.07, 0.06, "square"]).concat([523, 659, 784, 1046].map((f, i) => [0.95 + i * 0.09, f, 0.14, 0.06, "square"])) },
  cinema: { notes: [0.5, 0.95, 1.4].map((at) => [at, 880, 0.12, 0.06]).concat(chord(2, [262, 330, 392, 523], 1.4, 0.06, "triangle")), rushes: [[0, 0.9, 0.08, 260, 160], [2, 1.3, 0.08, 160, 300]] },
};

export const soundFX = new SoundEffectsManager();
