/**
 * Where everything stands in the field, in metres. The ground is y = 0 and the reader looks in from +z, over a
 * meadow, a farmyard, a big tree, a rice paddy and a pond, laid out from left to right in the order the lesson tells
 * them. Low hills and palm trees stand far behind.
 */
export type V3 = [number, number, number];

/* the food chain: grass in the sun, a grasshopper, a frog, a snake on a rock and a hawk on a post */
export const GRASS: V3 = [-9.1, 0, 1.15];
export const HOPPER: V3 = [-8.72, 0, 1.3];
export const FROG: V3 = [-8.15, 0, 1.2];
export const ROCK: V3 = [-7.45, 0, 0.95];
export const ROCK_H = 0.22;
export const POST: V3 = [-6.65, 0, 0.75];
export const POST_H = 1.15;
/** where the sunlight comes from in the chain's first step, high on the left */
export const SUN_AT: V3 = [-10.6, 2.9, 1.9];

/* who eats what: a buffalo grazing, a frog by a puddle snapping at a fly, and a hen */
export const BUFFALO: V3 = [-3.7, 0, 0.55];
export const PUDDLE: V3 = [-2.05, 0, 1.35];
export const HEN: V3 = [-0.75, 0, 1.05];

/* decomposers: a fallen log and dead leaves under the big tree, and a young tree growing beside them */
export const TREE: V3 = [2.0, 0, -0.6];
export const LOG: V3 = [2.1, 0, 0.95];
export const SAPLING: V3 = [3.15, 0, 1.2];

/* the food web, and the playground: a rice paddy with its bank of earth round it */
export const PADDY: V3 = [6.6, 0, 0.85];
export const PADDY_W = 2.8;
export const PADDY_D = 1.6;
/** the hawk's post in the corner of the paddy */
export const WEB_POST: V3 = [8.25, 0, 0.15];

/* homes: a pond with a fish and a duck, and a tree trunk where a moth hides */
export const POND: V3 = [11.3, 0, 1.0];
export const POND_R = 1.05;
export const TRUNK: V3 = [13.05, 0, 0.55];
