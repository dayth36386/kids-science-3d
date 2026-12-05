import {
  BEAM,
  BENCH_TOP,
  DOLL,
  MIRROR,
  NEAR,
  PLAY_TORCH,
  PUPPET,
  SHADOW,
  STOOL,
  STOOL_H,
  THROUGH,
  type V3,
} from "./room";

/** Everything the 3D stage shows at one moment of the story. Scrolling blends from one key to the next. */
export type Key = {
  /** camera position and the point it looks at */
  pos: V3;
  look: V3;
  /** what to centre on upright screens, where nothing sits beside the subject (defaults to `look`) */
  focus: V3;
  fov: number;
  /** pans the camera so the subject sits right of the text on wide screens (scene units) */
  shift: number;
  /** gentle drifting while the reader rests on the opening and closing views */
  idle: number;
  /** where Flick hovers */
  flick: V3;
  /** Flick loops for joy */
  happy: number;
  /** how much each floating label shows */
  lab: Record<LabelId, number>;
};

/** Names that float next to things on the stage. */
export const LABEL_IDS = [
  "flick",
  "torch",
  "light",
  "holes",
  "clear",
  "frosted",
  "solid",
  "shadow",
  "big",
  "small",
  "short",
  "long",
  "mirror",
  "teddy",
  "bounce",
] as const;
export type LabelId = (typeof LABEL_IDS)[number];

const NO_LABELS = Object.fromEntries(LABEL_IDS.map((id) => [id, 0])) as Record<
  LabelId,
  number
>;

const BASE: Omit<Key, "pos" | "look" | "focus" | "flick" | "lab"> = {
  fov: 34,
  shift: 1,
  idle: 0,
  happy: 0,
};

/** A camera `dist` away from `look`, turned `yaw` degrees round to the right and raised `pitch` degrees. */
function view(look: V3, dist: number, yaw: number, pitch: number) {
  const y = (yaw * Math.PI) / 180;
  const p = (pitch * Math.PI) / 180;
  const pos: V3 = [
    look[0] + Math.sin(y) * Math.cos(p) * dist,
    look[1] + Math.sin(p) * dist,
    look[2] + Math.cos(y) * Math.cos(p) * dist,
  ];
  return { look, pos };
}

const key = (
  k: Partial<Omit<Key, "lab">> &
    Pick<Key, "pos" | "look" | "flick"> & { lab?: LabelId[] },
): Key => ({
  ...BASE,
  focus: k.look,
  ...k,
  lab: {
    ...NO_LABELS,
    ...Object.fromEntries((k.lab ?? []).map((id) => [id, 1])),
  },
});

const x = (s: { lens: V3 }) => s.lens[0];

/** Where Flick hovers at each station: always out of the torch's beam, so Flick never gets in the way of a shadow. */
export const AT = {
  hero: [-9.0, 1.2, 1.5] as V3,
  beam: [x(BEAM) + 0.5, 1.12, 2.05] as V3,
  cards: [x(BEAM) + 0.55, 1.1, 1.85] as V3,
  through: [x(THROUGH) - 0.62, 1.12, 1.85] as V3,
  /** in the dark behind the rabbit, between it and the wall */
  behind: [PUPPET[0] + 0.1, PUPPET[1] + 0.05, 0.55] as V3,
  puppets: [x(SHADOW) - 0.68, 1.18, 1.7] as V3,
  near: [x(NEAR) - 0.72, 1.28, 1.7] as V3,
  long: [DOLL[0] - 0.75, 1.05, 2.2] as V3,
  /** high over the light going in to the mirror, clear of both beams and the box */
  mirror: [MIRROR[0] - 0.65, 1.45, 1.05] as V3,
  /** watching the teddy, where the light bouncing off it reaches Flick's eyes */
  see: [STOOL[0] - 0.95, 1.05, 2.55] as V3,
  play: [x(PLAY_TORCH) - 0.72, 1.28, 2.25] as V3,
  quiz: [2.6, 1.7, 2.0] as V3,
};

export const KEYS = {
  hero: key({
    ...view([-7.9, 0.95, 0.9], 6.6, -4, 9),
    focus: [-8.4, 0.9, 1.2],
    shift: 2.2,
    idle: 1,
    flick: AT.hero,
    lab: ["flick"],
  }),
  // light travels in straight lines
  beam: key({
    ...view([x(BEAM), 0.62, 1.2], 4.7, 30, 12),
    flick: AT.beam,
    lab: ["torch", "light"],
  }),
  cards: key({
    ...view([x(BEAM) - 0.05, 0.62, 1.25], 4.3, 36, 14),
    flick: AT.cards,
    lab: ["holes", "light"],
  }),
  // what light gets through
  clear: key({
    ...view([x(THROUGH), 0.66, 1.1], 4.1, -30, 11),
    flick: AT.through,
    lab: ["clear"],
  }),
  frosted: key({
    ...view([x(THROUGH), 0.66, 1.1], 4.1, -26, 11),
    flick: AT.through,
    lab: ["frosted"],
  }),
  solid: key({
    ...view([x(THROUGH), 0.66, 1.1], 4.1, -22, 11),
    flick: AT.through,
    lab: ["solid", "shadow"],
  }),
  // how shadows form
  block: key({
    ...view([x(SHADOW), 0.72, 1.15], 4.4, -32, 12),
    flick: AT.behind,
    lab: ["light", "shadow"],
  }),
  shape: key({
    ...view([x(SHADOW), 0.75, 0.95], 3.9, -18, 10),
    flick: AT.puppets,
    lab: ["shadow"],
  }),
  turn: key({
    ...view([x(SHADOW), 0.75, 1.0], 3.9, -30, 12),
    flick: AT.puppets,
    lab: ["shadow"],
  }),
  // big and small
  near: key({
    ...view([x(NEAR), BENCH_TOP + 0.2, 1.3], 5.0, -36, 11),
    flick: AT.near,
    lab: ["big", "small"],
  }),
  long: key({
    ...view([DOLL[0], 0.32, 1.55], 4.2, -60, 20),
    flick: AT.long,
    lab: ["short", "long"],
  }),
  // light bounces
  mirror: key({
    ...view([MIRROR[0] + 0.4, 0.7, 1.0], 5.6, -8, 24),
    shift: 1.35,
    flick: AT.mirror,
    lab: ["mirror", "teddy", "bounce"],
  }),
  see: key({
    ...view([STOOL[0] - 0.5, STOOL_H + 0.3, 1.3], 5.0, 6, 20),
    shift: 1.7,
    flick: AT.see,
    lab: ["teddy", "flick"],
  }),
  play: key({
    ...view([x(PLAY_TORCH), 0.68, 1.3], 5.5, -34, 11),
    shift: 1.15,
    flick: AT.play,
    lab: ["shadow"],
  }),
  quiz: key({
    ...view([2.4, 1.0, 0.6], 19, 4, 14),
    focus: [2.0, 1.0, 0.8],
    shift: 2.8,
    idle: 1,
    flick: AT.quiz,
  }),
  finale: key({
    ...view([-9.0, 0.95, 1.0], 6.0, 8, 12),
    focus: [-8.9, 0.9, 1.3],
    shift: 2.2,
    idle: 1,
    flick: AT.hero,
    happy: 1,
    lab: ["flick"],
  }),
} satisfies Record<string, Key>;

export type KeyName = keyof typeof KEYS;

const NUMERIC = Object.keys(BASE) as (keyof typeof BASE)[];
const VECTORS = ["pos", "look", "focus", "flick"] as const;

/** Blends key a towards key b by t (0..1) into `out`. */
export function mixKeys(a: Key, b: Key, t: number, out: Key) {
  for (const v of VECTORS)
    for (let i = 0; i < 3; i++) out[v][i] = a[v][i] + (b[v][i] - a[v][i]) * t;
  for (const f of NUMERIC) out[f] = a[f] + (b[f] - a[f]) * t;
  for (const id of LABEL_IDS)
    out.lab[id] = a.lab[id] + (b.lab[id] - a.lab[id]) * t;
  return out;
}

export const blankKey = (): Key => ({
  ...KEYS.hero,
  pos: [...KEYS.hero.pos],
  look: [...KEYS.hero.look],
  focus: [...KEYS.hero.focus],
  flick: [...KEYS.hero.flick],
  lab: { ...KEYS.hero.lab },
});
