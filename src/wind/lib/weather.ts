/*
 * The weather on the beach at any hour, worked out from simple rules: where the Sun is, how warm the land and the sea
 * are, which way the breeze blows and how hard, and when fog and dew come. Everything on the stage, the playground
 * and the thermometers reads from here, so they always agree.
 *
 * Hours run on past 24 (29 is 5 in the morning of the next day), so the story can keep moving forward through a
 * night; `clockHour` folds them back.
 */

const smooth = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

export const clockHour = (h: number) => ((h % 24) + 24) % 24;

/**
 * Where the Sun is at hour h, as a direction: it rises in the east (+x) at 6, stands nearly overhead at noon, a
 * little to the south (+z), and sets over the sea in the west (-x) at 18.
 */
export function sunDir(h: number, out: { x: number; y: number; z: number }) {
  const a = ((clockHour(h) - 6) / 12) * Math.PI;
  const up = Math.sin(a);
  out.x = Math.cos(a);
  out.y = up * 0.93;
  out.z = 0.36 * Math.max(up, -0.2) + 0.12;
  const n = Math.hypot(out.x, out.y, out.z);
  out.x /= n;
  out.y /= n;
  out.z /= n;
  return out;
}

/** How much daylight there is: 0 at night, 1 from mid-morning to mid-afternoon. */
export function daylight(h: number) {
  const c = clockHour(h);
  return smooth(5.2, 7.4, c) * (1 - smooth(17.6, 19.4, c));
}

/** How warm the sea is (°C): it hardly changes, day or night. */
export const seaTemp = (h: number) =>
  28.6 + 0.4 * Math.cos(((clockHour(h) - 16) / 24) * Math.PI * 2);

/**
 * How warm the land is (°C): much hotter than the sea in the early afternoon, much cooler before dawn, and about the
 * same around 8 in the morning and 8 in the evening, when the breeze turns round.
 */
export const landTemp = (h: number) =>
  seaTemp(h) + 0.2 + 4.2 * Math.cos(((clockHour(h) - 14) / 24) * Math.PI * 2);

/**
 * The daily breeze across the shore, in -1..1: plus blows in from the sea (a sea breeze, by day), minus blows out
 * from the land (a land breeze, at night). It is calm for a while around sunrise and sunset, when the land and the
 * sea are about as warm as each other.
 */
export function breeze(h: number) {
  const c = clockHour(h);
  const sea = smooth(9, 12, c) * (1 - smooth(17, 19.5, c));
  const land = c >= 12 ? smooth(20.5, 23, c) : 1 - smooth(6, 8.5, c);
  return 0.9 * sea - 0.6 * land;
}

/** The wind across the shore: the daily breeze, or the season's monsoon when `monsoon` (-1..1) says so. */
export function windAt(h: number, monsoon: number) {
  const m = Math.min(1, Math.abs(monsoon));
  return breeze(h) * (1 - m) + Math.sign(monsoon) * 0.95 * m;
}

/** How thick the morning fog is (0..1): it gathers before dawn and burns off as the Sun climbs. */
export function fogAt(h: number) {
  const c = clockHour(h);
  return smooth(3, 5, c) * (1 - smooth(7, 8.6, c));
}

/** How much dew is on the leaves (0..1): from late at night until the morning Sun dries it. */
export function dewAt(h: number) {
  const c = clockHour(h);
  return c > 12 ? smooth(22, 26, c) : 1 - smooth(7.5, 9.5, c);
}

/** How far out the fishing boats are (0 moored, 1 far out): they sail out at dusk and come home in the morning. */
export function boatsOut(h: number) {
  const c = clockHour(h);
  return c > 12 ? smooth(19, 21.5, c) : 1 - smooth(6.5, 9, c);
}
