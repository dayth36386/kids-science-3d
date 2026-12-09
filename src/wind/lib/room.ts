export type V3 = [number, number, number];

/*
 * Where everything stands on the beach. The shore runs north and south along x = 0: the sea is to the west (-x), the
 * sand and the village to the east (+x), and the reader looks north (-z) up the beach, so the sea is always on the
 * left and the land on the right. One place for these numbers, so the stations, Kit's hover spots and the camera
 * keys all agree.
 */

/** How high the ground is at (x, z). Near the stations only x matters: the beach is the same all along. */
export function groundY(x: number, z = 0) {
  if (x < 0) return Math.max(-2.2, x * 0.16 - x * x * 0.004);
  const sand = Math.min(x, 8) * 0.026;
  const grass = x > 8 ? (x - 8) * 0.03 : 0;
  // low hills far inland, to the east
  const hills =
    x > 20
      ? Math.pow((x - 20) / 18, 2) *
        (5 + 2.2 * Math.sin(z * 0.11) + 1.3 * Math.sin(z * 0.27 + 1))
      : 0;
  return sand + grass + hills;
}
const on = (x: number, z: number): V3 => [x, groundY(x, z), z];

/** Where the sand gives way to grass. */
export const GRASS_X = 8;

/** The beach hut, with a windsock, a pinwheel, a beach ball and a wind chime beside it. */
export const HUT = on(10.4, 2.2);
export const WINDSOCK = on(5.8, 3.4);
export const PINWHEEL = on(6.9, 4.7);
export const BALL = on(7.7, 5.5);

/** A patch of hot sand in the midday Sun, and where the hot-air balloon goes up. */
export const HOT = on(6.6, -3.2);
export const BALLOON = on(8.4, -5.4);

/** The middle of the big picture of a breeze: air going round between the sea and the land. */
export const BREEZE = on(0, -13);
/** The two big thermometers: one on the sand, one on a buoy in the sea. */
export const LAND_T = on(4.6, -12.2);
export const SEA_T: V3 = [-4.6, 0, -12.2];
/** Where children fly kites on the beach. */
export const KITES = on(3.0, -9.2);

/** The fishing boats' wooden pier, and where the boats moor by day and fish at night. */
export const PIER = on(0.8, -23);
export const MOORED_X = -2.2;
export const AT_SEA_X = -17;

/** A garden in the village: a bush that gathers dew, and the low ground where fog settles. */
export const GARDEN = on(10.2, -31);
export const FOG: V3 = [12, 0.4, -33];

/** The weather post: a tall windsock over a compass painted on a platform. */
export const POST = on(3.4, -40);
