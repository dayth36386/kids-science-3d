import {
  BASALT,
  BONES,
  BOULDER,
  CHAMBER,
  CLIFF,
  DELTA,
  DIG,
  groundY,
  LAYERS,
  PLUTON,
  QUARRY,
  SHELL,
  SQUEEZE,
  TRAY,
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
  /** where Pip sits */
  guide: V3;
  /** how big Pip is: smaller in the close views of small things, or Pip would fill the screen */
  guideSize: number;
  /** Pip bounces for joy */
  happy: number;
  /** how much each floating label shows */
  lab: Record<LabelId, number>;
};

/** Names that float next to things on the stage. */
export const LABEL_IDS = [
  "pip",
  "crystals",
  "granite",
  "igneous",
  "sedimentary",
  "metamorphic",
  "magma",
  "lava",
  "basalt",
  "pluton",
  "mountain",
  "crack",
  "root",
  "river",
  "pebbles",
  "delta",
  "newLayer",
  "oldLayer",
  "sandstone",
  "shale",
  "cliff",
  "shell",
  "bones",
  "skeleton",
  "squeeze",
  "folds",
  "marble",
  "cycle",
  "rockGranite",
  "rockBasalt",
  "rockSandstone",
  "rockLimestone",
  "rockGneiss",
  "rockQuartzite",
  "rockMarble",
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
 * back, so a close view of a pebble slides it as far across the screen as a wide view of the whole block.
 */
const SHIFT_PER_METRE = 0.2;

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

const ground = (x: number, z: number): V3 => [x, groundY(x, z), z];

/** Where Pip sits at each station: on the ground beside the thing, never in front of what the step is about. */
export const AT = {
  hero: ground(0.9, 2.7),
  minerals: ground(1.85, 2.6),
  kinds: ground(1.25, 2.65),
  magma: ground(-1.6, 3.5),
  lava: ground(-3.2, 3.1),
  granite: ground(3.9, 3.5),
  weather: ground(5.75, -2.3),
  river: ground(4.4, -2.6),
  delta: ground(7.7, 0.3),
  layers: ground(7.2, 3.3),
  cliff: ground(9, -4.5),
  fossil: ground(6.6, 3.4),
  dig: ground(9.8, -4.8),
  squeeze: ground(-1.8, 0.1),
  cycle: ground(4.1, 3),
};

/** A view of the cut face, straight on. */
const face = (x: number, y: number, dist: number, yaw = 0, pitch = 4) =>
  view([x, y, 4], dist, yaw, pitch);

export const KEYS = {
  hero: key({
    ...view([0.5, -0.5, -4], 40, 20, 22),
    idle: 1,
    guide: AT.hero,
    lab: ["pip"],
  }),
  // what rocks are made of
  minerals: key({
    ...view([TRAY[0] - 0.55, TRAY[1] + 0.25, TRAY[2]], 2.3, 8, 30),
    guide: AT.minerals,
    guideSize: 0.45,
    lab: ["crystals", "granite"],
  }),
  kinds: key({
    ...view([TRAY[0], TRAY[1] + 0.2, TRAY[2]], 3.6, 4, 28),
    guide: AT.kinds,
    guideSize: 0.6,
    lab: ["igneous", "sedimentary", "metamorphic"],
  }),
  // rocks from fire
  magma: key({
    ...face(CHAMBER[0] + 0.8, -0.4, 27, 14, 6),
    guide: AT.magma,
    lab: ["magma", "lava"],
  }),
  lava: key({
    ...view([BASALT[0] - 2.2, BASALT[1] + 1.3, BASALT[2] + 0.2], 12, 68, 30),
    guide: AT.lava,
    guideSize: 0.8,
    lab: ["lava", "basalt"],
  }),
  granite: key({
    ...view([PLUTON[0] + 0.4, -1.6, 0], 21, 6, 10),
    guide: AT.granite,
    lab: ["pluton", "mountain"],
  }),
  // rocks wear away
  weather: key({
    ...view([BOULDER[0], BOULDER[1] + 0.7, BOULDER[2]], 4.2, 14, 14),
    guide: AT.weather,
    guideSize: 0.6,
    lab: ["crack", "root"],
  }),
  river: key({
    ...view([4.4, 0.2, -4.4], 7.5, 24, 22),
    guide: AT.river,
    guideSize: 0.75,
    lab: ["river", "pebbles"],
  }),
  delta: key({
    ...view([DELTA[0] + 0.8, -0.4, DELTA[2] + 0.4], 8, 12, 26),
    guide: AT.delta,
    guideSize: 0.8,
    lab: ["delta"],
  }),
  // rocks made in layers
  layers: key({
    ...face(LAYERS[0] - 0.4, LAYERS[1] + 0.6, 12.5, -10, 4),
    guide: AT.layers,
    lab: ["newLayer", "oldLayer", "sandstone", "shale"],
  }),
  cliff: key({
    ...view([CLIFF[0] - 0.5, 2.2, CLIFF[2]], 13, 6, 9),
    guide: AT.cliff,
    lab: ["cliff"],
  }),
  // fossils
  fossil: key({
    ...face((SHELL[0] + BONES[0]) / 2, -2.6, 8.5, -6, 3),
    guide: AT.fossil,
    guideSize: 0.8,
    lab: ["shell", "bones"],
  }),
  dig: key({
    ...view([DIG[0] + 0.3, DIG[1] + 0.2, DIG[2]], 5.6, 10, 30),
    guide: AT.dig,
    guideSize: 0.65,
    lab: ["skeleton"],
  }),
  // rocks that change
  squeeze: key({
    ...view([(SQUEEZE[0] + QUARRY[0]) / 2, -2.8, 1.2], 21, 10, 12),
    guide: AT.squeeze,
    lab: ["squeeze", "folds", "marble"],
  }),
  cycle: key({
    ...view([0, -0.8, -2.5], 38, 10, 16),
    guide: AT.cycle,
    lab: ["cycle", "igneous", "sedimentary", "metamorphic"],
  }),
  play: key({
    ...view([1, -0.8, -1.5], 36, 10, 16),
    shift: 9,
    guide: AT.cycle,
    lab: [
      "rockGranite",
      "rockBasalt",
      "rockSandstone",
      "rockLimestone",
      "rockGneiss",
      "rockQuartzite",
      "rockMarble",
    ],
  }),
  quiz: key({
    ...view([0, -1, -5], 46, 30, 28),
    focus: [0, -1, -4],
    shift: 9,
    idle: 1,
    guide: AT.hero,
  }),
  finale: key({
    ...view([0.5, -0.5, -4], 40, 6, 22),
    idle: 1,
    guide: AT.hero,
    happy: 1,
    lab: ["pip"],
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
