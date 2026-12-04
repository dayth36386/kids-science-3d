import {
  add,
  CANDLE,
  CHOC_PAN,
  CUP,
  DISH,
  EGG_PAN,
  FUNNEL,
  JAR,
  MAGNET,
  MOULD,
  POT,
  BAND,
  SALT_GLASS,
  SAND_GLASS,
  SETTLE,
  SIEVE,
  SUGAR_GLASS,
  OIL_GLASS,
  type V3,
} from "./kitchen";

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
  /** where Pinch stands, and how much of Pinch shows */
  pinch: V3;
  shown: number;
  /** Pinch bounces for joy */
  happy: number;
  /** the soup is hot: steam rises and heat creeps up the metal spoon */
  hot: number;
  /** the rubber band stretches and springs back */
  stretch: number;
  /** the plastic cup hops and lands without breaking */
  bounce: number;
  /** the hob's burners are on */
  fire: number;
  /** chocolate in the pan, from pieces to a pool */
  melt: number;
  /** runny chocolate in the mould, then set hard */
  pour: number;
  set: number;
  /** the candle is lit and its wax runs and sets */
  wax: number;
  /** the egg, from raw to cooked */
  cook: number;
  /** Pinch has dissolved into the salt water */
  gone: number;
  /** the spoon stirs the sugar until it dissolves */
  stir: number;
  /** the separating tools at work */
  sieve: number;
  filter: number;
  settle: number;
  magnet: number;
  dry: number;
  /** how much each floating label shows */
  lab: Record<LabelId, number>;
  /** 1 = the playground drives the separating tools */
  user: number;
};

/** Names that float next to things on the stage. */
export const LABEL_IDS = [
  "pinch",
  "wood",
  "metal",
  "rubber",
  "glass",
  "plastic",
  "solid",
  "liquid",
  "wax",
  "egg",
  "solution",
  "sugar",
  "sand",
  "oil",
  "sieve",
  "filter",
  "sediment",
  "magnet",
  "salt",
] as const;
export type LabelId = (typeof LABEL_IDS)[number];

const NO_LABELS = Object.fromEntries(LABEL_IDS.map((id) => [id, 0])) as Record<
  LabelId,
  number
>;

const BASE: Omit<Key, "pos" | "look" | "focus" | "pinch" | "lab"> = {
  fov: 34,
  shift: 1,
  idle: 0,
  shown: 1,
  happy: 0,
  hot: 0,
  stretch: 0,
  bounce: 0,
  fire: 0,
  melt: 0,
  pour: 0,
  set: 0,
  wax: 0,
  cook: 0,
  gone: 0,
  stir: 0,
  sieve: 0,
  filter: 0,
  settle: 0,
  magnet: 0,
  dry: 0,
  user: 0,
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
    Pick<Key, "pos" | "look"> & { lab?: LabelId[] },
): Key => ({
  ...BASE,
  focus: k.look,
  pinch: [0, 0, 1.3],
  ...k,
  lab: {
    ...NO_LABELS,
    ...Object.fromEntries((k.lab ?? []).map((id) => [id, 1])),
  },
});

/** Pinch's spots: at the front of each station, out of the way of what it shows. */
const AT = {
  hero: [-0.35, 0, 1.45] as V3,
  stuff: add(BAND, [-1.0, 0, 0.15]),
  melt: add(MOULD, [1.05, 0, 0.1]),
  glass: add(SALT_GLASS, [0, 0.3, 0]),
  dish: add(DISH, [0, 0.16, 0]),
  play: [8.15, 0, 1.55] as V3,
};

// a state that has happened stays that way in the steps after it: the chocolate stays set, the egg cooked
const MELTED = { melt: 1, pour: 1, set: 1, cook: 1 };
const DONE = { ...MELTED, gone: 1, shown: 0, pinch: AT.glass };

export const KEYS = {
  hero: key({
    ...view([-0.55, 0.45, 0.55], 7.4, -8, 14),
    focus: [-0.4, 0.4, 0.9],
    fov: 34,
    shift: 2.4,
    idle: 1,
    pinch: AT.hero,
    lab: ["pinch"],
  }),
  // what things are made of
  wood: key({
    ...view(add(POT, [0.25, 0.75, 0.3]), 5.0, 18, 24),
    focus: add(POT, [0.4, 0.6, 0.45]),
    shift: 1.2,
    pinch: AT.stuff,
    hot: 1,
    lab: ["wood"],
  }),
  metal: key({
    ...view(add(POT, [0.2, 0.75, 0.25]), 4.0, 6, 20),
    focus: add(POT, [0.3, 0.65, 0.4]),
    shift: 1.1,
    pinch: AT.stuff,
    hot: 1,
    lab: ["metal", "wood"],
  }),
  rubber: key({
    ...view(add(BAND, [0, 0.2, 0]), 2.7, -4, 30),
    focus: add(BAND, [0, 0.2, 0]),
    shift: 1,
    pinch: AT.stuff,
    hot: 0.6,
    stretch: 1,
    lab: ["rubber"],
  }),
  glass: key({
    ...view([(JAR[0] + CUP[0]) / 2, 0.5, 0], 4.0, -12, 20),
    focus: [(JAR[0] + CUP[0]) / 2, 0.45, 0.05],
    shift: 1.1,
    pinch: AT.stuff,
    bounce: 1,
    lab: ["glass", "plastic"],
  }),
  // melting and setting
  choc: key({
    ...view(add(CHOC_PAN, [0, 0.2, 0.05]), 3.3, 4, 42),
    focus: add(CHOC_PAN, [0, 0.15, 0.35]),
    shift: 1,
    pinch: AT.melt,
    fire: 1,
    melt: 1,
    lab: ["liquid"],
  }),
  mould: key({
    ...view(add(MOULD, [0.05, 0.1, -0.05]), 3.0, -6, 46),
    focus: add(MOULD, [0.05, 0.05, 0]),
    shift: 1,
    pinch: AT.melt,
    fire: 0.3,
    melt: 1,
    pour: 1,
    set: 1,
    lab: ["solid"],
  }),
  candle: key({
    ...view(add(CANDLE, [0, 0.75, 0.1]), 3.3, -10, 12),
    focus: add(CANDLE, [0, 0.7, 0.1]),
    shift: 1,
    pinch: AT.melt,
    melt: 1,
    pour: 1,
    set: 1,
    wax: 1,
    lab: ["wax"],
  }),
  egg: key({
    ...view(add(EGG_PAN, [0, 0.15, 0.05]), 3.1, 14, 44),
    focus: add(EGG_PAN, [0, 0.12, 0.1]),
    shift: 1,
    pinch: AT.melt,
    fire: 1,
    ...MELTED,
    wax: 0.4,
    lab: ["egg"],
  }),
  // dissolving
  drop: key({
    ...view(add(SALT_GLASS, [0, 0.55, 0]), 3.2, 4, 10),
    focus: add(SALT_GLASS, [0, 0.5, 0]),
    shift: 1,
    ...MELTED,
    pinch: AT.glass,
    gone: 1,
    shown: 0,
    lab: ["solution"],
  }),
  stir: key({
    ...view(add(SUGAR_GLASS, [0, 0.55, 0]), 3.3, 0, 12),
    focus: add(SUGAR_GLASS, [0, 0.5, 0]),
    shift: 1,
    ...DONE,
    stir: 1,
    lab: ["sugar"],
  }),
  sand: key({
    ...view([(SAND_GLASS[0] + OIL_GLASS[0]) / 2, 0.55, 0], 3.8, 0, 10),
    focus: [(SAND_GLASS[0] + OIL_GLASS[0]) / 2, 0.5, 0],
    shift: 1,
    ...DONE,
    stir: 1,
    lab: ["sand", "oil"],
  }),
  // separating
  sieve: key({
    ...view(add(SIEVE, [0, 0.45, 0]), 3.2, 0, 30),
    focus: add(SIEVE, [0, 0.4, 0]),
    shift: 1,
    ...DONE,
    sieve: 1,
    lab: ["sieve"],
  }),
  filter: key({
    ...view(add(FUNNEL, [0, 1.0, 0]), 3.9, 12, 20),
    focus: add(FUNNEL, [0, 0.95, 0]),
    shift: 1,
    ...DONE,
    filter: 1,
    lab: ["filter"],
  }),
  settle: key({
    ...view(add(SETTLE, [0, 0.55, 0]), 3.0, 0, 10),
    focus: add(SETTLE, [0, 0.5, 0]),
    shift: 1,
    ...DONE,
    settle: 1,
    lab: ["sediment"],
  }),
  magnet: key({
    ...view(add(MAGNET, [0, 0.7, 0]), 3.2, -6, 20),
    focus: add(MAGNET, [0, 0.65, 0]),
    shift: 1,
    ...DONE,
    magnet: 1,
    lab: ["magnet"],
  }),
  dry: key({
    ...view(add(DISH, [0, 0.35, 0]), 3.0, 6, 32),
    focus: add(DISH, [0, 0.3, 0]),
    shift: 1,
    ...MELTED,
    gone: 1,
    dry: 1,
    pinch: AT.dish,
    shown: 1,
    lab: ["salt", "pinch"],
  }),
  play: key({
    ...view([9.2, 0.55, 0.15], 6.6, 0, 24),
    focus: [9.2, 0.5, 0.3],
    shift: 1.6,
    ...MELTED,
    gone: 1,
    pinch: AT.play,
    user: 1,
  }),
  quiz: key({
    ...view([0.6, 0.6, 0], 13.5, 12, 22),
    focus: [0.2, 0.5, 0.4],
    shift: 2.8,
    idle: 1,
    ...MELTED,
    gone: 1,
    pinch: AT.hero,
  }),
  finale: key({
    ...view([-0.45, 0.45, 0.7], 6.6, 12, 27),
    focus: [-0.35, 0.45, 1.0],
    shift: 2.4,
    idle: 1,
    ...MELTED,
    gone: 1,
    pinch: AT.hero,
    happy: 1,
    lab: ["pinch"],
  }),
} satisfies Record<string, Key>;

export type KeyName = keyof typeof KEYS;

const NUMERIC = Object.keys(BASE) as (keyof typeof BASE)[];
const VECTORS = ["pos", "look", "focus", "pinch"] as const;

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
  pinch: [...KEYS.hero.pinch],
  lab: { ...KEYS.hero.lab },
});
