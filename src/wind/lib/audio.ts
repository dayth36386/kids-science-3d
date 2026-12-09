/*
 * Real sounds for the lesson, made on the spot with the Web Audio API, so there is nothing to download. They only
 * ever play when the reader taps something or picks in the playground: browsers allow sound only after a tap, and
 * a lesson that starts making noise on its own would be no fun in a classroom.
 */

let ctx: AudioContext | null = null;
let out: GainNode | null = null;

function audio() {
  if (typeof window === "undefined" || !("AudioContext" in window)) return null;
  if (!ctx) {
    ctx = new AudioContext();
    out = ctx.createGain();
    out.gain.value = 0.55;
    // a gentle limiter, so a click and a chime together never clip
    const squeeze = ctx.createDynamicsCompressor();
    squeeze.threshold.value = -10;
    squeeze.ratio.value = 6;
    out.connect(squeeze).connect(ctx.destination);
  }
  if (ctx.state === "suspended") void ctx.resume();
  return ctx;
}

/** A gain that rises in `attack` seconds to `peak` and dies away over `decay` seconds. */
function envelope(
  c: AudioContext,
  peak: number,
  attack: number,
  decay: number,
) {
  const g = c.createGain();
  const t = c.currentTime;
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(Math.max(peak, 0.0002), t + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, t + attack + decay);
  g.connect(out!);
  return g;
}

function tone(
  c: AudioContext,
  type: OscillatorType,
  hz: number,
  peak: number,
  decay: number,
  attack = 0.004,
  delay = 0,
) {
  const o = c.createOscillator();
  o.type = type;
  o.frequency.value = hz;
  const g = envelope(c, peak, attack, decay);
  o.connect(g);
  o.start(c.currentTime + delay);
  o.stop(c.currentTime + delay + attack + decay + 0.05);
  return o;
}

let noiseBuffer: AudioBuffer | null = null;
function noise(c: AudioContext) {
  if (!noiseBuffer) {
    noiseBuffer = c.createBuffer(1, c.sampleRate * 0.5, c.sampleRate);
    const d = noiseBuffer.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  const s = c.createBufferSource();
  s.buffer = noiseBuffer;
  return s;
}

/** Noise shaped by a filter whose cut-off moves from `from` to `to` Hz, through an envelope. */
function hiss(
  c: AudioContext,
  type: BiquadFilterType,
  from: number,
  to: number,
  peak: number,
  attack: number,
  decay: number,
  q = 0.8,
  delay = 0,
) {
  const n = noise(c);
  n.loop = true;
  const f = c.createBiquadFilter();
  f.type = type;
  f.Q.value = q;
  const t = c.currentTime + delay;
  f.frequency.setValueAtTime(from, t);
  f.frequency.exponentialRampToValueAtTime(to, t + attack + decay);
  const g = c.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(Math.max(peak, 0.0002), t + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, t + attack + decay);
  n.connect(f).connect(g).connect(out!);
  n.start(t);
  n.stop(t + attack + decay + 0.05);
}

/** A gust of wind: a soft rush that swells and fades, stronger and brighter for a stronger wind (0..1). */
export function whoosh(strength = 0.6) {
  const c = audio();
  if (!c) return;
  const s = Math.min(1, Math.max(0.15, strength));
  hiss(
    c,
    "bandpass",
    300 + 300 * s,
    900 + 900 * s,
    0.22 + 0.25 * s,
    0.45,
    0.9,
    0.9,
  );
  hiss(c, "lowpass", 500, 260, 0.12 + 0.12 * s, 0.6, 0.8, 0.5, 0.1);
}

/** A wind chime: a few bells of a five-note scale, rung one after another as the wind knocks them. */
export function chime() {
  const c = audio();
  if (!c) return;
  const notes = [1318.5, 1568, 1760, 2093, 2349.3];
  for (let i = 0; i < 4; i++) {
    const hz = notes[Math.floor(Math.random() * notes.length)];
    const d = i * 0.13 + Math.random() * 0.06;
    tone(c, "sine", hz, 0.1, 1.6, 0.003, d);
    tone(c, "sine", hz * 2.76, 0.02, 0.5, 0.003, d);
  }
}

/** A beach ball bouncing: a hollow thump whose pitch drops as it squashes. */
export function boing() {
  const c = audio();
  if (!c) return;
  const o = tone(c, "sine", 220, 0.4, 0.35);
  o.frequency.exponentialRampToValueAtTime(110, c.currentTime + 0.3);
  hiss(c, "lowpass", 900, 300, 0.12, 0.005, 0.12);
}

/** The roar of a hot-air balloon's burner. */
export function burner() {
  const c = audio();
  if (!c) return;
  hiss(c, "lowpass", 700, 900, 0.32, 0.12, 1.1, 1.2);
  hiss(c, "bandpass", 180, 160, 0.2, 0.12, 1.1, 2);
}

/** Waves washing up the sand and drawing back. */
export function waves() {
  const c = audio();
  if (!c) return;
  hiss(c, "lowpass", 400, 1800, 0.28, 0.7, 1.4, 0.6);
  hiss(c, "highpass", 3000, 5000, 0.05, 0.9, 1.2, 0.5, 0.3);
}

/** A kite's tail snapping in the wind, and a little rising chirp from Kit. */
export function flutter() {
  const c = audio();
  if (!c) return;
  for (let i = 0; i < 5; i++)
    hiss(c, "bandpass", 1600, 1400, 0.12, 0.004, 0.05, 2, i * 0.07);
  const o = tone(c, "triangle", 660, 0.12, 0.25, 0.01, 0.38);
  o.frequency.exponentialRampToValueAtTime(990, c.currentTime + 0.6);
}

/** Crickets in the dark: a few quick chirps. */
export function crickets() {
  const c = audio();
  if (!c) return;
  for (let k = 0; k < 2; k++)
    for (let i = 0; i < 4; i++)
      tone(c, "sine", 4400 + k * 180, 0.05, 0.03, 0.003, k * 0.45 + i * 0.05);
}
