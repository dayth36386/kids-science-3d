// The lesson's landscape: a small stretch of Thailand, cut out like a block of cake and set on a stand. Its front
// face, at z = Z1, is cut away to show what lies underground. Looking at it from the front (towards -z): a steep,
// wooded hill on the left, cut in half so its soil and rock show, with a bare slope where the soil can slide; a
// village and a river in the middle, with a crack in the rock (a fault) under them; a school and its field; and on
// the right a beach and the sea, with the sea floor and the plate that slides under the land seen in the cut. A
// small headland at the back right is the high ground to run to when a tsunami comes.

export type V3 = [number, number, number];

/** The block's edges, and how deep it goes. */
export const X0 = -16;
export const X1 = 16;
export const Z0 = -14;
export const Z1 = 4;
export const BOTTOM = -9;
/** The top of the cross-section picture (above the hill's top). */
export const TOP = 8;
/** The sea's level on a calm day. */
export const SEA = -0.3;

const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
/** 0 at a, 1 at b, smoothly (a may be larger than b). */
export const ramp = (a: number, b: number, x: number) => {
  const t = clamp01((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};

/** A smooth round hill: `h` high in the middle, nothing beyond `r`. */
const dome = (
  x: number,
  z: number,
  cx: number,
  cz: number,
  h: number,
  r: number,
) =>
  (h * (1 + Math.cos(Math.PI * clamp01(Math.hypot(x - cx, z - cz) / r)))) / 2;

/** The steep hill: its middle sits on the front edge, so the cut goes straight down through it. */
export const HILL: V3 = [-11.5, 0, Z1];
const hill = (x: number, z: number) =>
  Math.max(
    dome(x, z, HILL[0], HILL[2], 6.2, 7.4),
    dome(x, z, -12.8, -7.5, 5.2, 6.4),
    dome(x, z, -7.8, -11.5, 3.4, 4.6),
  );

/** The bare slope that slides: from its top down to its foot, and where the mud stops. */
export const SLIDE_TOP: [number, number] = [-9.7, 1.3];
export const SLIDE_FOOT: [number, number] = [-6.1, 1.9];
export const SLIDE_END: [number, number] = [-4.5, 2.25];
/** Half the slide's width. */
export const SLIDE_W = 0.85;

/** How far (x, z) is along the slide (0 at the top, 1 at the foot), and how far to its side (in half-widths). */
export function slideUV(x: number, z: number) {
  const [ax, az] = SLIDE_TOP;
  const dx = SLIDE_FOOT[0] - ax;
  const dz = SLIDE_FOOT[1] - az;
  const len2 = dx * dx + dz * dz;
  const u = ((x - ax) * dx + (z - az) * dz) / len2;
  const v = ((x - ax) * -dz + (z - az) * dx) / Math.sqrt(len2) / SLIDE_W;
  return [u, v] as const;
}
/** The dip the slide leaves behind (the slab of soil fills it until it slides). */
export function scar(x: number, z: number) {
  const [u, v] = slideUV(x, z);
  return (
    0.3 * ramp(-0.08, 0.12, u) * ramp(1.08, 0.9, u) * ramp(1, 0.6, Math.abs(v))
  );
}

/** The river, from the back of the block to the front, through the village. */
export const RIVER: [number, number][] = [
  [1.0, -14.4],
  [1.5, -10.2],
  [0.6, -6.6],
  [1.8, -3],
  [1.1, 0.6],
  [1.5, 4.4],
];

/** Distance from (x, z) to the river's middle line. */
export function riverDist(x: number, z: number) {
  let best = Infinity;
  for (let i = 0; i < RIVER.length - 1; i++) {
    const [ax, az] = RIVER[i];
    const [bx, bz] = RIVER[i + 1];
    const dx = bx - ax;
    const dz = bz - az;
    const t = clamp01(((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz));
    best = Math.min(best, Math.hypot(x - ax - dx * t, z - az - dz * t));
  }
  return best;
}

/** Where the beach meets the sea on a calm day. */
export const shore = (z: number) => 8.4 + 0.6 * Math.sin(z * 0.35);

/** The beach, sloping gently into the sea, and the sea floor going down beyond it. */
export function coastY(x: number, z: number) {
  const d = x - shore(z);
  const beach = -0.45 * ramp(-1.7, 0.3, d);
  return beach - Math.max(0, d) * 0.42 * ramp(0, 1.5, d);
}

/** The headland at the back right: the high ground to run to when a tsunami comes. */
export const HIGH: V3 = [9.8, 3.6, -11.2];
const headland = (x: number, z: number) =>
  dome(x, z, HIGH[0], HIGH[2], 3.6, 4.2);

/** Gentle bumps, so the plain isn't a table top. */
const wobble = (x: number, z: number) =>
  0.5 * Math.sin(x * 0.9 + z * 0.4) * Math.sin(z * 0.7 - x * 0.3) +
  0.25 * Math.sin(x * 2.1 + 1.3) * Math.sin(z * 1.9 + 0.7);

/** How much of a spot is hill, as a height. */
export const hillAt = (x: number, z: number) => hill(x, z);

/** The height of the ground. */
export function groundY(x: number, z: number) {
  let y = 0.05 * wobble(x, z) * ramp(7.2, 5.6, x) + coastY(x, z);
  const h = hill(x, z);
  y += h + 0.25 * wobble(x * 1.7, z * 1.9) * ramp(0.6, 2.5, h);
  // the headland rises out of the sea; away from it (where it is 0) it leaves the sea floor alone
  const hd = headland(x, z);
  if (hd > 0) y = Math.max(y, hd - 0.45 * (1 - ramp(0, 0.6, hd)));
  y -= scar(x, z);
  // the river cuts a channel
  y -= 0.45 * (1 - ramp(0.3, 1, riverDist(x, z)));
  return y;
}

const on = (x: number, z: number, lift = 0): V3 => [x, groundY(x, z) + lift, z];

/** The village under the hill, by the river: three houses (x, z, turn), and one on tall stilts. */
export const HOUSES: [number, number, number][] = [
  [-3.1, 1.9, 0.15],
  [-2.7, -1.2, -0.1],
  [-1.2, -4.1, 0.25],
];
export const STILTS = on(-0.35, -0.9);
/** The school, two floors high, its front open like a doll's house so the classrooms show. */
export const SCHOOL = on(5.0, -2.9);
/** The school field: the place everyone meets after an earthquake. */
export const FIELD = on(5.1, 1.0);
/** A tall lone tree at the edge of the field, the kind lightning likes to hit. */
export const LONE_TREE = on(6.7, 2.4);
/** The family's emergency bag, packed and ready by the door. */
export const BAG = on(-1.6, 3.0);
/** The tsunami warning tower on the beach, and the sign showing the way to high ground. */
export const TOWER = on(7.2, -5.2);
export const SIGN = on(6.5, -1.6);
/** The shelter on the headland's top. */
export const SHELTER = on(HIGH[0], HIGH[2]);

/** The crack in the rock under the village, from where it meets the ground down into the deep. */
export const FAULT_TOP: [number, number] = [-2.0, 0];
export const FAULT_BOTTOM: [number, number] = [1.2, BOTTOM];
/** Where the rock suddenly slips: the start of the earthquake, deep in the cut. */
export const FOCUS: V3 = [-0.15, -5.2, Z1];
/** The plate under the sea, sliding under the land: its top edge, from the sea floor down into the deep. */
export const PLATE_TOP: [number, number] = [15.8, coastY(15.8, Z1)];
export const PLATE_BOTTOM: [number, number] = [4.2, BOTTOM];
/** The plate's edge at `x`. */
export const plateY = (x: number) =>
  PLATE_TOP[1] +
  ((x - PLATE_TOP[0]) * (PLATE_BOTTOM[1] - PLATE_TOP[1])) /
    (PLATE_BOTTOM[0] - PLATE_TOP[0]);
/** Where the plates slip under the sea: the start of the earthquake that makes a tsunami. */
export const SEA_FOCUS: V3 = [12.6, plateY(12.6), Z1];
