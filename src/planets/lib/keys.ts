import { BODY, COMET, HOME, PLUTO_HOME, type Planet, type V3 } from "./room";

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
  /** where Nova flies */
  guide: V3;
  /** how big Nova is: small beside Mercury, bigger in the wide views so it can still be seen */
  guideSize: number;
  /** Nova does loops for joy */
  happy: number;
  /** the planets go round the Sun (0 they wait in their places, 1 they go round) */
  orbit: number;
  /** Earth spins fast enough to watch day turn into night */
  spin: number;
  /** how much each floating label shows */
  lab: Record<LabelId, number>;
};

/** Names that float next to things on the stage. */
export const LABEL_IDS = [
  "nova",
  "sun",
  "mercury",
  "venus",
  "earth",
  "moon",
  "mars",
  "jupiter",
  "saturn",
  "uranus",
  "neptune",
  "pluto",
  "comet",
  "orbit",
  "star",
  "light",
  "hotSide",
  "coldSide",
  "craters",
  "clouds",
  "ocean",
  "air",
  "day",
  "night",
  "thailand",
  "axis",
  "rust",
  "volcano",
  "iceCap",
  "asteroids",
  "redSpot",
  "stripes",
  "rings",
  "sideways",
  "wind",
  "heart",
  "tail",
  "here",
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
  orbit: 0,
  spin: 0,
};

/**
 * How far wide screens slide the subject right, unless a key says otherwise: in step with how far the camera stands
 * back, so a close view of Mercury slides it as far across the screen as a wide view of the whole Solar System.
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

/** Where Nova hovers beside a body of radius `r` at `p`: a little sunward, above, and towards the reader. */
const beside = (p: V3, r: number): V3 => [
  p[0] - r * 1.35 - 0.3,
  p[1] + r * 0.85 + 0.15,
  p[2] + r * 0.55 + 0.2,
];
/** Nova's size next to a body of radius `r`. */
const sizeBy = (r: number) => Math.min(1.5, Math.max(0.5, r * 0.9));

/** The close view of each planet: from a little sunward, so most of what the reader sees is in daylight. */
const CLOSE: Record<Planet, { dist: number; yaw: number; pitch: number }> = {
  mercury: { dist: 3.3, yaw: -8, pitch: 10 },
  venus: { dist: 4.6, yaw: -32, pitch: 10 },
  earth: { dist: 5.2, yaw: -36, pitch: 14 },
  mars: { dist: 3.8, yaw: -32, pitch: 14 },
  jupiter: { dist: 10, yaw: -6, pitch: 8 },
  saturn: { dist: 10.5, yaw: -26, pitch: 22 },
  uranus: { dist: 6.6, yaw: -30, pitch: 10 },
  neptune: { dist: 6.4, yaw: -30, pitch: 10 },
};
const close = (p: Planet) =>
  view(HOME[p], CLOSE[p].dist, CLOSE[p].yaw, CLOSE[p].pitch);
const near = (p: Planet) => ({
  guide: beside(HOME[p], BODY[p].r),
  guideSize: sizeBy(BODY[p].r),
});

const WIDE = view([15, 0, 0.5], 46, 0, 34);
const mid = (a: V3, b: V3): V3 => [
  (a[0] + b[0]) / 2,
  (a[1] + b[1]) / 2,
  (a[2] + b[2]) / 2,
];

export const KEYS = {
  hero: key({
    ...WIDE,
    idle: 1,
    guide: beside(HOME.earth, 1.4),
    guideSize: 1.8,
    lab: ["nova"],
  }),
  family: key({
    ...view([14, 0, 0], 42, -6, 42),
    orbit: 1,
    guide: [9.6, 3.4, 6.4],
    guideSize: 1.8,
    lab: ["sun", "orbit", "earth", "jupiter", "saturn"],
  }),
  sun: key({
    ...view([0, 0, 0], 14, -18, 12),
    guide: [3.9, 1.9, 4.1],
    guideSize: 1,
    lab: ["star", "light"],
  }),
  mercury: key({
    ...close("mercury"),
    ...near("mercury"),
    lab: ["hotSide", "coldSide", "craters"],
  }),
  venus: key({ ...close("venus"), ...near("venus"), lab: ["venus", "clouds"] }),
  earth: key({
    ...close("earth"),
    ...near("earth"),
    lab: ["ocean", "air", "moon"],
  }),
  spin: key({
    ...view(HOME.earth, 3.6, 12, 16),
    guide: beside(HOME.earth, 0.75),
    guideSize: 0.55,
    spin: 1,
    lab: ["day", "night", "thailand", "axis"],
  }),
  mars: key({
    ...close("mars"),
    ...near("mars"),
    lab: ["rust", "volcano", "iceCap"],
  }),
  belt: key({
    ...view([13.6, 0, 1.2], 15, -22, 36),
    guide: beside(HOME.mars, 0.6),
    guideSize: 0.9,
    lab: ["asteroids", "mars", "jupiter"],
  }),
  jupiter: key({
    ...close("jupiter"),
    ...near("jupiter"),
    lab: ["redSpot", "stripes"],
  }),
  saturn: key({ ...close("saturn"), ...near("saturn"), lab: ["rings"] }),
  ice: key({
    ...view(mid(HOME.uranus, HOME.neptune), 19, -40, 36),
    guide: beside(HOME.uranus, 1.1),
    guideSize: 1.1,
    lab: ["uranus", "neptune", "sideways", "wind"],
  }),
  pluto: key({
    ...view(mid(PLUTO_HOME, COMET), 10.5, -12, 16),
    guide: beside(PLUTO_HOME, 1.2),
    guideSize: 1,
    lab: ["pluto", "comet", "tail"],
  }),
  // the trip starts on the wide view; aimPlay() moves it to the planet the reader picks
  play: key({
    pos: [...WIDE.pos],
    look: [...WIDE.look],
    shift: 9,
    guide: beside(HOME.earth, 1.4),
    guideSize: 1.8,
    lab: ["here"],
  }),
  quiz: key({
    ...view([14, 0, 0], 52, 24, 30),
    focus: [14, 0, 0],
    shift: 10,
    idle: 1,
    guide: beside(HOME.earth, 1.4),
    guideSize: 1.8,
  }),
  finale: key({
    ...WIDE,
    idle: 1,
    orbit: 1,
    guide: beside(HOME.earth, 1.4),
    guideSize: 1.8,
    happy: 1,
    lab: ["nova"],
  }),
} satisfies Record<string, Key>;

export type KeyName = keyof typeof KEYS;

/** Aims the trip's view at the planet the reader picked: the stage eases over to it. */
export function aimPlay(p: Planet) {
  const v = close(p);
  const k = KEYS.play;
  k.pos.splice(0, 3, ...v.pos);
  k.look.splice(0, 3, ...v.look);
  k.focus.splice(0, 3, ...v.look);
  k.guide.splice(0, 3, ...beside(HOME[p], BODY[p].r));
  k.guideSize = sizeBy(BODY[p].r);
  k.shift = SHIFT_PER_METRE * CLOSE[p].dist;
}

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
