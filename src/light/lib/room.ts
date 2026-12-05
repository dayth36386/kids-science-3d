/**
 * Where everything stands in the bedroom. The floor is at y = 0 and the wall where the shadows fall is the plane
 * z = 0, facing the reader. The stations run from left to right along the wall in the order the lesson tells them:
 * the torch and the cards with holes, the sheets of glass, paper and wood, the puppet theatre, the teddy on its
 * bench and the doll under the arch, the mirror, and the playground's star. The stage and the scene keys both read
 * these, so the camera always finds what it is meant to look at.
 */
export type V3 = [number, number, number];

export const WALL_X0 = -14;
export const WALL_X1 = 18.5;
export const WALL_H = 3;

/** A torch: where its lens is, the point it shines at, and how far its beam spreads (half the angle, in degrees). */
export type TorchSpot = { lens: V3; aim: V3; angle: number };

/* the bedroom corner, for the opening */
export const BED: V3 = [-11.7, 0, 0];
export const WINDOW: V3 = [-9.6, 1.72, 0];

/* light travels in straight lines: a torch, and three cards with a hole in each */
export const BEAM: TorchSpot = {
  lens: [-6.6, 0.62, 2.4],
  aim: [-6.6, 0.62, 0],
  angle: 14,
};
export const CARD_Z = [1.85, 1.4, 0.95] as const;
export const CARD_W = 0.36;
export const CARD_H = 0.4;
export const HOLE_R = 0.035;
/** how far to the side (left, away from the camera) the cards wait until they are wanted */
export const CARD_ASIDE = -0.8;
/** how far the middle card slides to block the light */
export const CARD_SLIP = 0.1;

/* what light gets through: glass, tracing paper and wood side by side on a sliding rail */
export const THROUGH: TorchSpot = {
  lens: [-2.6, 0.7, 2.3],
  aim: [-2.6, 0.7, 0],
  angle: 16,
};
export const SHEET_Z = 1.2;
export const SHEET_W = 0.44;
export const SHEET_H = 0.36;
/** the sheets sit this far apart on the rail */
export const SHEET_GAP = 0.62;

/* how shadows form: a puppet theatre */
export const SHADOW: TorchSpot = {
  lens: [1.5, 0.75, 2.35],
  aim: [1.5, 0.75, 0],
  angle: 18,
};
/** the middle of a puppet once it has risen out of the theatre */
export const PUPPET: V3 = [1.5, 0.75, 1.45];
export const THEATRE_TOP = 0.46;

/* big and small: the teddy on a bench between the torch and the wall */
export const NEAR: TorchSpot = {
  lens: [5.0, 0.72, 2.65],
  aim: [5.0, 0.72, 0],
  angle: 24,
};
export const BENCH_TOP = 0.52;
export const BENCH_Z0 = 0.3;
export const BENCH_Z1 = 2.1;
export const TEDDY_NEAR = 1.9;
export const TEDDY_FAR = 0.45;

/* long and short: the wooden doll under the arch the torch rides along */
export const DOLL: V3 = [8.6, 0, 1.4];
export const DOLL_H = 0.3;
export const ARCH_R = 1.15;
/** the torch's highest and lowest places on the arch, in degrees above the floor */
export const ARCH_HIGH = 80;
export const ARCH_LOW = 24;
export const LONG_ANGLE = 32;
/** Where the torch's lens is at `deg` degrees up the arch. */
export function archLens(deg: number, out: number[]) {
  const a = (deg * Math.PI) / 180;
  out[0] = DOLL[0];
  out[1] = Math.sin(a) * ARCH_R;
  out[2] = DOLL[2] + Math.cos(a) * ARCH_R;
  return out;
}

/* light bounces: a mirror on the wall, a box to hide behind, and the teddy on a stool */
export const MIRROR: V3 = [12.2, 0.78, 0.02];
export const MIRROR_W = 0.42;
export const MIRROR_H = 0.52;
export const BOUNCE: TorchSpot = {
  lens: [10.9, 0.86, 1.7],
  aim: MIRROR,
  angle: 11,
};
export const HIDE_BOX: V3 = [12.2, 0, 1.7];
export const HIDE_SIZE: V3 = [0.6, 0.95, 0.6];
export const STOOL: V3 = [13.5, 0, 1.7];
export const STOOL_H = 0.5;

/* the playground: a star on a rail */
export const PLAY_TORCH: TorchSpot = {
  lens: [15.6, 0.72, 2.7],
  aim: [15.6, 0.72, 0],
  angle: 22,
};
export const STAR_R = 0.15;
export const STAR_Z = { near: 1.9, middle: 1.3, far: 0.55 } as const;

export const add = (a: V3, b: V3): V3 => [
  a[0] + b[0],
  a[1] + b[1],
  a[2] + b[2],
];
