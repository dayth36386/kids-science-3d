// Textures drawn on a canvas when the stage starts, so the lesson needs no image files: the picture on the cut face
// of the block (the hill's soil on its rock, the layers under the village and the fault through them, the sea floor
// and the plate sliding under the land), the river's water, Tao's shell, and the two safety signs.
import * as THREE from "three";
import {
  BOTTOM,
  FAULT_BOTTOM,
  FAULT_TOP,
  groundY,
  hillAt,
  PLATE_BOTTOM,
  PLATE_TOP,
  plateY,
  shore,
  TOP,
  X0,
  X1,
  Z1,
} from "@/hazards/lib/room";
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

/** A lumpy puff: a few soft blobs heaped together, for clouds and dust. */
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

/** Little angular grains in the given colours: sand, gravel, specks of rock. */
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

/* ------------------------------------------------------------------ the cut face */

/** Pixels per metre on the cut face's picture. */
const PX = 64;
const FW = (X1 - X0) * PX;
const FH = (TOP - BOTTOM) * PX;
const fx = (x: number) => (x - X0) * PX;
const fy = (y: number) => (TOP - y) * PX;
const profile = (x: number) => groundY(x, Z1);

/** Where the fault is at depth `y`. */
export const faultX = (y: number) =>
  FAULT_TOP[0] +
  ((y - FAULT_TOP[1]) * (FAULT_BOTTOM[0] - FAULT_TOP[0])) /
    (FAULT_BOTTOM[1] - FAULT_TOP[1]);
/** How far the rock east of the fault has dropped since it last slipped. */
const THROW = 0.42;
/** How thick the soil is: thin on the plain, thick on the hill. */
const soil = (x: number) =>
  0.32 + 0.55 * Math.min(1, Math.max(0, (hillAt(x, Z1) - 0.2) / 1.3));

/** The layers under the village, top to bottom: sand, clay, gravel and old mud, on to the bedrock. */
const LAYERS = [
  "#b99a6f",
  "#8d7a66",
  "#c6ab80",
  "#7f6e60",
  "#a98d6a",
  "#6f6458",
];
const LAYER_TOP = -0.55;
const LAYER = 0.62;

/** Fills between two edges across the face, `top(x)` above and `bottom(x)` below. */
function fillBetween(
  g: CanvasRenderingContext2D,
  top: (x: number) => number,
  bottom: (x: number) => number,
  x0 = X0,
  x1 = X1,
) {
  g.beginPath();
  for (let x = x0; x <= x1 + 1e-6; x += 0.05) g.lineTo(fx(x), fy(top(x)));
  for (let x = x1; x >= x0 - 1e-6; x -= 0.05) g.lineTo(fx(x), fy(bottom(x)));
  g.closePath();
  g.fill();
}

/** The picture on the cut face: what lies under the ground and the sea, all the way down. */
export function sectionTexture() {
  const [c, g] = canvas(FW, FH);
  const r = rng(17);
  g.save();
  // clip to the ground under the top edge of the cut face
  g.beginPath();
  g.moveTo(fx(X0), fy(BOTTOM));
  for (let x = X0; x <= X1 + 1e-6; x += 0.05) g.lineTo(fx(x), fy(profile(x)));
  g.lineTo(fx(X1), fy(BOTTOM));
  g.closePath();
  g.clip();

  // the bedrock: grey, a little warmer the deeper it goes
  const deep = g.createLinearGradient(0, fy(0), 0, fy(BOTTOM));
  deep.addColorStop(0, "#8f8a85");
  deep.addColorStop(1, "#6b625c");
  g.fillStyle = deep;
  g.fillRect(0, 0, FW, FH);
  // its cracks and joints
  for (let i = 0; i < 70; i++) {
    g.strokeStyle = `rgba(${r() < 0.5 ? "50,45,42" : "200,195,190"},0.14)`;
    g.lineWidth = 1 + r() * 2;
    g.beginPath();
    let x = r() * FW;
    let y = fy(-2) + r() * (FH - fy(-2));
    g.moveTo(x, y);
    for (let j = 0; j < 4; j++)
      g.lineTo((x += (r() - 0.5) * 50), (y += 15 + r() * 30));
    g.stroke();
  }

  // the layers under the village, broken by the fault: east of it, they've dropped down
  const drop = (x: number, y: number) => (x > faultX(y) ? -THROW : 0);
  for (let i = 0; i < LAYERS.length; i++) {
    const top = (x: number) => {
      const y = LAYER_TOP - LAYER * i + 0.08 * Math.sin(x * 0.5 + i);
      return y + drop(x, y);
    };
    const shade = ramp01(i / LAYERS.length);
    g.fillStyle = LAYERS[i];
    g.globalAlpha = 1 - 0.15 * shade;
    fillBetween(g, top, (x) => top(x) - LAYER, -6.2, 15.6);
  }
  g.globalAlpha = 1;
  // the layers fade into the hill's rock at the left
  const hillFade = g.createLinearGradient(fx(-7.2), 0, fx(-5.2), 0);
  hillFade.addColorStop(0, "rgba(143,138,133,1)");
  hillFade.addColorStop(1, "rgba(143,138,133,0)");
  g.fillStyle = hillFade;
  g.fillRect(0, 0, fx(-5.2), FH);

  // the plate under the sea, sliding down under the land: dark, old sea-floor rock
  g.beginPath();
  g.moveTo(fx(PLATE_TOP[0]), fy(PLATE_TOP[1]));
  g.lineTo(fx(PLATE_BOTTOM[0]), fy(PLATE_BOTTOM[1]));
  g.lineTo(fx(PLATE_BOTTOM[0]) + 2 * PX, fy(BOTTOM) + PX);
  g.lineTo(fx(X1) + PX, fy(BOTTOM) + PX);
  g.lineTo(fx(X1) + PX, fy(PLATE_TOP[1] - 0.5));
  g.closePath();
  const plate = g.createLinearGradient(0, fy(-3), 0, fy(BOTTOM));
  plate.addColorStop(0, "#5d6676");
  plate.addColorStop(1, "#424a58");
  g.fillStyle = plate;
  g.fill();
  // its stripes, along the way it slides
  g.save();
  g.clip();
  g.strokeStyle = "rgba(255,255,255,0.08)";
  g.lineWidth = 0.12 * PX;
  for (let k = 1; k < 12; k++) {
    g.beginPath();
    g.moveTo(fx(PLATE_TOP[0] + 3), fy(PLATE_TOP[1] - 0.55 * k + 1.5));
    g.lineTo(fx(PLATE_BOTTOM[0] - 3), fy(PLATE_BOTTOM[1] - 0.55 * k - 6));
    g.stroke();
  }
  g.restore();

  // the soil: thin on the plain, thick and crumbly on the hill
  g.fillStyle = "#7b5434";
  fillBetween(
    g,
    (x) => profile(x) + 0.2,
    (x) => profile(x) - soil(x),
    X0,
    shore(Z1) - 0.4,
  );
  // rainwater soaked into the hill's soil
  g.save();
  g.beginPath();
  for (let x = X0; x <= -4.6; x += 0.05) g.lineTo(fx(x), fy(profile(x)));
  for (let x = -4.6; x >= X0; x -= 0.05)
    g.lineTo(fx(x), fy(profile(x) - soil(x)));
  g.closePath();
  g.clip();
  for (let i = 0; i < 900; i++) {
    g.fillStyle = `rgba(${r() < 0.5 ? "120,170,210" : "60,40,25"},${0.25 + r() * 0.3})`;
    g.beginPath();
    g.arc(r() * fx(-4.6), r() * FH, 1.5 + r() * 2.5, 0, Math.PI * 2);
    g.fill();
  }
  g.restore();
  // the slip line along the bottom of the hill's soil, where it can slide on the rock
  g.setLineDash([0.22 * PX, 0.14 * PX]);
  g.strokeStyle = "rgba(60,30,15,0.75)";
  g.lineWidth = 0.07 * PX;
  g.beginPath();
  for (let x = -10.2; x <= -5.6; x += 0.05)
    g.lineTo(fx(x), fy(profile(x) - soil(x)));
  g.stroke();
  g.setLineDash([]);
  // a weathered band under the soil
  g.fillStyle = "rgba(170,140,105,0.6)";
  fillBetween(
    g,
    (x) => profile(x) - soil(x),
    (x) => profile(x) - soil(x) - 0.35,
    X0,
    -4.8,
  );

  // sand on the sea floor
  g.fillStyle = "#cdb98f";
  fillBetween(
    g,
    (x) => profile(x) + 0.2,
    (x) => profile(x) - 0.22,
    shore(Z1) - 1.8,
    X1,
  );

  // the fault: a dark crack through the layers, down into the bedrock
  g.strokeStyle = "#7a2a22";
  g.lineWidth = 0.09 * PX;
  g.beginPath();
  g.moveTo(fx(FAULT_TOP[0]), fy(FAULT_TOP[1] + 0.3));
  for (let y = FAULT_TOP[1]; y >= BOTTOM; y -= 0.2)
    g.lineTo(fx(faultX(y) + 0.05 * Math.sin(y * 3)), fy(y));
  g.stroke();
  // and the edge where the sea's plate meets the land's
  g.strokeStyle = "#2b3140";
  g.lineWidth = 0.1 * PX;
  g.beginPath();
  g.moveTo(fx(PLATE_TOP[0]), fy(PLATE_TOP[1]));
  for (let x = PLATE_TOP[0]; x >= PLATE_BOTTOM[0]; x -= 0.2)
    g.lineTo(fx(x), fy(plateY(x) + 0.04 * Math.sin(x * 2)));
  g.stroke();

  grains(
    g,
    FW,
    FH,
    r,
    9000,
    [0.8, 2],
    ["rgba(50,40,30,0.22)", "rgba(235,225,210,0.22)"],
  );
  g.restore();

  // a dark rim along the top edge
  g.strokeStyle = "rgba(50,35,20,0.5)";
  g.lineWidth = 0.08 * PX;
  g.beginPath();
  for (let x = X0; x <= X1; x += 0.05) g.lineTo(fx(x), fy(profile(x)));
  g.stroke();
  return texture(c);
}

function ramp01(x: number) {
  return Math.min(1, Math.max(0, x));
}

/** The block's other sides: plain layered rock, darker as it goes down. */
export function sideTexture() {
  const [c, g] = canvas(512, 512);
  const r = rng(29);
  const deep = g.createLinearGradient(0, 0, 0, 512);
  deep.addColorStop(0, "#9a8f84");
  deep.addColorStop(1, "#6b625c");
  g.fillStyle = deep;
  g.fillRect(0, 0, 512, 512);
  for (let y = 40; y < 512; y += 10 + r() * 26) {
    g.fillStyle = `rgba(${r() < 0.5 ? "60,50,45" : "220,210,195"},${0.08 + r() * 0.1})`;
    g.fillRect(0, y, 512, 3 + r() * 10);
  }
  grains(
    g,
    512,
    512,
    r,
    4000,
    [0.8, 1.8],
    ["rgba(50,40,30,0.25)", "rgba(235,225,210,0.25)"],
  );
  const t = texture(c);
  t.wrapS = THREE.RepeatWrapping;
  return t;
}

/* ------------------------------------------------------------------ water, Tao and the signs */

/** Running water: blue with pale streaks along the flow. */
export function riverTexture() {
  const [c, g] = canvas(256, 128);
  const r = rng(47);
  g.fillStyle = "#5a9ec4";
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

/** Muddy floodwater: brown, with pale streaks where it flows. */
export function floodTexture() {
  const [c, g] = canvas(256, 256);
  const r = rng(49);
  g.fillStyle = "#9a8160";
  g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 140; i++) {
    g.strokeStyle = `rgba(235,220,190,${0.08 + r() * 0.18})`;
    g.lineWidth = 1 + r() * 1.5;
    const x = r() * 256;
    const y = r() * 256;
    g.beginPath();
    g.moveTo(x, y);
    g.quadraticCurveTo(
      x + 10 + r() * 14,
      y + (r() - 0.5) * 8,
      x + 22 + r() * 30,
      y + (r() - 0.5) * 4,
    );
    g.stroke();
  }
  return texture(c, [10, 10]);
}

/** Tao's shell: green plates edged in dark green, round the top of a dome. */
export function shellTexture() {
  const [c, g] = canvas(512, 256);
  const grad = g.createLinearGradient(0, 0, 0, 256);
  grad.addColorStop(0, "#7fbf5a");
  grad.addColorStop(0.5, "#5f9e44");
  grad.addColorStop(1, "#3e7a32");
  g.fillStyle = grad;
  g.fillRect(0, 0, 512, 256);
  g.strokeStyle = "#2d5a25";
  g.lineWidth = 7;
  g.lineJoin = "round";
  // a ring of plates round the middle, and a row round the rim
  const hex = (cx: number, cy: number, rx: number, ry: number) => {
    g.beginPath();
    for (let k = 0; k < 6; k++) {
      const a = (k / 6) * Math.PI * 2 + Math.PI / 6;
      g.lineTo(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry);
    }
    g.closePath();
    g.stroke();
  };
  for (let i = 0; i < 6; i++) hex(i * 85.3 + 42, 70, 40, 46);
  for (let i = 0; i < 10; i++) {
    g.beginPath();
    g.moveTo(i * 51.2, 128);
    g.lineTo(i * 51.2, 200);
    g.stroke();
  }
  g.beginPath();
  g.moveTo(0, 128);
  g.lineTo(512, 128);
  g.stroke();
  g.fillStyle = "#c9a85a";
  g.fillRect(0, 196, 512, 60);
  return texture(c);
}

/** The meeting-point sign: green, with four arrows pointing in to a group of people. */
export function meetSignTexture() {
  const [c, g] = canvas(256, 256);
  g.fillStyle = "#11834f";
  g.fillRect(0, 0, 256, 256);
  g.strokeStyle = "#fff";
  g.lineWidth = 10;
  g.strokeRect(14, 14, 228, 228);
  g.fillStyle = "#fff";
  // the people
  for (const [x, s] of [
    [128, 1],
    [92, 0.85],
    [164, 0.85],
  ] as const) {
    g.beginPath();
    g.arc(x, 112 - 6 * s, 11 * s, 0, Math.PI * 2);
    g.fill();
    g.fillRect(x - 10 * s, 128 - 6 * s, 20 * s, 34 * s);
  }
  // the arrows, from the corners in
  const arrow = (x: number, y: number, a: number) => {
    g.save();
    g.translate(x, y);
    g.rotate(a);
    g.beginPath();
    g.moveTo(0, -14);
    g.lineTo(18, 0);
    g.lineTo(0, 14);
    g.closePath();
    g.fill();
    g.fillRect(-24, -5, 26, 10);
    g.restore();
  };
  arrow(56, 56, Math.PI / 4);
  arrow(200, 56, (Math.PI * 3) / 4);
  arrow(56, 200, -Math.PI / 4);
  arrow(200, 200, (-Math.PI * 3) / 4);
  return texture(c);
}

/** The tsunami escape sign: blue, a wave behind a running figure, and an arrow up the hill. */
export function escapeSignTexture() {
  const [c, g] = canvas(256, 256);
  g.fillStyle = "#1b5fae";
  g.fillRect(0, 0, 256, 256);
  g.strokeStyle = "#fff";
  g.lineWidth = 10;
  g.strokeRect(14, 14, 228, 228);
  // the wave curling over
  g.fillStyle = "#fff";
  g.beginPath();
  g.moveTo(30, 200);
  g.bezierCurveTo(30, 110, 80, 70, 120, 80);
  g.bezierCurveTo(90, 95, 84, 130, 110, 140);
  g.bezierCurveTo(90, 150, 80, 180, 96, 200);
  g.closePath();
  g.fill();
  // the figure running up the slope
  g.beginPath();
  g.arc(172, 92, 12, 0, Math.PI * 2);
  g.fill();
  g.lineWidth = 12;
  g.lineCap = "round";
  g.strokeStyle = "#fff";
  g.beginPath();
  g.moveTo(166, 108);
  g.lineTo(154, 146);
  g.lineTo(136, 172);
  g.moveTo(154, 146);
  g.lineTo(178, 164);
  g.lineTo(184, 190);
  g.moveTo(162, 118);
  g.lineTo(142, 128);
  g.moveTo(164, 118);
  g.lineTo(190, 128);
  g.stroke();
  // the slope and the arrow up it
  g.lineWidth = 8;
  g.beginPath();
  g.moveTo(110, 214);
  g.lineTo(228, 150);
  g.stroke();
  g.beginPath();
  g.moveTo(222, 40);
  g.lineTo(222, 74);
  g.lineTo(188, 74);
  g.stroke();
  g.beginPath();
  g.moveTo(222, 40);
  g.lineTo(190, 72);
  g.stroke();
  return texture(c);
}

/** A first-aid box's lid: white, with a red cross. */
export function crossTexture() {
  const [c, g] = canvas(64, 64);
  g.fillStyle = "#f4f4f2";
  g.fillRect(0, 0, 64, 64);
  g.fillStyle = "#d93a2f";
  g.fillRect(25, 12, 14, 40);
  g.fillRect(12, 25, 40, 14);
  return texture(c);
}

/** The Thai flag on the school's pole. */
export function flagTexture() {
  const [c, g] = canvas(96, 64);
  const bands = [
    "#a51931",
    "#f4f5f8",
    "#2d2a4a",
    "#2d2a4a",
    "#f4f5f8",
    "#a51931",
  ];
  bands.forEach((col, i) => {
    g.fillStyle = col;
    g.fillRect(0, (i * 64) / 6, 96, 64 / 6 + 1);
  });
  return texture(c);
}
