import {
  CUPBOARD,
  JAR_BLUE,
  JAR_RED,
  LEAF,
  PLANTER,
  PLAY_POT,
  REACH_POT,
  SPROUT,
  SUN_POT,
  TOMATO_A,
  TOMATO_B,
  TOMATO_C,
  type V3,
} from "./house";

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
  /** where Bumble hovers */
  bee: V3;
  /** how big Bumble is: she shrinks in the close views of small things, or she would fill the screen */
  beeSize: number;
  /** Bumble loops for joy */
  happy: number;
  /** how much each floating label shows */
  lab: Record<LabelId, number>;
};

/** Names that float next to things on the stage. */
export const LABEL_IDS = [
  "bumble",
  "roots",
  "stem",
  "leaves",
  "flower",
  "water",
  "food",
  "wind",
  "dye",
  "light",
  "sunlight",
  "air",
  "oxygen",
  "sunny",
  "dark",
  "pollen",
  "fruit",
  "seeds",
  "root",
  "shoot",
] as const;
export type LabelId = (typeof LABEL_IDS)[number];

const NO_LABELS = Object.fromEntries(LABEL_IDS.map((id) => [id, 0])) as Record<
  LabelId,
  number
>;

const BASE: Omit<Key, "pos" | "look" | "focus" | "bee" | "lab"> = {
  fov: 34,
  shift: 1,
  idle: 0,
  happy: 0,
  beeSize: 1,
};

/**
 * How far wide screens slide the subject right, unless a key says otherwise: in step with how far the camera stands
 * back, so a close view of a jar slides it as far across the screen as a wide view of the whole sunflower.
 */
const SHIFT_PER_METRE = 0.22;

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
    Pick<Key, "pos" | "look" | "bee"> & { lab?: LabelId[] },
): Key => ({
  ...BASE,
  focus: k.look,
  shift:
    SHIFT_PER_METRE *
    Math.hypot(
      k.pos[0] - k.look[0],
      k.pos[1] - k.look[1],
      k.pos[2] - k.look[2],
    ),
  ...k,
  lab: {
    ...NO_LABELS,
    ...Object.fromEntries((k.lab ?? []).map((id) => [id, 1])),
  },
});

const P = PLANTER;

/**
 * Where Bumble hovers at each station: beside the thing, never in front of what the step is about, and in the close
 * views no nearer the camera than the thing itself, or she fills the screen.
 */
export const AT = {
  hero: [P[0] + 0.62, 1.95, 1.75] as V3,
  parts: [P[0] - 0.8, 1.75, 1.65] as V3,
  together: [P[0] + 1.0, 2.0, 1.3] as V3,
  /** on the side away from the fan, out of the wind */
  hold: [P[0] + 0.95, 1.55, 1.75] as V3,
  drink: [P[0] - 0.75, 1.2, 1.85] as V3,
  pipe: [JAR_RED[0] + 0.36, 1.22, 0.78] as V3,
  reach: [REACH_POT[0] + 0.4, 1.25, 0.8] as V3,
  /** low on the right, clear of the sunlight coming in from the upper left */
  kitchen: [LEAF[0] + 0.6, 0.6, 1.5] as V3,
  dark: [(SUN_POT[0] + CUPBOARD[0]) / 2 - 0.05, 1.55, 0.95] as V3,
  /** between the two tomatoes: the pollen step flies Bumble from one flower to the other */
  pollen: [(TOMATO_A[0] + TOMATO_B[0]) / 2, 1.3, 1.35] as V3,
  fruit: [TOMATO_C[0] + 0.5, 1.25, 1.2] as V3,
  sprout: [SPROUT[0] + 0.35, 0.85, 1.3] as V3,
  /** above the box that waits beside the pot, clear of the parasol */
  play: [PLAY_POT[0] + 0.62, 1.62, 1.2] as V3,
  quiz: [0.2, 1.9, 2.2] as V3,
};

export const KEYS = {
  hero: key({
    ...view([P[0] - 0.3, 1.3, 1.0], 6.4, -6, 8),
    focus: [P[0], 1.4, 1.2],
    shift: 1.4,
    idle: 1,
    bee: AT.hero,
    lab: ["bumble"],
  }),
  // the team
  parts: key({
    ...view([P[0], 1.25, 1.2], 4.6, -14, 6),
    bee: AT.parts,
    lab: ["roots", "stem", "leaves", "flower"],
  }),
  together: key({
    ...view([P[0], 1.2, 1.2], 4.3, 12, 4),
    bee: AT.together,
    lab: ["water", "food"],
  }),
  // roots
  hold: key({
    ...view([P[0] - 0.5, 1.2, 1.2], 5.0, -22, 6),
    bee: AT.hold,
    lab: ["wind", "roots"],
  }),
  drink: key({
    ...view([P[0] + 0.05, 0.78, 1.3], 3.3, 8, 8),
    bee: AT.drink,
    lab: ["water", "roots"],
  }),
  // the stem
  pipe: key({
    ...view([(JAR_BLUE[0] + JAR_RED[0]) / 2, 1.0, 0.7], 2.4, -10, 12),
    bee: AT.pipe,
    beeSize: 0.55,
    lab: ["dye", "stem"],
  }),
  reach: key({
    ...view([REACH_POT[0], 1.05, 0.6], 2.3, 14, 10),
    bee: AT.reach,
    beeSize: 0.55,
    lab: ["light", "stem"],
  }),
  // leaves
  kitchen: key({
    ...view([LEAF[0], 1.15, LEAF[2]], 3.6, 0, 6),
    bee: AT.kitchen,
    beeSize: 0.75,
    lab: ["sunlight", "water", "air", "food", "oxygen"],
  }),
  dark: key({
    ...view([(SUN_POT[0] + CUPBOARD[0]) / 2, 1.05, 0.6], 2.9, -8, 10),
    bee: AT.dark,
    beeSize: 0.6,
    lab: ["sunny", "dark"],
  }),
  // flowers, fruit and seeds
  pollen: key({
    ...view([(TOMATO_A[0] + TOMATO_B[0]) / 2, 0.95, 1.0], 3.2, -6, 8),
    bee: AT.pollen,
    lab: ["pollen", "flower"],
  }),
  fruit: key({
    ...view([TOMATO_C[0] + 0.2, 0.85, 1.1], 2.6, -12, 10),
    bee: AT.fruit,
    beeSize: 0.65,
    lab: ["fruit", "seeds"],
  }),
  sprout: key({
    ...view([SPROUT[0], 0.72, SPROUT[2]], 1.9, 8, 10),
    bee: AT.sprout,
    beeSize: 0.5,
    lab: ["root", "shoot"],
  }),
  play: key({
    ...view([PLAY_POT[0], 1.05, 0.65], 3.6, -10, 10),
    shift: 1.2,
    bee: AT.play,
  }),
  quiz: key({
    ...view([0, 1.2, 0.6], 20, 4, 12),
    focus: [0, 1.2, 0.8],
    shift: 2.8,
    idle: 1,
    bee: AT.quiz,
  }),
  finale: key({
    ...view([P[0] - 0.2, 1.35, 1.0], 6.0, 8, 9),
    focus: [P[0], 1.4, 1.2],
    shift: 1.4,
    idle: 1,
    bee: AT.hero,
    happy: 1,
    lab: ["bumble"],
  }),
} satisfies Record<string, Key>;

export type KeyName = keyof typeof KEYS;

const NUMERIC = Object.keys(BASE) as (keyof typeof BASE)[];
const VECTORS = ["pos", "look", "focus", "bee"] as const;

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
  bee: [...KEYS.hero.bee],
  lab: { ...KEYS.hero.lab },
});
