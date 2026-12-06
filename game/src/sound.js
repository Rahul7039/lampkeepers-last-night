// sound.js — every sound in the game is synthesized with WebAudio.
// No audio files, no network: waves, a gull, footsteps, chimes and a small
// music-box melody, all built from oscillators and filtered noise.

export class SoundEngine {
  constructor() {
    this.context = null;
    this.master = null;
    this.muted = false;
    this.waveNodes = null;
    this.melodyTimer = null;
    this.melodyStep = 0;
  }

  // The browser only lets audio start after a user gesture, so the title
  // screen's Begin button calls this first.
  unlock() {
    if (this.context) {
      if (this.context.state === 'suspended') void this.context.resume();
      return;
    }
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return;
    this.context = new AudioContext();
    this.master = this.context.createGain();
    this.master.gain.value = this.muted ? 0 : 0.55;
    this.master.connect(this.context.destination);
    this.startWaves();
    this.startMelody();
  }

  setMuted(muted) {
    this.muted = muted;
    if (this.master) this.master.gain.value = muted ? 0 : 0.55;
  }

  now() {
    return this.context ? this.context.currentTime : 0;
  }

  // --- ambience: slow breathing surf, looped filtered noise ----------------
  startWaves() {
    const ctx = this.context;
    const length = ctx.sampleRate * 4;
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) data[i] = Math.random() * 2 - 1;
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.loop = true;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 420;
    filter.Q.value = 0.4;
    const gain = ctx.createGain();
    gain.gain.value = 0.05;
    const lfo = ctx.createOscillator();
    lfo.frequency.value = 0.09;
    const lfoGain = ctx.createGain();
    lfoGain.gain.value = 0.035;
    lfo.connect(lfoGain);
    lfoGain.connect(gain.gain);
    source.connect(filter);
    filter.connect(gain);
    gain.connect(this.master);
    source.start();
    lfo.start();
    this.waveNodes = { source, lfo };
  }

  // --- music box: a slow, sad little waltz in A minor -----------------------
  startMelody() {
    // Notes as [midi, beats]; rests are null. Loops forever, very quiet.
    const tune = [
      [69, 1], [72, 1], [76, 1], [77, 1], [76, 1], [72, 1],
      [69, 1], [67, 1], [64, 2], null, [64, 1], [67, 1],
      [69, 1], [72, 1], [76, 2], [74, 1], [72, 1], [71, 1],
      [72, 2], null, [67, 1], [64, 3],
    ];
    const beatSeconds = 0.62;
    let step = 0;
    const playStep = () => {
      if (!this.context) return;
      const [midi, beats] = tune[step % tune.length] || [null, 1];
      if (midi !== null && midi !== undefined) this.pluck(midi, beats * beatSeconds * 0.9, 0.05);
      step++;
      this.melodyTimer = window.setTimeout(playStep, beats * beatSeconds * 1000);
    };
    playStep();
  }

  pluck(midi, duration, volume) {
    const ctx = this.context;
    const freq = 440 * Math.pow(2, (midi - 69) / 12);
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.value = freq;
    const overtone = ctx.createOscillator();
    overtone.type = 'triangle';
    overtone.frequency.value = freq * 3;
    const gain = ctx.createGain();
    const overGain = ctx.createGain();
    overGain.gain.value = 0.12;
    gain.gain.setValueAtTime(volume, this.now());
    gain.gain.exponentialRampToValueAtTime(0.0001, this.now() + duration);
    osc.connect(gain);
    overtone.connect(overGain);
    overGain.connect(gain);
    gain.connect(this.master);
    osc.start();
    overtone.start();
    osc.stop(this.now() + duration + 0.05);
    overtone.stop(this.now() + duration + 0.05);
  }

  // --- one-shot effects ------------------------------------------------------
  blip(freq = 660) {
    if (!this.context) return;
    const t = this.now();
    const osc = this.context.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, t);
    osc.frequency.exponentialRampToValueAtTime(freq * 1.4, t + 0.07);
    const gain = this.context.createGain();
    gain.gain.setValueAtTime(0.12, t);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.12);
    osc.connect(gain);
    gain.connect(this.master);
    osc.start(t);
    osc.stop(t + 0.14);
  }

  pickup() {
    if (!this.context) return;
    this.pluck(76, 0.35, 0.14);
    window.setTimeout(() => this.pluck(81, 0.45, 0.14), 90);
  }

  step() {
    if (!this.context) return;
    const t = this.now();
    const osc = this.context.createOscillator();
    osc.type = 'triangle';
    osc.frequency.value = 110;
    const gain = this.context.createGain();
    gain.gain.setValueAtTime(0.05, t);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.08);
    osc.connect(gain);
    gain.connect(this.master);
    osc.start(t);
    osc.stop(t + 0.1);
  }

  gullCry() {
    if (!this.context) return;
    const t = this.now();
    const osc = this.context.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(1400, t);
    osc.frequency.exponentialRampToValueAtTime(900, t + 0.18);
    osc.frequency.setValueAtTime(1250, t + 0.22);
    osc.frequency.exponentialRampToValueAtTime(700, t + 0.45);
    const gain = this.context.createGain();
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(0.09, t + 0.05);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.5);
    osc.connect(gain);
    gain.connect(this.master);
    osc.start(t);
    osc.stop(t + 0.55);
  }

  creak() {
    if (!this.context) return;
    const t = this.now();
    const osc = this.context.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(90, t);
    osc.frequency.linearRampToValueAtTime(160, t + 0.5);
    osc.frequency.linearRampToValueAtTime(70, t + 0.9);
    const filter = this.context.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 320;
    const gain = this.context.createGain();
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(0.08, t + 0.2);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.95);
    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.master);
    osc.start(t);
    osc.stop(t + 1);
  }

  matchStrike() {
    if (!this.context) return;
    const t = this.now();
    const length = this.context.sampleRate * 0.25;
    const buffer = this.context.createBuffer(1, length, this.context.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / length);
    const source = this.context.createBufferSource();
    source.buffer = buffer;
    const filter = this.context.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.value = 1800;
    const gain = this.context.createGain();
    gain.gain.value = 0.22;
    source.connect(filter);
    filter.connect(gain);
    gain.connect(this.master);
    source.start(t);
  }

  // The lamp catching: a warm major chord swelling up.
  lampIgnition() {
    if (!this.context) return;
    const t = this.now();
    [57, 61, 64, 69].forEach((midi, i) => {
      const freq = 440 * Math.pow(2, (midi - 69) / 12);
      const osc = this.context.createOscillator();
      osc.type = 'sine';
      osc.frequency.value = freq;
      const gain = this.context.createGain();
      gain.gain.setValueAtTime(0.0001, t + i * 0.12);
      gain.gain.exponentialRampToValueAtTime(0.11, t + i * 0.12 + 0.5);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 3.2);
      osc.connect(gain);
      gain.connect(this.master);
      osc.start(t + i * 0.12);
      osc.stop(t + 3.3);
    });
  }

  // A short music-box flourish for the win.
  winFlourish() {
    if (!this.context) return;
    const notes = [69, 72, 76, 81, 79, 76, 72, 76, 81, 84];
    notes.forEach((midi, i) => {
      window.setTimeout(() => this.pluck(midi, 0.7, 0.09), i * 130);
    });
  }

  purr() {
    if (!this.context) return;
    const t = this.now();
    const osc = this.context.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(55, t);
    const lfo = this.context.createOscillator();
    lfo.frequency.value = 22;
    const lfoGain = this.context.createGain();
    lfoGain.gain.value = 18;
    lfo.connect(lfoGain);
    lfoGain.connect(osc.frequency);
    const gain = this.context.createGain();
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(0.07, t + 0.15);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 1.1);
    osc.connect(gain);
    gain.connect(this.master);
    osc.start(t);
    lfo.start(t);
    osc.stop(t + 1.2);
    lfo.stop(t + 1.2);
  }
}
