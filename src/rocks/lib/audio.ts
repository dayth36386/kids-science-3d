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
/** Knocking on a rock: a dull, woody tock. */
export function knock() {
  const c = audio();
  if (!c) return;
  tone(c, "sine", 190, 0.32, 0.12);
  tone(c, "triangle", 620, 0.08, 0.05);
  hiss(c, "bandpass", 1800, 900, 0.12, 0.002, 0.05, 2);
}

/** Magma bubbling deep down: a low rumble with a few plops. */
export function rumble() {
  const c = audio();
  if (!c) return;
  hiss(c, "lowpass", 140, 60, 0.5, 0.2, 1.4, 1);
  for (let i = 0; i < 4; i++) {
    const o = tone(c, "sine", 120 + i * 30, 0.16, 0.18, 0.01, 0.25 + i * 0.27);
    o.frequency.exponentialRampToValueAtTime(
      320 + i * 40,
      c.currentTime + 0.4 + i * 0.27,
    );
  }
}

/** Lava meeting the air: a crackling hiss as it cools. */
export function sizzle() {
  const c = audio();
  if (!c) return;
  hiss(c, "highpass", 3200, 5200, 0.22, 0.03, 1.1, 0.6);
  for (let i = 0; i < 7; i++)
    hiss(
      c,
      "bandpass",
      2400 + i * 300,
      2000,
      0.12,
      0.002,
      0.03,
      4,
      0.08 + i * 0.13,
    );
}

/** A rock cracking apart. */
export function crack() {
  const c = audio();
  if (!c) return;
  hiss(c, "bandpass", 2600, 700, 0.5, 0.002, 0.25, 1.4);
  tone(c, "triangle", 110, 0.3, 0.3);
}

/** Water running over pebbles, with a few clinks. */
export function stream() {
  const c = audio();
  if (!c) return;
  hiss(c, "bandpass", 900, 1300, 0.2, 0.15, 1.3, 0.7);
  for (let i = 0; i < 5; i++)
    tone(
      c,
      "sine",
      1500 + ((i * 370) % 900),
      0.05,
      0.06,
      0.003,
      0.15 + i * 0.21,
    );
}

/** Mud settling: a soft bloop. */
export function bloop() {
  const c = audio();
  if (!c) return;
  const o = tone(c, "sine", 260, 0.25, 0.25, 0.01);
  o.frequency.exponentialRampToValueAtTime(120, c.currentTime + 0.25);
}

/** A soft brush sweeping dust off a bone. */
export function brush() {
  const c = audio();
  if (!c) return;
  for (let i = 0; i < 3; i++)
    hiss(c, "bandpass", 3000, 4200, 0.16, 0.05, 0.18, 1.2, i * 0.24);
}

/** Pip hopping: a springy boing. */
export function hop() {
  const c = audio();
  if (!c) return;
  const o = tone(c, "triangle", 280, 0.25, 0.32, 0.005);
  o.frequency.exponentialRampToValueAtTime(560, c.currentTime + 0.12);
  o.frequency.exponentialRampToValueAtTime(330, c.currentTime + 0.3);
}

/** A rock changed into a new one: a small rising sparkle. */
export function sparkle() {
  const c = audio();
  if (!c) return;
  [784, 988, 1175, 1568].forEach((hz, i) =>
    tone(c, "sine", hz, 0.12, 0.5, 0.004, i * 0.07),
  );
}
