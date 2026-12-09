export type V3 = [number, number, number];

/*
 * Where everything stands in the music room, from left to right along the floor (+x), with the back wall behind
 * (-z) and the reader in front (+z). One place for these numbers, so the stations, Chirp's hover spots and the
 * camera keys all agree.
 */

/** The teacher's desk, with a ruler over its edge and a tuning fork by a bowl of water. */
export const DESK: V3 = [-10.6, 0, 0.3];
export const DESK_H = 0.74;
/** The big drum with rice on its skin. */
export const DRUM: V3 = [-8.0, 0, 0.75];
export const DRUM_R = 0.42;
export const DRUM_H = 0.62;
/** The rows of air between the drum and the string telephone. */
export const AIR_FROM = -7.35;
export const AIR_TO = -5.25;
export const AIR_Y = 0.42;
/** The two paper cups of the string telephone, each on a stool. */
export const CUP_A: V3 = [-4.35, 0.78, 0.8];
export const CUP_B: V3 = [-2.75, 0.78, 0.8];
/** The ranat, a Thai xylophone, on the floor. */
export const RANAT: V3 = [0.6, 0, 0.85];
/** The glass bottles on a low table. */
export const BOTTLES: V3 = [2.75, 0, 0.7];
export const TABLE_H = 0.55;
/** The two drums for soft and hard hits, and how far the sound spreads from the hard one. */
export const SOFT: V3 = [4.55, 0, 0.75];
export const HARD: V3 = [5.6, 0, 0.75];
export const NEAR: V3 = [6.4, 0, 1.0];
export const FAR: V3 = [7.85, 0, 1.0];
/** The playground's one-string box on its table, and the screen that draws its sound. */
export const MONO: V3 = [10.2, 0, 0.85];
export const MONO_H = 0.7;
export const SCOPE: V3 = [11.25, 0, 0.45];
/** The big model of an ear on its stand. */
export const EAR: V3 = [13.0, 0, 0.6];
export const EAR_Y = 1.05;
/** The loudspeaker, and the side wall that sends sound back. */
export const SPEAKER: V3 = [14.55, 0, -0.85];
export const WALL_X = 16.2;
export const ECHO_FROM: V3 = [14.45, 1.0, 1.35];
