// What the render loop shares between the stations, Kit, the camera and the labels. Plain objects, changed
// every frame.
import * as THREE from "three";
import {
  blankKey,
  KEYS,
  LABEL_IDS,
  type KeyName,
  type LabelId,
  type Key,
} from "@/wind/lib/keys";
import { play } from "@/wind/lib/timeline";
import {
  boatsOut,
  breeze,
  daylight,
  dewAt,
  fogAt,
  landTemp,
  seaTemp,
  sunDir,
  windAt,
} from "@/wind/lib/weather";

export const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
export const smooth = (x: number) => x * x * (3 - 2 * x);
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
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
  /** where the camera is this frame, so Kit can turn to the reader */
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

/** The weather this frame, worked out once from the key on screen and read by everything on the stage. */
export const air = {
  /** the hour, running on past 24 */
  hour: 15,
  /** the wind across the shore: plus blows onto the land, minus out to sea */
  wind: 0,
  /** the wind as a direction on the ground (metres a second, roughly): x towards the land, z towards the south */
  windX: 0,
  windZ: 0,
  /** how hard the wind blows, whichever way */
  gust: 0,
  /** the daily breeze alone, without the monsoon */
  breeze: 0,
  /** 1 in daylight, 0 at night */
  day: 1,
  fog: 0,
  dew: 0,
  boats: 0,
  monsoon: 0,
  land: 30,
  sea: 28.6,
  /** towards the Sun */
  sun: new THREE.Vector3(0, 1, 0),
};

/** The hour the playground asked for, moved by whole days to lie nearest `near`, so the sky never spins round. */
const nearest = (h: number, near: number) =>
  h + 24 * Math.round((near - h) / 24);

export function updateAir(key: Key) {
  const hour = key.hour + (nearest(play.hour, key.hour) - key.hour) * key.free;
  air.hour = hour;
  air.monsoon = key.monsoon;
  air.breeze = breeze(hour);
  air.wind = windAt(hour, key.monsoon);
  // the monsoons blow on a slant: the southwest one towards the northeast, the northeast one towards the southwest
  const m = Math.min(1, Math.abs(key.monsoon));
  air.windX = air.breeze * (1 - m) + Math.sign(key.monsoon) * 0.95 * m;
  air.windZ = -Math.sign(key.monsoon) * 0.85 * m;
  air.gust = Math.hypot(air.windX, air.windZ);
  air.day = daylight(hour);
  air.fog = fogAt(hour) * (1 - Math.abs(key.monsoon));
  air.dew = dewAt(hour);
  air.boats = boatsOut(hour);
  air.land = landTemp(hour);
  air.sea = seaTemp(hour);
  sunDir(hour, air.sun);
}
