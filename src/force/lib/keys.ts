import {
  add,
  BALL_R,
  CART_REST,
  CARS,
  CLAY,
  CLIPS,
  CRATE,
  HEAVY,
  HEAVY_S,
  LANE_X0,
  SCALE,
  TOWER,
  TOWER_H,
  TUG,
  TURN_ROW,
  WHEEL_ROW,
  type V3,
} from "./yard";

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
  /** where Rolly waits for this step to begin, and how much of Rolly shows */
  rolly: V3;
  shown: number;
  /** Rolly bounces for joy */
  happy: number;
  /** the four crates on the friction lanes are out (the playground has its own) */
  crates: number;
  /** how much each floating label shows */
  lab: Record<LabelId, number>;
  /** 1 = the playground drives the friction lanes */
  user: number;
};

/** Names that float next to things on the stage. */
export const LABEL_IDS = [
  "rolly",
  "push",
  "pull",
  "wall",
  "clay",
  "gravity",
  "scale",
  "friction",
  "ice",
  "wood",
  "grass",
  "sand",
  "wheels",
  "magnet",
  "clips",
  "north",
  "south",
  "zero",
  "net",
] as const;
export type LabelId = (typeof LABEL_IDS)[number];

const NO_LABELS = Object.fromEntries(LABEL_IDS.map((id) => [id, 0])) as Record<
  LabelId,
  number
>;

const BASE: Omit<Key, "pos" | "look" | "focus" | "rolly" | "lab"> = {
  fov: 34,
  shift: 1,
  idle: 0,
  shown: 1,
  happy: 0,
  crates: 1,
  user: 0,
};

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
    Pick<Key, "pos" | "look" | "rolly"> & { lab?: LabelId[] },
): Key => ({
  ...BASE,
  focus: k.look,
  ...k,
  lab: {
    ...NO_LABELS,
    ...Object.fromEntries((k.lab ?? []).map((id) => [id, 1])),
  },
});

/** Where Rolly waits at each station before its part of the story starts. */
export const AT = {
  hero: [-0.7, 0, 1.55] as V3,
  cart: add(CART_REST, [-0.72, 0, 0]),
  turn: [-1.55, 0, TURN_ROW] as V3,
  clay: add(CLAY, [0.62, 0, 0]),
  edge: add(TOWER, [-0.22, TOWER_H, 0.05]),
  chute: add(TOWER, [0.22, TOWER_H, 0]),
  /** the basket of the spring scale, before anything is in it */
  basket: add(SCALE, [0, 0.9, 0]),
  bar: [LANE_X0 - CRATE / 2 - 0.12 - BALL_R - 0.08, 0, 0] as V3,
  pair: [LANE_X0 - CRATE / 2 - BALL_R - 0.13, 0, WHEEL_ROW] as V3,
  clips: add(CLIPS, [0.62, 0, -0.32]),
  cars: add(CARS, [0, 0, -0.5]),
  referee: add(TUG, [0.55, 0, 0.95]),
  rope: add(TUG, [2.12, 0, -0.32]),
  heavy: add(HEAVY, [-HEAVY_S / 2 - BALL_R - 0.12, 0, 0.27]),
  /** on top of the playground's crate, at the start of the wooden lane */
  play: [LANE_X0, CRATE, -0.35] as V3,
};

export const KEYS = {
  hero: key({
    ...view([-0.9, 0.55, 0.5], 7.6, -6, 14),
    focus: [-0.8, 0.45, 1.1],
    shift: 2.4,
    idle: 1,
    rolly: AT.hero,
    lab: ["rolly"],
  }),
  // pushes and pulls
  push: key({
    ...view(add(CART_REST, [0.35, 0.3, 0.15]), 4.8, -4, 22),
    focus: add(CART_REST, [0.35, 0.25, 0.25]),
    rolly: AT.cart,
    lab: ["push"],
  }),
  // the pull ends with Rolly well left of where the push began, so this view looks further left and from further back
  pull: key({
    ...view(add(CART_REST, [0, 0.3, 0.15]), 5.3, 8, 22),
    focus: add(CART_REST, [0, 0.25, 0.25]),
    rolly: AT.cart,
    lab: ["push", "pull"],
  }),
  turn: key({
    ...view([-0.15, 0.3, TURN_ROW], 5.9, -10, 24),
    rolly: AT.turn,
    lab: ["wall"],
  }),
  shape: key({
    ...view(add(CLAY, [0.35, 0.3, 0]), 3.0, 10, 20),
    rolly: AT.clay,
    lab: ["clay"],
  }),
  // gravity
  fall: key({
    ...view(add(TOWER, [-0.5, 0.85, 0.1]), 4.9, -14, 10),
    focus: add(TOWER, [-0.5, 0.8, 0.2]),
    rolly: AT.edge,
    lab: ["gravity"],
  }),
  // from the top of the tower to where Rolly stops on the floor, seen from that end so the tower sits further in
  slide: key({
    ...view([-7.0, 0.75, -0.2], 6.4, 22, 14),
    rolly: AT.chute,
    lab: ["gravity"],
  }),
  weigh: key({
    ...view(add(SCALE, [0, 1.3, 0]), 4.6, -8, 8),
    rolly: AT.basket,
    lab: ["scale", "gravity"],
  }),
  heavier: key({
    ...view(add(SCALE, [0, 1.25, 0]), 4.6, 6, 8),
    rolly: AT.basket,
    lab: ["scale", "gravity"],
  }),
  // friction
  race: key({
    // from Rolly behind the bar to where the ice crate stops, the far end of the lanes turned a little away
    ...view([LANE_X0 + 0.8, 0.2, 0.1], 8.4, -14, 36),
    // upright screens: Rolly behind the bar at the start, and the ice crate's stop near the far end
    focus: [LANE_X0 + 1.7, 0.2, 0.2],
    rolly: AT.bar,
    lab: ["ice", "wood", "grass", "sand", "friction"],
  }),
  wheels: key({
    ...view([LANE_X0 + 0.85, 0.25, WHEEL_ROW], 6.4, -4, 30),
    rolly: AT.pair,
    lab: ["wheels", "friction"],
  }),
  // magnets
  reach: key({
    ...view(add(CLIPS, [0.1, 0.25, 0]), 2.7, -8, 26),
    rolly: AT.clips,
    lab: ["magnet", "clips"],
  }),
  poles: key({
    ...view(add(CARS, [0, 0.2, 0]), 3.6, 8, 26),
    rolly: AT.cars,
    lab: ["north", "south"],
  }),
  // several forces
  balanced: key({
    ...view(add(TUG, [0, 0.45, 0.2]), 5.4, 0, 16),
    rolly: AT.referee,
    lab: ["zero"],
  }),
  unbalanced: key({
    ...view(add(TUG, [0.75, 0.45, 0.2]), 6.0, 4, 16),
    rolly: AT.rope,
    lab: ["net"],
  }),
  team: key({
    ...view(add(HEAVY, [0.2, 0.35, 0]), 4.6, -12, 32),
    rolly: AT.heavy,
    lab: ["push"],
  }),
  play: key({
    // far enough back for the whole lane, from the friend behind the crate to the mat at the end
    ...view([LANE_X0 + 2.2, 0.2, 0.1], 8.8, -10, 32),
    focus: [LANE_X0 + 2.3, 0.2, 0.2],
    shift: 1.6,
    rolly: AT.play,
    crates: 0,
    user: 1,
  }),
  quiz: key({
    ...view([3.0, 0.7, -0.2], 17, 8, 20),
    focus: [2.0, 0.6, 0.2],
    shift: 2.8,
    idle: 1,
    rolly: AT.hero,
  }),
  finale: key({
    ...view([-0.9, 0.5, 0.6], 6.8, 10, 18),
    focus: [-0.8, 0.45, 1.2],
    shift: 2.4,
    idle: 1,
    rolly: AT.hero,
    happy: 1,
    lab: ["rolly"],
  }),
} satisfies Record<string, Key>;

export type KeyName = keyof typeof KEYS;

const NUMERIC = Object.keys(BASE) as (keyof typeof BASE)[];
const VECTORS = ["pos", "look", "focus", "rolly"] as const;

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
  rolly: [...KEYS.hero.rolly],
  lab: { ...KEYS.hero.lab },
});
