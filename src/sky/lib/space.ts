// A toy-scale solar system: sizes and distances are squeezed so all three fit on one screen.
// Shadows are worked out from these numbers, so what the model shows is what the geometry gives.

/** Sun centre; sunlight travels along +x. */
export const SUN: [number, number, number] = [-13, 0, 0];
/** Radius the Sun is drawn at. */
export const SUN_DRAWN_R = 2.4;
/**
 * Radius used for shadows. Smaller than drawn so the Moon's dark shadow still reaches Earth at this
 * squeezed distance, the way it does in the real sky.
 */
export const SUN_LIGHT_R = 1.05;
export const EARTH_R = 1;
export const MOON_R = 0.32;
export const ORBIT_R = 3.4;

/** Angle of the Moon on its orbit: π puts it between Earth and the Sun (new moon), 0 behind Earth (full moon). */
export const NEW_MOON = Math.PI;
export const FULL_MOON = 0;

/** Tilt of the Moon's path when the lessons show it: far more than the real 5°, so a near miss is easy to see. */
export const SHOWN_TILT = 0.42;

/** Where Thailand sits on the globe, in degrees. */
export const THAILAND = { lat: 15, lon: 101 };

/**
 * Moon centre for an orbit angle. The orbit is tilted by `incl`; `nodes` says where the tilt crosses Earth's
 * orbit: 0 lines the crossing up with the Sun (eclipses can happen), π/2 lifts new moon above the line.
 */
export function moonAt(
  theta: number,
  incl: number,
  nodes: number,
  out: [number, number, number] = [0, 0, 0],
) {
  out[0] = ORBIT_R * Math.cos(theta);
  out[1] = ORBIT_R * Math.sin(incl) * Math.sin(theta - nodes);
  out[2] = ORBIT_R * Math.sin(theta);
  return out;
}

/** Earth rotation that turns the given longitude to face the direction at angle `towards` in the x–z plane. */
export function spinToFace(lonDeg: number, towards: number) {
  // three.js spheres put longitude -180° on -x and wind towards +z
  const phi = ((lonDeg + 180) * Math.PI) / 180;
  const start = Math.atan2(Math.sin(phi), -Math.cos(phi));
  return start - towards;
}

/** Rotation of Earth that puts Thailand under the Sun at midday. */
export const SPIN_THAI_NOON = spinToFace(THAILAND.lon, Math.PI);
/** Rotation of Earth that puts Thailand at midnight, facing the full moon. */
export const SPIN_THAI_MIDNIGHT = spinToFace(THAILAND.lon, 0);

type V = [number, number, number];
const sub = (a: V, b: V): V => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const dot = (a: V, b: V) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const len = (a: V) => Math.sqrt(dot(a, a));

/** Distance from point p to the ray that starts at `from` and runs along `dir` (unit), and how far along it is. */
function toRay(p: V, from: V, dir: V) {
  const rel = sub(p, from);
  const along = dot(rel, dir);
  const off = Math.sqrt(Math.max(dot(rel, rel) - along * along, 0));
  return { along, off };
}

export type Eclipse = "solar" | "lunar" | null;

/** Which eclipse, if any, the Moon makes at this point on its orbit. */
export function eclipseAt(theta: number, incl: number, nodes: number): Eclipse {
  const m = moonAt(theta, incl, nodes);
  // Moon's shadow: does its outer (penumbral) cone touch Earth?
  const sm = sub(m, SUN);
  const dSM = len(sm);
  const dirM: V = [sm[0] / dSM, sm[1] / dSM, sm[2] / dSM];
  const e = toRay([0, 0, 0], m, dirM);
  if (e.along > 0) {
    const pen = MOON_R + (e.along * (SUN_LIGHT_R + MOON_R)) / dSM;
    if (e.off < pen + EARTH_R) return "solar";
  }
  // Earth's shadow: does the Moon reach into the dark middle? (the faint outer shadow alone is hard to notice)
  const dSE = len(SUN);
  const dirE: V = [-SUN[0] / dSE, -SUN[1] / dSE, -SUN[2] / dSE];
  const l = toRay(m, [0, 0, 0], dirE);
  if (l.along > 0) {
    const apex = (EARTH_R * dSE) / (SUN_LIGHT_R - EARTH_R);
    const umbra = EARTH_R * (1 - l.along / apex);
    if (l.off < umbra + MOON_R * 0.9) return "lunar";
  }
  return null;
}
