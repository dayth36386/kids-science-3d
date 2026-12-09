import {
  BULB,
  CELL,
  CELLS,
  CORD,
  FRAYED,
  LOOP,
  PARALLEL,
  PLAY,
  PLAY_H,
  SERIES,
  SOCKET,
  SWITCH,
  TEST,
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
  /** where Glim hovers */
  guide: V3;
  /** how big Glim is: smaller in the close views of small things, or Glim would fill the screen */
  guideSize: number;
  /** Glim loops round for joy */
  happy: number;
  /** how much each floating label shows */
  lab: Record<LabelId, number>;
};

/** Names that float next to things on the stage. */
export const LABEL_IDS = [
  "glim",
  "battery",
  "plus",
  "minus",
  "wire",
  "bulb",
  "gap",
  "flow",
  "filament",
  "glass",
  "switch",
  "conductor",
  "insulator",
  "copper",
  "plastic",
  "oneCell",
  "twoCells",
  "series",
  "parallel",
  "out",
  "socket",
  "plug",
  "frayed",
  "water",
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
 * back, so a close view of the battery slides it as far across the screen as a wide view of the whole tester.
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
 * Where Glim hovers at each station: beside the thing, never in front of what the step is about, and in the close
 * views no nearer the camera than the thing itself.
 */
export const AT = {
  hero: [LOOP[0] - 0.5, 1.12, 0.45] as V3,
  cell: [CELL[0] - 0.42, 1.08, 0.42] as V3,
  gap: [LOOP[0] - 0.36, 1.0, 0.35] as V3,
  loop: [LOOP[0] - 0.34, 1.02, 0.4] as V3,
  bulb: [BULB[0] - 0.55, 1.35, 0.35] as V3,
  off: [SWITCH[0] - 0.38, 1.0, 0.35] as V3,
  on: [SWITCH[0] - 0.36, 1.03, 0.4] as V3,
  test: [TEST[0] - 0.55, 1.02, 0.3] as V3,
  cord: [CORD[0] - 0.42, 1.0, 0.35] as V3,
  cells: [CELLS[0] - 0.62, 1.04, 0.35] as V3,
  series: [SERIES[0] - 0.42, 1.04, 0.35] as V3,
  parallel: [PARALLEL[0] - 0.4, 1.06, 0.38] as V3,
  socket: [SOCKET[0] - 0.35, 0.75, -2.05] as V3,
  frayed: [FRAYED[0] - 0.5, 0.45, FRAYED[2] + 0.15] as V3,
  play: [PLAY[0] - 0.5, 1.05, PLAY[2] + 0.1] as V3,
  quiz: [4, 2.2, 2.6] as V3,
};

export const KEYS = {
  hero: key({
    ...view([LOOP[0] - 0.15, 0.95, 0.3], 1.9, -6, 16),
    focus: [LOOP[0] - 0.15, 0.95, 0.3],
    idle: 1,
    guide: AT.hero,
    lab: ["glim"],
  }),
  // a loop for electricity
  cell: key({
    ...view([CELL[0], 0.93, CELL[2]], 1.2, -8, 18),
    guide: AT.cell,
    guideSize: 0.6,
    lab: ["battery", "plus", "minus"],
  }),
  gap: key({
    ...view([LOOP[0], 0.88, LOOP[2] + 0.04], 1.1, -4, 30),
    guide: AT.gap,
    guideSize: 0.6,
    lab: ["wire", "bulb", "gap"],
  }),
  loop: key({
    ...view([LOOP[0], 0.88, LOOP[2] + 0.04], 1.1, 4, 30),
    guide: AT.loop,
    guideSize: 0.6,
    lab: ["bulb", "flow"],
  }),
  bulb: key({
    ...view([BULB[0], 1.2, BULB[2]], 1.6, -4, 8),
    guide: AT.bulb,
    guideSize: 0.7,
    lab: ["filament", "glass"],
  }),
  // switches
  off: key({
    ...view([SWITCH[0], 0.88, SWITCH[2] + 0.04], 1.1, -4, 30),
    guide: AT.off,
    guideSize: 0.6,
    lab: ["switch", "gap"],
  }),
  on: key({
    ...view([SWITCH[0], 0.88, SWITCH[2] + 0.04], 1.1, 4, 30),
    guide: AT.on,
    guideSize: 0.6,
    lab: ["switch", "flow"],
  }),
  // conductors and insulators
  test: key({
    ...view([TEST[0] + 0.06, 0.86, TEST[2] + 0.12], 1.6, 0, 36),
    guide: AT.test,
    guideSize: 0.6,
    lab: ["conductor", "insulator"],
  }),
  cord: key({
    ...view([CORD[0], 0.88, CORD[2]], 1.0, -6, 20),
    guide: AT.cord,
    guideSize: 0.55,
    lab: ["copper", "plastic"],
  }),
  // more batteries, more bulbs
  cells: key({
    ...view([CELLS[0] - 0.02, 0.88, CELLS[2] + 0.04], 1.75, 0, 30),
    guide: AT.cells,
    guideSize: 0.6,
    lab: ["oneCell", "twoCells"],
  }),
  series: key({
    ...view([SERIES[0], 0.88, SERIES[2] + 0.02], 1.15, -4, 30),
    guide: AT.series,
    guideSize: 0.6,
    lab: ["series", "out"],
  }),
  parallel: key({
    ...view([PARALLEL[0], 0.88, PARALLEL[2] + 0.02], 1.15, 4, 30),
    guide: AT.parallel,
    guideSize: 0.6,
    lab: ["parallel", "out"],
  }),
  // staying safe
  socket: key({
    ...view([SOCKET[0] + 0.3, 0.5, SOCKET[2] + 0.35], 1.7, -8, 10),
    guide: AT.socket,
    guideSize: 0.75,
    lab: ["socket", "plug"],
  }),
  frayed: key({
    ...view([FRAYED[0] + 0.25, 0.05, FRAYED[2] + 0.1], 2.3, -4, 42),
    guide: AT.frayed,
    guideSize: 0.7,
    lab: ["frayed", "water"],
  }),
  play: key({
    ...view([PLAY[0] + 0.12, PLAY_H + 0.06, PLAY[2] + 0.02], 1.7, -4, 34),
    shift: 0.7,
    guide: AT.play,
    guideSize: 0.65,
  }),
  quiz: key({
    ...view([4, 1.2, 0.3], 24, 4, 12),
    focus: [4, 1.2, 0.6],
    shift: 2.6,
    idle: 1,
    guide: AT.quiz,
  }),
  finale: key({
    ...view([LOOP[0] - 0.15, 0.95, 0.3], 1.85, 8, 16),
    focus: [LOOP[0] - 0.15, 0.95, 0.3],
    idle: 1,
    guide: AT.hero,
    happy: 1,
    lab: ["glim"],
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
