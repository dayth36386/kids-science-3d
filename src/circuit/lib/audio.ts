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

/** The click of a switch, or a clip snapping onto a wire. */
export function click(on = true) {
  const c = audio();
  if (!c) return;
  const n = noise(c);
  const f = c.createBiquadFilter();
  f.type = "bandpass";
  f.frequency.value = on ? 3200 : 2200;
  f.Q.value = 3;
  const g = envelope(c, 0.5, 0.002, 0.03);
  n.connect(f).connect(g);
  n.start();
  n.stop(c.currentTime + 0.08);
  tone(c, "square", on ? 1800 : 1300, 0.04, 0.02);
}

/** A warm, rising chime as a bulb lights: brighter for a stronger battery. */
export function glow(strength = 1) {
  const c = audio();
  if (!c) return;
  const base = 392 + strength * 130;
  for (const [i, m] of [1, 1.5, 2].entries())
    tone(
      c,
      "sine",
      base * m,
      (0.16 * (0.5 + strength / 2)) / (i + 1),
      0.9,
      0.02,
      i * 0.07,
    );
}

/** A dull wooden knock, for something that doesn't let electricity through. */
export function thud() {
  const c = audio();
  if (!c) return;
  const o = tone(c, "triangle", 210, 0.35, 0.12);
  o.frequency.exponentialRampToValueAtTime(120, c.currentTime + 0.1);
  const n = noise(c);
  const f = c.createBiquadFilter();
  f.type = "lowpass";
  f.frequency.value = 900;
  const g = envelope(c, 0.18, 0.002, 0.05);
  n.connect(f).connect(g);
  n.start();
  n.stop(c.currentTime + 0.1);
}

/** A bright metal tink, for a spoon, a key or a clip. */
export function tink() {
  const c = audio();
  if (!c) return;
  for (const [hz, p] of [
    [2400, 0.12],
    [3900, 0.06],
    [6100, 0.03],
  ] as const)
    tone(c, "sine", hz, p, 0.35);
}

/** A low warning hum, quiet, for the dangers by the wall socket. */
export function hum() {
  const c = audio();
  if (!c) return;
  for (const hz of [100, 200])
    tone(c, "sawtooth", hz, hz === 100 ? 0.06 : 0.03, 0.5, 0.05);
}

/** Glim's twinkle: a few quick, high, soft notes. */
export function twinkle() {
  const c = audio();
  if (!c) return;
  [1319, 1568, 2093].forEach((hz, i) =>
    tone(c, "sine", hz, 0.09, 0.25, 0.005, i * 0.06),
  );
}
