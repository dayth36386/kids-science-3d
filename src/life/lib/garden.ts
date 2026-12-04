// The garden's shape and where everything in it sits. Plain numbers, shared by the 3D stage and the scene keys.

export type V3 = [number, number, number];

/** half-widths of the round garden plot, left-right and front-back */
export const A = 5.2;
export const B = 4.0;
/** the lowest point of the rock the garden floats on */
export const BOTTOM = -1.7;

/** where the sunlight comes from: high on the right and a little in front, so shadows fall back and left */
export const SUN_POS: V3 = [7.0, 8.5, 2.5];

/** the pond: centre, half-widths, depth; the water sits a little below the grass */
export const POND = { x: -2.0, z: 1.35, rx: 1.55, rz: 1.0, depth: 0.42 };
export const WATER_Y = -0.06;

/** the lime tree, the chicken coop and the flower bed, on the ground */
export const TREE: [number, number] = [2.3, -1.25];
export const COOP: [number, number] = [-1.75, -2.25];
export const FLOWERS: [number, number] = [2.95, 1.55];

/** the nest in front of the coop, where the chicken story happens */
export const NEST: V3 = [-0.62, 0, -1.2];
/** the lime leaf the butterfly lays her egg on, at the front of the tree */
export const LEAF: V3 = [1.62, 1.08, -0.42];
/** the lily pad the frog ends up sitting on */
export const LILY: V3 = [-1.25, WATER_Y + 0.012, 1.82];

/* ------------------------------------------------------------------ noise */
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
function hash(x: number, y: number) {
  let h = (x * 374761393 + y * 668265263) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}
function vnoise(x: number, y: number) {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const fx = x - xi;
  const fy = y - yi;
  const ux = fx * fx * (3 - 2 * fx);
  const uy = fy * fy * (3 - 2 * fy);
  return mix(
    mix(hash(xi, yi), hash(xi + 1, yi), ux),
    mix(hash(xi, yi + 1), hash(xi + 1, yi + 1), ux),
    uy,
  );
}
export function fbm(x: number, y: number, octaves = 4) {
  let s = 0;
  let amp = 0.5;
  let f = 1;
  for (let i = 0; i < octaves; i++) {
    s += amp * vnoise(x * f, y * f);
    f *= 2.03;
    amp *= 0.5;
  }
  return s;
}

/** Small, repeatable random numbers for placing things. */
export function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const smoothstep = (a: number, b: number, x: number) => {
  const t = Math.min(Math.max((x - a) / (b - a), 0), 1);
  return t * t * (3 - 2 * t);
};

/* ------------------------------------------------------------------ outline and height */
/** How far the edge sits at angle t, as a share of the plain ellipse: a gently wobbly circle. */
export const edge = (t: number) =>
  1 + 0.035 * Math.sin(3 * t + 1) + 0.025 * Math.sin(5 * t + 2);

/** A point on the edge at angle t, pushed in (rho < 1) or out. */
export function outlinePoint(t: number, rho = 1): [number, number] {
  const r = edge(t) * rho;
  return [A * Math.cos(t) * r, B * Math.sin(t) * r];
}

/** 0 at the middle, 1 at the edge. */
export function gardenRho(x: number, z: number) {
  const u = x / A;
  const v = z / B;
  return Math.hypot(u, v) / edge(Math.atan2(v, u));
}

/** 0 in the middle of the pond, 1 at its rim. */
export const pondD = (x: number, z: number) =>
  Math.hypot((x - POND.x) / POND.rx, (z - POND.z) / POND.rz);

/** Ground height at x, z: nearly flat grass, a low mound under the tree, a bowl for the pond, a rounded rim. */
export function height(x: number, z: number) {
  let h = 0.05 * (fbm(x * 0.6 + 3, z * 0.6 - 1) - 0.5);
  h += 0.28 * Math.exp(-((x - TREE[0]) ** 2 + (z - TREE[1]) ** 2) / 1.8);
  const d = pondD(x, z);
  const bowl = -POND.depth * (1 - Math.min(d, 1) ** 2) - 0.03;
  h = mix(h, bowl, 1 - smoothstep(0.86, 1.06, d));
  const rho = gardenRho(x, z);
  h -= 0.22 * smoothstep(0.9, 1.0, rho) ** 2;
  return h;
}
