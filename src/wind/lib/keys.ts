import {
  BALL,
  BALLOON,
  FOG,
  GARDEN,
  HOT,
  KITES,
  PINWHEEL,
  POST,
  WINDSOCK,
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
  /** where Kit hovers */
  guide: V3;
  /** how big Kit is: smaller in the close views of small things, or Kit would fill the screen */
  guideSize: number;
  /** Kit loops round for joy */
  happy: number;
  /**
   * The time of day, in hours. The story only ever moves it forward, on past midnight (29 is 5 the next morning), so
   * scrolling down always moves the day on: afternoon, sunset, night, dawn and morning.
   */
  hour: number;
  /** the season's monsoon: 1 from the southwest (off the sea), -1 from the northeast (off the land), 0 none */
  monsoon: number;
  /** 1 where the playground sets the time of day instead */
  free: number;
  /** how much each floating label shows */
  lab: Record<LabelId, number>;
};

/** Names that float next to things on the stage. */
export const LABEL_IDS = [
  "kit",
  "ball",
  "pinwheel",
  "windsock",
  "hotSand",
  "warmAir",
  "balloon",
  "rising",
  "coolIn",
  "wind",
  "landWarm",
  "seaCool",
  "seaBreeze",
  "kiteFly",
  "flag",
  "landCool",
  "seaWarm",
  "landBreeze",
  "boatOut",
  "sail",
  "dew",
  "fog",
  "monsoonSW",
  "rainCloud",
  "monsoonNE",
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
  hour: 12,
  monsoon: 0,
  free: 0,
};

/**
 * How far wide screens slide the subject right, unless a key says otherwise: in step with how far the camera stands
 * back, so a close view of the ball slides it as far across the screen as a wide view of the whole shore.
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

/** Where Kit hovers at each station: beside the thing, never in front of what the step is about. */
export const AT = {
  hero: [3.4, 2.3, 4.5] as V3,
  air: [BALL[0] - 0.95, BALL[1] + 0.95, BALL[2] + 0.35] as V3,
  wind: [5.2, 1.9, 4.8] as V3,
  heat: [HOT[0] - 1.1, HOT[1] + 1.1, HOT[2] + 0.7] as V3,
  rise: [BALLOON[0] - 2.6, 3.6, BALLOON[2] + 1.2] as V3,
  fill: [HOT[0] - 3.2, 1.9, HOT[2] + 1.6] as V3,
  breeze: [-2.4, 3.4, -5.5] as V3,
  kite: [KITES[0] - 1.2, 2.6, KITES[2] + 2.2] as V3,
  boats: [-12.5, 2.4, -19.5] as V3,
  dew: [GARDEN[0] - 0.55, GARDEN[1] + 0.8, GARDEN[2] + 0.45] as V3,
  fog: [FOG[0] - 4.2, 1.9, FOG[2] + 4.5] as V3,
  post: [POST[0] - 2.6, 2.9, POST[2] + 3.2] as V3,
  quiz: [2, 6, -4] as V3,
};

const SHORE: V3 = [0, 2.3, -13];

export const KEYS = {
  hero: key({
    ...view([1, 1.3, -6], 15, 14, 7),
    idle: 1,
    guide: AT.hero,
    hour: 15.5,
    lab: ["kit"],
  }),
  // air is all around
  air: key({
    ...view([BALL[0] - 0.35, BALL[1] + 0.4, BALL[2]], 3.1, 10, 14),
    guide: AT.air,
    guideSize: 0.55,
    hour: 11,
    lab: ["ball"],
  }),
  wind: key({
    ...view([(PINWHEEL[0] + WINDSOCK[0]) / 2, 1.15, 3.4], 4.4, 8, 8),
    guide: AT.wind,
    guideSize: 0.6,
    hour: 11.5,
    lab: ["pinwheel", "windsock"],
  }),
  // warm air rises
  heat: key({
    ...view([HOT[0], HOT[1] + 0.45, HOT[2]], 4, 14, 22),
    guide: AT.heat,
    guideSize: 0.6,
    hour: 12.5,
    lab: ["hotSand", "warmAir"],
  }),
  rise: key({
    ...view([BALLOON[0], 3.2, BALLOON[2]], 9.5, 12, 6),
    guide: AT.rise,
    guideSize: 0.8,
    hour: 13,
    lab: ["balloon", "rising"],
  }),
  fill: key({
    ...view([HOT[0] - 0.8, 0.9, HOT[2]], 7, 0, 12),
    guide: AT.fill,
    guideSize: 0.8,
    hour: 13.5,
    lab: ["coolIn", "wind"],
  }),
  // the sea breeze, by day
  seaBreeze: key({
    ...view(SHORE, 17, 0, 8),
    guide: AT.breeze,
    hour: 14,
    lab: ["landWarm", "seaCool", "seaBreeze"],
  }),
  kite: key({
    ...view([KITES[0] + 2.2, 2.1, KITES[2] - 0.4], 8.5, 4, 6),
    guide: AT.kite,
    guideSize: 0.85,
    hour: 15.5,
    lab: ["kiteFly", "flag"],
  }),
  // the land breeze, at night
  landBreeze: key({
    ...view(SHORE, 17, 0, 8),
    guide: AT.breeze,
    hour: 22,
    lab: ["landCool", "seaWarm", "landBreeze"],
  }),
  boats: key({
    ...view([-18, 1.4, -23.5], 13, 22, 8),
    guide: AT.boats,
    hour: 23,
    lab: ["boatOut", "sail"],
  }),
  // dew and fog at dawn
  dew: key({
    ...view([GARDEN[0], GARDEN[1] + 0.5, GARDEN[2]], 1.7, 10, 12),
    guide: AT.dew,
    guideSize: 0.45,
    hour: 30.2,
    lab: ["dew"],
  }),
  fog: key({
    ...view([FOG[0] - 1, 1.1, FOG[2] + 2], 11, 16, 8),
    guide: AT.fog,
    hour: 30.9,
    lab: ["fog"],
  }),
  // winds of the seasons
  southwest: key({
    ...view([POST[0] - 2.5, 3, POST[2]], 12.5, -6, 6),
    guide: AT.post,
    hour: 33,
    monsoon: 1,
    lab: ["monsoonSW", "rainCloud"],
  }),
  northeast: key({
    ...view([POST[0] - 2.5, 3, POST[2]], 12.5, 6, 6),
    guide: AT.post,
    hour: 35,
    monsoon: -1,
    lab: ["monsoonNE"],
  }),
  play: key({
    ...view(SHORE, 17, 0, 8),
    shift: 2.6,
    guide: AT.breeze,
    hour: 36,
    free: 1,
  }),
  quiz: key({
    ...view([2, 0, -18], 46, 28, 26),
    focus: [2, 0, -16],
    shift: 7,
    idle: 1,
    guide: AT.quiz,
    hour: 38,
  }),
  finale: key({
    ...view([1, 1.3, -6], 15, 4, 7),
    idle: 1,
    guide: AT.hero,
    happy: 1,
    hour: 41.5,
    lab: ["kit"],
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
