import type { Hazard } from "./content";
import {
  BAG,
  FIELD,
  FOCUS,
  groundY,
  HIGH,
  LONE_TREE,
  SCHOOL,
  SEA_FOCUS,
  SLIDE_FOOT,
  TOWER,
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
  /** where Tao sits */
  guide: V3;
  /** how big Tao is: smaller inside the school, or Tao wouldn't fit under a desk */
  guideSize: number;
  /** Tao bounces for joy */
  happy: number;
  /** how high the flood has risen (0 dry, 1 at its highest) */
  flood: number;
  /** how hard it rains (0..1) */
  rain: number;
  /** how dark and stormy the sky is (0..1) */
  dark: number;
  /** how hard the wind blows (0..1) */
  wind: number;
  /** how much each floating label shows */
  lab: Record<LabelId, number>;
};

/** Names that float next to things on the stage. */
export const LABEL_IDS = [
  "tao",
  "flood",
  "landslide",
  "quake",
  "tsunami",
  "storm",
  "water",
  "torch",
  "whistle",
  "radio",
  "medkit",
  "riverRise",
  "stilts",
  "upstairs",
  "floodwater",
  "soil",
  "rock",
  "bare",
  "forest",
  "slide",
  "safeSide",
  "fault",
  "focus",
  "seismic",
  "desk",
  "meet",
  "plate",
  "seaFocus",
  "wave",
  "pullback",
  "tower",
  "highGround",
  "cloud",
  "bolt",
  "tallTree",
  "indoors",
  "wires",
  "safe",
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
  flood: 0,
  rain: 0,
  dark: 0,
  wind: 0,
};

/**
 * How far wide screens slide the subject right, unless a key says otherwise: in step with how far the camera stands
 * back, so a close view of the bag slides it as far across the screen as a wide view of the whole block.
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

/** The school's floors: where Tao stands inside, on the ground floor and upstairs. */
export const UPSTAIRS: V3 = [
  SCHOOL[0] + 0.55,
  SCHOOL[1] + 0.92,
  SCHOOL[2] + 0.2,
];
export const UNDER_DESK: V3 = [
  SCHOOL[0] - 0.62,
  SCHOOL[1] + 0.06,
  SCHOOL[2] + 0.12,
];
export const INDOORS: V3 = [
  SCHOOL[0] + 0.7,
  SCHOOL[1] + 0.06,
  SCHOOL[2] + 0.25,
];

/** Where Tao sits at each station: on the ground beside the thing, never in front of what the step is about. */
export const AT = {
  hero: ground(-0.5, 3.3),
  bag: ground(-0.95, 3.15),
  hillFoot: ground(-5.6, 2.6),
  village: ground(-3.6, 3.35),
  aside: ground(-3.7, -2.4),
  cut: ground(-2.9, 3.45),
  beach: ground(6.1, 3.2),
  shelter: [
    HIGH[0] - 0.7,
    groundY(HIGH[0] - 0.7, HIGH[2] + 0.5),
    HIGH[2] + 0.5,
  ] as V3,
  field: ground(FIELD[0] - 0.6, FIELD[2] + 0.4),
};

/** Where Tao runs to in the safety drill, once the reader picks the safe thing to do. */
export const SAFE: Record<Hazard, V3> = {
  flood: UPSTAIRS,
  landslide: AT.aside,
  quake: UNDER_DESK,
  tsunami: AT.shelter,
  storm: INDOORS,
};

/** A view of the cut face, straight on. */
const face = (x: number, y: number, dist: number, yaw = 0, pitch = 4) =>
  view([x, y, 4], dist, yaw, pitch);

export const KEYS = {
  hero: key({
    ...view([0.5, -0.5, -4], 40, 18, 22),
    idle: 1,
    guide: AT.hero,
    lab: ["tao"],
  }),
  // be ready
  hazards: key({
    ...view([0.5, 0, -4.5], 34, 8, 32),
    guide: AT.hero,
    lab: ["flood", "landslide", "quake", "tsunami", "storm"],
  }),
  bag: key({
    ...view([BAG[0] - 0.1, BAG[1] + 0.2, BAG[2]], 2.8, 10, 32),
    guide: AT.bag,
    guideSize: 0.5,
    lab: ["water", "torch", "whistle", "radio", "medkit"],
  }),
  // floods
  flood: key({
    ...view([0.6, 0.3, -1.6], 12, 10, 26),
    guide: AT.hillFoot,
    guideSize: 0.8,
    flood: 1,
    rain: 0.8,
    dark: 0.35,
    lab: ["riverRise", "stilts"],
  }),
  floodSafe: key({
    ...view([SCHOOL[0] - 0.6, SCHOOL[1] + 0.8, SCHOOL[2] + 0.6], 7.5, 12, 16),
    guide: UPSTAIRS,
    guideSize: 0.55,
    flood: 1,
    rain: 0.5,
    dark: 0.25,
    lab: ["upstairs", "floodwater"],
  }),
  // landslides
  slope: key({
    ...view([-8.4, 1.2, 1.8], 14, 26, 12),
    guide: AT.village,
    guideSize: 0.8,
    rain: 0.9,
    dark: 0.35,
    lab: ["soil", "rock", "bare", "forest"],
  }),
  slide: key({
    ...view([SLIDE_FOOT[0], 0.9, SLIDE_FOOT[1] - 0.6], 11, 42, 26),
    guide: AT.aside,
    guideSize: 0.8,
    rain: 0.6,
    dark: 0.25,
    lab: ["slide", "safeSide"],
  }),
  // earthquakes
  plates: key({
    ...face(FOCUS[0] + 0.4, -3.2, 16, 4, 6),
    guide: AT.cut,
    guideSize: 0.9,
    lab: ["fault", "focus", "seismic"],
  }),
  drop: key({
    ...view([SCHOOL[0] - 0.2, SCHOOL[1] + 0.6, SCHOOL[2] + 0.4], 5.6, 6, 16),
    guide: UNDER_DESK,
    guideSize: 0.38,
    lab: ["desk", "meet"],
  }),
  // tsunamis
  seaQuake: key({
    ...face(SEA_FOCUS[0] - 1, -2.4, 15, -8, 5),
    guide: AT.beach,
    guideSize: 0.9,
    lab: ["plate", "seaFocus", "wave"],
  }),
  wave: key({
    ...view([TOWER[0] + 1.6, 0.4, TOWER[2] - 1.2], 16, 34, 24),
    guide: AT.shelter,
    guideSize: 0.9,
    lab: ["pullback", "tower", "highGround"],
  }),
  // storms
  lightning: key({
    ...view([LONE_TREE[0] - 1.2, 2.2, LONE_TREE[2] - 2.2], 15, 8, 16),
    guide: INDOORS,
    guideSize: 0.45,
    rain: 1,
    dark: 1,
    wind: 0.4,
    lab: ["cloud", "bolt", "tallTree", "indoors"],
  }),
  gale: key({
    ...view([3.6, 0.7, -1.4], 10, 18, 18),
    guide: INDOORS,
    guideSize: 0.45,
    rain: 0.8,
    dark: 0.85,
    wind: 1,
    lab: ["wires", "indoors"],
  }),
  play: key({
    ...view([0.5, -0.6, -2.5], 34, 10, 20),
    shift: 9,
    guide: AT.hero,
    lab: ["safe"],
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
    guide: AT.field,
    happy: 1,
    lab: ["tao"],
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
