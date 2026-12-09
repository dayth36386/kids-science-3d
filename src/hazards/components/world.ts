// What the render loop shares between the stations, Tao, the camera and the labels. Plain objects, changed
// every frame.
import * as THREE from "three";
import {
  blankKey,
  KEYS,
  LABEL_IDS,
  type KeyName,
  type LabelId,
} from "@/hazards/lib/keys";
export const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
export const smooth = (x: number) => x * x * (3 - 2 * x);
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
/** Eases `from` towards `to` at `rate` per second, the same however fast the frames come. */
export const ease = (from: number, to: number, rate: number, dt: number) =>
  to + (from - to) * Math.exp(-rate * dt);

/** A small seeded random, so the land looks the same on every visit. */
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
  /** where the camera is this frame, so Tao can turn to the reader */
  eye: new THREE.Vector3(),
  /** render clock, seconds */
  now: 0,
};

/** The name of the key the reader is nearest. */
export const storyName = () => ORDER[live.story];

/** How much a label can show this frame, as far as the thing it names goes: set by the stations, 1 by default. */
export const seen = Object.fromEntries(
  LABEL_IDS.map((id) => [id, 1]),
) as Record<LabelId, number>;

/** Taps: what was poked, and when (render clock). */
const pokes = new Map<string, number>();
export const poke = (id: string) => pokes.set(id, live.now);
export const since = (id: string) => live.now - (pokes.get(id) ?? -99);
/** Meshes a tap can land on, and the name of what they are. */
export const picks = new Map<THREE.Object3D, string>();

/**
 * The weather and what the ground is doing this frame, worked out by the stations from the key and the safety drill
 * and read by the land, the lights and the camera.
 */
export const weather = {
  /** how high the flood has risen, 0..1 */
  flood: 0,
  /** how hard it rains, 0..1 */
  rain: 0,
  /** how dark and stormy, 0..1 */
  dark: 0,
  /** how hard the wind blows, 0..1 */
  wind: 0,
  /** how hard the ground shakes, 0..1 */
  shake: 0,
  /** a flash of lightning, 0..1 */
  flash: 0,
};
