import { ANIMAL, DISH, LEVELS, PLANT, SCOPE, SHAPES, type V3 } from "./lab";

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
  /** where Meeba floats, how big she is, and her joy */
  meeba: V3;
  meebaSize: number;
  happy: number;
  /** the microscope's lamp on and its view of the onion cells glowing in the eyepiece */
  lens: number;
  /** the amoebas and paramecia swimming in the dish */
  swim: number;
  /** the animal cell turning slowly on its stand */
  spin: number;
  /** the plant cell's vacuole swelling with water */
  swell: number;
  /** the chloroplasts glowing with light */
  sun: number;
  /** the row from a cell to a plant building up, one level after another */
  build: number;
  /** the playground: the picked part lights up on the cells that have it */
  probe: number;
  /** how much each floating label shows */
  lab: Record<LabelId, number>;
};

/** Names that float next to things on the stage. */
export const LABEL_IDS = [
  "meeba",
  "eyepiece",
  "objective",
  "slide",
  "amoeba",
  "paramecium",
  "aCell",
  "aMembrane",
  "aCyto",
  "aNucleus",
  "aMito",
  "aVacuole",
  "pCell",
  "pWall",
  "pMembrane",
  "pCyto",
  "pNucleus",
  "pMito",
  "pVacuole",
  "pChloro",
  "rbc",
  "nerve",
  "muscle",
  "lvCell",
  "lvTissue",
  "lvOrgan",
  "lvPlant",
] as const;
export type LabelId = (typeof LABEL_IDS)[number];

const NO_LABELS = Object.fromEntries(LABEL_IDS.map((id) => [id, 0])) as Record<
  LabelId,
  number
>;

const BASE: Omit<Key, "pos" | "look" | "focus" | "meeba" | "lab"> = {
  fov: 34,
  shift: 1,
  idle: 0,
  meebaSize: 1,
  happy: 0,
  lens: 0,
  swim: 0,
  spin: 0,
  swell: 0,
  sun: 0,
  build: 0,
  probe: 0,
};

/** How far wide screens slide the subject right: in step with how far the camera stands back. */
const SHIFT_PER_METRE = 0.22;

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
    Pick<Key, "pos" | "look" | "meeba"> & { lab?: LabelId[] },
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

const WIDE = view([9.2, 1.4, -0.2], 15, -4, 13);
const WIDE_FOCUS: V3 = [8.2, 1.4, -0.2];
const BOTH = view([(ANIMAL[0] + PLANT[0]) / 2, 1.55, 0], 12.5, -2, 15);

export const KEYS = {
  hero: key({
    ...WIDE,
    focus: WIDE_FOCUS,
    shift: 3.2,
    idle: 1,
    meeba: [3.2, 2.5, 1.6],
    meebaSize: 1.5,
    spin: 1,
    lab: ["meeba"],
  }),
  // too small to see
  lens: key({
    ...view([SCOPE[0] + 0.2, SCOPE[1] + 0.5, SCOPE[2]], 2.6, 28, 14),
    meeba: [SCOPE[0] - 0.35, SCOPE[1] + 1.15, SCOPE[2] + 0.55],
    meebaSize: 0.6,
    lens: 1,
    lab: ["eyepiece", "objective", "slide"],
  }),
  many: key({
    ...view([DISH[0], DISH[1] + 0.05, DISH[2]], 1.45, 0, 55),
    meeba: [DISH[0] + 0.7, DISH[1] + 0.5, DISH[2] + 0.35],
    meebaSize: 0.5,
    swim: 1,
    lab: ["amoeba", "paramecium"],
  }),
  // inside an animal cell
  skin: key({
    ...view([ANIMAL[0], ANIMAL[1] + 1.05, ANIMAL[2] + 0.15], 5.3, 0, 36),
    meeba: [ANIMAL[0] + 1.8, ANIMAL[1] + 1.9, ANIMAL[2] + 0.6],
    meebaSize: 0.8,
    lab: ["aMembrane", "aCyto"],
  }),
  nucleus: key({
    ...view([ANIMAL[0], ANIMAL[1] + 1.2, ANIMAL[2]], 2.9, 0, 42),
    meeba: [ANIMAL[0] + 1.5, ANIMAL[1] + 1.9, ANIMAL[2] + 0.4],
    meebaSize: 0.65,
    lab: ["aNucleus"],
  }),
  // who does what
  mito: key({
    ...view(
      [ANIMAL[0] - 0.45, ANIMAL[1] + 1.05, ANIMAL[2] + 0.35],
      2.5,
      -10,
      40,
    ),
    meeba: [ANIMAL[0] + 1.1, ANIMAL[1] + 1.8, ANIMAL[2] + 0.5],
    meebaSize: 0.6,
    lab: ["aMito"],
  }),
  vacuole: key({
    ...view([PLANT[0], PLANT[1], PLANT[2]], 4.2, -8, 20),
    meeba: [PLANT[0] + 1.7, PLANT[1] + 0.9, PLANT[2] + 0.6],
    meebaSize: 0.75,
    swell: 1,
    lab: ["pVacuole"],
  }),
  // what plant cells add
  wall: key({
    ...view([PLANT[0], PLANT[1], PLANT[2]], 4.4, 10, 16),
    meeba: [PLANT[0] + 1.7, PLANT[1] + 0.9, PLANT[2] + 0.6],
    meebaSize: 0.75,
    lab: ["pWall", "pMembrane"],
  }),
  chloro: key({
    ...view([PLANT[0] - 0.2, PLANT[1], PLANT[2]], 3.4, -6, 24),
    meeba: [PLANT[0] + 1.5, PLANT[1] + 0.9, PLANT[2] + 0.6],
    meebaSize: 0.7,
    sun: 1,
    lab: ["pChloro", "pNucleus"],
  }),
  // cells work as a team
  shapes: key({
    ...view([SHAPES[0], SHAPES[1] + 0.4, SHAPES[2]], 4.6, 0, 18),
    shift: 0.95,
    meeba: [SHAPES[0] + 1.7, SHAPES[1] + 1.3, SHAPES[2] + 0.5],
    meebaSize: 0.7,
    lab: ["rbc", "nerve", "muscle"],
  }),
  levels: key({
    ...view([LEVELS[0] + 0.05, LEVELS[1] + 0.45, LEVELS[2]], 6, 0, 16),
    shift: 1.2,
    meeba: [LEVELS[0] + 2.3, LEVELS[1] + 1.5, LEVELS[2] + 0.5],
    meebaSize: 0.8,
    build: 1,
    lab: ["lvCell", "lvTissue", "lvOrgan", "lvPlant"],
  }),
  play: key({
    ...BOTH,
    shift: 2.7,
    meeba: [(ANIMAL[0] + PLANT[0]) / 2, 2.9, 0.9],
    meebaSize: 0.7,
    probe: 1,
    // every part's name is ready here; the stage shows only the one picked, once it has been shown
    lab: [
      "aCell",
      "pCell",
      "aMembrane",
      "aCyto",
      "aNucleus",
      "aMito",
      "aVacuole",
      "pWall",
      "pMembrane",
      "pCyto",
      "pNucleus",
      "pMito",
      "pVacuole",
      "pChloro",
    ],
  }),
  quiz: key({
    ...WIDE,
    focus: WIDE_FOCUS,
    shift: 3.2,
    idle: 1,
    meeba: [3.2, 2.5, 1.6],
    meebaSize: 1.5,
    spin: 1,
  }),
  finale: key({
    ...WIDE,
    focus: WIDE_FOCUS,
    shift: 3.2,
    idle: 1,
    meeba: [3.2, 2.5, 1.6],
    meebaSize: 1.5,
    happy: 1,
    spin: 1,
    lab: ["meeba"],
  }),
} satisfies Record<string, Key>;

export type KeyName = keyof typeof KEYS;

const NUMERIC = Object.keys(BASE) as (keyof typeof BASE)[];
const VECTORS = ["pos", "look", "focus", "meeba"] as const;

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
  meeba: [...KEYS.hero.meeba],
  lab: { ...KEYS.hero.lab },
});
