// The lesson's landscape: a slice of the Earth's crust, cut out like a block of cake and set on a stand. Its front
// face, at z = Z1, is cut away to show what lies underground. Looking at it from the front (towards -z): a volcano
// on the left, cut in half so its pipe and its pool of magma show; granite mountains at the back; a river running
// down from them to a lake on the right, with layers of sand and mud piled up under the lake; a cliff of striped
// sandstone behind the lake with a dinosaur dig at its foot; and a marble quarry in the middle.

export type V3 = [number, number, number];

/** The block's edges, and how deep it goes. */
export const X0 = -16;
export const X1 = 16;
export const Z0 = -14;
export const Z1 = 4;
export const BOTTOM = -9;
/** The top of the cross-section picture (above the volcano's peak). */
export const TOP = 8;
/** The lake's water level. */
export const WATER = -0.35;

const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
/** 0 at a, 1 at b, smoothly (a may be larger than b). */
export const ramp = (a: number, b: number, x: number) => {
  const t = clamp01((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};

/** The volcano: its middle sits on the front edge, so the cut goes straight down through it. */
export const VOLCANO: V3 = [-10, 0, Z1];
const PEAK = 7.4;
const BASE_R = 8.2;
/** The magma chamber, seen in the cut: its middle and half its width and height. */
export const CHAMBER: V3 = [-10, -5.9, Z1];
export const CHAMBER_R: [number, number] = [3.1, 1.55];
/** The granite that cooled slowly underground, seen in the cut. */
export const PLUTON: V3 = [0.2, -5.4, Z1];
export const PLUTON_R: [number, number] = [3.2, 2.1];
/** Where rock is squeezed and baked beside the magma: the folded bands in the cut. */
export const SQUEEZE: V3 = [-4.6, -6.1, Z1];

/** The granite mountains at the back: x, z, height, spread. */
const PEAKS: [number, number, number, number][] = [
  [0, -10.6, 5.3, 3.5],
  [4.6, -11.6, 4.3, 3.1],
  [-4.2, -12, 3.7, 3.1],
  [2.2, -8.2, 1.7, 2.4],
];
export const MOUNTAIN: V3 = [0, 0, -10.6];

/** The river, from the foot of the mountains to the lake. */
export const RIVER: [number, number][] = [
  [0.6, -7.2],
  [1.6, -5.8],
  [3.2, -4.9],
  [4.8, -4.4],
  [6.3, -3.4],
  [7.8, -2.4],
  [9.8, -1.2],
];

/** The sandstone cliff: a high flat-topped hill at the back right, its steep face looking towards the reader. */
const MESA_H = 4.4;
const mesa = (x: number, z: number) =>
  MESA_H * ramp(7, 8.7, x) * ramp(-7.7, -8.9, z);

const lake = (x: number, z: number) =>
  -1.8 * ramp(7.3, 9.8, x) * ramp(-4.9, -2.6, z);

/** Distance from (x, z) to the river's middle line. */
export function riverDist(x: number, z: number) {
  let best = Infinity;
  for (let i = 0; i < RIVER.length - 1; i++) {
    const [ax, az] = RIVER[i];
    const [bx, bz] = RIVER[i + 1];
    const dx = bx - ax;
    const dz = bz - az;
    const t = clamp01(((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz));
    best = Math.min(best, Math.hypot(x - ax - dx * t, z - az - dz * t));
  }
  return best;
}

/** The marble quarry: a pit cut in steps. */
export const QUARRY: V3 = [-3.4, 0, -1.4];

/** Gentle bumps for the plains, and rougher ones for the mountains. */
const wobble = (x: number, z: number) =>
  0.5 * Math.sin(x * 0.9 + z * 0.4) * Math.sin(z * 0.7 - x * 0.3) +
  0.25 * Math.sin(x * 2.1 + 1.3) * Math.sin(z * 1.9 + 0.7);

export function volcanoH(x: number, z: number) {
  const r = Math.hypot(x - VOLCANO[0], z - VOLCANO[2]);
  const cone = PEAK * Math.pow(clamp01(1 - r / BASE_R), 1.2);
  const crater = 1.2 * (1 - ramp(0.35, 1.5, r));
  return cone - crater;
}

/** How much of a spot is mountain, 0..1. */
export function mountainAt(x: number, z: number) {
  let h = 0;
  for (const [px, pz, ph, pr] of PEAKS)
    h += ph * Math.exp(-((x - px) ** 2 + (z - pz) ** 2) / (pr * pr));
  return h;
}

/** The height of the ground. */
export function groundY(x: number, z: number) {
  const m = mountainAt(x, z);
  let y =
    0.08 * wobble(x, z) + m + 0.32 * wobble(x * 1.9, z * 2.3) * ramp(0.4, 2, m);
  y = Math.max(y, volcanoH(x, z));
  y += mesa(x, z) + lake(x, z);
  // the river cuts a shallow channel, and the quarry a pit
  y -= 0.42 * (1 - ramp(0.25, 0.95, riverDist(x, z)));
  const q = Math.hypot(x - QUARRY[0], (z - QUARRY[2]) * 1.3);
  y -= 0.75 * (1 - ramp(0.9, 1.7, q));
  return y;
}

const on = (x: number, z: number, lift = 0): V3 => [x, groundY(x, z) + lift, z];

export const MESA_H_TOP = MESA_H;
/** The foot of the cliff's face. */
export const CLIFF: V3 = [12, 0, -8.2];

/** The tray of rock samples near the front, the big boulder that's cracking, the dig and the specimen stand. */
export const TRAY = on(2.6, 2.4);
export const BOULDER = on(4.4, -3.2);
export const BASALT = on(-4.6, 2.2);
export const DIG = on(11.4, -5.7);
export const DELTA = on(9.6, -1.3);
export const STAND = on(5.6, 2.6);
/** Fossils in the cut: a shell and a dinosaur's bones, each in its layer. */
export const SHELL: V3 = [12.6, -3.4, Z1];
export const BONES: V3 = [8.4, -2.78, Z1];
/** The middle of the layers under the lake, in the cut. */
export const LAYERS: V3 = [11, -3.6, Z1];
