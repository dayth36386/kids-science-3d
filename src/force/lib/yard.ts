/**
 * Where everything stands in the school playground. The ground is at y = 0 and the stations run from left to right
 * along x, one per part of the lesson: the slide and the spring scale, the cart and the wall, the friction lanes,
 * the picnic table with the magnets, and the tug of war. The stage and the scene keys both read these, so the camera
 * always finds what it is meant to look at.
 */
export type V3 = [number, number, number];

/** Rolly, and every friend, is a ball this big. */
export const BALL_R = 0.25;

/* gravity: the slide tower, the slide, and the spring scale */
export const TOWER: V3 = [-9.0, 0, -0.2];
export const TOWER_H = 1.6;
export const TOWER_W = 1.0;
/** the slide runs down from the tower's right edge to the ground */
export const CHUTE_TOP: V3 = [-8.5, TOWER_H, -0.2];
export const CHUTE_BOTTOM: V3 = [-6.55, 0.18, -0.2];
export const CHUTE_END: V3 = [-6.1, 0.18, -0.2];
export const SCALE: V3 = [-4.9, 0, -1.2];
export const SCALE_BAR_H = 2.5;
/** how long the spring is with nothing in the basket, and how far each newton stretches it */
export const SPRING_REST = 0.42;
export const SPRING_PER_N = 0.11;
/** a ball weighs 2 newtons */
export const BALL_N = 2;

/* pushes and pulls: the cart, the wall and the clay */
export const CART_ROW = -0.55;
export const CART_REST: V3 = [-1.55, 0, CART_ROW];
export const CART_PUSHED: V3 = [-0.25, 0, CART_ROW];
export const WALL_X = 1.35;
export const TURN_ROW = 0.75;
export const CLAY: V3 = [-3.1, 0, 0.75];

/* friction: four lanes, one floor each, with a start line and a mat at the end */
export const LANE_X0 = 2.75;
/** one metre of lane, in scene units */
export const METRE = 1;
export const LANE_LEN = 5;
export const LANE_W = 0.62;
export const LANE_Z = { ice: -1.05, wood: -0.35, grass: 0.35, sand: 1.05 };
export const CRATE = 0.42;
/** the crate and the cart in front of the lanes, for the wheels */
export const WHEEL_ROW = 2.15;

/* magnets: the picnic table */
export const TABLE: V3 = [11.1, 0, -0.2];
export const TABLE_H = 0.74;
export const CLIPS: V3 = [10.45, TABLE_H, -0.25];
export const CARS: V3 = [11.75, TABLE_H, -0.2];

/* several forces: the tug of war, and the heavy crate */
export const ROPE_Y = 0.42;
export const TUG: V3 = [15.2, 0, -0.35];
export const HEAVY: V3 = [20.4, 0, 0.55];
export const HEAVY_S = 0.7;

export const add = (a: V3, b: V3): V3 => [
  a[0] + b[0],
  a[1] + b[1],
  a[2] + b[2],
];
