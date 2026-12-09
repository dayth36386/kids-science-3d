// The Moon's face and the globe on the table, drawn on a canvas when the stage starts, so the lesson needs no image
// files. Each map is wrapped round a ball the usual way (longitude across, latitude down), and the noise that roughs it
// up is sampled round a cylinder, so the left and right edges meet without a seam.
import * as THREE from "three";
import { rng } from "./world";

function canvas(w: number, h: number) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return [c, c.getContext("2d")!] as const;
}

function texture(c: HTMLCanvasElement, srgb = true) {
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

/** A soft round glow, white in the middle: tinted by the sprite that uses it. */
export function glowTexture() {
  const [c, g] = canvas(128, 128);
  const grad = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  grad.addColorStop(0, "rgba(255,255,255,1)");
  grad.addColorStop(0.2, "rgba(255,255,255,0.6)");
  grad.addColorStop(0.5, "rgba(255,255,255,0.14)");
  grad.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = grad;
  g.fillRect(0, 0, 128, 128);
  return texture(c);
}

/* ------------------------------------------------------------------ noise */

function hash(x: number, y: number, z: number, seed: number) {
  let h = (x * 374761393 + y * 668265263 + z * 2147483647 + seed * 144269) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
}
const fade = (t: number) => t * t * (3 - 2 * t);
function noise3(x: number, y: number, z: number, seed: number) {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const zi = Math.floor(z);
  const xf = fade(x - xi);
  const yf = fade(y - yi);
  const zf = fade(z - zi);
  let v = 0;
  for (let dz = 0; dz < 2; dz++)
    for (let dy = 0; dy < 2; dy++)
      for (let dx = 0; dx < 2; dx++) {
        const w = (dx ? xf : 1 - xf) * (dy ? yf : 1 - yf) * (dz ? zf : 1 - zf);
        v += w * hash(xi + dx, yi + dy, zi + dz, seed);
      }
  return v;
}
/** Layered noise, 0..1, at a point on the map (u across 0..1, v down 0..1), seamless across the edges. */
function fbm(u: number, v: number, scale: number, seed: number, octaves = 4) {
  const a = u * Math.PI * 2;
  let x = Math.cos(a) * scale * 0.5;
  let z = Math.sin(a) * scale * 0.5;
  let y = v * scale;
  let sum = 0;
  let amp = 0.5;
  let norm = 0;
  for (let i = 0; i < octaves; i++) {
    sum += amp * noise3(x, y, z, seed + i);
    norm += amp;
    amp *= 0.5;
    x *= 2;
    y *= 2;
    z *= 2;
  }
  return sum / norm;
}

type RGB = [number, number, number];
const hex = (h: string): RGB => [
  parseInt(h.slice(1, 3), 16),
  parseInt(h.slice(3, 5), 16),
  parseInt(h.slice(5, 7), 16),
];
const mix = (a: RGB, b: RGB, t: number): RGB => [
  a[0] + (b[0] - a[0]) * t,
  a[1] + (b[1] - a[1]) * t,
  a[2] + (b[2] - a[2]) * t,
];
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const smooth = (a: number, b: number, x: number) => {
  const t = clamp01((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};

/**
 * Paints a `w` × `h` map with `paint(u, v)`, then hands the canvas over for drawing on top. The noise is worked out
 * at half the size and scaled up, which a soft surface doesn't miss, so the stage starts four times sooner.
 */
function painted(w: number, h: number, paint: (u: number, v: number) => RGB) {
  const sw = w >> 1;
  const sh = h >> 1;
  const [small, sg] = canvas(sw, sh);
  const img = sg.createImageData(sw, sh);
  for (let y = 0; y < sh; y++)
    for (let x = 0; x < sw; x++) {
      const [r, gr, b] = paint((x + 0.5) / sw, (y + 0.5) / sh);
      const i = (y * sw + x) * 4;
      img.data[i] = r;
      img.data[i + 1] = gr;
      img.data[i + 2] = b;
      img.data[i + 3] = 255;
    }
  sg.putImageData(img, 0, 0);
  const [c, g] = canvas(w, h);
  g.imageSmoothingQuality = "high";
  g.drawImage(small, 0, 0, w, h);
  return [c, g] as const;
}

/** Round craters: a dark floor and a bright rim on the sunny side. */
function craters(
  g: CanvasRenderingContext2D,
  w: number,
  h: number,
  n: number,
  seed: number,
  size: number,
) {
  const r = rng(seed);
  for (let i = 0; i < n; i++) {
    const x = r() * w;
    const y = h * (0.12 + r() * 0.76);
    const rad = size * (0.25 + Math.pow(r(), 3) * 1.6);
    // stretch sideways near the poles, where the map is stretched
    const sx = 1 / Math.max(0.35, Math.sin((y / h) * Math.PI));
    g.save();
    g.translate(x, y);
    g.scale(sx, 1);
    const floor = g.createRadialGradient(0, 0, 0, 0, 0, rad);
    floor.addColorStop(0, "rgba(40,36,34,0.35)");
    floor.addColorStop(0.75, "rgba(40,36,34,0.18)");
    floor.addColorStop(1, "rgba(40,36,34,0)");
    g.fillStyle = floor;
    g.beginPath();
    g.arc(0, 0, rad, 0, Math.PI * 2);
    g.fill();
    g.strokeStyle = "rgba(255,255,255,0.28)";
    g.lineWidth = Math.max(1, rad * 0.18);
    g.beginPath();
    g.arc(0, 0, rad * 0.9, Math.PI * 0.7, Math.PI * 1.6);
    g.stroke();
    g.restore();
  }
}

/* ------------------------------------------------------------------ the globe on the table */

const LAND: [number, number][][] = [
  // North America
  [
    [-168, 66],
    [-140, 70],
    [-110, 72],
    [-95, 72],
    [-80, 64],
    [-62, 58],
    [-55, 50],
    [-66, 44],
    [-76, 35],
    [-81, 25],
    [-90, 29],
    [-97, 26],
    [-97, 20],
    [-90, 16],
    [-83, 9],
    [-79, 8],
    [-86, 13],
    [-105, 21],
    [-115, 30],
    [-124, 40],
    [-125, 49],
    [-135, 58],
    [-152, 60],
    [-165, 61],
  ],
  // Greenland
  [
    [-55, 60],
    [-42, 60],
    [-20, 70],
    [-20, 82],
    [-60, 82],
    [-72, 77],
    [-55, 68],
  ],
  // South America
  [
    [-80, 9],
    [-72, 12],
    [-60, 10],
    [-50, 0],
    [-35, -6],
    [-40, -22],
    [-48, -28],
    [-58, -38],
    [-65, -55],
    [-72, -50],
    [-74, -40],
    [-71, -20],
    [-81, -5],
  ],
  // Africa
  [
    [-17, 15],
    [-17, 21],
    [-10, 30],
    [-5, 36],
    [10, 37],
    [20, 32],
    [32, 31],
    [35, 28],
    [43, 12],
    [51, 12],
    [42, -2],
    [40, -15],
    [35, -25],
    [20, -35],
    [15, -28],
    [12, -12],
    [9, -1],
    [5, 5],
    [-8, 5],
    [-15, 10],
  ],
  // Europe and Asia
  [
    [-10, 36],
    [-9, 43],
    [-2, 48],
    [-5, 58],
    [5, 62],
    [15, 70],
    [30, 71],
    [60, 70],
    [80, 73],
    [100, 78],
    [140, 73],
    [170, 70],
    [180, 66],
    [160, 60],
    [142, 50],
    [135, 43],
    [127, 35],
    [122, 30],
    [120, 22],
    [108, 21],
    [106, 10],
    [103, 10],
    [101, 13],
    [100, 8],
    [103, 2],
    [100, 5],
    [98, 9],
    [97, 16],
    [94, 16],
    [90, 22],
    [80, 15],
    [77, 8],
    [72, 20],
    [66, 25],
    [57, 26],
    [56, 23],
    [52, 17],
    [44, 12],
    [38, 20],
    [35, 30],
    [28, 37],
    [22, 37],
    [18, 41],
    [12, 44],
    [15, 40],
    [8, 44],
    [3, 43],
  ],
  // Great Britain
  [
    [-6, 50],
    [2, 52],
    [-2, 56],
    [-3, 58],
    [-6, 56],
  ],
  // Japan
  [
    [130, 31],
    [136, 34],
    [141, 36],
    [142, 45],
    [139, 40],
    [133, 35],
  ],
  // Borneo, Sumatra, Madagascar
  [
    [109, 1],
    [117, 7],
    [119, 1],
    [116, -4],
    [110, -3],
  ],
  [
    [95, 5],
    [98, 4],
    [106, -6],
    [102, -4],
  ],
  [
    [44, -13],
    [50, -15],
    [47, -25],
    [43, -22],
  ],
  // Australia
  [
    [114, -22],
    [122, -18],
    [130, -12],
    [137, -12],
    [142, -11],
    [146, -19],
    [153, -26],
    [150, -37],
    [140, -38],
    [132, -32],
    [115, -34],
  ],
];

/** Where Thailand is on Earth, in longitude and latitude. */
export const THAILAND: [number, number] = [101, 15];

export function earthTexture() {
  const W = 1024;
  const H = 512;
  const [, mg] = canvas(W, H);
  mg.fillStyle = "#000";
  mg.fillRect(0, 0, W, H);
  mg.fillStyle = "#fff";
  for (const poly of LAND) {
    mg.beginPath();
    poly.forEach(([lon, lat], i) => {
      const x = ((lon + 180) / 360) * W;
      const y = ((90 - lat) / 180) * H;
      if (i === 0) mg.moveTo(x, y);
      else mg.lineTo(x, y);
    });
    mg.closePath();
    mg.fill();
  }
  // Antarctica
  mg.fillRect(0, H * (160 / 180), W, H);
  const land = mg.getImageData(0, 0, W, H).data;
  const deep = hex("#1d4f9a");
  const sea = hex("#2f78c4");
  const green = hex("#4f8f3a");
  const dry = hex("#b99a5c");
  const ice = hex("#f2f6fa");
  const [c] = painted(W, H, (u, v) => {
    const x = Math.min(W - 1, Math.floor(u * W));
    const y = Math.min(H - 1, Math.floor(v * H));
    const n = fbm(u, v, 9, 31);
    const lat = 90 - v * 180;
    if (land[(y * W + x) * 4] > 127) {
      // deserts round the tropics, green elsewhere, ice near the poles
      const desert =
        smooth(0.15, 0.6, 1 - Math.abs(Math.abs(lat) - 24) / 14) *
        smooth(0.35, 0.6, n);
      const col = mix(mix(green, hex("#3c7a2e"), n), dry, desert);
      return mix(col, ice, smooth(62, 72, Math.abs(lat)));
    }
    return mix(
      mix(deep, sea, 0.4 + 0.6 * n),
      ice,
      smooth(76, 84, Math.abs(lat)),
    );
  });
  return texture(c);
}

/** Earth's clouds: white swirls on clear, for a ball just above the ground. */
/**
 * The Moon's dark "seas" (maria) on the side that faces us, so its face looks like the one kids know: longitude and
 * latitude of the middle, and size, in degrees.
 */
const MARIA: [number, number, number][] = [
  [-16, 33, 17],
  [17, 28, 10],
  [31, 8, 11],
  [59, 17, 7],
  [-55, 15, 22],
  [-40, 30, 14],
  [-17, -21, 10],
  [51, -8, 8],
  [36, -14, 6],
  [0, 56, 7],
  [-38, -28, 7],
];

/** The Moon: grey highland, the dark seas on its near side, and craters. Longitude 0 is the middle of the map. */
export function moonTexture() {
  const W = 1024;
  const H = 512;
  const high = hex("#b9b8b5");
  const low = hex("#dedcd8");
  const sea = hex("#6f706f");
  const [c, g] = painted(W, H, (u, v) => {
    const lon = u * 360 - 180;
    const lat = 90 - v * 180;
    const edge = (fbm(u, v, 9, 7) - 0.5) * 0.8;
    const coslat = Math.cos((lat * Math.PI) / 180);
    let m = 0;
    for (const [x, y, r] of MARIA) {
      const d = Math.hypot((lon - x) * coslat, lat - y) / r;
      m = Math.max(m, smooth(1.15, 0.6, d + edge));
    }
    const land = mix(high, low, smooth(0.35, 0.65, fbm(u, v, 6, 111)));
    return mix(land, sea, m * (0.8 + 0.2 * fbm(u, v, 14, 31)));
  });
  craters(g, W, H, 110, 11, 8);
  return texture(c);
}
