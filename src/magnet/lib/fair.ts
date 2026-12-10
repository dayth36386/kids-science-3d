/**
 * Where everything stands at the temple fair, in metres. The ground is y = 0 and the reader looks from +z towards
 * -z, with the Ferris wheel and the temple far behind. In the order the lesson tells them, left to right: the magnet
 * fishing pool, the tray of things to test, the poles table, the iron-filings table, the compass stall with its big
 * globe, the drinks stall with its fridge, and the scrap shop's crane. North, for the compasses, is +x.
 */
export type V3 = [number, number, number];

export const TABLE_H = 0.78;

/* the fishing pool: a round paddling pool, its rod on a post at the back */
export const POOL: V3 = [0, 0, 0];
export const POOL_R = 0.95;
export const WATER_Y = 0.27;
export const ROD_POST: V3 = [-0.25, 0, -1.25];

/* the testing tray, and the magnet on its arm that hovers over it */
export const TRAY: V3 = [3.1, TABLE_H, 0.1];
export const TRAY_W = 1.25;
export const TRAY_D = 0.42;
export const HOVER_Y = TRAY[1] + 0.55;

/* the poles table: the clip pile on the left, the toy cars' track on the right */
export const POLES: V3 = [6.2, TABLE_H, 0];
export const CLIPS: V3 = [5.75, TABLE_H, 0.05];
export const TRACK: V3 = [6.75, TABLE_H, 0.05];

/* the iron-filings table: the paper and its magnet, and the glass of water */
export const FILINGS: V3 = [9.15, TABLE_H, 0.05];
export const SHEET_W = 1.0;
export const SHEET_D = 0.62;
export const GLASS: V3 = [9.95, TABLE_H, 0.05];

/* the compass stall: a magnet hanging from a frame, a compass beside it, and a big globe behind */
export const HANG: V3 = [12.0, TABLE_H, 0.05];
export const HANG_Y = TABLE_H + 0.42;
export const COMPASS: V3 = [12.55, TABLE_H, 0.18];
export const GLOBE: V3 = [13.45, 1.55, -0.85];
export const GLOBE_R = 0.62;

/* the drinks stall's fridge, and the scrap shop's crane over its heap of cans */
export const FRIDGE: V3 = [15.6, 0, -0.1];
export const HEAP: V3 = [18.4, 0, 0.1];
export const CRANE_BASE: V3 = [19.7, 0, -1.0];
export const CRANE_TOP_Y = 3.1;
