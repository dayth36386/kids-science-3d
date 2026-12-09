import type { Phase } from "./content";
import {
  BRANCH,
  EYE,
  groundY,
  MODEL,
  SCOPE,
  skyDir,
  TABLE,
  type V3,
} from "./room";

/** Everything the 3D stage shows at one moment of the story. Scrolling blends from one key to the next. */
export type Key = {
  /** camera position and the point it looks at */
  pos: V3;
  look: V3;
  /** what to look at instead on upright screens, where nothing sits beside the subject (defaults to `look`) */
  focus: V3;
  fov: number;
  /** on wide screens, how far right of the middle the subject sits, as a share of the screen's width */
  shift: number;
  /** gentle drifting while the reader rests on the opening and closing views */
  idle: number;
  /** where Huk flies to, and how big Huk is (bigger in the sky views, so Huk can still be seen) */
  guide: V3;
  guideSize: number;
  /** Huk bobs and flaps for joy */
  happy: number;
  /** daylight left in the sky (0 full night, 1 the sky still bright enough to hide all but the brightest stars) */
  dusk: number;
  /** the glow low on the horizon after sunset or before sunrise, and its compass bearing (degrees) */
  glow: number;
  glowAz: number;
  /** the time by the stars (local sidereal time, hours), and how fast the sky turns (hours a second) */
  lst: number;
  spin: number;
  /** the circles the stars draw round the Pole Star, the Milky Way, shooting stars, and how much the stars twinkle */
  trails: number;
  milky: number;
  meteors: number;
  twinkle: number;
  /** each constellation's lines */
  lineOrion: number;
  lineBelt: number;
  lineChicks: number;
  lineDipper: number;
  linePointer: number;
  lineScorpius: number;
  /** the Moon in the sky: how much it shows, its place (compass bearing, height), and the turn of its lit side */
  moonShow: number;
  moonAz: number;
  moonAlt: number;
  moonTilt: number;
  /** the moment of the month (0 new moon, 0.5 full moon, 1 new again); with `cycle` it runs on round to `phaseTo` */
  phase: number;
  phaseTo: number;
  cycle: number;
  /** the model on the table: light streaming from the lamp, the ring of eight moons, the Moon going round */
  rays: number;
  ring: number;
  orbit: number;
  /** krathong floating on the river */
  krathong: number;
  /** how much each floating label shows */
  lab: Record<LabelId, number>;
};

/** Names that float next to things on the stage. */
export const LABEL_IDS = [
  "huk",
  "moon",
  "lamp",
  "globe",
  "ball",
  "sunlight",
  "lit",
  "newMoon",
  "firstQ",
  "fullMoon",
  "lastQ",
  "waxing",
  "waning",
  "west",
  "east",
  "north",
  "south",
  "afterglow",
  "firstStar",
  "sirius",
  "turtle",
  "belt",
  "chicks",
  "dipper",
  "polaris",
  "scorpion",
  "milky",
  "meteor",
  "krathong",
  "here",
] as const;
export type LabelId = (typeof LABEL_IDS)[number];

const NO_LABELS = Object.fromEntries(LABEL_IDS.map((id) => [id, 0])) as Record<
  LabelId,
  number
>;

const BASE: Omit<Key, "pos" | "look" | "focus" | "guide" | "lab"> = {
  fov: 50,
  shift: 0.17,
  idle: 0,
  guideSize: 1,
  happy: 0,
  dusk: 0,
  glow: 0.25,
  glowAz: 285,
  lst: 3,
  spin: 0,
  trails: 0,
  milky: 0.45,
  meteors: 0,
  twinkle: 0.35,
  lineOrion: 0,
  lineBelt: 0,
  lineChicks: 0,
  lineDipper: 0,
  linePointer: 0,
  lineScorpius: 0,
  moonShow: 0,
  moonAz: 250,
  moonAlt: 25,
  moonTilt: 55,
  phase: 0.15,
  phaseTo: 0.15,
  cycle: 0,
  rays: 0,
  ring: 0,
  orbit: 0,
  krathong: 0,
};

const add = (a: V3, b: V3, k = 1): V3 => [
  a[0] + b[0] * k,
  a[1] + b[1] * k,
  a[2] + b[2] * k,
];

/** Standing at the top of the hill, looking at the sky `az` degrees round from north and `alt` degrees up. */
function sky(az: number, alt: number, fov: number) {
  return { pos: [...EYE] as V3, look: add(EYE, skyDir(az, alt), 30), fov };
}
/** Huk flying just in front of the reader, a little below and to one side of where the reader looks. */
const owlBy = (az: number, alt: number, side = 1): V3 =>
  add(EYE, skyDir(az - 20 * side, alt - 15), 3.4);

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
  ...k,
  lab: {
    ...NO_LABELS,
    ...Object.fromEntries((k.lab ?? []).map((id) => [id, 1])),
  },
});

/** Huk perched on the table's edge, watching the model. */
const BY_MODEL: V3 = [TABLE[0] + 0.62, TABLE[1] + 0.78, TABLE[2] + 0.3];
const MODEL_MID: V3 = [
  (MODEL.lamp[0] + MODEL.earth[0]) / 2 + 0.08,
  MODEL.earth[1],
  MODEL.earth[2],
];

/** Part way down the slope towards the river, to watch the krathong on the night of the full moon. */
const FESTIVAL: V3 = [17, groundY(17, 4) + 1.7, 4];

/** The opening view: from down the slope, the tree, the table and the mat, with the sky over the hill. */
const WIDE = { pos: [6.2, 2.2, 8.4] as V3, look: [-1.2, 3.6, -3] as V3 };

/** Where the Moon is, how much daylight is left, and which way the glow is, for each night in the playground. */
const TONIGHT: Record<
  Phase,
  Pick<
    Key,
    | "phase"
    | "moonAz"
    | "moonAlt"
    | "moonTilt"
    | "dusk"
    | "glow"
    | "glowAz"
    | "moonShow"
  >
> = {
  new: {
    phase: 0.0,
    moonAz: 262,
    moonAlt: 6,
    moonTilt: 60,
    dusk: 0.45,
    glow: 1,
    glowAz: 260,
    moonShow: 1,
  },
  crescent: {
    phase: 0.12,
    moonAz: 255,
    moonAlt: 24,
    moonTilt: 58,
    dusk: 0.25,
    glow: 0.8,
    glowAz: 265,
    moonShow: 1,
  },
  first: {
    phase: 0.25,
    moonAz: 180,
    moonAlt: 62,
    moonTilt: 30,
    dusk: 0.15,
    glow: 0.55,
    glowAz: 265,
    moonShow: 1,
  },
  gibbous: {
    phase: 0.36,
    moonAz: 125,
    moonAlt: 42,
    moonTilt: 25,
    dusk: 0.1,
    glow: 0.4,
    glowAz: 265,
    moonShow: 1,
  },
  full: {
    phase: 0.5,
    moonAz: 95,
    moonAlt: 22,
    moonTilt: 0,
    dusk: 0,
    glow: 0.15,
    glowAz: 265,
    moonShow: 1,
  },
  waningGibbous: {
    phase: 0.64,
    moonAz: 105,
    moonAlt: 30,
    moonTilt: -25,
    dusk: 0,
    glow: 0,
    glowAz: 95,
    moonShow: 1,
  },
  last: {
    phase: 0.75,
    moonAz: 175,
    moonAlt: 64,
    moonTilt: -30,
    dusk: 0.15,
    glow: 0.55,
    glowAz: 95,
    moonShow: 1,
  },
  waningCrescent: {
    phase: 0.88,
    moonAz: 105,
    moonAlt: 22,
    moonTilt: -58,
    dusk: 0.25,
    glow: 0.85,
    glowAz: 95,
    moonShow: 1,
  },
};

export const KEYS = {
  hero: key({
    ...WIDE,
    fov: 50,
    idle: 1,
    guide: BRANCH,
    moonShow: 1,
    moonAz: 318,
    moonAlt: 17,
    phase: 0.2,
    moonTilt: 50,
    lab: ["huk"],
  }),
  dusk: key({
    ...sky(268, 18, 58),
    guide: owlBy(268, 18),
    dusk: 0.62,
    glow: 1,
    glowAz: 275,
    lst: 0.2,
    milky: 0,
    lab: ["afterglow", "firstStar", "west"],
  }),
  stars: key({
    ...sky(140, 40, 62),
    guide: owlBy(140, 40),
    lst: 5.2,
    twinkle: 1,
    glow: 0,
    lab: ["sirius"],
  }),
  mirror: key({
    ...view(MODEL_MID, 1.25, 8, 24),
    fov: 40,
    guide: BY_MODEL,
    guideSize: 0.5,
    phase: 0.25,
    phaseTo: 0.25,
    rays: 1,
    lab: ["lamp", "ball", "globe", "sunlight"],
  }),
  half: key({
    ...view(
      [MODEL.earth[0] - 0.12, MODEL.earth[1], MODEL.earth[2]],
      1.5,
      0,
      68,
    ),
    fov: 40,
    guide: BY_MODEL,
    guideSize: 0.5,
    phase: 0.25,
    phaseTo: 0.25,
    ring: 1,
    lab: ["lamp", "lit", "newMoon", "firstQ", "fullMoon", "lastQ"],
  }),
  waxing: key({
    ...sky(248, 24, 52),
    guide: owlBy(248, 24),
    dusk: 0.2,
    glow: 0.8,
    glowAz: 278,
    lst: 1,
    moonShow: 1,
    moonAz: 246,
    moonAlt: 26,
    moonTilt: 55,
    phase: 0.04,
    phaseTo: 0.5,
    cycle: 1,
    lab: ["waxing", "west"],
  }),
  waning: key({
    ...sky(102, 24, 52),
    guide: owlBy(102, 24, -1),
    dusk: 0.2,
    glow: 0.8,
    glowAz: 96,
    lst: 9,
    moonShow: 1,
    moonAz: 104,
    moonAlt: 26,
    moonTilt: -55,
    phase: 0.5,
    phaseTo: 0.96,
    cycle: 1,
    lab: ["waning", "east"],
  }),
  month: key({
    ...view(
      [MODEL.earth[0] - 0.12, MODEL.earth[1], MODEL.earth[2]],
      1.45,
      -14,
      58,
    ),
    fov: 40,
    guide: BY_MODEL,
    guideSize: 0.5,
    ring: 0.3,
    orbit: 1,
    lab: ["globe", "newMoon", "firstQ", "fullMoon", "lastQ"],
  }),
  festival: key({
    pos: FESTIVAL,
    look: add(FESTIVAL, skyDir(84, -7), 30),
    fov: 58,
    guide: add(FESTIVAL, skyDir(64, -12), 3.2),
    lst: 4,
    moonShow: 1,
    moonAz: 78,
    moonAlt: 14,
    moonTilt: 0,
    phase: 0.5,
    phaseTo: 0.5,
    krathong: 1,
    glow: 0.3,
    glowAz: 270,
    lab: ["moon", "krathong", "east"],
  }),
  orion: key({
    ...sky(88, 42, 64),
    guide: owlBy(88, 42),
    lst: 2.6,
    lineOrion: 1,
    lineBelt: 1,
    lineChicks: 1,
    lab: ["turtle", "belt", "chicks"],
  }),
  north: key({
    ...sky(0, 30, 66),
    guide: owlBy(0, 30, -1),
    lst: 12,
    lineDipper: 1,
    linePointer: 1,
    lab: ["dipper", "polaris", "north"],
  }),
  trails: key({
    ...sky(0, 22, 72),
    guide: owlBy(0, 22, -1),
    lst: 12,
    spin: 1.1,
    trails: 1,
    lab: ["polaris", "north"],
  }),
  milky: key({
    ...sky(172, 30, 72),
    guide: owlBy(172, 30),
    lst: 17.6,
    milky: 1,
    meteors: 1,
    lineScorpius: 0.7,
    lab: ["milky", "scorpion", "meteor", "south"],
  }),
  // tonight's moon starts on the crescent; aimPlay() moves it to the night the reader picks
  play: key({
    ...sky(255, 24, 50),
    guide: owlBy(255, 24),
    lst: 1,
    ...TONIGHT.crescent,
    phaseTo: TONIGHT.crescent.phase,
    lab: ["here"],
  }),
  quiz: key({
    ...view([-0.5, 3.4, -2], 11, 52, 10),
    idle: 1,
    guide: BRANCH,
    moonShow: 1,
    moonAz: 300,
    moonAlt: 30,
    phase: 0.2,
    phaseTo: 0.2,
  }),
  finale: key({
    ...WIDE,
    idle: 1,
    guide: [SCOPE[0] + 0.1, SCOPE[1] + 1.25, SCOPE[2]],
    happy: 1,
    meteors: 0.6,
    moonShow: 1,
    moonAz: 300,
    moonAlt: 30,
    phase: 0.2,
    phaseTo: 0.2,
    lab: ["huk"],
  }),
} satisfies Record<string, Key>;

export type KeyName = keyof typeof KEYS;

/** Aims tonight's view at the Moon on the night the reader picked: the stage eases over to it. */
export function aimPlay(p: Phase) {
  const t = TONIGHT[p];
  const k = KEYS.play;
  Object.assign(k, t);
  k.phaseTo = t.phase;
  // the new moon can't be seen, so look at where it hides, low in the sunset
  const az = t.moonAz;
  const alt = Math.min(48, Math.max(14, t.moonAlt));
  const v = sky(az, alt, 50);
  k.look.splice(0, 3, ...v.look);
  k.focus.splice(0, 3, ...v.look);
  k.guide.splice(0, 3, ...owlBy(az, alt, az < 180 ? -1 : 1));
  k.lst = az < 180 ? 8 : 1;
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
