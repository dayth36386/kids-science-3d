import * as THREE from "three";

/*
 * The child stands on y = 0 facing +z, about 4.3 units tall, with a big head like a picture-book character. Their
 * left is +x, so the heart and the stomach sit on that side and the liver on the other. Sizes are drawn to read
 * well, not to scale.
 */

export type V3 = [number, number, number];

export const smooth = (t: number) => t * t * (3 - 2 * t);
export const clamp01 = (t: number) => Math.min(Math.max(t, 0), 1);
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/* ------------------------------------------------------------------ the outside, as a distance field */

const hypot3 = (x: number, y: number, z: number) =>
  Math.sqrt(x * x + y * y + z * z);

/** Distance to an ellipsoid (a close estimate, good enough to draw a surface from). */
function ellipsoid(
  px: number,
  py: number,
  pz: number,
  cx: number,
  cy: number,
  cz: number,
  rx: number,
  ry: number,
  rz: number,
) {
  const x = (px - cx) / rx;
  const y = (py - cy) / ry;
  const z = (pz - cz) / rz;
  const k0 = hypot3(x, y, z);
  const k1 = hypot3(x / rx, y / ry, z / rz);
  return k1 < 1e-9 ? -Math.min(rx, ry, rz) : (k0 * (k0 - 1)) / k1;
}

function capsule(
  px: number,
  py: number,
  pz: number,
  ax: number,
  ay: number,
  az: number,
  bx: number,
  by: number,
  bz: number,
  r: number,
) {
  const pax = px - ax;
  const pay = py - ay;
  const paz = pz - az;
  const bax = bx - ax;
  const bay = by - ay;
  const baz = bz - az;
  const h = clamp01(
    (pax * bax + pay * bay + paz * baz) / (bax * bax + bay * bay + baz * baz),
  );
  return hypot3(pax - bax * h, pay - bay * h, paz - baz * h) - r;
}

/** Union that melts the two shapes into each other over a width of k. */
function smin(a: number, b: number, k: number) {
  const h = clamp01(0.5 + (0.5 * (b - a)) / k);
  return lerp(b, a, h) - k * h * (1 - h);
}

export const HEAD_C: V3 = [0, 3.72, 0];
export const HEAD_R: V3 = [0.62, 0.6, 0.56];

/** Signed distance to the child's skin: negative inside. */
export function bodySdf(x: number, y: number, z: number) {
  // the body is the same on both sides
  const ax = Math.abs(x);
  const head = ellipsoid(x, y, z, ...HEAD_C, ...HEAD_R);
  const ears = ellipsoid(ax, y, z, 0.6, 3.68, -0.02, 0.09, 0.14, 0.07);
  const neck = capsule(x, y, z, 0, 3.0, -0.01, 0, 3.32, -0.01, 0.17);
  const chest = ellipsoid(x, y, z, 0, 2.58, 0, 0.56, 0.5, 0.38);
  const belly = ellipsoid(x, y, z, 0, 1.92, 0.03, 0.56, 0.56, 0.43);
  const hips = ellipsoid(x, y, z, 0, 1.42, 0, 0.5, 0.3, 0.37);
  const shoulders = capsule(x, y, z, -0.48, 2.86, 0, 0.48, 2.86, 0, 0.19);
  const arm = capsule(ax, y, z, 0.6, 2.82, 0, 0.8, 1.72, 0.05, 0.14);
  const hand = ellipsoid(ax, y, z, 0.84, 1.58, 0.06, 0.13, 0.16, 0.11);
  const leg = capsule(ax, y, z, 0.25, 1.3, 0, 0.27, 0.2, 0, 0.19);
  const foot = ellipsoid(ax, y, z, 0.28, 0.1, 0.08, 0.17, 0.11, 0.26);

  let d = smin(chest, belly, 0.25);
  d = smin(d, hips, 0.2);
  d = smin(d, shoulders, 0.15);
  d = smin(d, neck, 0.1);
  d = smin(d, head, 0.12);
  d = smin(d, ears, 0.04);
  d = smin(d, arm, 0.08);
  d = smin(d, hand, 0.06);
  d = smin(d, leg, 0.1);
  d = smin(d, foot, 0.06);
  return d;
}

/* ------------------------------------------------------------------ where the organs are */

export const BRAIN: V3 = [0, 3.88, -0.03];
export const EYE: V3 = [0.22, 3.76, 0.5];
export const MOUTH: V3 = [0, 3.445, 0.36];
export const LIPS: V3 = [0, 3.455, 0.512];
export const HEART: V3 = [0.07, 2.47, 0.1];
export const LUNG: V3 = [0.3, 2.62, -0.03];
export const LIVER: V3 = [-0.22, 2.12, 0.03];
export const GALL: V3 = [-0.07, 2.0, 0.13];
export const PANCREAS: V3 = [0.1, 1.88, -0.09];
/** where bile and the pancreas's juices pour into the small intestine */
export const DUCT: V3 = [-0.1, 1.88, 0.03];

/* ------------------------------------------------------------------ the bite's path */

/** The small intestine, folded into rows that run back and forth across the belly. */
function coils(): V3[] {
  const out: V3[] = [
    [0.04, 1.96, 0.05],
    [-0.07, 1.94, 0.04],
    [-0.12, 1.86, 0.03],
    [-0.08, 1.79, 0.04],
    [0.04, 1.77, 0.05],
    [0.14, 1.74, 0.07],
    [0.21, 1.68, 0.08],
  ];
  const rows = [1.64, 1.57, 1.5, 1.43, 1.36];
  rows.forEach((y, r) => {
    const leftward = r % 2 === 0;
    const n = 8;
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const x = leftward ? 0.22 - 0.44 * t : -0.22 + 0.44 * t;
      out.push([
        x,
        y + 0.012 * Math.sin(t * Math.PI * 4 + r),
        0.06 + 0.045 * Math.sin(t * Math.PI * 3 + r * 1.3),
      ]);
    }
    // a round turn down to the next row
    if (r < rows.length - 1)
      out.push([leftward ? -0.255 : 0.255, y - 0.035, 0.05]);
  });
  out.push([-0.28, 1.32, 0.06], [-0.33, 1.29, 0.05]);
  return out;
}

/*
 * The path, one curve for each whole step of `at`: from -1 (floating beside the child's face) through the mouth (1),
 * the top of the stomach (2), its outlet (3), the end of the small intestine (4) and the end of the large intestine
 * (5), to out of the body (6).
 */
const SEGMENT_POINTS: V3[][] = [
  // beside the face, then in front of the lips
  [
    [0.95, 3.15, 1.05],
    [0.62, 3.42, 1.32],
    [0.22, 3.5, 1.3],
    [0, 3.47, 1.1],
  ],
  // into the mouth
  [[0, 3.47, 1.1], [0, 3.465, 0.8], [0, 3.455, 0.55], MOUTH],
  // down the food pipe, behind the windpipe and the heart
  [
    MOUTH,
    [0, 3.4, 0.2],
    [0, 3.3, 0.03],
    [0, 3.12, -0.06],
    [0.005, 2.9, -0.1],
    [0.02, 2.65, -0.13],
    [0.05, 2.42, -0.1],
    [0.09, 2.28, -0.05],
    [0.13, 2.21, 0.0],
  ],
  // round the stomach
  [
    [0.13, 2.21, 0.0],
    [0.21, 2.17, 0.04],
    [0.27, 2.07, 0.06],
    [0.25, 1.97, 0.07],
    [0.15, 1.93, 0.07],
    [0.04, 1.96, 0.05],
  ],
  // the small intestine
  coils(),
  // up, across and down the large intestine
  [
    [-0.33, 1.29, 0.05],
    [-0.36, 1.45, 0.07],
    [-0.36, 1.62, 0.09],
    [-0.31, 1.73, 0.13],
    [-0.15, 1.74, 0.17],
    [0.0, 1.72, 0.18],
    [0.16, 1.74, 0.17],
    [0.32, 1.78, 0.12],
    [0.38, 1.66, 0.08],
    [0.38, 1.48, 0.06],
    [0.35, 1.33, 0.05],
    [0.25, 1.25, 0.03],
    [0.12, 1.23, -0.02],
    [0.03, 1.2, -0.07],
  ],
  // out
  [
    [0.03, 1.2, -0.07],
    [0.01, 1.13, -0.1],
    [0, 1.04, -0.13],
    [0, 0.9, -0.17],
  ],
];

export const SEGMENTS = SEGMENT_POINTS.map((pts) => {
  const curve = new THREE.CatmullRomCurve3(
    pts.map((p) => new THREE.Vector3(...p)),
    false,
    "centripetal",
  );
  // finer steps, so moving along the curve at an even speed stays even on the long winding parts
  curve.arcLengthDivisions = 1200;
  return curve;
});
export const SEG_LEN = SEGMENTS.map((c) => c.getLength());
/** arc length along the whole path where each curve starts */
export const SEG_START = SEG_LEN.map((_, i) =>
  SEG_LEN.slice(0, i).reduce((a, b) => a + b, 0),
);

/** The tube parts of the path, by curve index. */
export const ESOPHAGUS = 2;
export const STOMACH = 3;
export const SMALL = 4;
export const LARGE = 5;
export const RECTUM = 6;

/** Which curve `at` falls on, and how far along it (0..1). */
export function where(at: number) {
  const a = Math.min(Math.max(at, -1), 6);
  const seg = Math.min(Math.floor(a) + 1, SEGMENTS.length - 1);
  return { seg, u: clamp01(a - (seg - 1)) };
}

export function pathPoint(at: number, out: THREE.Vector3) {
  const { seg, u } = where(at);
  return SEGMENTS[seg].getPointAt(u, out);
}

/** Arc length along the whole path at `at`. */
export function pathS(at: number) {
  const { seg, u } = where(at);
  return SEG_START[seg] + u * SEG_LEN[seg];
}

/** How wide each tube is at u along its curve; 0 where the path isn't inside a tube. */
export function tubeRadius(seg: number, u: number) {
  switch (seg) {
    case ESOPHAGUS:
      return u < 0.16 ? 0 : 0.03 + 0.006 * smooth(clamp01((u - 0.85) / 0.15));
    case STOMACH:
      return (
        0.032 + 0.118 * Math.pow(Math.sin(Math.PI * Math.pow(u, 0.8)), 0.75)
      );
    case SMALL:
      return 0.031 + 0.005 * (1 - smooth(clamp01(u / 0.08)));
    case LARGE: {
      const s = u * SEG_LEN[LARGE];
      // the little pouches along the large intestine
      const pouches = 0.058 + 0.008 * Math.cos((s * 2 * Math.PI) / 0.1);
      return (
        lerp(0.072, pouches, smooth(clamp01(u / 0.06))) *
        lerp(1, 0.86, smooth(clamp01((u - 0.88) / 0.12)))
      );
    }
    case RECTUM:
      return u > 0.35 ? 0 : lerp(0.05, 0.022, smooth(u / 0.35));
    default:
      return 0;
  }
}

export const tubeRadiusAt = (at: number) => {
  const { seg, u } = where(at);
  return tubeRadius(seg, u);
};

/** Khao's size along the way: a big friendly bite outside, squeezed small in the narrow tubes. */
const KHAO_SIZE: [number, number][] = [
  [-1, 0.13],
  [0, 0.075],
  [1, 0.07],
  [1.25, 0.046],
  [2, 0.046],
  [2.3, 0.075],
  [2.8, 0.07],
  [3.02, 0.034],
  [4, 0.027],
  [4.12, 0.046],
  [5, 0.044],
  [6, 0.032],
];
export function khaoRadius(at: number) {
  const a = Math.min(Math.max(at, -1), 6);
  let i = 0;
  while (i < KHAO_SIZE.length - 2 && a > KHAO_SIZE[i + 1][0]) i++;
  const [a0, r0] = KHAO_SIZE[i];
  const [a1, r1] = KHAO_SIZE[i + 1];
  return lerp(r0, r1, smooth(clamp01((a - a0) / (a1 - a0))));
}

/** Khao's colour on the way: white rice, creamy in the stomach, pale in the small intestine, brown leftovers. */
const KHAO_TINT: [number, string][] = [
  [1.2, "#fffaf0"],
  [2.6, "#f7e8c4"],
  [3.6, "#ead3a0"],
  [4.4, "#c99a66"],
  [5.4, "#a87450"],
];
const tints = KHAO_TINT.map(([a, hex]) => [a, new THREE.Color(hex)] as const);
export function khaoTint(at: number, out: THREE.Color) {
  if (at <= tints[0][0]) return out.copy(tints[0][1]);
  for (let i = 0; i < tints.length - 1; i++) {
    const [a0, c0] = tints[i];
    const [a1, c1] = tints[i + 1];
    if (at <= a1) return out.copy(c0).lerp(c1, smooth((at - a0) / (a1 - a0)));
  }
  return out.copy(tints[tints.length - 1][1]);
}
