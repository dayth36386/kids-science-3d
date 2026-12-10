/**
 * Where everything stands on the school field, in metres. The ground is y = 0 and the reader looks from +z towards
 * -z, with the school buildings far behind. In the order the lesson tells them, left to right: the giant see-through
 * statue, the air-sac model and the heart model on their stands, and Ploy on the running track beside the scoreboard.
 */
export type V3 = [number, number, number];

export const add = (a: V3, b: V3): V3 => [
  a[0] + b[0],
  a[1] + b[1],
  a[2] + b[2],
];

/* the statue: a child twice as tall as a house door, on a low plinth, facing the reader; its left is +x */
export const STATUE: V3 = [0, 0, 0];
export const PLINTH_H = 0.35;
export const HEAD: V3 = [0, 3.95, 0];
export const HEAD_R = 0.52;
export const NOSTRIL: V3 = [0, 3.8, 0.49];
/** the windpipe runs from the throat down to where it splits in two */
export const THROAT: V3 = [0, 3.42, 0.04];
export const SPLIT: V3 = [0, 2.98, 0.02];
/** the middle of each lung (right lung on the statue's right, -x), and their half sizes */
export const LUNG_R: V3 = [-0.28, 2.68, 0];
export const LUNG_L: V3 = [0.28, 2.66, 0];
export const LUNG_SIZE: V3 = [0.23, 0.37, 0.21];
/** the heart sits between the lungs, a little to the statue's left and towards the front */
export const HEART_IN: V3 = [0.07, 2.5, 0.12];
export const HEART_IN_R = 0.13;
/** the top of the diaphragm's dome when breathing out */
export const DIAPHRAGM_Y = 2.3;
export const SHOULDER_Y = 3.12;
export const HIP_Y = 1.75;
export const HAND_R: V3 = [-0.98, 1.86, 0.06];
export const HAND_L: V3 = [0.98, 1.86, 0.06];
export const FOOT_R: V3 = [-0.27, 0.48, 0.12];
export const FOOT_L: V3 = [0.27, 0.48, 0.12];

/* the models on their stands */
export const STAND_H = 1.0;
export const SAC: V3 = [2.95, 1.78, 0.2];
export const HEART: V3 = [5.75, 1.9, 0.25];

/* the running track along the front of the field, Ploy on it, and the scoreboard behind her */
export const TRACK_Z: [number, number] = [2.5, 4.3];
export const PLOY: V3 = [11.2, 0, 3.4];
export const BOARD: V3 = [13.3, 0, 1.2];
export const BOARD_W = 1.9;
export const BOARD_H = 1.15;
export const BOARD_Y = 2.25;
