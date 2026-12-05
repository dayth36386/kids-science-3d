// What the render loop shares between the playground, the camera and the labels. Plain objects, changed every frame.
import * as THREE from "three";
import type { FloorId, PushId } from "@/force/lib/content";
import {
  blankKey,
  KEYS,
  LABEL_IDS,
  type KeyName,
  type LabelId,
} from "@/force/lib/keys";
import { play } from "@/force/lib/timeline";

export const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
export const smooth = (x: number) => x * x * (3 - 2 * x);
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
/** 0 before lo, 1 after hi, easing in between. */
export const range = (x: number, lo: number, hi: number) =>
  smooth(clamp01((x - lo) / (hi - lo)));
/** 0 before lo, 1 after hi, in a straight line. */
export const ramp = (x: number, lo: number, hi: number) =>
  clamp01((x - lo) / (hi - lo));

/** A small seeded random, so the playground looks the same on every visit. */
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
export const step = (name: KeyName) => ORDER.indexOf(name);

export const live = {
  /** the key on screen, eased towards the one the scroll asks for */
  key: blankKey(),
  target: blankKey(),
  started: false,
  /** the place in ORDER of the key the reader is nearest, and when the reader got there (render clock) */
  story: 0,
  storyAt: 0,
  /** when the current act began: steps that share a station (the push and the pull) keep one clock */
  actAt: 0,
  /** the last push in the playground, and when it was pressed (render clock) */
  run: {
    n: play.run,
    at: -99,
    floor: play.floor as FloorId,
    push: play.push as PushId,
  },
  /** the point the playground's camera leans towards, and how close it comes once a push has run, eased */
  focus: new THREE.Vector3().fromArray(KEYS.play.look),
  zoom: 0,
  /** render clock, seconds */
  now: 0,
};

/** The name of the key the reader is nearest. */
export const storyName = () => ORDER[live.story];

/**
 * Rolly: where Rolly is, the hop under way, and the hands. Between stations Rolly bounces from spot to spot; at a
 * station the station's own act takes over and moves Rolly and the hands itself.
 */
export const rolly = {
  pos: new THREE.Vector3().fromArray(KEYS.hero.rolly),
  from: new THREE.Vector3(),
  to: new THREE.Vector3(),
  /** 0..1 through the current hop; 1 = standing */
  t: 1,
  dur: 0.3,
  peak: 0,
  /** seconds since the last landing, for the squash */
  land: 9,
  yaw: 0,
  /** the ball's turn as it rolls and tumbles, apart from the face, which always looks ahead */
  spin: new THREE.Quaternion(),
  /** when Rolly reached the spot the story asks for (render clock), or -1 while still on the way */
  arrived: -1,
  /** an act is moving Rolly this frame */
  acting: false,
  /** squash from an act: + flattens, - stretches */
  squash: 0,
  /** squash against a wall, across x */
  squashX: 0,
  /** where the hands should be this frame, in the world; null floats them beside Rolly */
  hands: [null, null] as [THREE.Vector3 | null, THREE.Vector3 | null],
  /** the way Rolly looks this frame; null turns Rolly to the reader */
  face: null as THREE.Vector3 | null,
  scale: 1,
};

/** Steps that play one act between them, so its clock runs on from one step to the next. */
const ACT_GROUP: Partial<Record<KeyName, string>> = {
  push: "cart",
  pull: "cart",
  weigh: "scale",
  heavier: "scale",
};
export const actGroup = (name: KeyName) => ACT_GROUP[name] ?? name;

/** Seconds since Rolly reached the spot for the current act, or -1 if Rolly isn't there yet (or the act isn't on). */
export function actClock(...names: KeyName[]) {
  if (!names.includes(storyName()) || rolly.arrived < 0) return -1;
  return live.now - Math.max(rolly.arrived, live.actAt);
}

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
