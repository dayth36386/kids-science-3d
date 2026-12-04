/**
 * Where everything stands on the kitchen counter. The counter top is at y = 0 and runs from left to right along x,
 * one station per part of the lesson: the materials, the stove, the glasses of water, and the tools for separating.
 * The stage and the scene keys both read these, so the camera always finds what it is meant to look at.
 */
export type V3 = [number, number, number];

export const COUNTER = { x0: -11.2, x1: 12.6, z0: -2.0, z1: 2.3, depth: 0.5 };
export const WALL_Z = -2.05;

/* materials */
export const POT: V3 = [-8.9, 0, -0.55];
export const POT_R = 0.82;
export const POT_H = 0.72;
export const BAND: V3 = [-7.35, 0, 0.95];
export const SPATULA: V3 = [-7.7, 0, -1.2];
export const JAR: V3 = [-6.25, 0, -0.55];
export const CUP: V3 = [-5.55, 0, 0.55];

/* the stove */
export const HOB: V3 = [-3.2, 0, -0.35];
export const CHOC_PAN: V3 = [-3.85, 0, -0.35];
export const EGG_PAN: V3 = [-2.5, 0, -0.35];
export const PAN_R = 0.55;
export const MOULD: V3 = [-3.25, 0, 1.15];
export const CANDLE: V3 = [-1.3, 0, -0.95];

/* glasses of water */
export const GLASS_R = 0.36;
export const GLASS_H = 1.05;
export const WATER_H = 0.78;
export const SALT_GLASS: V3 = [1.35, 0, 0.25];
export const SUGAR_GLASS: V3 = [2.45, 0, -0.35];
export const SAND_GLASS: V3 = [3.55, 0, 0.25];
export const OIL_GLASS: V3 = [4.6, 0, -0.35];

/* separating */
export const SIEVE: V3 = [7.0, 0, 0.6];
export const FUNNEL: V3 = [8.2, 0, -0.55];
export const SETTLE: V3 = [9.25, 0, 0.55];
export const MAGNET: V3 = [10.3, 0, -0.45];
export const DISH: V3 = [11.4, 0, 0.45];

export const add = (a: V3, b: V3): V3 => [
  a[0] + b[0],
  a[1] + b[1],
  a[2] + b[2],
];
