import type { Pace } from "./content";
import { PACE } from "./content";
import {
  BOARD,
  BOARD_Y,
  HEAD,
  HEART,
  PLOY,
  SAC,
  SPLIT,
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
  /** where Rosy floats, how big she is, and her joy */
  cell: V3;
  cellSize: number;
  happy: number;
  /** breaths and heartbeats a minute, for the statue, the models and Ploy */
  breaths: number;
  bpm: number;
  /** the statue: its lungs faded to show the airways inside, air flowing, the ribs, and arrows for the muscles */
  tree: number;
  air: number;
  ribs: number;
  arrows: number;
  /** the statue's blood vessels, and which loop the flowing blood picks out */
  vessels: number;
  lungLoop: number;
  bodyLoop: number;
  /** the air-sac model: gases crossing between the sac and the blood */
  swap: number;
  /** the heart model: blood flowing through its rooms, and its valves picked out */
  flow: number;
  valves: number;
  /** Ploy: how fast she runs (0 standing, 1 jogging, 2 sprinting), her fingers on her wrist, skipping, her mask */
  run: number;
  wrist: number;
  rope: number;
  mask: number;
  /** the scoreboard, showing her pulse and breathing or the dust reading */
  board: number;
  aqi: number;
  /** smoky haze over the field */
  haze: number;
  /** how much each floating label shows */
  lab: Record<LabelId, number>;
};

/** Names that float next to things on the stage. */
export const LABEL_IDS = [
  "rosy",
  "ploy",
  "nose",
  "windpipe",
  "bronchi",
  "lungs",
  "airIn",
  "airOut",
  "diaphragm",
  "ribs",
  "sacs",
  "capillary",
  "oxygen",
  "co2",
  "heart",
  "upper",
  "lower",
  "thick",
  "valve",
  "fromBody",
  "toLungs",
  "fromLungs",
  "toBody",
  "artery",
  "vein",
  "pulse",
  "rates",
  "dust",
  "mask",
  "rope",
] as const;
export type LabelId = (typeof LABEL_IDS)[number];

const NO_LABELS = Object.fromEntries(LABEL_IDS.map((id) => [id, 0])) as Record<
  LabelId,
  number
>;

const BASE: Omit<Key, "pos" | "look" | "focus" | "cell" | "lab"> = {
  fov: 34,
  shift: 1,
  idle: 0,
  cellSize: 1,
  happy: 0,
  breaths: 14,
  bpm: 80,
  tree: 0,
  air: 0,
  ribs: 0,
  arrows: 0,
  vessels: 0,
  lungLoop: 0,
  bodyLoop: 0,
  swap: 0,
  flow: 0,
  valves: 0,
  run: 0,
  wrist: 0,
  rope: 0,
  mask: 0,
  board: 0,
  aqi: 0,
  haze: 0,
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
    Pick<Key, "pos" | "look" | "cell"> & { lab?: LabelId[] },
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

/** Between Ploy and the scoreboard, for the running views. */
const TRACKSIDE: V3 = [(PLOY[0] + BOARD[0]) / 2, 1.45, 2.2];
const WIDE = view([3.0, 2.05, 0.4], 14, -6, 8);

export const KEYS = {
  hero: key({
    ...WIDE,
    focus: [2.3, 2.2, 0.3],
    shift: 3.0,
    idle: 1,
    cell: [1.2, 3.5, 1.0],
    lab: ["rosy"],
  }),
  // the way air goes in
  nose: key({
    ...view([0, HEAD[1] - 0.28, 0.25], 3.7, 28, 4),
    cell: [0.78, HEAD[1] + 0.25, 0.85],
    cellSize: 0.55,
    air: 1,
    breaths: 12,
    lab: ["nose", "airIn"],
  }),
  pipe: key({
    ...view([0, SPLIT[1] + 0.05, 0.05], 3.1, 10, 3),
    cell: [0.98, 3.42, 0.75],
    cellSize: 0.6,
    air: 1,
    tree: 1,
    lab: ["windpipe", "bronchi", "lungs"],
  }),
  // breathing in and out
  in: key({
    ...view([0, 2.62, 0.05], 3.5, -14, 3),
    cell: [-1.05, 3.15, 0.65],
    cellSize: 0.6,
    breaths: 8,
    air: 1,
    ribs: 1,
    arrows: 1,
    lab: ["diaphragm", "ribs", "airIn"],
  }),
  out: key({
    ...view([0, 2.62, 0.05], 3.5, 14, 3),
    cell: [1.05, 3.15, 0.65],
    cellSize: 0.6,
    breaths: 8,
    air: 1,
    ribs: 1,
    arrows: 1,
    lab: ["diaphragm", "airOut"],
  }),
  // the air sacs
  sacs: key({
    ...view([SAC[0], SAC[1] + 0.05, SAC[2]], 2.7, -10, 6),
    cell: [SAC[0] + 0.85, SAC[1] + 0.45, SAC[2] + 0.55],
    cellSize: 0.55,
    swap: 0.35,
    lab: ["sacs", "capillary"],
  }),
  swap: key({
    ...view([SAC[0] + 0.12, SAC[1] - 0.2, SAC[2] + 0.2], 1.65, 8, 4),
    cell: [SAC[0] + 0.75, SAC[1] + 0.2, SAC[2] + 0.55],
    cellSize: 0.4,
    swap: 1,
    lab: ["oxygen", "co2", "capillary"],
  }),
  // the heart
  rooms: key({
    ...view([HEART[0], HEART[1] + 0.15, HEART[2]], 4.0, -4, 4),
    cell: [HEART[0] + 1.0, HEART[1] + 0.55, HEART[2] + 0.5],
    cellSize: 0.6,
    bpm: 50,
    flow: 1,
    lab: ["upper", "lower", "thick"],
  }),
  valves: key({
    ...view([HEART[0], HEART[1] + 0.15, HEART[2]], 3.5, 6, 6),
    cell: [HEART[0] - 1.0, HEART[1] + 0.6, HEART[2] + 0.5],
    cellSize: 0.55,
    bpm: 50,
    flow: 1,
    valves: 1,
    lab: ["valve", "fromBody", "toLungs", "fromLungs", "toBody"],
  }),
  // the two loops
  lungLoop: key({
    ...view([0, 2.72, 0.1], 3.5, 6, 3),
    cell: [0.9, 3.2, 0.7],
    cellSize: 0.3,
    breaths: 12,
    bpm: 60,
    tree: 0.5,
    vessels: 1,
    lungLoop: 1,
    lab: ["heart", "lungs"],
  }),
  bodyLoop: key({
    ...view([0, 2.25, 0], 8.4, -8, 5),
    focus: [0, 2.3, 0],
    cell: [1.4, 3.0, 0.8],
    cellSize: 0.5,
    bpm: 70,
    vessels: 1,
    bodyLoop: 1,
    lab: ["artery", "vein"],
  }),
  // running
  pulse: key({
    ...view([PLOY[0], 0.85, PLOY[2]], 3.3, 14, 6),
    cell: [PLOY[0] + 0.75, 1.5, PLOY[2] + 0.45],
    cellSize: 0.5,
    wrist: 1,
    bpm: 85,
    breaths: 20,
    lab: ["pulse", "ploy"],
  }),
  faster: key({
    ...view(TRACKSIDE, 5.6, -6, 6),
    cell: [PLOY[0] - 0.9, 1.9, PLOY[2] + 0.3],
    cellSize: 0.8,
    run: 2,
    board: 1,
    bpm: 170,
    breaths: 46,
    lab: ["rates"],
  }),
  // looking after them
  haze: key({
    ...view([PLOY[0] - 0.4, 1.4, 1.8], 7.2, -16, 7),
    focus: [PLOY[0] + 0.6, 1.5, 2.2],
    cell: [PLOY[0] - 1.2, 2.1, PLOY[2] + 0.2],
    cellSize: 0.8,
    haze: 1,
    mask: 1,
    board: 1,
    aqi: 1,
    lab: ["dust", "mask"],
  }),
  active: key({
    ...view([PLOY[0], 1.05, PLOY[2]], 3.6, -10, 6),
    cell: [PLOY[0] + 0.95, 1.8, PLOY[2] + 0.3],
    cellSize: 0.6,
    rope: 1,
    bpm: 140,
    breaths: 36,
    lab: ["rope"],
  }),
  play: key({
    ...view(TRACKSIDE, 5.4, -4, 6),
    shift: 1.2,
    cell: [PLOY[0] - 0.85, 1.9, PLOY[2] + 0.3],
    cellSize: 0.8,
    board: 1,
    bpm: PACE.rest.bpm,
    breaths: PACE.rest.breaths,
  }),
  quiz: key({
    ...view([5.0, 1.6, 0.4], 22, 4, 12),
    focus: [5.0, 1.8, 0.6],
    shift: 3,
    idle: 1,
    cell: [2.0, 3.3, 1.2],
  }),
  finale: key({
    ...WIDE,
    focus: [2.3, 2.2, 0.3],
    shift: 3.0,
    idle: 1,
    cell: [1.2, 3.5, 1.0],
    happy: 1,
    lab: ["rosy"],
  }),
} satisfies Record<string, Key>;

export type KeyName = keyof typeof KEYS;

/** What Ploy does in the playground, and the numbers it puts on the board: the stage eases over to it. */
export function aimPlay(p: Pace) {
  const k = KEYS.play;
  k.run = p === "rest" ? 0 : p === "jog" ? 1 : 2;
  k.bpm = PACE[p].bpm;
  k.breaths = PACE[p].breaths;
}

/** The scoreboard's height, so the stations and the camera agree on it. */
export const BOARD_MID: V3 = [BOARD[0], BOARD_Y, BOARD[2]];

const NUMERIC = Object.keys(BASE) as (keyof typeof BASE)[];
const VECTORS = ["pos", "look", "focus", "cell"] as const;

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
  cell: [...KEYS.hero.cell],
  lab: { ...KEYS.hero.lab },
});
