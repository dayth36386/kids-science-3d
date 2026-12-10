import {
  CLIPS,
  COMPASS,
  CRANE_BASE,
  FILINGS,
  FRIDGE,
  GLASS,
  GLOBE,
  HANG,
  HEAP,
  POOL,
  TRACK,
  TRAY,
  type V3,
} from "./fair";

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
  /** where Mag floats, how big he is, and his joy */
  mag: V3;
  magSize: number;
  happy: number;
  /** the fishing rod lifting a fish */
  fish: number;
  /** the tray's magnet sweeping over everything and lifting what's iron */
  sweep: number;
  /** the playground: the tray's magnet follows the picked thing */
  probe: number;
  /** the bar magnet lifted out of the clip pile */
  clips: number;
  /** the toy cars pulling together and pushing apart */
  cars: number;
  /** the iron filings lined up along the field, and the little compasses round the magnet */
  filings: number;
  /** the magnet sliding up the glass, the clip following */
  glass: number;
  /** the hanging magnet and the compass, settling to north */
  hang: number;
  /** the globe's field lines and the bar magnet inside it */
  globe: number;
  /** the fridge door swinging shut on its seal */
  fridge: number;
  /** the crane picking steel cans out of the heap */
  crane: number;
  /** how much each floating label shows */
  lab: Record<LabelId, number>;
};

/** Names that float next to things on the stage. */
export const LABEL_IDS = [
  "mag",
  "rodMag",
  "ring",
  "stick",
  "nostick",
  "nail",
  "clip",
  "cap",
  "can",
  "eraser",
  "ruler",
  "marble",
  "n",
  "s",
  "attract",
  "repel",
  "filings",
  "field",
  "glass",
  "hanging",
  "compass",
  "northDir",
  "earth",
  "seal",
  "note",
  "crane",
  "steel",
  "alu",
] as const;
export type LabelId = (typeof LABEL_IDS)[number];

const NO_LABELS = Object.fromEntries(LABEL_IDS.map((id) => [id, 0])) as Record<
  LabelId,
  number
>;

const BASE: Omit<Key, "pos" | "look" | "focus" | "mag" | "lab"> = {
  fov: 34,
  shift: 1,
  idle: 0,
  magSize: 1,
  happy: 0,
  fish: 0,
  sweep: 0,
  probe: 0,
  clips: 0,
  cars: 0,
  filings: 0,
  glass: 0,
  hang: 0,
  globe: 0,
  fridge: 0,
  crane: 0,
};

/** How far wide screens slide the subject right: in step with how far the camera stands back. */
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
    Pick<Key, "pos" | "look" | "mag"> & { lab?: LabelId[] },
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

const WIDE = view([9.0, 1.2, -0.4], 17.5, -4, 11);
const WIDE_FOCUS: V3 = [8.0, 1.4, -0.4];
const ITEMS_LAB: LabelId[] = [
  "nail",
  "clip",
  "cap",
  "can",
  "eraser",
  "ruler",
  "marble",
];

export const KEYS = {
  hero: key({
    ...WIDE,
    focus: WIDE_FOCUS,
    shift: 3.4,
    idle: 1,
    mag: [3.0, 2.6, 1.6],
    magSize: 1.6,
    lab: ["mag"],
  }),
  // what sticks
  fish: key({
    ...view([POOL[0] + 0.05, 0.55, POOL[2] - 0.15], 3.6, 18, 22),
    mag: [POOL[0] + 0.95, 1.25, POOL[2] + 0.8],
    magSize: 0.8,
    fish: 1,
    lab: ["rodMag", "ring"],
  }),
  sort: key({
    ...view([TRAY[0] + 0.05, TRAY[1] + 0.2, TRAY[2]], 2.9, -4, 32),
    mag: [TRAY[0] + 0.85, TRAY[1] + 0.6, TRAY[2] + 0.35],
    magSize: 0.5,
    sweep: 1,
    lab: ["stick", "nostick", "can"],
  }),
  // the poles
  ends: key({
    ...view([CLIPS[0], CLIPS[1] + 0.3, CLIPS[2]], 1.55, -10, 14),
    mag: [CLIPS[0] - 0.7, CLIPS[1] + 0.75, CLIPS[2] + 0.35],
    magSize: 0.55,
    clips: 1,
    lab: ["n", "s"],
  }),
  push: key({
    ...view([TRACK[0], TRACK[1] + 0.08, TRACK[2]], 1.4, 8, 22),
    mag: [TRACK[0] + 0.75, TRACK[1] + 0.6, TRACK[2] + 0.35],
    magSize: 0.55,
    cars: 1,
    lab: ["attract", "repel"],
  }),
  // the field
  filings: key({
    ...view([FILINGS[0], FILINGS[1] + 0.02, FILINGS[2] + 0.02], 1.9, -4, 52),
    mag: [FILINGS[0] - 0.75, FILINGS[1] + 0.55, FILINGS[2] + 0.3],
    magSize: 0.55,
    filings: 1,
    lab: ["filings", "field"],
  }),
  through: key({
    ...view([GLASS[0], GLASS[1] + 0.2, GLASS[2]], 1.35, 14, 10),
    mag: [GLASS[0] - 0.45, GLASS[1] + 0.5, GLASS[2] + 0.25],
    magSize: 0.45,
    filings: 1,
    glass: 1,
    lab: ["glass"],
  }),
  // the compass
  north: key({
    ...view([(HANG[0] + COMPASS[0]) / 2, HANG[1] + 0.25, HANG[2]], 2.3, 0, 16),
    mag: [HANG[0] - 0.7, HANG[1] + 0.8, HANG[2] + 0.35],
    magSize: 0.55,
    hang: 1,
    lab: ["hanging", "compass", "northDir"],
  }),
  earth: key({
    ...view([GLOBE[0] - 0.35, GLOBE[1] - 0.15, GLOBE[2]], 3.6, -6, 8),
    mag: [GLOBE[0] - 1.25, GLOBE[1] + 0.6, GLOBE[2] + 0.6],
    magSize: 0.7,
    hang: 1,
    globe: 1,
    lab: ["earth", "compass"],
  }),
  // uses
  home: key({
    ...view([FRIDGE[0], 1.0, FRIDGE[2]], 3.4, -16, 6),
    mag: [FRIDGE[0] - 0.95, 1.6, FRIDGE[2] + 0.6],
    magSize: 0.7,
    fridge: 1,
    lab: ["seal", "note"],
  }),
  crane: key({
    ...view([(HEAP[0] + CRANE_BASE[0]) / 2 - 0.2, 1.35, HEAP[2]], 6.2, -8, 9),
    mag: [HEAP[0] - 1.35, 1.9, HEAP[2] + 0.8],
    magSize: 0.9,
    crane: 1,
    lab: ["crane", "steel", "alu"],
  }),
  play: key({
    ...view([TRAY[0] + 0.05, TRAY[1] + 0.2, TRAY[2]], 2.6, -4, 32),
    // the playground's buttons run wider than a step card, so the tray sits further right
    shift: 0.95,
    mag: [TRAY[0] + 0.85, TRAY[1] + 0.6, TRAY[2] + 0.35],
    magSize: 0.5,
    probe: 1,
    lab: ITEMS_LAB,
  }),
  quiz: key({
    ...view([10.5, 1.3, -0.4], 24, 3, 13),
    focus: [9.5, 1.4, -0.4],
    shift: 3.4,
    idle: 1,
    mag: [4.5, 2.4, 1.6],
    magSize: 1.4,
  }),
  finale: key({
    ...WIDE,
    focus: WIDE_FOCUS,
    shift: 3.4,
    idle: 1,
    mag: [3.0, 2.6, 1.6],
    magSize: 1.6,
    happy: 1,
    lab: ["mag"],
  }),
} satisfies Record<string, Key>;

export type KeyName = keyof typeof KEYS;

const NUMERIC = Object.keys(BASE) as (keyof typeof BASE)[];
const VECTORS = ["pos", "look", "focus", "mag"] as const;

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
  mag: [...KEYS.hero.mag],
  lab: { ...KEYS.hero.lab },
});
