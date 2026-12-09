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

/** A soft tap on something: a dull, woody tock. */
export function knock() {
  const c = audio();
  if (!c) return;
  tone(c, "sine", 190, 0.32, 0.12);
  tone(c, "triangle", 620, 0.08, 0.05);
  hiss(c, "bandpass", 1800, 900, 0.12, 0.002, 0.05, 2);
}

/** Rain pattering down. */
export function rain() {
  const c = audio();
  if (!c) return;
  hiss(c, "highpass", 2500, 3500, 0.22, 0.3, 1.6, 0.5);
  for (let i = 0; i < 12; i++)
    hiss(
      c,
      "bandpass",
      3000 + ((i * 731) % 2500),
      2500,
      0.08,
      0.002,
      0.02,
      6,
      0.05 + i * 0.13,
    );
}

/** A rushing river. */
export function stream() {
  const c = audio();
  if (!c) return;
  hiss(c, "bandpass", 700, 1100, 0.28, 0.2, 1.4, 0.6);
  hiss(c, "lowpass", 400, 300, 0.2, 0.2, 1.4, 0.8);
}

/** Soil and rocks sliding down a hill: a deep rumble with a scrape. */
export function slide() {
  const c = audio();
  if (!c) return;
  hiss(c, "lowpass", 220, 70, 0.6, 0.15, 1.6, 1);
  hiss(c, "bandpass", 900, 400, 0.18, 0.1, 1.2, 0.8);
  for (let i = 0; i < 5; i++)
    tone(c, "triangle", 90 + i * 15, 0.12, 0.12, 0.005, 0.15 + i * 0.22);
}

/** The ground shaking: a low, wobbling rumble. */
export function quake() {
  const c = audio();
  if (!c) return;
  hiss(c, "lowpass", 120, 50, 0.7, 0.08, 1.8, 1.2);
  const o = tone(c, "sine", 45, 0.35, 1.6, 0.05);
  const lfo = c.createOscillator();
  const depth = c.createGain();
  lfo.frequency.value = 9;
  depth.gain.value = 8;
  lfo.connect(depth).connect(o.frequency);
  lfo.start();
  lfo.stop(c.currentTime + 1.8);
}

/** A wave crashing onto the beach. */
export function wave() {
  const c = audio();
  if (!c) return;
  hiss(c, "lowpass", 400, 1800, 0.45, 0.6, 1.4, 0.7);
  hiss(c, "highpass", 2000, 1200, 0.15, 0.7, 1.0, 0.5);
}

/** The warning tower's siren: a rising and falling wail. */
export function siren() {
  const c = audio();
  if (!c) return;
  const o = tone(c, "sawtooth", 500, 0.07, 1.8, 0.1);
  const t = c.currentTime;
  o.frequency.setValueAtTime(500, t);
  o.frequency.linearRampToValueAtTime(900, t + 0.9);
  o.frequency.linearRampToValueAtTime(500, t + 1.8);
}

/** A whistle blown for help: two sharp peeps. */
export function whistle() {
  const c = audio();
  if (!c) return;
  for (let i = 0; i < 2; i++) {
    tone(c, "sine", 2900, 0.14, 0.18, 0.01, i * 0.26);
    hiss(c, "bandpass", 2900, 2900, 0.05, 0.01, 0.18, 8, i * 0.26);
  }
}

/** Thunder: a crack, then a long low roll. */
export function thunder() {
  const c = audio();
  if (!c) return;
  hiss(c, "bandpass", 3000, 600, 0.45, 0.003, 0.25, 0.8);
  hiss(c, "lowpass", 300, 60, 0.7, 0.25, 2.2, 0.8, 0.1);
}

/** Wind howling. */
export function gust() {
  const c = audio();
  if (!c) return;
  hiss(c, "bandpass", 400, 1100, 0.3, 0.5, 1.3, 3);
}

/** Tao scooting along: a quick little patter. */
export function hop() {
  const c = audio();
  if (!c) return;
  const o = tone(c, "triangle", 330, 0.22, 0.25, 0.005);
  o.frequency.exponentialRampToValueAtTime(520, c.currentTime + 0.1);
  o.frequency.exponentialRampToValueAtTime(300, c.currentTime + 0.24);
}

/** Tao is safe: a small rising chime. */
export function safe() {
  const c = audio();
  if (!c) return;
  [659, 784, 988, 1319].forEach((hz, i) =>
    tone(c, "sine", hz, 0.12, 0.5, 0.004, i * 0.08),
  );
}

/** That was dangerous: a low two-note buzz. */
export function unsafe() {
  const c = audio();
  if (!c) return;
  tone(c, "square", 220, 0.06, 0.18);
  tone(c, "square", 165, 0.06, 0.3, 0.004, 0.2);
}
