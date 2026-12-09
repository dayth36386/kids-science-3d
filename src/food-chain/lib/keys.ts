import {
  BUFFALO,
  GRASS,
  HEN,
  LOG,
  PADDY,
  POND,
  PUDDLE,
  SAPLING,
  TRUNK,
  type V3,
} from "./field";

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
  /** where Zip hovers */
  guide: V3;
  /** how big Zip is: smaller in the close views of small things, or Zip would fill the screen */
  guideSize: number;
  /** Zip loops for joy */
  happy: number;
  /** how much each floating label shows */
  lab: Record<LabelId, number>;
};

/** Names that float next to things on the stage. */
export const LABEL_IDS = [
  "zip",
  "sun",
  "grass",
  "producer",
  "hopper",
  "frog",
  "snake",
  "hawk",
  "buffalo",
  "plantEater",
  "fly",
  "meatEater",
  "hen",
  "worm",
  "bothEater",
  "mushroom",
  "decomposer",
  "nutrients",
  "sapling",
  "rice",
  "mouse",
  "fish",
  "gills",
  "duck",
  "feet",
  "moth",
] as const;
export type LabelId = (typeof LABEL_IDS)[number];

const NO_LABELS = Object.fromEntries(LABEL_IDS.map((id) => [id, 0])) as Record<
  LabelId,
  number
>;

const BASE: Omit<Key, "pos" | "look" | "focus" | "guide" | "lab"> = {
  fov: 34,
  shift: 1,
  idle: 0,
  happy: 0,
  guideSize: 1,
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
    Pick<Key, "pos" | "look" | "guide"> & { lab?: LabelId[] },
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

/**
 * Where Zip hovers at each station: beside the thing, never in front of what the step is about, and in the close
 * views no nearer the camera than the thing itself.
 */
export const AT = {
  hero: [-8.6, 1.0, 1.65] as V3,
  grass: [GRASS[0] + 0.6, 0.62, 1.45] as V3,
  chain: [-8.55, 1.3, 1.55] as V3,
  herb: [BUFFALO[0] + 1.15, 1.05, 1.0] as V3,
  /** behind the frog, away from the fly it snaps at */
  meat: [PUDDLE[0] - 0.5, 0.5, 1.2] as V3,
  both: [HEN[0] + 0.55, 0.62, 1.15] as V3,
  rot: [LOG[0] + 0.7, 0.7, 1.05] as V3,
  loop: [SAPLING[0] + 0.5, 1.0, 1.3] as V3,
  web: [PADDY[0] - 1.15, 1.25, 1.45] as V3,
  balance: [PADDY[0] - 1.0, 1.05, 1.5] as V3,
  pond: [POND[0] - 1.0, 0.6, 1.45] as V3,
  hide: [TRUNK[0] - 1.05, 0.9, 1.1] as V3,
  play: [PADDY[0] + 1.75, 1.05, 1.3] as V3,
  quiz: [2, 2.2, 2.6] as V3,
};

export const KEYS = {
  hero: key({
    ...view([-7.85, 0.5, 1.0], 4.9, -6, 10),
    focus: [-7.9, 0.55, 1.0],
    idle: 1,
    guide: AT.hero,
    lab: ["zip"],
  }),
  // the food chain
  grass: key({
    ...view([GRASS[0] + 0.15, 0.3, GRASS[2]], 2.5, -12, 12),
    guide: AT.grass,
    guideSize: 0.75,
    lab: ["sun", "grass", "producer"],
  }),
  chain: key({
    ...view([-7.9, 0.62, 1.0], 4.7, 0, 8),
    guide: AT.chain,
    lab: ["grass", "hopper", "frog", "snake", "hawk"],
  }),
  // who eats what
  herb: key({
    ...view([BUFFALO[0] + 0.1, 0.55, 0.65], 3.9, -10, 8),
    guide: AT.herb,
    lab: ["buffalo", "plantEater"],
  }),
  meat: key({
    ...view([PUDDLE[0] + 0.1, 0.2, PUDDLE[2]], 2.0, -10, 12),
    guide: AT.meat,
    guideSize: 0.65,
    lab: ["frog", "fly", "meatEater"],
  }),
  both: key({
    ...view([HEN[0], 0.3, HEN[2]], 2.3, -8, 12),
    guide: AT.both,
    guideSize: 0.7,
    lab: ["hen", "worm", "bothEater"],
  }),
  // decomposers
  rot: key({
    ...view([LOG[0], 0.3, LOG[2]], 2.7, -8, 14),
    guide: AT.rot,
    guideSize: 0.75,
    lab: ["mushroom", "decomposer"],
  }),
  loop: key({
    ...view([(LOG[0] + SAPLING[0]) / 2, 0.45, 1.05], 3.1, 8, 12),
    guide: AT.loop,
    guideSize: 0.8,
    lab: ["nutrients", "sapling"],
  }),
  // the food web
  web: key({
    ...view([PADDY[0], 0.5, PADDY[2]], 4.8, 0, 18),
    guide: AT.web,
    lab: ["rice", "mouse", "hopper", "frog", "snake", "hawk"],
  }),
  balance: key({
    ...view([PADDY[0] - 0.2, 0.4, PADDY[2] + 0.1], 4.0, -8, 20),
    guide: AT.balance,
    lab: ["hopper", "rice"],
  }),
  // homes
  pond: key({
    ...view([POND[0], 0.05, POND[2]], 3.1, -6, 24),
    guide: AT.pond,
    guideSize: 0.8,
    lab: ["fish", "gills", "duck", "feet"],
  }),
  hide: key({
    ...view([TRUNK[0] - 0.45, 0.5, 0.85], 2.4, 10, 8),
    guide: AT.hide,
    guideSize: 0.7,
    lab: ["hopper", "moth"],
  }),
  play: key({
    ...view([PADDY[0], 0.45, PADDY[2]], 4.2, -10, 22),
    shift: 1.2,
    guide: AT.play,
  }),
  quiz: key({
    ...view([2, 1.0, 0.5], 24, 4, 12),
    focus: [2, 1.0, 0.8],
    shift: 2.8,
    idle: 1,
    guide: AT.quiz,
  }),
  finale: key({
    ...view([-7.8, 0.5, 1.0], 4.6, 8, 10),
    focus: [-7.9, 0.55, 1.0],
    idle: 1,
    guide: AT.hero,
    happy: 1,
    lab: ["zip"],
  }),
} satisfies Record<string, Key>;

export type KeyName = keyof typeof KEYS;

const NUMERIC = Object.keys(BASE) as (keyof typeof BASE)[];
const VECTORS = ["pos", "look", "focus", "guide"] as const;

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
  guide: [...KEYS.hero.guide],
  lab: { ...KEYS.hero.lab },
});
