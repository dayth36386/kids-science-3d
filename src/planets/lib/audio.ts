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

/** The Sun: a deep, warm hum that swells and fades. */
export function hum() {
  const c = audio();
  if (!c) return;
  tone(c, "sine", 55, 0.3, 1.8, 0.4);
  tone(c, "sine", 82.5, 0.16, 1.6, 0.4);
  hiss(c, "lowpass", 300, 120, 0.18, 0.5, 1.4, 0.7);
}

/** A planet tapped: a soft bell, low for the big far planets and high for the small near ones. */
export function chime(hz: number) {
  const c = audio();
  if (!c) return;
  tone(c, "sine", hz, 0.2, 1.4, 0.005);
  tone(c, "sine", hz * 2.01, 0.06, 0.9, 0.005);
  tone(c, "triangle", hz * 3, 0.025, 0.5, 0.005);
}

/** Nova's engine: a rising whoosh. */
export function whoosh() {
  const c = audio();
  if (!c) return;
  hiss(c, "bandpass", 300, 2400, 0.32, 0.25, 0.7, 1.2);
  const o = tone(c, "sawtooth", 70, 0.05, 0.9, 0.05);
  o.frequency.exponentialRampToValueAtTime(160, c.currentTime + 0.8);
}

/** Asteroids tumbling: a scatter of small knocks. */
export function rocks() {
  const c = audio();
  if (!c) return;
  for (let i = 0; i < 6; i++) {
    tone(c, "triangle", 260 + ((i * 97) % 220), 0.1, 0.08, 0.002, i * 0.09);
    hiss(c, "bandpass", 1400, 900, 0.06, 0.002, 0.05, 3, i * 0.09);
  }
}

/** A comet streaking by: a soft, sparkling sweep. */
export function sparkle() {
  const c = audio();
  if (!c) return;
  hiss(c, "highpass", 5000, 2500, 0.14, 0.1, 1.2, 0.6);
  [1568, 2093, 2637, 3136].forEach((hz, i) =>
    tone(c, "sine", hz, 0.05, 0.35, 0.004, i * 0.07),
  );
}

/** Wind on Neptune: a long howl. */
export function gust() {
  const c = audio();
  if (!c) return;
  hiss(c, "bandpass", 400, 1100, 0.3, 0.5, 1.3, 3);
}

/** Arrived: a small rising chime. */
export function arrive() {
  const c = audio();
  if (!c) return;
  [523, 659, 784, 1047].forEach((hz, i) =>
    tone(c, "sine", hz, 0.12, 0.5, 0.004, i * 0.08),
  );
}
