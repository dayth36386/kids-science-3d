// The Solar System laid out on one flat plane, the Sun at the middle and every planet on its own ring. Nothing here
// is to scale: the real planets are far too small and too far apart to fit on one screen, so the planets are drawn
// much bigger and much closer in, keeping their order and roughly how they compare in size.

export type V3 = [number, number, number];

export const PLANETS = [
  "mercury",
  "venus",
  "earth",
  "mars",
  "jupiter",
  "saturn",
  "uranus",
  "neptune",
] as const;
export type Planet = (typeof PLANETS)[number];

/** The Sun's radius on the stage. */
export const SUN_R = 3.2;

type Body = {
  /** how far from the Sun (the radius of its orbit on the stage) */
  orbit: number;
  /** where it waits on its orbit, in degrees round from the line out to the right, towards the reader */
  angle: number;
  /** its radius on the stage */
  r: number;
  /** how far its spin axis leans, in degrees */
  tilt: number;
  /** turns on its axis a second on the stage (negative: the other way round, like Venus) */
  spin: number;
};

export const BODY: Record<Planet, Body> = {
  mercury: { orbit: 5.4, angle: 28, r: 0.3, tilt: 0, spin: 0.05 },
  venus: { orbit: 7.3, angle: -24, r: 0.56, tilt: 177, spin: -0.03 },
  earth: { orbit: 9.6, angle: 16, r: 0.6, tilt: 23.4, spin: 0.12 },
  mars: { orbit: 11.9, angle: -14, r: 0.42, tilt: 25, spin: 0.12 },
  jupiter: { orbit: 18, angle: 9, r: 1.75, tilt: 3, spin: 0.25 },
  saturn: { orbit: 23.6, angle: -9, r: 1.45, tilt: 26.7, spin: 0.23 },
  uranus: { orbit: 28.8, angle: 7, r: 0.95, tilt: 97.8, spin: -0.16 },
  neptune: { orbit: 33.4, angle: -6, r: 0.92, tilt: 28, spin: 0.16 },
};

/** The asteroid belt between Mars and Jupiter. */
export const BELT = { inner: 13.6, outer: 15.6 };
/** Pluto, on a tilted orbit beyond Neptune. */
export const PLUTO = { orbit: 37.2, angle: 4, r: 0.28, incline: 17 };
/** The Moon, going round Earth. */
export const MOON = { orbit: 1.15, r: 0.17 };

const rad = (d: number) => (d * Math.PI) / 180;

/** Where something on a flat orbit of radius `orbit` is at `angle` degrees (0 out to the right, + towards the reader). */
export const onOrbit = (orbit: number, angle: number, y = 0): V3 => [
  orbit * Math.cos(rad(angle)),
  y,
  orbit * Math.sin(rad(angle)),
];

/** Where each planet waits. */
export const HOME = Object.fromEntries(
  PLANETS.map((p) => [p, onOrbit(BODY[p].orbit, BODY[p].angle)]),
) as Record<Planet, V3>;

/** Where Pluto waits: its orbit leans, so it sits a little above the plane. */
export const PLUTO_HOME: V3 = [
  PLUTO.orbit * Math.cos(rad(PLUTO.angle)),
  PLUTO.orbit * Math.sin(rad(PLUTO.angle)) * Math.sin(rad(PLUTO.incline)) + 0.6,
  PLUTO.orbit * Math.sin(rad(PLUTO.angle)) * Math.cos(rad(PLUTO.incline)),
];

/** A comet out past Neptune, heading in towards the Sun, its tail streaming away from it. */
export const COMET: V3 = [30.5, 3.4, 8];

/** How fast each planet goes round when the planets are set moving: nearer the Sun, faster (Kepler's third law). */
export const orbitSpeed = (orbit: number) => 2.2 / Math.pow(orbit, 1.5);
