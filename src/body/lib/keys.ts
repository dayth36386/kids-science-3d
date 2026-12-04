import * as THREE from "three";
import { pathPoint, type V3 } from "./anatomy";

/** Everything the 3D stage shows at one moment of the story. Scrolling blends from one key to the next. */
export type Key = {
  /** camera position and the point it looks at */
  pos: V3;
  look: V3;
  /** what to centre on tall phone screens, where nothing sits beside the subject (defaults to `look`) */
  focus: V3;
  fov: number;
  /** pans the camera so the subject sits right of the text on wide screens (scene units) */
  shift: number;
  /** gentle drifting while the reader rests on the opening and closing views */
  idle: number;
  /** where Khao is on the path: -1 beside the face, 1 in the mouth, 2 top of the stomach, 6 gone (see anatomy.ts) */
  at: number;
  /** Khao: 0 hidden, 1 shown */
  khao: number;
  /** the mouth: open, and chewing */
  open: number;
  chew: number;
  /** the stomach squeezing, with acid bubbles */
  churn: number;
  /** bile and pancreatic juice flowing into the small intestine */
  juice: number;
  /** nutrients soaking into the blood, and reaching the whole body */
  nutri: number;
  reach: number;
  /** water taken back from the large intestine */
  water: number;
  /** squeezing waves along the tubes */
  wave: number;
  /** how hard the heart beats */
  pump: number;
  /** the lungs fade so what's behind them shows */
  chest: number;
  /** how solid the skin is: 0 see-through, 1 a jelly child */
  shell: number;
  /** the camera keeps Khao in view between steps */
  follow: number;
  /** the child hops for joy */
  happy: number;
  /** how much each floating label shows */
  lab: Record<LabelId, number>;
  /** 1 = the playground drives Khao */
  user: number;
};

/** Names that float next to things on the stage. */
export const LABEL_IDS = [
  "brain",
  "heart",
  "lungs",
  "teeth",
  "tongue",
  "esophagus",
  "stomach",
  "liver",
  "pancreas",
  "smallIn",
  "largeIn",
  "nutrients",
  "khao",
] as const;
export type LabelId = (typeof LABEL_IDS)[number];

const NO_LABELS = Object.fromEntries(LABEL_IDS.map((id) => [id, 0])) as Record<
  LabelId,
  number
>;

const BASE: Omit<Key, "pos" | "look" | "focus" | "lab"> = {
  fov: 34,
  shift: 1,
  idle: 0,
  at: -1,
  khao: 1,
  open: 0,
  chew: 0,
  churn: 0,
  juice: 0,
  nutri: 0,
  reach: 0,
  water: 0,
  wave: 0.25,
  pump: 0,
  chest: 0,
  shell: 1,
  follow: 0,
  happy: 0,
  user: 0,
};

const key = (
  k: Partial<Omit<Key, "lab">> &
    Pick<Key, "pos" | "look"> & { lab?: LabelId[] },
): Key => ({
  ...BASE,
  focus: k.look,
  ...k,
  lab: {
    ...NO_LABELS,
    ...Object.fromEntries((k.lab ?? []).map((id) => [id, 1])),
  },
});

const p = new THREE.Vector3();
/** Where Khao is at `at`, for views that look straight at it. */
const khaoAt = (at: number): V3 => pathPoint(at, p).toArray() as V3;
/** A view of Khao at `at` from `offset` away. */
const near = (at: number, offset: V3): Pick<Key, "pos" | "look"> => {
  const [x, y, z] = khaoAt(at);
  return {
    look: [x, y, z],
    pos: [x + offset[0], y + offset[1], z + offset[2]],
  };
};

export const KEYS = {
  hero: key({
    pos: [-1.4, 2.9, 8.4],
    look: [0.1, 2.25, 0],
    focus: [0.2, 2.35, 0],
    shift: 1.8,
    idle: 1,
    lab: ["khao"],
  }),
  // inside you
  whole: key({
    pos: [-0.8, 2.6, 6.9],
    look: [0, 2.2, 0],
    focus: [0.1, 2.3, 0],
    shift: 1.5,
    shell: 0.3,
  }),
  organs: key({
    pos: [0.9, 3.35, 3.8],
    look: [0.02, 3.08, 0],
    focus: [0.05, 3.1, 0],
    shift: 0.9,
    shell: 0.12,
    pump: 0.4,
    lab: ["brain", "heart", "lungs"],
  }),
  belly: key({
    pos: [0.7, 2.1, 3.3],
    look: [0, 1.76, 0],
    focus: [0.02, 1.78, 0],
    shift: 0.8,
    shell: 0.08,
    lab: ["stomach", "liver", "smallIn", "largeIn"],
  }),
  // the mouth
  bite: key({
    pos: [1.25, 3.62, 2.05],
    look: [0.02, 3.46, 0.42],
    shift: 0.45,
    fov: 32,
    at: 0.55,
    open: 1,
    shell: 0.35,
    lab: ["khao"],
  }),
  chew: key({
    pos: [0.95, 3.56, 1.45],
    look: [0, 3.43, 0.33],
    shift: 0.35,
    fov: 32,
    at: 1,
    open: 1,
    chew: 1,
    shell: 0.18,
    lab: ["teeth", "tongue"],
  }),
  swallow: key({
    pos: [2.3, 2.95, 1.1],
    look: [0.02, 2.75, -0.06],
    shift: 0.7,
    at: 1.62,
    shell: 0.06,
    chest: 0.75,
    wave: 1,
    lab: ["esophagus"],
  }),
  // the stomach
  stomach: key({
    pos: [0.95, 2.3, 1.55],
    look: [0.16, 2.08, 0.03],
    shift: 0.45,
    at: 2.18,
    shell: 0.04,
    chest: 0.5,
    lab: ["stomach"],
  }),
  churn: key({
    pos: [0.75, 2.2, 1.25],
    look: [0.17, 2.06, 0.04],
    shift: 0.35,
    at: 2.5,
    churn: 1,
    shell: 0.04,
    chest: 0.5,
    lab: ["khao"],
  }),
  // the small intestine
  smallIn: key({
    pos: [0.5, 1.98, 1.6],
    look: [0, 1.74, 0.05],
    shift: 0.45,
    at: 3.04,
    shell: 0.04,
    chest: 0.3,
    wave: 0.8,
    lab: ["smallIn"],
  }),
  helpers: key({
    pos: [-0.5, 2.15, 1.45],
    look: [-0.05, 1.93, 0.02],
    shift: 0.45,
    at: 3.13,
    juice: 1,
    shell: 0.04,
    chest: 0.3,
    wave: 0.6,
    lab: ["liver", "pancreas"],
  }),
  absorb: key({
    ...near(3.75, [0.32, 0.12, 0.85]),
    shift: 0.3,
    at: 3.75,
    nutri: 1,
    shell: 0.04,
    wave: 0.7,
    follow: 0.8,
    lab: ["nutrients"],
  }),
  // the large intestine
  largeIn: key({
    pos: [0.25, 1.68, 2.35],
    look: [0, 1.52, 0.05],
    shift: 0.7,
    at: 4.55,
    water: 1,
    shell: 0.04,
    wave: 0.5,
    lab: ["largeIn"],
  }),
  out: key({
    pos: [0.35, 1.38, 2.2],
    look: [0.04, 1.3, 0],
    shift: 0.6,
    at: 5.8,
    shell: 0.06,
    wave: 0.5,
  }),
  // where the goodness goes
  pump: key({
    pos: [0.55, 2.55, 2.2],
    look: [0.06, 2.4, 0.05],
    shift: 0.55,
    at: 6,
    khao: 0,
    pump: 1,
    nutri: 0.6,
    reach: 0.5,
    shell: 0.08,
    chest: 0.35,
    lab: ["heart"],
  }),
  grow: key({
    pos: [-0.9, 2.45, 6.8],
    look: [0, 2.2, 0],
    focus: [0.1, 2.3, 0],
    shift: 1.5,
    at: 6,
    khao: 0,
    pump: 0.6,
    nutri: 0.35,
    reach: 1,
    shell: 0.25,
  }),
  foods: key({
    pos: [-1.3, 2.7, 7.6],
    look: [0, 2.25, 0],
    focus: [0.15, 2.35, 0],
    shift: 2.0,
    idle: 1,
  }),
  play: key({
    pos: [0.2, 2.45, 4.7],
    look: [0, 2.3, 0],
    focus: [0, 2.35, 0],
    shift: 1.25,
    shell: 0.1,
    chest: 0.55,
    wave: 0.5,
    user: 1,
  }),
  quiz: key({
    pos: [-2.0, 3.0, 7.4],
    look: [0, 2.3, 0],
    focus: [0.15, 2.4, 0],
    shift: 2.1,
    idle: 1,
  }),
  finale: key({
    pos: [-1.0, 2.8, 7.0],
    look: [0.05, 2.35, 0],
    focus: [0.15, 2.4, 0],
    shift: 1.7,
    idle: 1,
    happy: 1,
    lab: ["khao"],
  }),
} satisfies Record<string, Key>;

export type KeyName = keyof typeof KEYS;

const NUMERIC = (Object.keys(BASE) as (keyof typeof BASE)[]).filter(
  (f) => f !== "at",
);
const VECTORS = ["pos", "look", "focus"] as const;

/** Blends key a towards key b by t (0..1) into `out`. */
export function mixKeys(a: Key, b: Key, t: number, out: Key) {
  for (const v of VECTORS)
    for (let i = 0; i < 3; i++) out[v][i] = a[v][i] + (b[v][i] - a[v][i]) * t;
  for (const f of NUMERIC) out[f] = a[f] + (b[f] - a[f]) * t;
  // a long jump (the end of the journey back to a fresh bite) happens at once, halfway, while Khao is hidden
  out.at =
    Math.abs(b.at - a.at) > 3
      ? t < 0.5
        ? a.at
        : b.at
      : a.at + (b.at - a.at) * t;
  for (const id of LABEL_IDS)
    out.lab[id] = a.lab[id] + (b.lab[id] - a.lab[id]) * t;
  return out;
}

export const blankKey = (): Key => ({
  ...KEYS.hero,
  pos: [...KEYS.hero.pos],
  look: [...KEYS.hero.look],
  focus: [...KEYS.hero.focus],
  lab: { ...KEYS.hero.lab },
});
