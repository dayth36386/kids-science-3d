export type V3 = [number, number, number];

/*
 * Where everything stands in the workshop, from left to right along the floor (+x), with the back wall behind (-z)
 * and the reader in front (+z). Most stations sit on one long workbench. One place for these numbers, so the
 * stations, Glim's hover spots and the camera keys all agree.
 */

/** The long workbench: where it runs, how deep it is and how high its top is. */
export const BENCH_FROM = -11.2;
export const BENCH_TO = 11.6;
export const BENCH_Z = 0.25;
export const BENCH_D = 1.0;
export const BENCH_H = 0.8;

/** The big model battery, lying on its side. */
export const CELL: V3 = [-9.3, BENCH_H, 0.3];
/** The first loop: a battery, two wires and a bulb, with one wire that can be pulled off. */
export const LOOP: V3 = [-6.6, BENCH_H, 0.3];
/** The big glass bulb, opened up to show the thin wire inside. */
export const BULB: V3 = [-4.2, BENCH_H, 0.15];
/** The loop with a switch in it. */
export const SWITCH: V3 = [-1.7, BENCH_H, 0.3];
/** The tester: a battery and a bulb with two clips, and a tray of things to try between them. */
export const TEST: V3 = [1.3, BENCH_H, 0.2];
/** The big cut-open cable: copper inside, plastic outside. */
export const CORD: V3 = [4.0, BENCH_H, 0.25];
/** One battery and a dim bulb, beside two batteries and a bright one. */
export const CELLS: V3 = [6.4, BENCH_H, 0.3];
/** Two bulbs in a row, and two bulbs side by side. */
export const SERIES: V3 = [8.75, BENCH_H, 0.3];
export const PARALLEL: V3 = [10.65, BENCH_H, 0.3];
/** The wall socket with a lamp plugged in, and a worn cable on the floor. */
export const SOCKET: V3 = [14.2, 0.45, -2.6];
export const FRAYED: V3 = [13.4, 0, 0.6];
/** The playground's board, on a table of its own. */
export const PLAY: V3 = [17.2, 0, 0.55];
export const PLAY_H = 0.72;
/** The far right wall of the room. */
export const WALL_X = 19.4;
