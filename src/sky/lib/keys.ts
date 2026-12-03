import {
  FULL_MOON,
  NEW_MOON,
  SHOWN_TILT,
  SPIN_THAI_MIDNIGHT,
  SPIN_THAI_NOON,
} from "./space";

/** Everything the 3D stage shows at one moment of the story. Scrolling blends from one key to the next. */
export type Key = {
  /** camera position and the point it looks at */
  pos: [number, number, number];
  look: [number, number, number];
  /** what to centre on tall phone screens, where nothing sits beside the subject (defaults to `look`) */
  focus: [number, number, number];
  fov: number;
  /** pans the camera so the subject sits right of the text on wide screens (scene units) */
  shift: number;
  /** Moon's angle on its orbit (see space.ts) */
  moon: number;
  /** orbit tilt (radians) and where the tilt crosses: 0 lines it up with the Sun */
  incl: number;
  nodes: number;
  /** Earth's rotation */
  spin: number;
  /** shadow cones behind Earth and behind the Moon: dark centre (umbra) and soft edge (penumbra) */
  earthUmbra: number;
  earthPen: number;
  moonUmbra: number;
  moonPen: number;
  /** labels: the three bodies, the two parts of a shadow, Thailand */
  names: number;
  umbraLabel: number;
  penLabel: number;
  thai: number;
  orbit: number;
  /** the sky as seen from the ground, over the whole screen */
  solarSky: number;
  lunarSky: number;
  /** how far the eclipse in the sky has gone: 0 nothing yet, 1 centred */
  cover: number;
  /** 1 = Moon far away, too small to cover the Sun (ring of fire) */
  annular: number;
  /** gentle drifting while the reader rests on the opening and closing views */
  idle: number;
  /** 1 = the Moon follows the playground slider */
  user: number;
  /** the Hyper3D mascot, when there is one: 0 hidden, 1 floating beside Earth */
  mascot: number;
};

const BASE: Omit<Key, "pos" | "look" | "focus"> = {
  fov: 36,
  shift: 1.6,
  moon: -2.0,
  incl: 0,
  nodes: 0,
  spin: SPIN_THAI_NOON - 1.1,
  earthUmbra: 0,
  earthPen: 0,
  moonUmbra: 0,
  moonPen: 0,
  names: 0,
  umbraLabel: 0,
  penLabel: 0,
  thai: 0,
  orbit: 0.35,
  solarSky: 0,
  lunarSky: 0,
  cover: 0,
  annular: 0,
  idle: 0,
  user: 0,
  mascot: 0,
};

const key = (k: Partial<Key> & Pick<Key, "pos" | "look">): Key => ({
  ...BASE,
  focus: k.look,
  ...k,
});

/** A slight lift of the Moon so its shadow lands on Thailand rather than the equator. */
const AIM_THAI = { incl: 0.06, nodes: Math.PI / 2 };
const SOLAR = NEW_MOON;
const LUNAR = FULL_MOON + 2 * Math.PI;
const TILT_NEW = NEW_MOON + 2 * Math.PI;

/** Standing in Thailand under the Moon's shadow, looking up at the Sun. */
const GROUND_DAY = {
  pos: [-1.6, 0.45, -0.6] as Key["pos"],
  look: [-6, 0.6, 0] as Key["look"],
  shift: 0,
  moon: SOLAR,
  ...AIM_THAI,
  spin: SPIN_THAI_NOON,
  solarSky: 1,
};
/** Standing in Thailand at midnight, looking up at the full moon. */
const GROUND_NIGHT = {
  pos: [1.8, 0.4, 0.6] as Key["pos"],
  look: [6, 0.4, 0] as Key["look"],
  shift: 0,
  moon: LUNAR,
  spin: SPIN_THAI_MIDNIGHT,
  lunarSky: 1,
};

export const KEYS = {
  hero: key({
    focus: [-0.2, -0.2, -0.6],
    pos: [-1.3, 1.9, -7.6],
    look: [-1.5, 0, 0],
    shift: 2.8,
    moon: -1.6,
    idle: 1,
    mascot: 1,
  }),

  // the three friends (the Moon keeps moving forward along its path all the way down the page)
  sun: key({
    pos: [-8.2, 1.5, -7.4],
    look: [-12.2, 0, 0],
    fov: 38,
    shift: 2.4,
    moon: -1.5,
    names: 1,
    orbit: 0.15,
  }),
  earth: key({
    pos: [-2.1, 1.0, -4.9],
    look: [-0.35, 0.15, 0],
    shift: 1.6,
    moon: -1.4,
    spin: SPIN_THAI_NOON - 0.85,
    names: 1,
    thai: 1,
    orbit: 0.15,
  }),
  moon: key({
    pos: [-3.2, 1.1, -7.4],
    look: [0.6, 0, -2.6],
    shift: 2.0,
    moon: -1.15,
    spin: SPIN_THAI_NOON - 0.5,
    names: 1,
    orbit: 0.6,
  }),

  // shadows, seen from the other side: sunlight comes from the left, the shadow streams off to the right
  umbra: key({
    focus: [1.1, 0, 0],
    pos: [2.4, 1.8, 9.4],
    look: [3.0, 0, 0],
    fov: 38,
    shift: 3.5,
    moon: 2.3,
    spin: SPIN_THAI_NOON + 1.6,
    earthUmbra: 1,
    earthPen: 0.45,
    umbraLabel: 1,
    orbit: 0.2,
  }),
  penumbra: key({
    focus: [1.1, 0, 0],
    pos: [2.4, 1.8, 9.4],
    look: [3.0, 0, 0],
    fov: 38,
    shift: 3.5,
    moon: 2.3,
    spin: SPIN_THAI_NOON + 1.6,
    earthUmbra: 1,
    earthPen: 1,
    umbraLabel: 1,
    penLabel: 1,
    orbit: 0.2,
  }),

  // solar eclipse, from space
  solarLineUp: key({
    focus: [-1.6, 0, 0],
    pos: [-2.2, 3.4, -9.6],
    look: [-3.6, 0, 0],
    fov: 38,
    shift: 3.8,
    moon: SOLAR - 0.45,
    ...AIM_THAI,
    spin: SPIN_THAI_NOON,
    names: 1,
    orbit: 0.5,
  }),
  solarShadow: key({
    focus: [-1.5, 0, 0],
    pos: [-3.6, 1.7, -7.6],
    look: [-2.0, 0.1, 0],
    shift: 1.9,
    moon: SOLAR,
    ...AIM_THAI,
    spin: SPIN_THAI_NOON,
    moonUmbra: 1,
    moonPen: 1,
    orbit: 0.3,
  }),
  solarSpot: key({
    pos: [-3.0, 2.5, -0.5],
    look: [-0.8, 0.2, 0],
    shift: 0.3,
    moon: SOLAR,
    ...AIM_THAI,
    spin: SPIN_THAI_NOON,
    moonUmbra: 0.35,
    umbraLabel: 1,
    penLabel: 1,
    thai: 1,
    orbit: 0.15,
  }),

  // solar eclipse, from the ground
  skyPartial: key({
    ...GROUND_DAY,
    cover: 0.45,
  }),
  skyRing: key({
    ...GROUND_DAY,
    cover: 0.955,
  }),
  skyTotal: key({
    ...GROUND_DAY,
    cover: 1,
  }),
  skyAnnular: key({
    ...GROUND_DAY,
    cover: 1,
    annular: 1,
  }),
  safety: key({
    ...GROUND_DAY,
    cover: 0.62,
  }),

  // lunar eclipse, from space: the Sun is off to the left, the Moon swings round behind Earth on the right
  lunarLineUp: key({
    pos: [3.2, 2.4, 9.8],
    look: [1.6, 0, 0],
    fov: 38,
    shift: 2.4,
    moon: LUNAR - 0.5,
    spin: SPIN_THAI_MIDNIGHT,
    names: 1,
    orbit: 0.5,
  }),
  lunarShadow: key({
    focus: [1.4, 0, 0],
    pos: [3.6, 1.7, 8.2],
    look: [2.0, 0, 0],
    fov: 38,
    shift: 2.5,
    moon: LUNAR,
    spin: SPIN_THAI_MIDNIGHT,
    earthUmbra: 1,
    earthPen: 1,
    umbraLabel: 1,
    penLabel: 1,
    orbit: 0.3,
  }),
  lunarRed: key({
    pos: [4.3, 0.5, 1.8],
    look: [3.2, 0, 0],
    fov: 34,
    shift: 0.2,
    moon: LUNAR,
    spin: SPIN_THAI_MIDNIGHT,
    earthUmbra: 0.3,
    earthPen: 0.3,
    orbit: 0.15,
  }),

  // lunar eclipse, from the ground
  skyFull: key({
    ...GROUND_NIGHT,
    cover: 0,
  }),
  skyBite: key({
    ...GROUND_NIGHT,
    cover: 0.33,
  }),
  skyBlood: key({
    ...GROUND_NIGHT,
    cover: 1,
  }),

  // why not every month
  tiltMiss: key({
    focus: [-1.6, 0, 0],
    pos: [-1.2, 1.1, -11.5],
    look: [-2.8, 0, 0],
    fov: 38,
    shift: 3.6,
    moon: TILT_NEW,
    incl: SHOWN_TILT,
    nodes: Math.PI / 2,
    spin: SPIN_THAI_MIDNIGHT + 1.2,
    moonUmbra: 1,
    moonPen: 0.8,
    orbit: 1,
  }),
  tiltHit: key({
    focus: [-1.6, 0, 0],
    pos: [-1.2, 1.1, -11.5],
    look: [-2.8, 0, 0],
    fov: 38,
    shift: 3.6,
    moon: TILT_NEW,
    incl: SHOWN_TILT,
    nodes: 0,
    spin: SPIN_THAI_MIDNIGHT + 1.2,
    moonUmbra: 1,
    moonPen: 0.8,
    orbit: 1,
  }),

  compare: key({
    focus: [0, 0, 0],
    pos: [-1.3, 2.6, -8.6],
    look: [-1.8, 0, 0],
    shift: 3.0,
    moon: TILT_NEW + 1.4,
    spin: SPIN_THAI_NOON + 2.4,
    idle: 0.6,
  }),
  play: key({
    focus: [0, 0, 0],
    pos: [-0.5, 13, -9],
    look: [-2.0, 0, 0],
    fov: 42,
    shift: 5.6,
    moon: TILT_NEW + 1.5,
    spin: SPIN_THAI_NOON + 2.4,
    names: 1,
    orbit: 0.9,
    user: 1,
  }),
  quiz: key({
    focus: [0, 0, 0],
    pos: [-1.3, 1.9, -7.6],
    look: [-1.5, 0, 0],
    shift: 3.4,
    moon: TILT_NEW + 1.55,
    spin: SPIN_THAI_NOON + 3.2,
    idle: 0.6,
    mascot: 1,
  }),
  finale: key({
    focus: [0, 0, 0],
    pos: [-1.0, 1.4, -6.4],
    look: [-1.2, 0, 0],
    shift: 2.2,
    moon: TILT_NEW + 1.75,
    spin: SPIN_THAI_NOON + 4,
    idle: 1,
    mascot: 1,
  }),
} satisfies Record<string, Key>;

export type KeyName = keyof typeof KEYS;

const NUMERIC = Object.keys(BASE) as (keyof typeof BASE)[];

/** Blends key a towards key b by t (0..1) into `out`. */
export function mixKeys(a: Key, b: Key, t: number, out: Key) {
  for (let i = 0; i < 3; i++) {
    out.pos[i] = a.pos[i] + (b.pos[i] - a.pos[i]) * t;
    out.look[i] = a.look[i] + (b.look[i] - a.look[i]) * t;
    out.focus[i] = a.focus[i] + (b.focus[i] - a.focus[i]) * t;
  }
  for (const f of NUMERIC) out[f] = a[f] + (b[f] - a[f]) * t;
  return out;
}

export const blankKey = (): Key => ({
  ...KEYS.hero,
  pos: [...KEYS.hero.pos],
  look: [...KEYS.hero.look],
  focus: [...KEYS.hero.focus],
});
