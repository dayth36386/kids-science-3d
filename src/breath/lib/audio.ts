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
/** A soft tap on something: a dull, woody tock. */
export function knock() {
  const c = audio();
  if (!c) return;
  tone(c, "sine", 190, 0.32, 0.12);
  tone(c, "triangle", 620, 0.08, 0.05);
  hiss(c, "bandpass", 1800, 900, 0.12, 0.002, 0.05, 2);
}

/** A heartbeat: lub, then a quicker, higher dub, the sound of the valves shutting. */
export function lubDub() {
  const c = audio();
  if (!c) return;
  tone(c, "sine", 62, 0.6, 0.16, 0.01);
  tone(c, "sine", 110, 0.2, 0.08, 0.005);
  tone(c, "sine", 78, 0.45, 0.12, 0.008, 0.24);
  tone(c, "sine", 140, 0.16, 0.06, 0.004, 0.24);
}

/** A deep breath: air rushing in, then out. */
export function breathe() {
  const c = audio();
  if (!c) return;
  hiss(c, "bandpass", 700, 1500, 0.22, 0.6, 0.5, 1.2);
  hiss(c, "bandpass", 1300, 500, 0.16, 0.2, 0.9, 1.2, 1.15);
}

/** Rosy bounces: a round, rubbery boing. */
export function boing() {
  const c = audio();
  if (!c) return;
  const o = tone(c, "sine", 300, 0.3, 0.35, 0.005);
  o.frequency.exponentialRampToValueAtTime(620, c.currentTime + 0.08);
  o.frequency.exponentialRampToValueAtTime(380, c.currentTime + 0.3);
}

/** The PE teacher's whistle. */
export function whistle() {
  const c = audio();
  if (!c) return;
  tone(c, "sine", 2900, 0.14, 0.22, 0.01);
  hiss(c, "bandpass", 2900, 2900, 0.05, 0.01, 0.22, 8);
}

/** A little bubble popping: oxygen. */
export function pop() {
  const c = audio();
  if (!c) return;
  const o = tone(c, "sine", 900, 0.18, 0.09, 0.002);
  o.frequency.exponentialRampToValueAtTime(1800, c.currentTime + 0.06);
}
