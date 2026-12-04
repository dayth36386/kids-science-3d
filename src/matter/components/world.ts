// What the render loop shares between the kitchen, the camera and the labels. Plain objects, changed every frame.
import * as THREE from "three";
import type { ItemId, MethodId } from "@/matter/lib/content";
import { blankKey, KEYS, type KeyName } from "@/matter/lib/keys";
import { play } from "@/matter/lib/timeline";

export const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
export const smooth = (x: number) => x * x * (3 - 2 * x);
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
/** 0 before lo, 1 after hi, easing in between. */
export const range = (x: number, lo: number, hi: number) =>
  smooth(clamp01((x - lo) / (hi - lo)));

/** A small seeded random, so the kitchen looks the same on every visit. */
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

/**
 * Slow changes that stay done once they have happened: the chocolate stays set, the egg cooked, the salt dissolved.
 * Each one starts at the first key that asks for it, runs at its own pace, and only undoes when the reader scrolls
 * back before that key.
 */
export const PROCS = [
  "melt",
  "pour",
  "set",
  "wax",
  "cook",
  "gone",
  "stir",
  "sieve",
  "filter",
  "settle",
  "magnet",
  "dry",
] as const;
export type Proc = (typeof PROCS)[number];

/** how much of each change happens per second */
export const RATE: Record<Proc, number> = {
  melt: 0.42,
  pour: 0.75,
  set: 0.4,
  wax: 0.2,
  cook: 0.32,
  gone: 0.38,
  stir: 0.3,
  sieve: 0.32,
  filter: 0.22,
  settle: 0.24,
  magnet: 0.36,
  dry: 0.2,
};

/** where in the story each change begins */
export const STARTS = Object.fromEntries(
  PROCS.map((p) => [p, ORDER.findIndex((k) => KEYS[k][p] >= 0.5)]),
) as Record<Proc, number>;

/** What each tool separates when the story shows it. */
export const CANON: Record<MethodId, ItemId> = {
  sieve: "beans",
  filter: "sand",
  settle: "sand",
  magnet: "iron",
  dry: "salt",
};

export const live = {
  /** the key on screen, eased towards the one the scroll asks for */
  key: blankKey(),
  target: blankKey(),
  started: false,
  /** the place in ORDER of the key the reader is nearest */
  story: 0,
  proc: Object.fromEntries(PROCS.map((p) => [p, 0])) as Record<Proc, number>,
  /** how far up the metal spoon the heat has crept */
  heat: 0,
  /** the last experiment started in the playground, and when (render clock) */
  run: {
    n: play.run,
    at: -99,
    item: play.item as ItemId,
    method: play.method as MethodId,
  },
  /** the point the playground's camera leans towards, and how close it comes once an experiment has run, eased */
  focus: new THREE.Vector3().fromArray(KEYS.play.look),
  zoom: 0,
  /** render clock, seconds */
  now: 0,
};

/** Pinch: where Pinch's feet are, the hop under way, and how much of Pinch there is. */
export const pinch = {
  pos: new THREE.Vector3().fromArray(KEYS.hero.pinch),
  from: new THREE.Vector3(),
  to: new THREE.Vector3(),
  /** 0..1 through the current hop; 1 = standing */
  t: 1,
  dur: 0.3,
  peak: 0,
  /** seconds since the last landing, for the squash */
  land: 9,
  scale: 1,
  yaw: 0,
};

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
