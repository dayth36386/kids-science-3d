import {
  BOTTLES,
  CUP_A,
  CUP_B,
  DESK,
  DESK_H,
  DRUM,
  EAR,
  EAR_Y,
  FAR,
  HARD,
  MONO,
  MONO_H,
  RANAT,
  SOFT,
  SPEAKER,
  WALL_X,
  type V3,
} from "./room";

const MONO_TOP = MONO_H;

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
  /** where Chirp hovers */
  guide: V3;
  /** how big Chirp is: smaller in the close views of small things, or Chirp would fill the screen */
  guideSize: number;
  /** Chirp hops for joy */
  happy: number;
  /** Chirp wears earmuffs, against the loudspeaker */
  muffs: number;
  /** how much each floating label shows */
  lab: Record<LabelId, number>;
};

/** Names that float next to things on the stage. */
export const LABEL_IDS = [
  "chirp",
  "drum",
  "rice",
  "skin",
  "ruler",
  "shaking",
  "fork",
  "splash",
  "air",
  "wave",
  "cup",
  "string",
  "longBar",
  "shortBar",
  "fullBottle",
  "emptyBottle",
  "soft",
  "hard",
  "near",
  "far",
  "pinna",
  "eardrum",
  "bones",
  "cochlea",
  "wall",
  "echo",
  "speaker",
  "muffs",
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
  muffs: 0,
  guideSize: 1,
};

/**
 * How far wide screens slide the subject right, unless a key says otherwise: in step with how far the camera stands
 * back, so a close view of a tuning fork slides it as far across the screen as a wide view of the whole ranat.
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
 * Where Chirp hovers at each station: beside the thing, never in front of what the step is about, and in the close
 * views no nearer the camera than the thing itself.
 */
export const AT = {
  hero: [DRUM[0] - 0.85, 1.0, 1.2] as V3,
  drum: [DRUM[0] - 0.7, 1.0, 1.1] as V3,
  ruler: [DESK[0] + 0.2, DESK_H + 0.32, 0.75] as V3,
  fork: [DESK[0] - 0.75, DESK_H + 0.42, 0.75] as V3,
  air: [-6.9, 0.95, 1.0] as V3,
  phone: [CUP_A[0] + 0.3, CUP_A[1] + 0.4, 0.95] as V3,
  ranat: [RANAT[0] - 0.6, 0.85, 1.2] as V3,
  bottles: [BOTTLES[0] - 0.55, 1.0, 1.0] as V3,
  hit: [(SOFT[0] + HARD[0]) / 2, 1.25, 1.1] as V3,
  far: [HARD[0] + 1.0, 0.95, 1.1] as V3,
  ear: [EAR[0] - 0.75, EAR_Y + 0.1, 1.0] as V3,
  echo: [WALL_X - 1.65, 1.0, 1.2] as V3,
  noise: [EAR[0] + 0.55, EAR_Y + 0.25, 1.25] as V3,
  play: [MONO[0] - 0.85, 1.15, 1.25] as V3,
  quiz: [2, 2.2, 2.6] as V3,
};

export const KEYS = {
  hero: key({
    ...view([DRUM[0] - 0.45, 0.6, 0.8], 4.3, -4, 9),
    focus: [DRUM[0] - 0.45, 0.6, 0.8],
    idle: 1,
    guide: AT.hero,
    lab: ["chirp"],
  }),
  // where sounds come from
  drum: key({
    ...view([DRUM[0], 0.55, DRUM[2]], 2.5, -6, 22),
    guide: AT.drum,
    guideSize: 0.8,
    lab: ["drum", "rice", "skin"],
  }),
  ruler: key({
    ...view([DESK[0] + 0.45, DESK_H, 0.55], 1.7, 14, 14),
    guide: AT.ruler,
    guideSize: 0.6,
    lab: ["ruler", "shaking"],
  }),
  fork: key({
    ...view([DESK[0] - 0.2, DESK_H + 0.12, 0.45], 1.45, -10, 16),
    guide: AT.fork,
    guideSize: 0.55,
    lab: ["fork", "splash"],
  }),
  // how sound travels
  air: key({
    ...view([-6.6, 0.5, 0.75], 3.6, 0, 8),
    guide: AT.air,
    lab: ["air", "wave"],
  }),
  phone: key({
    ...view([(CUP_A[0] + CUP_B[0]) / 2, 0.62, 0.8], 3.4, 0, 12),
    guide: AT.phone,
    lab: ["cup", "string"],
  }),
  // high and low
  ranat: key({
    ...view([RANAT[0], 0.35, RANAT[2]], 2.6, -4, 26),
    guide: AT.ranat,
    guideSize: 0.8,
    lab: ["longBar", "shortBar"],
  }),
  bottles: key({
    ...view([BOTTLES[0], 0.75, BOTTLES[2]], 2.1, 6, 12),
    guide: AT.bottles,
    guideSize: 0.7,
    lab: ["fullBottle", "emptyBottle"],
  }),
  // loud and soft
  hit: key({
    ...view([(SOFT[0] + HARD[0]) / 2, 0.55, 0.75], 3.0, 0, 20),
    guide: AT.hit,
    guideSize: 0.85,
    lab: ["soft", "hard"],
  }),
  far: key({
    ...view([(HARD[0] + FAR[0]) / 2 + 0.15, 0.38, 0.95], 4.2, 0, 10),
    guide: AT.far,
    guideSize: 0.85,
    lab: ["near", "far"],
  }),
  // hearing
  ear: key({
    ...view([EAR[0], EAR_Y, EAR[2]], 2.5, 4, 6),
    guide: AT.ear,
    guideSize: 0.8,
    lab: ["pinna", "eardrum", "bones", "cochlea"],
  }),
  echo: key({
    ...view([WALL_X - 1.0, 1.0, 0.6], 3.6, -22, 8),
    guide: AT.echo,
    lab: ["wall", "echo"],
  }),
  noise: key({
    ...view([(EAR[0] + SPEAKER[0]) / 2, 0.95, 0.6], 3.6, -6, 8),
    guide: AT.noise,
    muffs: 1,
    lab: ["speaker", "muffs"],
  }),
  play: key({
    ...view([MONO[0] + 0.45, MONO_TOP + 0.15, 0.75], 2.6, -6, 18),
    shift: 0.75,
    guide: AT.play,
    guideSize: 0.8,
  }),
  quiz: key({
    ...view([2, 1.2, 0.5], 22, 4, 12),
    focus: [2, 1.2, 0.8],
    shift: 2.6,
    idle: 1,
    guide: AT.quiz,
  }),
  finale: key({
    ...view([DRUM[0] - 0.45, 0.6, 0.8], 4.2, 8, 10),
    focus: [DRUM[0] - 0.45, 0.6, 0.8],
    idle: 1,
    guide: AT.hero,
    happy: 1,
    lab: ["chirp"],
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
