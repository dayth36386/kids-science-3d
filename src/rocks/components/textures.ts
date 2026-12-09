// Textures drawn on a canvas when the stage starts, so the lesson needs no image files: the rocks themselves, the
// picture on the cut face of the block (the magma, the granite, the folded rock and the layers), the lava, the
// river's water, and Pip's face.
import * as THREE from "three";
import {
  BOTTOM,
  CHAMBER,
  CHAMBER_R,
  groundY,
  PLUTON,
  PLUTON_R,
  SQUEEZE,
  TOP,
  volcanoH,
  VOLCANO,
  X0,
  X1,
  Z1,
} from "@/rocks/lib/room";
import { rng } from "./world";

function canvas(w: number, h: number) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return [c, c.getContext("2d")!] as const;
}

function texture(c: HTMLCanvasElement, repeat?: [number, number], srgb = true) {
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  if (repeat) {
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(...repeat);
  }
  return t;
}

/** A soft round glow, white in the middle: tinted by the sprite that uses it. */
export function glowTexture() {
  const [c, g] = canvas(64, 64);
  const grad = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  grad.addColorStop(0, "rgba(255,255,255,1)");
  grad.addColorStop(0.25, "rgba(255,255,255,0.55)");
  grad.addColorStop(0.6, "rgba(255,255,255,0.12)");
  grad.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = grad;
  g.fillRect(0, 0, 64, 64);
  return texture(c);
}

/** A lumpy puff: a few soft blobs heaped together, for the volcano's steam and the dust at the dig. */
export function puffTexture(seed: number) {
  const [c, g] = canvas(256, 256);
  const r = rng(seed);
  for (let i = 0; i < 14; i++) {
    const a = r() * Math.PI * 2;
    const d = r() * 62;
    const x = 128 + Math.cos(a) * d;
    const y = 138 + Math.sin(a) * d * 0.55;
    const rad = 44 + r() * 40;
    const grad = g.createRadialGradient(x, y, 0, x, y, rad);
    grad.addColorStop(0, "rgba(255,255,255,0.55)");
    grad.addColorStop(0.55, "rgba(255,255,255,0.3)");
    grad.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = grad;
    g.fillRect(x - rad, y - rad, rad * 2, rad * 2);
  }
  return texture(c);
}

/** Fine speckle round a middle grey, laid over the ground so it doesn't look like plastic. */
export function grainTexture(repeat: [number, number]) {
  const [c, g] = canvas(256, 256);
  g.fillStyle = "#dcdcdc";
  g.fillRect(0, 0, 256, 256);
  const r = rng(5);
  for (let i = 0; i < 9000; i++) {
    const v = 150 + Math.floor(r() * 105);
    g.fillStyle = `rgba(${v},${v},${v},${0.35 + r() * 0.4})`;
    const s = r() < 0.9 ? 1 : 2;
    g.fillRect(Math.floor(r() * 256), Math.floor(r() * 256), s, s);
  }
  return texture(c, repeat);
}

/* ------------------------------------------------------------------ rocks */

type Painter = (
  g: CanvasRenderingContext2D,
  w: number,
  h: number,
  r: () => number,
) => void;

/** Little angular grains in the given colours: crystals, sand, or glitter. */
function grains(
  g: CanvasRenderingContext2D,
  w: number,
  h: number,
  r: () => number,
  n: number,
  size: [number, number],
  colors: string[],
) {
  for (let i = 0; i < n; i++) {
    const x = r() * w;
    const y = r() * h;
    const s = size[0] + r() * (size[1] - size[0]);
    g.fillStyle = colors[Math.floor(r() * colors.length)];
    g.beginPath();
    const k = 4 + Math.floor(r() * 3);
    const a0 = r() * Math.PI;
    for (let j = 0; j < k; j++) {
      const a = a0 + (j / k) * Math.PI * 2;
      const d = s * (0.6 + r() * 0.5);
      const px = x + Math.cos(a) * d;
      const py = y + Math.sin(a) * d * 0.8;
      if (j) g.lineTo(px, py);
      else g.moveTo(px, py);
    }
    g.closePath();
    g.fill();
  }
}

const PAINT = {
  // pink feldspar, grey glassy quartz and black specks of mica, all in big interlocking crystals
  granite: ((g, w, h, r) => {
    g.fillStyle = "#d8b3a3";
    g.fillRect(0, 0, w, h);
    grains(g, w, h, r, 900, [5, 11], ["#e7a48e", "#f0c2ae", "#c98a76"]);
    grains(g, w, h, r, 700, [4, 9], ["#e8e4dc", "#cfcac2", "#f6f3ee"]);
    grains(g, w, h, r, 420, [2, 5], ["#1f1b1b", "#2f2a29", "#3d3634"]);
  }) as Painter,
  // dark and fine, with a few round holes where gas bubbled out of the lava
  basalt: ((g, w, h, r) => {
    g.fillStyle = "#3b393a";
    g.fillRect(0, 0, w, h);
    grains(g, w, h, r, 5000, [0.6, 1.4], ["#2a2829", "#4a4748", "#57524f"]);
    for (let i = 0; i < 40; i++) {
      const s = 2 + r() * 4;
      g.fillStyle = "#1c1a1b";
      g.beginPath();
      g.ellipse(r() * w, r() * h, s, s * 0.8, 0, 0, Math.PI * 2);
      g.fill();
    }
  }) as Painter,
  // warm sandy grains, in faint bands
  sandstone: ((g, w, h, r) => {
    g.fillStyle = "#d6a56b";
    g.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 14 + r() * 10) {
      g.fillStyle =
        r() < 0.5 ? "rgba(166,98,52,0.22)" : "rgba(246,214,160,0.3)";
      g.fillRect(0, y, w, 5 + r() * 6);
    }
    grains(
      g,
      w,
      h,
      r,
      6000,
      [0.7, 1.6],
      ["#c08a52", "#ecc895", "#b5764a", "#f3dcb0"],
    );
  }) as Painter,
  // pale grey, with bits of old shells
  limestone: ((g, w, h, r) => {
    g.fillStyle = "#d9d3c2";
    g.fillRect(0, 0, w, h);
    grains(g, w, h, r, 2500, [0.6, 1.4], ["#c9c2ae", "#e8e3d6", "#bdb59f"]);
    g.lineWidth = 1.6;
    for (let i = 0; i < 70; i++) {
      const x = r() * w;
      const y = r() * h;
      const s = 3 + r() * 6;
      g.strokeStyle = r() < 0.5 ? "#a99f88" : "#f1ede4";
      g.beginPath();
      g.arc(x, y, s, r() * Math.PI, r() * Math.PI + Math.PI * 0.9);
      g.stroke();
    }
  }) as Painter,
  // light and dark minerals squeezed into wavy stripes
  gneiss: ((g, w, h, r) => {
    g.fillStyle = "#c9c1bd";
    g.fillRect(0, 0, w, h);
    for (let k = 0; k < 22; k++) {
      const y0 = (k / 22) * h;
      g.strokeStyle = k % 2 ? "#3a3534" : "#e8e0d8";
      g.lineWidth = 3 + r() * 5;
      g.beginPath();
      for (let x = 0; x <= w; x += 8) {
        const y = y0 + Math.sin((x / w) * Math.PI * 4 + k * 0.4) * 7;
        if (x) g.lineTo(x, y);
        else g.moveTo(x, y);
      }
      g.stroke();
    }
    grains(g, w, h, r, 1200, [0.8, 2], ["#e7a48e", "#2a2524", "#f4efe8"]);
  }) as Painter,
  // sugary, glittering and pale pink: sand grains welded together
  quartzite: ((g, w, h, r) => {
    g.fillStyle = "#ead9cf";
    g.fillRect(0, 0, w, h);
    grains(
      g,
      w,
      h,
      r,
      4000,
      [0.8, 2],
      ["#f6ece6", "#dcc2b5", "#fffaf6", "#d3b3a5"],
    );
  }) as Painter,
  // smooth white with grey veins
  marble: ((g, w, h, r) => {
    g.fillStyle = "#f2efea";
    g.fillRect(0, 0, w, h);
    grains(g, w, h, r, 1500, [0.6, 1.4], ["#e6e1d9", "#faf8f4"]);
    for (let i = 0; i < 9; i++) {
      g.strokeStyle = `rgba(120,118,125,${0.25 + r() * 0.35})`;
      g.lineWidth = 0.8 + r() * 2.2;
      g.beginPath();
      let x = r() * w;
      let y = r() * h;
      g.moveTo(x, y);
      for (let j = 0; j < 6; j++) {
        x += (r() - 0.3) * 90;
        y += (r() - 0.5) * 60;
        g.quadraticCurveTo(x - 20 * r(), y + 20 * r(), x, y);
      }
      g.stroke();
    }
  }) as Painter,
};

export type RockKind = keyof typeof PAINT;

const rockCache = new Map<string, THREE.Texture>();
/** A rock's look, wrapped round a lumpy ball. `zoom` paints the grains bigger, for the magnifying glass. */
export function rockTexture(kind: RockKind, zoom = 1) {
  const id = `${kind}:${zoom}`;
  const hit = rockCache.get(id);
  if (hit) return hit;
  const [c, g] = canvas(512, 256);
  g.scale(zoom, zoom);
  PAINT[kind](g, 512 / zoom, 256 / zoom, rng(kind.length * 31 + zoom));
  const t = texture(c);
  t.wrapS = THREE.RepeatWrapping;
  rockCache.set(id, t);
  return t;
}

/* ------------------------------------------------------------------ the cut face */

/** Pixels per metre on the cut face's picture. */
const PX = 64;
const FW = (X1 - X0) * PX;
const FH = (TOP - BOTTOM) * PX;
const fx = (x: number) => (x - X0) * PX;
const fy = (y: number) => (TOP - y) * PX;
const profile = (x: number) => groundY(x, Z1);

/** The bands of rock under the lake, from the newest on top down to the oldest. */
export const BAND_TOP = -1.85;
export const BAND = 0.62;
const BAND_COLORS = [
  "#b3a084", // fresh sand and mud
  "#d1a467", // sandstone, with the dinosaur
  "#d9d1bb", // limestone, with the shell
  "#7b7265", // shale
  "#bf7a4d", // red sandstone
  "#8f8270", // mudstone
  "#d4b680", // sandstone
  "#6c645a", // shale
  "#cdc4ab", // limestone
  "#a8663f", // red sandstone
];
export const BANDS = BAND_COLORS.length;
/** The top of band `i` (0 is the newest) at `x`. */
export const bandY = (i: number, x: number) =>
  BAND_TOP - BAND * i + 0.1 * Math.sin(x * 0.45 + i * 0.8);

/** A blob: an ellipse with a wobbly edge, as a path. */
function blob(
  g: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  r: () => number,
  wobble = 0.12,
) {
  const k = 64;
  const bumps = Array.from({ length: 6 }, () => [
    r() * 6.28,
    1 + Math.floor(r() * 4),
  ]);
  g.beginPath();
  for (let i = 0; i <= k; i++) {
    const a = (i / k) * Math.PI * 2;
    let m = 1;
    for (const [p, f] of bumps) m += (wobble / 3) * Math.sin(a * f + p);
    const x = fx(cx + Math.cos(a) * rx * m);
    const y = fy(cy + Math.sin(a) * ry * m);
    if (i) g.lineTo(x, y);
    else g.moveTo(x, y);
  }
  g.closePath();
}

/** Clips to the ground under the top edge of the cut face. */
function clipToBlock(g: CanvasRenderingContext2D) {
  g.beginPath();
  g.moveTo(fx(X0), fy(BOTTOM));
  for (let x = X0; x <= X1 + 1e-6; x += 0.05) g.lineTo(fx(x), fy(profile(x)));
  g.lineTo(fx(X1), fy(BOTTOM));
  g.closePath();
  g.clip();
}

/** A picture drawn on its own canvas, then faded out at its edges by `fade`. */
function layer(
  paint: (g: CanvasRenderingContext2D) => void,
  fade: (g: CanvasRenderingContext2D) => void,
) {
  const [c, g] = canvas(FW, FH);
  paint(g);
  g.globalCompositeOperation = "destination-in";
  fade(g);
  return c;
}

/** The magma chamber and the pipe up to the crater. */
function magma(g: CanvasRenderingContext2D, bright: boolean) {
  const [cx, cy] = [CHAMBER[0], CHAMBER[1]];
  // the heat round the chamber
  const halo = g.createRadialGradient(
    fx(cx),
    fy(cy),
    0,
    fx(cx),
    fy(cy),
    4.8 * PX,
  );
  halo.addColorStop(
    0,
    bright ? "rgba(255,120,30,0.45)" : "rgba(255,120,40,0.4)",
  );
  halo.addColorStop(1, "rgba(255,120,40,0)");
  g.fillStyle = halo;
  g.fillRect(0, 0, FW, FH);
  // the pipe up to the crater, a little wobbly
  const top = volcanoH(VOLCANO[0], Z1) + 0.05;
  const w = 0.3;
  g.beginPath();
  for (let y = cy; y <= top; y += 0.2)
    g.lineTo(fx(cx - w + 0.08 * Math.sin(y * 1.7)), fy(y));
  for (let y = top; y >= cy; y -= 0.2)
    g.lineTo(fx(cx + w + 0.08 * Math.sin(y * 1.3 + 1)), fy(y));
  g.closePath();
  const pipe = g.createLinearGradient(fx(cx - w), 0, fx(cx + w), 0);
  pipe.addColorStop(0, "#c8361a");
  pipe.addColorStop(0.5, "#ffc24a");
  pipe.addColorStop(1, "#c8361a");
  g.fillStyle = pipe;
  g.fill();
  // the chamber itself, hottest in the middle
  blob(g, cx, cy, CHAMBER_R[0], CHAMBER_R[1], rng(23), 0.18);
  const pool = g.createRadialGradient(
    fx(cx),
    fy(cy),
    0,
    fx(cx),
    fy(cy),
    CHAMBER_R[0] * PX,
  );
  pool.addColorStop(0, "#fff0a0");
  pool.addColorStop(0.35, "#ffbb3a");
  pool.addColorStop(0.8, "#f05a1c");
  pool.addColorStop(1, "#a8240f");
  g.fillStyle = pool;
  g.fill();
}

/** The picture on the cut face: what lies under the ground, all the way down. */
export function sectionTexture() {
  const [c, g] = canvas(FW, FH);
  const r = rng(17);
  g.save();
  clipToBlock(g);

  // the deep rock, browner and warmer the deeper it goes
  const deep = g.createLinearGradient(0, fy(1), 0, fy(BOTTOM));
  deep.addColorStop(0, "#9b8a78");
  deep.addColorStop(0.55, "#86705f");
  deep.addColorStop(1, "#6a4434");
  g.fillStyle = deep;
  g.fillRect(0, 0, FW, FH);
  const heat = g.createLinearGradient(0, fy(-7), 0, fy(BOTTOM));
  heat.addColorStop(0, "rgba(255,110,40,0)");
  heat.addColorStop(1, "rgba(255,110,40,0.5)");
  g.fillStyle = heat;
  g.fillRect(0, 0, FW, FH);
  // faint old cracks and seams
  for (let i = 0; i < 90; i++) {
    g.strokeStyle = `rgba(${r() < 0.5 ? "60,45,35" : "200,185,165"},0.12)`;
    g.lineWidth = 1 + r() * 2;
    g.beginPath();
    let x = r() * FW;
    let y = fy(-0.5) + r() * (FH - fy(-0.5));
    g.moveTo(x, y);
    for (let j = 0; j < 5; j++)
      g.lineTo((x += 20 + r() * 50), (y += (r() - 0.5) * 18));
    g.stroke();
  }
  grains(
    g,
    FW,
    FH,
    r,
    9000,
    [0.8, 2],
    ["rgba(60,45,35,0.25)", "rgba(230,215,195,0.25)"],
  );

  // the volcano's inside: sheets of old lava, one on another, the shape of the cone, down to the old ground
  g.save();
  g.beginPath();
  g.moveTo(fx(X0), fy(-0.5));
  for (let x = X0; x <= -1.8; x += 0.05)
    g.lineTo(fx(x), fy(Math.max(-0.5, volcanoH(x, Z1))));
  g.lineTo(fx(-1.8), fy(-0.5));
  g.closePath();
  g.fillStyle = "#4e423e";
  g.fill();
  g.clip();
  g.lineWidth = 0.2 * PX;
  g.lineJoin = "round";
  for (let k = 1; k < 20; k++) {
    g.strokeStyle = k % 2 ? "rgba(30,22,20,0.35)" : "rgba(120,100,90,0.3)";
    g.beginPath();
    for (let x = X0; x <= -1.8; x += 0.1) {
      const y = volcanoH(x, Z1) - k * 0.42;
      if (x === X0) g.moveTo(fx(x), fy(y));
      else g.lineTo(fx(x), fy(y));
    }
    g.stroke();
  }
  g.restore();

  // the layers under the lake, laid down one after another, faded in towards the land
  const bottomBand = bandY(BANDS, 10);
  g.drawImage(
    layer(
      (l) => {
        l.fillStyle = "#c2a47a";
        l.fillRect(fx(4), 0, FW, fy(BAND_TOP - 0.1));
        for (let i = 0; i < BANDS; i++) {
          l.save();
          l.fillStyle = BAND_COLORS[i];
          l.beginPath();
          for (let x = 4; x <= X1 + 0.2; x += 0.2)
            l.lineTo(fx(x), fy(bandY(i, x)));
          for (let x = X1 + 0.2; x >= 4; x -= 0.2)
            l.lineTo(fx(x), fy(bandY(i + 1, x)));
          l.closePath();
          l.fill();
          l.clip();
          // sand grains in the sandy bands, bits of shell in the limy ones
          if ([1, 4, 6, 9].includes(i))
            grains(
              l,
              FW,
              FH,
              r,
              2400,
              [0.8, 1.8],
              ["rgba(120,70,30,0.3)", "rgba(255,240,210,0.35)"],
            );
          if ([2, 8].includes(i)) {
            l.strokeStyle = "rgba(140,128,105,0.6)";
            l.lineWidth = 1.5;
            for (let s = 0; s < 120; s++) {
              l.beginPath();
              l.arc(
                fx(4 + r() * 12),
                fy(bandY(i, 0) - r() * BAND),
                2 + r() * 4,
                0,
                Math.PI,
              );
              l.stroke();
            }
          }
          l.restore();
          // a dark line where one layer meets the next
          l.strokeStyle = "rgba(60,45,35,0.35)";
          l.lineWidth = 2;
          l.beginPath();
          for (let x = 4; x <= X1 + 0.2; x += 0.2)
            l.lineTo(fx(x), fy(bandY(i, x)));
          l.stroke();
        }
      },
      (l) => {
        const side = l.createLinearGradient(fx(4.3), 0, fx(6.4), 0);
        side.addColorStop(0, "rgba(0,0,0,0)");
        side.addColorStop(1, "rgba(0,0,0,1)");
        l.fillStyle = side;
        l.fillRect(0, 0, FW, fy(bottomBand + 0.15));
        const under = l.createLinearGradient(
          0,
          fy(bottomBand + 0.15),
          0,
          fy(bottomBand - 0.4),
        );
        under.addColorStop(0, "rgba(0,0,0,1)");
        under.addColorStop(1, "rgba(0,0,0,0)");
        l.fillStyle = under;
        l.fillRect(fx(6.4), fy(bottomBand + 0.15), FW, FH);
      },
    ),
    0,
    0,
  );

  // rock squeezed and baked beside the magma, folded into wavy stripes
  const [sx, sy] = [SQUEEZE[0], SQUEEZE[1]];
  g.drawImage(
    layer(
      (l) => {
        const colors = ["#5f5878", "#c3bbd2", "#7b6f93", "#ddd5e6", "#4a4362"];
        l.lineWidth = 0.24 * PX;
        for (let j = 0; j < 26; j++) {
          l.strokeStyle = colors[j % colors.length];
          l.beginPath();
          for (let x = sx - 3.4; x <= sx + 3.4; x += 0.08) {
            const y =
              sy + (j - 13) * 0.2 + 0.5 * Math.sin((x - sx) * 1.5 + j * 0.12);
            l.lineTo(fx(x), fy(y));
          }
          l.stroke();
        }
      },
      (l) => {
        const m = l.createRadialGradient(
          fx(sx),
          fy(sy),
          0.6 * PX,
          fx(sx),
          fy(sy),
          2.7 * PX,
        );
        m.addColorStop(0, "rgba(0,0,0,1)");
        m.addColorStop(0.72, "rgba(0,0,0,0.92)");
        m.addColorStop(1, "rgba(0,0,0,0)");
        // squashed into an oval, wider than it is tall
        l.translate(fx(sx), fy(sy));
        l.scale(1, 0.72);
        l.translate(-fx(sx), -fy(sy));
        l.fillStyle = m;
        l.fillRect(0, 0, FW, FH * 2);
      },
    ),
    0,
    0,
  );

  // granite that cooled slowly underground: big speckled crystals
  g.save();
  blob(g, PLUTON[0], PLUTON[1], PLUTON_R[0], PLUTON_R[1], rng(19), 0.2);
  g.fillStyle = "#d9a99a";
  g.fill();
  g.strokeStyle = "rgba(110,70,60,0.5)";
  g.lineWidth = 5;
  g.stroke();
  g.clip();
  grains(g, FW, FH, r, 5000, [3, 7], ["#e7a48e", "#f2c8b6", "#c98a76"]);
  grains(g, FW, FH, r, 4000, [3, 6], ["#ebe7df", "#d3cec6"]);
  grains(g, FW, FH, r, 2600, [1.5, 3.5], ["#231e1e", "#3a3331"]);
  g.restore();

  magma(g, false);

  // the soil on top: brown, with grass on the plains
  g.lineJoin = "round";
  g.strokeStyle = "#6b4a2f";
  g.lineWidth = 0.5 * PX;
  g.beginPath();
  for (let x = -2.2; x <= 7.4; x += 0.1) g.lineTo(fx(x), fy(profile(x)));
  g.stroke();
  g.strokeStyle = "#5f9a45";
  g.lineWidth = 0.18 * PX;
  g.stroke();
  g.restore();
  return texture(c);
}

/** What glows on the cut face: only the magma and its pipe. */
export function sectionGlowTexture() {
  const [c, g] = canvas(FW / 2, FH / 2);
  g.scale(0.5, 0.5);
  g.fillStyle = "#000";
  g.fillRect(0, 0, FW, FH);
  g.save();
  clipToBlock(g);
  magma(g, true);
  g.restore();
  return texture(c);
}

/** The block's other sides: plain layered rock, darker as it goes down. */
export function sideTexture() {
  const [c, g] = canvas(512, 512);
  const r = rng(29);
  const deep = g.createLinearGradient(0, 0, 0, 512);
  deep.addColorStop(0, "#9b8a78");
  deep.addColorStop(1, "#6a4434");
  g.fillStyle = deep;
  g.fillRect(0, 0, 512, 512);
  for (let y = 40; y < 512; y += 10 + r() * 26) {
    g.fillStyle = `rgba(${r() < 0.5 ? "60,45,35" : "220,200,175"},${0.08 + r() * 0.1})`;
    g.fillRect(0, y, 512, 3 + r() * 10);
  }
  grains(
    g,
    512,
    512,
    r,
    4000,
    [0.8, 1.8],
    ["rgba(60,45,35,0.25)", "rgba(230,215,195,0.25)"],
  );
  const t = texture(c);
  t.wrapS = THREE.RepeatWrapping;
  return t;
}

/* ------------------------------------------------------------------ lava, water and Pip */

/** A lava flow, from the crater (left) to where it has cooled (right): bright, then crusting over, then black rock. */
export function lavaTexture(glow: boolean) {
  const [c, g] = canvas(1024, 64);
  const r = rng(glow ? 41 : 43);
  const grad = g.createLinearGradient(0, 0, 1024, 0);
  if (glow) {
    grad.addColorStop(0, "#ffe27a");
    grad.addColorStop(0.35, "#ff7a1f");
    grad.addColorStop(0.7, "#5a1206");
    grad.addColorStop(1, "#000000");
  } else {
    grad.addColorStop(0, "#ffd35a");
    grad.addColorStop(0.3, "#ff7a1f");
    grad.addColorStop(0.62, "#7a2b1a");
    grad.addColorStop(1, "#353031");
  }
  g.fillStyle = grad;
  g.fillRect(0, 0, 1024, 64);
  // plates of dark crust, more of them further from the crater
  for (let i = 0; i < 260; i++) {
    const u = Math.pow(r(), 0.6);
    const s = 3 + r() * 9;
    g.fillStyle = glow ? "rgba(0,0,0,0.85)" : `rgba(40,34,34,${0.3 + 0.6 * u})`;
    g.beginPath();
    g.ellipse(u * 1024, r() * 64, s * 1.4, s, r() * 3, 0, Math.PI * 2);
    g.fill();
  }
  return texture(c);
}

/** Running water: blue with pale streaks along the flow. */
export function riverTexture() {
  const [c, g] = canvas(256, 128);
  const r = rng(47);
  g.fillStyle = "#4e9fc9";
  g.fillRect(0, 0, 256, 128);
  for (let i = 0; i < 90; i++) {
    g.strokeStyle = `rgba(225,245,255,${0.15 + r() * 0.35})`;
    g.lineWidth = 1 + r() * 2;
    const y = r() * 128;
    const x = r() * 256;
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(x + 20 + r() * 50, y + (r() - 0.5) * 4);
    g.stroke();
  }
  return texture(c, [6, 1]);
}

/** Pip's look: a smooth grey-brown pebble with a few speckles, and a face on the front. */
export function pebbleTexture() {
  const [c, g] = canvas(512, 256);
  const r = rng(53);
  const grad = g.createLinearGradient(0, 0, 0, 256);
  grad.addColorStop(0, "#cdc3b4");
  grad.addColorStop(1, "#a3978a");
  g.fillStyle = grad;
  g.fillRect(0, 0, 512, 256);
  grains(
    g,
    512,
    256,
    r,
    1500,
    [0.8, 2.2],
    ["rgba(90,80,70,0.35)", "rgba(255,250,240,0.4)"],
  );
  // a pale band of quartz round the middle, as river pebbles often have
  g.strokeStyle = "rgba(245,240,230,0.7)";
  g.lineWidth = 9;
  g.beginPath();
  for (let x = 0; x <= 512; x += 8) g.lineTo(x, 196 + Math.sin(x / 40) * 6);
  g.stroke();
  // the face looks out along +z, a quarter of the way round the texture
  const cx = 128;
  for (const dx of [-24, 24]) {
    g.fillStyle = "#ffffff";
    g.beginPath();
    g.ellipse(cx + dx, 112, 13, 16, 0, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = "#1c1a24";
    g.beginPath();
    g.ellipse(cx + dx + 1, 115, 8, 10, 0, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = "#ffffff";
    g.beginPath();
    g.arc(cx + dx + 4, 110, 3, 0, Math.PI * 2);
    g.fill();
  }
  g.fillStyle = "rgba(240,140,130,0.7)";
  for (const dx of [-42, 42]) {
    g.beginPath();
    g.ellipse(cx + dx, 136, 10, 6, 0, 0, Math.PI * 2);
    g.fill();
  }
  g.strokeStyle = "#1c1a24";
  g.lineWidth = 5;
  g.lineCap = "round";
  g.beginPath();
  g.arc(cx, 128, 14, 0.2 * Math.PI, 0.8 * Math.PI);
  g.stroke();
  return texture(c);
}

/** The dig's tent: orange and cream stripes. */
export function tentTexture() {
  const [c, g] = canvas(256, 64);
  for (let i = 0; i < 8; i++) {
    g.fillStyle = i % 2 ? "#f6ead2" : "#f0873c";
    g.fillRect(i * 32, 0, 32, 64);
  }
  return texture(c);
}
