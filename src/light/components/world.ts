// What the render loop shares between the stations, the torch light, Flick, the camera and the labels. Plain
// objects, changed every frame.
import * as THREE from "three";
import {
  blankKey,
  KEYS,
  LABEL_IDS,
  type KeyName,
  type LabelId,
} from "@/light/lib/keys";

export const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
export const smooth = (x: number) => x * x * (3 - 2 * x);
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
/** 0 before lo, 1 after hi, easing in between. */
export const range = (x: number, lo: number, hi: number) =>
  smooth(clamp01((x - lo) / (hi - lo)));
/** Eases `from` towards `to` at `rate` per second, the same however fast the frames come. */
export const ease = (from: number, to: number, rate: number, dt: number) =>
  to + (from - to) * Math.exp(-rate * dt);

/** A small seeded random, so the room looks the same on every visit. */
export function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * A loop that holds at 0, eases up to 1, holds at 1 and eases back, over `period` seconds, with each hold taking
 * `hold` of the period: the teddy sliding to and fro, the torch going up and down its arch.
 */
export function swing(t: number, period: number, hold = 0.18) {
  const p = (((t / period) % 1) + 1) % 1;
  const move = 0.5 - hold;
  if (p < hold) return 0;
  if (p < 0.5) return smooth((p - hold) / move);
  if (p < 0.5 + hold) return 1;
  return 1 - smooth((p - 0.5 - hold) / move);
}

/** The story's keys in the order they are told. */
export const ORDER = Object.keys(KEYS) as KeyName[];

export const live = {
  /** the key on screen, eased towards the one the scroll asks for */
  key: blankKey(),
  target: blankKey(),
  started: false,
  /** the place in ORDER of the key the reader is nearest, and when the reader got there (render clock) */
  story: 0,
  storyAt: 0,
  /** where the camera is this frame, so Flick can turn to the reader */
  eye: new THREE.Vector3(),
  /** render clock, seconds */
  now: 0,
};

/** The name of the key the reader is nearest. */
export const storyName = () => ORDER[live.story];

/** Seconds since the reader reached a step, or -1 while the reader is elsewhere. */
export function stepClock(name: KeyName) {
  return storyName() === name ? live.now - live.storyAt : -1;
}

/** How much a label can show this frame, as far as the thing it names goes: set by the stations, 1 by default. */
export const seen = Object.fromEntries(
  LABEL_IDS.map((id) => [id, 1]),
) as Record<LabelId, number>;

/** Taps: what was poked, and when (render clock). */
const pokes = new Map<string, number>();
export const poke = (id: string) => pokes.set(id, live.now);
export const since = (id: string) => live.now - (pokes.get(id) ?? -99);
/** A springy shake that dies away after a poke. */
export const wobble = (id: string) => {
  const age = since(id);
  return age > 2.5 ? 0 : Math.sin(age * 16) * Math.exp(-age * 3.2);
};

/** Meshes a tap can land on, and the name of what they are. */
export const picks = new Map<THREE.Object3D, string>();

/* ------------------------------------------------------------------ the torch light */

/** One of the two lights that play the lit torch: where it is, what it points at, and how bright it is (1 = a torch). */
export type Lamp = {
  pos: THREE.Vector3;
  aim: THREE.Vector3;
  power: number;
  angle: number;
};
const lamp = (): Lamp => ({
  pos: new THREE.Vector3(),
  aim: new THREE.Vector3(),
  power: 0,
  angle: 20,
});

/**
 * The light of whichever torch is switched on. Two lights stand in for it. Usually they sit together and share the
 * torch's brightness, and only the first is stopped by tracing paper, so paper lets half the light through and
 * leaves a pale shadow. At the mirror the second one moves to where the torch appears in the mirror, so the
 * light that bounces off lands where it really would.
 */
export const rig = {
  a: lamp(),
  b: lamp(),
  /** how much of the room's dim night light there is: 1, or less while the torch is off and the room goes dark */
  dim: 1,
  /** the torch that is switched on, and how far it has come on since it was (0..1) */
  owner: "",
  on: 1,
};
