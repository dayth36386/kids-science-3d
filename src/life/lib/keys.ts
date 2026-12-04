import { LEAF, LILY, NEST, TREE, type V3 } from "./garden";

/** Everything the 3D stage shows at one moment of the story. Scrolling blends from one key to the next. */
export type Key = {
  /** camera position and the point it looks at */
  pos: V3;
  look: V3;
  /** what to centre on tall phone screens, where nothing sits beside the subject (defaults to `look`) */
  focus: V3;
  fov: number;
  /** pans the camera so the subject sits right of the text on wide screens (scene units) */
  shift: number;
  /** how far each animal has grown: 0 egg, 1, 2, 3 the four stages, back to 0 at 4 */
  gC: number;
  gB: number;
  gF: number;
  /** 1 = the animal goes round its whole cycle by itself */
  loopC: number;
  loopB: number;
  loopF: number;
  /** the egg's front half lifted away to show the chick growing inside */
  cut: number;
  /** the mother hen: 1 sitting on the nest, 0 standing beside it */
  sit: number;
  /** the grown butterfly: 0 resting on its leaf, 1 flying round the flowers */
  fly: number;
  /** the other chicks and butterflies that bring the garden to life */
  extras: number;
  /** each animal's stage name, and the names of places */
  labC: number;
  labB: number;
  labF: number;
  lab: Record<PlaceId, number>;
  /** gentle drifting while the reader rests on a wide view */
  idle: number;
  /** 1 = the playground's slider drives the chosen animal */
  user: number;
};

/** Places named on the overview. */
export const PLACE_IDS = ["coop", "tree", "pond", "flowers"] as const;
export type PlaceId = (typeof PLACE_IDS)[number];

const NO_PLACES = Object.fromEntries(PLACE_IDS.map((id) => [id, 0])) as Record<
  PlaceId,
  number
>;

const BASE: Omit<Key, "pos" | "look" | "focus" | "lab" | "shift"> = {
  fov: 36,
  // on the wide views each animal's story waits at the start: an egg in the nest, on the leaf and in the pond
  gC: 0.05,
  gB: 0.3,
  gF: 0.3,
  loopC: 0,
  loopB: 0,
  loopF: 0,
  cut: 0,
  sit: 0,
  fly: 1,
  extras: 1,
  labC: 0,
  labB: 0,
  labF: 0,
  idle: 0,
  user: 0,
};

const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];

const key = (
  k: Partial<Omit<Key, "lab">> &
    Pick<Key, "pos" | "look"> & { lab?: PlaceId[] },
): Key => ({
  ...BASE,
  focus: k.look,
  // by default, slide the subject about a quarter of the view to the right
  shift:
    0.27 *
    Math.hypot(
      k.pos[0] - k.look[0],
      k.pos[1] - k.look[1],
      k.pos[2] - k.look[2],
    ),
  ...k,
  lab: {
    ...NO_PLACES,
    ...Object.fromEntries((k.lab ?? []).map((id) => [id, 1])),
  },
});

const WIDE = {
  pos: [-1.4, 6.6, 12.6] as V3,
  look: [0.3, 0.35, 0.2] as V3,
  focus: [0.1, 0.5, 0] as V3,
};

/** a close look at the nest, from a little right of the front */
const nest = (off: V3, at: V3 = [0, 0.14, 0]) => ({
  pos: add(NEST, off),
  look: add(NEST, at),
});
/** The butterfly's leaf is turned so its stalk points back at the tree (as the stage builds it). */
const TURN = Math.atan2(-(LEAF[2] - TREE[1]), LEAF[0] - TREE[0]);
/**
 * A close look at something on the leaf. `local` is where it is on the leaf itself (+x from stalk to tip, as the
 * butterfly's model is built); `off` is where the camera stands from it, in the garden's own directions.
 */
const leaf = (local: V3, off: V3) => {
  const [x, y, z] = local;
  const look = add(LEAF, [
    x * Math.cos(TURN) + z * Math.sin(TURN),
    y,
    -x * Math.sin(TURN) + z * Math.cos(TURN),
  ]);
  return { pos: add(look, off), look };
};
const lily = (off: V3, at: V3 = [0, 0, 0]) => ({
  pos: add(LILY, off),
  look: add(LILY, at),
});

export const KEYS = {
  hero: key({ ...WIDE, shift: 3.2, idle: 1 }),
  garden: key({
    ...WIDE,
    shift: 3.0,
    idle: 0.5,
    lab: ["coop", "tree", "pond", "flowers"],
  }),

  // the chicken
  cEgg: key({
    ...nest([1.0, 0.85, 2.3]),
    gC: 0.08,
    sit: 1,
    labC: 1,
  }),
  cInside: key({
    ...nest([0.18, 0.3, 0.78], [0, 0.09, 0]),
    fov: 32,
    gC: 0.7,
    cut: 1,
    sit: 0,
    labC: 0,
    extras: 0,
  }),
  cHatch: key({ ...nest([0.42, 0.42, 1.2], [0, 0.12, 0]), gC: 1.08, labC: 1 }),
  cChick: key({
    ...nest([0.95, 0.65, 1.95], [0.2, 0.15, 0.15]),
    gC: 1.55,
    labC: 1,
  }),
  cGrown: key({ ...nest([1.5, 1.0, 2.8], [0.3, 0.28, 0.3]), gC: 2.7, labC: 1 }),
  cLoop: key({
    ...nest([1.4, 1.05, 2.7], [0.2, 0.22, 0.2]),
    loopC: 1,
    labC: 1,
  }),

  // the butterfly
  bEgg: key({
    ...leaf([0.17, 0.02, 0.01], [0.2, 0.28, 0.58]),
    fov: 30,
    gB: 0.4,
    fly: 0,
    labB: 1,
  }),
  bLarva: key({
    ...leaf([0.13, 0.03, 0], [0.28, 0.33, 0.78]),
    fov: 32,
    gB: 1.6,
    fly: 0,
    labB: 1,
  }),
  bPupa: key({
    ...leaf([-0.24, -0.05, 0.01], [0.3, 0.2, 0.75]),
    fov: 32,
    gB: 2.5,
    fly: 0,
    labB: 1,
  }),
  bAdult: key({
    ...leaf([-0.14, 0.05, 0.05], [0.4, 0.28, 1.0]),
    gB: 3.3,
    fly: 0,
    labB: 1,
  }),
  bLoop: key({
    pos: [LEAF[0] + 1.3, LEAF[1] + 1.0, LEAF[2] + 3.3],
    look: [LEAF[0] + 0.55, LEAF[1] - 0.35, LEAF[2] + 0.8],
    loopB: 1,
    fly: 0,
    labB: 1,
  }),

  // the frog
  fEgg: key({
    ...lily([0.2, 0.55, 1.05], [-0.32, 0, -0.08]),
    fov: 32,
    gF: 0.45,
    labF: 1,
  }),
  fTadpole: key({
    ...lily([-0.6, 0.82, 0.8], [-0.44, -0.07, -0.02]),
    gF: 1.45,
    labF: 1,
  }),
  fLegs: key({
    ...lily([-0.56, 0.74, 0.78], [-0.42, -0.05, -0.02]),
    gF: 2.45,
    labF: 1,
  }),
  fAdult: key({
    ...lily([0.45, 0.5, 1.1], [0, 0.07, 0]),
    fov: 32,
    gF: 3.4,
    labF: 1,
  }),
  fLoop: key({
    ...lily([0.9, 1.1, 2.4], [-0.35, 0, -0.15]),
    loopF: 1,
    labF: 1,
  }),

  // all three together
  all: key({
    ...WIDE,
    shift: 3.0,
    loopC: 1,
    loopB: 1,
    loopF: 1,
    fly: 0,
    extras: 0.4,
    labC: 1,
    labB: 1,
    labF: 1,
  }),
  change: key({
    pos: [-1.0, 5.4, 10.4],
    look: [0.2, 0.4, 0.4],
    focus: [0.0, 0.55, 0.2],
    shift: 2.6,
    loopC: 1,
    loopB: 1,
    loopF: 1,
    fly: 0,
    extras: 0.4,
    labC: 1,
    labB: 1,
    labF: 1,
  }),

  // the playground: the camera goes to whichever animal is chosen
  playChicken: key({ ...nest([1.25, 0.95, 2.5], [0.25, 0.22, 0.2]), user: 1 }),
  playButterfly: key({
    ...leaf([0.02, 0.03, 0], [0.45, 0.42, 1.2]),
    user: 1,
    fly: 0,
  }),
  playFrog: key({ ...lily([0.4, 0.75, 1.45], [-0.2, 0, -0.05]), user: 1 }),

  order: key({
    ...WIDE,
    shift: 3.1,
    idle: 0.8,
    loopC: 1,
    loopB: 1,
    loopF: 1,
    fly: 0,
    extras: 0.5,
  }),
  quiz: key({
    pos: [-5.6, 5.8, 11.4],
    look: [0.2, 0.4, 0],
    focus: [0.2, 0.6, 0],
    shift: 3.2,
    idle: 0.8,
  }),
  finale: key({
    pos: [-2.4, 4.4, 10.8],
    look: [0.1, 0.5, 0],
    focus: [0.0, 0.7, 0],
    shift: 2.6,
    idle: 1,
  }),
} satisfies Record<string, Key>;

export type KeyName = keyof typeof KEYS;

const NUMERIC = Object.keys(BASE).concat("shift") as (
  keyof typeof BASE | "shift"
)[];
const VECTORS = ["pos", "look", "focus"] as const;

/** Blends key a towards key b by t (0..1) into `out`. */
export function mixKeys(a: Key, b: Key, t: number, out: Key) {
  for (const v of VECTORS)
    for (let i = 0; i < 3; i++) out[v][i] = a[v][i] + (b[v][i] - a[v][i]) * t;
  for (const f of NUMERIC) out[f] = a[f] + (b[f] - a[f]) * t;
  for (const id of PLACE_IDS)
    out.lab[id] = a.lab[id] + (b.lab[id] - a.lab[id]) * t;
  return out;
}

export const blankKey = (): Key => ({
  ...KEYS.hero,
  pos: [...KEYS.hero.pos],
  look: [...KEYS.hero.look],
  focus: [...KEYS.hero.focus],
  lab: { ...KEYS.hero.lab },
});
