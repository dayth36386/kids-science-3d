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

/** Meeba wobbles: a round, rubbery boing. */
export function boing() {
  const c = audio();
  if (!c) return;
  const o = tone(c, "sine", 300, 0.3, 0.35, 0.005);
  o.frequency.exponentialRampToValueAtTime(620, c.currentTime + 0.08);
  o.frequency.exponentialRampToValueAtTime(380, c.currentTime + 0.3);
}

/** A soft, bubbly blip: poking a cell. */
export function blip() {
  const c = audio();
  if (!c) return;
  const o = tone(c, "sine", 420, 0.26, 0.18, 0.004);
  o.frequency.exponentialRampToValueAtTime(880, c.currentTime + 0.09);
  tone(c, "sine", 1320, 0.05, 0.08, 0.002, 0.05);
}

/** Two bright notes rising: found it on both cells. */
export function chime() {
  const c = audio();
  if (!c) return;
  tone(c, "triangle", 784, 0.18, 0.35, 0.003);
  tone(c, "triangle", 1175, 0.16, 0.45, 0.003, 0.11);
}

/** Stirring the pond water: a small splash. */
export function splash() {
  const c = audio();
  if (!c) return;
  hiss(c, "bandpass", 1400, 500, 0.3, 0.005, 0.35, 0.9);
  const o = tone(c, "sine", 700, 0.12, 0.1, 0.002, 0.03);
  o.frequency.exponentialRampToValueAtTime(1500, c.currentTime + 0.12);
}

/** The microscope turret clicking round: a soft ticking whirr. */
export function whirr() {
  const c = audio();
  if (!c) return;
  for (let i = 0; i < 6; i++)
    tone(c, "triangle", 1800 - i * 120, 0.06, 0.03, 0.001, i * 0.07);
}
