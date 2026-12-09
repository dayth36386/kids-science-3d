/**
 * Where everything stands in the glasshouse, in metres. The glass wall runs along x at z = 0, facing the reader, with
 * the garden outside behind it; the floor is y = 0. The stations run from left to right in the order the lesson
 * tells them: the sunflower in its glass-sided box, the stem bench, the leaf, the tomatoes and the seed jar, and the
 * bean for the playground.
 */
export type V3 = [number, number, number];

export const add = (a: V3, b: V3): V3 => [
  a[0] + b[0],
  a[1] + b[1],
  a[2] + b[2],
];

/* the glasshouse */
export const WALL_X0 = -13.5;
export const WALL_X1 = 13.5;
/** the low brick wall the glass stands on, and the top of the glass */
export const BASE_H = 0.5;
export const GLASS_H = 3.1;
/** the potting benches along the glass: their top, and how far they reach into the room */
export const BENCH_TOP = 0.8;
export const BENCH_Z0 = 0.22;
export const BENCH_Z1 = 0.92;

/* the team and the roots: the sunflower in a box with a glass front */
export const PLANTER: V3 = [-8, 0, 1.1];
export const PLANTER_W = 1.1;
export const PLANTER_D = 0.62;
/** the top of the soil, and the glass at the front of the box */
export const SOIL_TOP = 0.78;
export const PLANTER_FRONT = PLANTER[2] + PLANTER_D / 2;
/** where the stem comes out of the soil, and how tall it stands */
export const STEM_BASE: V3 = [PLANTER[0], SOIL_TOP, PLANTER[2]];
export const STEM_H = 1.45;
export const HEAD_R = 0.25;
/** the fan that blows on the sunflower, and the can that waters it */
export const FAN: V3 = [-9.45, 0, 1.3];
export const CAN: V3 = [-7.38, 1.18, 1.26];

/* the stem: white flowers in coloured water, and a bean that leans to the light */
export const BENCH_A: [number, number] = [-5.1, -2.9];
export const JAR_BLUE: V3 = [-4.58, BENCH_TOP, 0.66];
export const JAR_RED: V3 = [-4.16, BENCH_TOP, 0.66];
export const JAR_H = 0.24;
export const REACH_POT: V3 = [-3.42, BENCH_TOP, 0.6];

/* the leaves: the big leaf on its stand, and two beans, one grown in the sun and one in a cupboard */
export const LEAF: V3 = [0, 1.22, 1.2];
export const LEAF_LEN = 1.15;
export const BENCH_B: [number, number] = [1.2, 3.2];
export const SUN_POT: V3 = [1.72, BENCH_TOP, 0.62];
export const CUPBOARD: V3 = [2.62, BENCH_TOP, 0.52];

/* flowers, fruit and seeds: two tomatoes for the bee, a third that fruits, and a seed in a jar */
export const TOMATO_A: V3 = [4.55, 0, 1.0];
export const TOMATO_B: V3 = [5.45, 0, 1.0];
export const TOMATO_C: V3 = [6.45, 0, 0.95];
export const HALF: V3 = [6.98, 0.44, 1.42];
export const SPROUT: V3 = [7.72, 0.44, 1.2];
export const CRATE_H = 0.44;

/* the playground: a bean on the bench, under the sky, a shade net or a box */
export const BENCH_C: [number, number] = [9.4, 11.4];
export const PLAY_POT: V3 = [10.4, BENCH_TOP, 0.62];
