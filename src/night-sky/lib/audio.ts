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

/** A soft tap on something: a quiet, glassy tick. */
export function knock() {
  const c = audio();
  if (!c) return;
  tone(c, "sine", 880, 0.16, 0.18);
  tone(c, "sine", 1320, 0.05, 0.12);
}

/** Huk: a soft two-note hoot, "hoo-hoo". */
export function hoot() {
  const c = audio();
  if (!c) return;
  for (const [delay, hz] of [
    [0, 392],
    [0.42, 349],
  ] as const) {
    const o = tone(c, "sine", hz, 0.22, 0.32, 0.06, delay);
    o.frequency.setValueAtTime(hz * 1.04, c.currentTime + delay);
    o.frequency.exponentialRampToValueAtTime(
      hz * 0.94,
      c.currentTime + delay + 0.34,
    );
    hiss(c, "bandpass", hz * 2, hz * 1.6, 0.03, 0.06, 0.28, 4, delay);
  }
}

/** A star tapped: a tiny, high bell, a little different for each star. */
export function twinkle(hz = 1760) {
  const c = audio();
  if (!c) return;
  tone(c, "sine", hz, 0.12, 0.9, 0.003);
  tone(c, "sine", hz * 1.5, 0.04, 0.6, 0.003, 0.06);
  tone(c, "sine", hz * 2, 0.03, 0.5, 0.003, 0.12);
}

/** The Moon tapped: a deep, slow, round bell. */
export function moonBell() {
  const c = audio();
  if (!c) return;
  tone(c, "sine", 196, 0.22, 2.6, 0.01);
  tone(c, "sine", 392.5, 0.08, 1.8, 0.01);
  tone(c, "sine", 589, 0.04, 1.2, 0.01);
}

/** A shooting star: a quick, falling streak of sparkle. */
export function streak() {
  const c = audio();
  if (!c) return;
  hiss(c, "bandpass", 6000, 1800, 0.12, 0.03, 0.6, 2);
  const o = tone(c, "sine", 2600, 0.05, 0.55, 0.01);
  o.frequency.exponentialRampToValueAtTime(900, c.currentTime + 0.5);
}

/** The lamp on the table switched: a small click. */
export function click() {
  const c = audio();
  if (!c) return;
  hiss(c, "highpass", 3000, 2500, 0.18, 0.001, 0.03, 0.7);
  tone(c, "square", 1800, 0.03, 0.02, 0.001);
}

/** Night insects in the grass: a few bars of chirping. */
export function crickets() {
  const c = audio();
  if (!c) return;
  for (let i = 0; i < 9; i++) {
    const t = Math.floor(i / 3) * 0.32 + (i % 3) * 0.05;
    tone(c, "sine", 4200 + (i % 3) * 60, 0.05, 0.035, 0.004, t);
  }
}

/** Water lapping on the river, where the krathong float. */
export function lap() {
  const c = audio();
  if (!c) return;
  hiss(c, "lowpass", 900, 300, 0.18, 0.12, 0.6, 1, 0);
  hiss(c, "lowpass", 700, 250, 0.12, 0.1, 0.5, 1, 0.45);
}

/** A night picked in the playground: a small rising chime. */
export function arrive() {
  const c = audio();
  if (!c) return;
  [523, 659, 784, 1047].forEach((hz, i) =>
    tone(c, "sine", hz, 0.12, 0.5, 0.004, i * 0.08),
  );
}
