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
    // a gentle limiter, so a hard drum hit never clips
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

/** A drum: a low thump that drops in pitch, with a slap of noise on top. `strength` is 0..1. */
export function drum(strength = 1, hz = 95) {
  const c = audio();
  if (!c) return;
  const o = c.createOscillator();
  o.type = "sine";
  o.frequency.setValueAtTime(hz * 1.6, c.currentTime);
  o.frequency.exponentialRampToValueAtTime(hz * 0.6, c.currentTime + 0.35);
  o.connect(envelope(c, 0.9 * strength, 0.003, 0.5 + 0.3 * strength));
  o.start();
  o.stop(c.currentTime + 1);
  const n = noise(c);
  const f = c.createBiquadFilter();
  f.type = "bandpass";
  f.frequency.value = 900;
  n.connect(f).connect(envelope(c, 0.35 * strength, 0.002, 0.08));
  n.start();
}

/** A wooden bar of a ranat: a bright knock and a ringing note with a hollow overtone. */
export function bar(hz: number, strength = 0.8) {
  const c = audio();
  if (!c) return;
  tone(c, "sine", hz, 0.5 * strength, 0.9);
  tone(c, "sine", hz * 3.9, 0.12 * strength, 0.15);
  tone(c, "triangle", hz * 2, 0.06 * strength, 0.3);
}

/** A glass bottle tapped with a spoon: a clear note that rings on. */
export function glass(hz: number) {
  const c = audio();
  if (!c) return;
  tone(c, "sine", hz, 0.35, 1.6);
  tone(c, "sine", hz * 2.76, 0.08, 0.6);
}

/** A plucked string: bright at first, mellowing as it rings. `strength` is 0..1. */
export function pluck(hz: number, strength = 1) {
  const c = audio();
  if (!c) return;
  const o = c.createOscillator();
  o.type = "sawtooth";
  o.frequency.value = hz;
  const f = c.createBiquadFilter();
  f.type = "lowpass";
  f.frequency.setValueAtTime(hz * 9, c.currentTime);
  f.frequency.exponentialRampToValueAtTime(hz * 1.5, c.currentTime + 0.8);
  o.connect(f).connect(envelope(c, 0.55 * strength, 0.004, 1.8));
  o.start();
  o.stop(c.currentTime + 2);
}

/** A ruler flicked over a desk edge: a buzzy twang that slides up as it settles. */
export function twang() {
  const c = audio();
  if (!c) return;
  const o = c.createOscillator();
  o.type = "square";
  o.frequency.setValueAtTime(70, c.currentTime);
  o.frequency.linearRampToValueAtTime(110, c.currentTime + 0.7);
  const f = c.createBiquadFilter();
  f.type = "lowpass";
  f.frequency.value = 700;
  o.connect(f).connect(envelope(c, 0.3, 0.004, 0.8));
  o.start();
  o.stop(c.currentTime + 1);
}

/** A tuning fork: one pure, steady note, A above middle C. */
export function fork() {
  const c = audio();
  if (!c) return;
  tone(c, "sine", 440, 0.35, 2.5, 0.01);
}

/** Chirp's song: three quick chirps, each a burst of a high note. */
export function chirp() {
  const c = audio();
  if (!c) return;
  for (let i = 0; i < 3; i++)
    tone(c, "sine", 4200, 0.12, 0.05, 0.004, i * 0.11);
}

/** A cup of the string telephone: a little voice, two notes, as if someone said "hello". */
export function hello() {
  const c = audio();
  if (!c) return;
  tone(c, "triangle", 330, 0.25, 0.18, 0.02);
  tone(c, "triangle", 262, 0.25, 0.3, 0.02, 0.2);
}

/** The loudspeaker: a few beats of music, not too loud. */
export function beat() {
  const c = audio();
  if (!c) return;
  for (let i = 0; i < 4; i++) {
    tone(c, "square", [131, 131, 165, 196][i], 0.08, 0.18, 0.004, i * 0.22);
  }
}

/** A clap and its echo off a far wall: the same sound again, quieter, a moment later. */
export function echo() {
  const c = audio();
  if (!c) return;
  for (const [delay, peak] of [
    [0, 0.5],
    [0.38, 0.18],
  ] as const) {
    const n = noise(c);
    const f = c.createBiquadFilter();
    f.type = "bandpass";
    f.frequency.value = 1400;
    const g = c.createGain();
    const t = c.currentTime + delay;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(peak, t + 0.004);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.12);
    n.connect(f).connect(g).connect(out!);
    n.start(t);
    n.stop(t + 0.2);
  }
}
