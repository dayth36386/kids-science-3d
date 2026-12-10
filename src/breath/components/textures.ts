// Textures drawn on a canvas when the stage starts, so the field needs no image files.
import * as THREE from "three";
import { rng } from "./world";

export function canvas(w: number, h: number) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return [c, c.getContext("2d")!] as const;
}

export function texture(c: HTMLCanvasElement, repeat?: [number, number]) {
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  if (repeat) {
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(...repeat);
  }
  return t;
}

/** Freckles of colour across a tile, drawn across its edges too so it repeats without a seam. */
function speckle(
  g: CanvasRenderingContext2D,
  size: number,
  colors: string[],
  count: number,
  r: () => number,
  rMin: number,
  rMax: number,
) {
  for (let i = 0; i < count; i++) {
    g.fillStyle = colors[Math.floor(r() * colors.length)];
    const s = rMin + r() * (rMax - rMin);
    const x = r() * size;
    const y = r() * size;
    for (const dx of [-size, 0, size])
      for (const dy of [-size, 0, size]) {
        g.beginPath();
        g.ellipse(x + dx, y + dy, s, s * 0.8, r() * 3, 0, Math.PI * 2);
        g.fill();
      }
  }
}

/** The school field: mown grass in broad light and dark stripes. */
export function grassTexture(repeat: [number, number]) {
  const [c, g] = canvas(256, 256);
  g.fillStyle = "#7fbf4d";
  g.fillRect(0, 0, 256, 128);
  g.fillStyle = "#74b444";
  g.fillRect(0, 128, 256, 128);
  speckle(
    g,
    256,
    ["#6aa83e", "#8cc95a", "#79b84a", "#93cf62"],
    2200,
    rng(3),
    0.6,
    1.8,
  );
  return texture(c, repeat);
}

/** The running track: red rubber, grainy, with white lines between the lanes. Lanes run along u. */
export function trackTexture(repeat: number, lanes: number) {
  const [c, g] = canvas(256, 512);
  g.fillStyle = "#c2523b";
  g.fillRect(0, 0, 256, 512);
  speckle(
    g,
    256,
    ["#b54a34", "#cd5c44", "#a8432f", "#d46a50"],
    3000,
    rng(9),
    0.5,
    1.4,
  );
  g.fillStyle = "#f7efe6";
  for (let i = 0; i <= lanes; i++) {
    const y = Math.round((i / lanes) * 504) + 2;
    g.fillRect(0, y - 3, 256, 6);
  }
  const t = texture(c);
  t.wrapS = THREE.RepeatWrapping;
  t.repeat.set(repeat, 1);
  return t;
}

/** A pale glow, bright in the middle and fading out. */
export function glowTexture() {
  const [c, g] = canvas(64, 64);
  const grad = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  grad.addColorStop(0, "rgba(255,255,255,1)");
  grad.addColorStop(0.35, "rgba(255,255,255,0.45)");
  grad.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = grad;
  g.fillRect(0, 0, 64, 64);
  return texture(c);
}

/** Lung: soft pink, mottled like a sponge. */
export function lungTexture() {
  const [c, g] = canvas(256, 256);
  g.fillStyle = "#f2a3ad";
  g.fillRect(0, 0, 256, 256);
  const r = rng(21);
  speckle(g, 256, ["#ec8f9b", "#f7b9c0", "#e8828f", "#fac6cc"], 900, r, 2, 7);
  speckle(g, 256, ["rgba(176,74,92,0.35)"], 160, r, 1, 2.2);
  return texture(c, [3, 2]);
}

/** Heart muscle: deep red with fine fibres running round it. */
export function muscleTexture(base = "#b8323f") {
  const [c, g] = canvas(256, 256);
  g.fillStyle = base;
  g.fillRect(0, 0, 256, 256);
  const r = rng(33);
  g.lineCap = "round";
  for (let i = 0; i < 220; i++) {
    const y = r() * 256;
    const tilt = (r() - 0.5) * 18;
    g.strokeStyle = r() > 0.5 ? "rgba(255,170,170,0.16)" : "rgba(80,10,20,0.2)";
    g.lineWidth = 1 + r() * 2;
    g.beginPath();
    for (const dy of [-256, 0, 256]) {
      g.moveTo(-10, y + dy);
      g.bezierCurveTo(80, y + dy + tilt, 170, y + dy - tilt, 266, y + dy);
    }
    g.stroke();
  }
  return texture(c, [2, 2]);
}

/** The diaphragm: a sheet of muscle with fibres fanning out from the middle. */
export function diaphragmTexture() {
  const [c, g] = canvas(256, 256);
  g.fillStyle = "#c9545c";
  g.fillRect(0, 0, 256, 256);
  const r = rng(44);
  for (let i = 0; i < 160; i++) {
    const x = r() * 256;
    g.strokeStyle =
      r() > 0.5 ? "rgba(255,190,190,0.22)" : "rgba(90,15,25,0.22)";
    g.lineWidth = 1 + r() * 2.5;
    g.beginPath();
    g.moveTo(x, 0);
    g.lineTo(x + (r() - 0.5) * 20, 256);
    g.stroke();
  }
  return texture(c);
}

/** Smooth pale stone for the plinth and the stands. */
export function stoneTexture() {
  const [c, g] = canvas(128, 128);
  g.fillStyle = "#ece7dc";
  g.fillRect(0, 0, 128, 128);
  speckle(g, 128, ["#e2dccf", "#f4f0e8", "#d9d2c4"], 500, rng(51), 0.6, 1.6);
  return texture(c, [2, 1]);
}

/** The school building's long wall: cream render, a row of blue windows upstairs and down. */
export function schoolTexture(bays: number) {
  const [c, g] = canvas(64 * bays, 128);
  g.fillStyle = "#f3e3b8";
  g.fillRect(0, 0, c.width, 128);
  g.fillStyle = "#fbf8ef";
  g.fillRect(0, 60, c.width, 8);
  g.fillRect(0, 122, c.width, 6);
  for (let i = 0; i < bays; i++) {
    const x = i * 64 + 14;
    for (const y of [16, 78]) {
      g.fillStyle = "#fbf8ef";
      g.fillRect(x - 3, y - 3, 42, 34);
      g.fillStyle = "#6f9fbd";
      g.fillRect(x, y, 36, 28);
      g.fillStyle = "#8fbfd6";
      g.fillRect(x, y, 17, 28);
    }
  }
  return texture(c);
}

/** Thailand's flag: red, white, blue twice as wide, white, red. */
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

/* ------------------------------------------------------------------ the scoreboard */

/** What the scoreboard shows: Ploy's pulse and breathing, or the day's dust reading. */
export type BoardFace = { aqi: boolean; bpm: number; breaths: number };

export const BOARD_PX: [number, number] = [1024, 620];

function heartIcon(
  g: CanvasRenderingContext2D,
  x: number,
  y: number,
  s: number,
) {
  g.beginPath();
  g.moveTo(x, y + s * 0.35);
  g.bezierCurveTo(
    x - s * 1.1,
    y - s * 0.45,
    x - s * 0.45,
    y - s * 1.05,
    x,
    y - s * 0.45,
  );
  g.bezierCurveTo(
    x + s * 0.45,
    y - s * 1.05,
    x + s * 1.1,
    y - s * 0.45,
    x,
    y + s * 0.35,
  );
  g.fill();
}

function lungsIcon(
  g: CanvasRenderingContext2D,
  x: number,
  y: number,
  s: number,
) {
  for (const side of [-1, 1]) {
    g.beginPath();
    g.ellipse(
      x + side * s * 0.42,
      y + s * 0.05,
      s * 0.34,
      s * 0.55,
      side * -0.18,
      0,
      Math.PI * 2,
    );
    g.fill();
  }
  g.fillRect(x - s * 0.06, y - s * 0.75, s * 0.12, s * 0.55);
}

function maskIcon(
  g: CanvasRenderingContext2D,
  x: number,
  y: number,
  s: number,
) {
  g.beginPath();
  g.roundRect(x - s * 0.6, y - s * 0.35, s * 1.2, s * 0.7, s * 0.25);
  g.fill();
  g.lineWidth = s * 0.08;
  g.beginPath();
  g.moveTo(x - s * 0.6, y - s * 0.2);
  g.lineTo(x - s * 0.95, y - s * 0.4);
  g.moveTo(x + s * 0.6, y - s * 0.2);
  g.lineTo(x + s * 0.95, y - s * 0.4);
  g.stroke();
}

/** Draws the board's face: big friendly numbers that need no words, so it reads the same in Thai and English. */
export function drawBoard(g: CanvasRenderingContext2D, face: BoardFace) {
  const [w, h] = BOARD_PX;
  g.fillStyle = "#14213d";
  g.fillRect(0, 0, w, h);
  g.strokeStyle = "#ffd166";
  g.lineWidth = 10;
  g.strokeRect(14, 14, w - 28, h - 28);
  g.textAlign = "center";
  g.textBaseline = "middle";
  const font = (px: number) =>
    `800 ${px}px "Arial Rounded MT Bold", "Helvetica Neue", Arial, sans-serif`;
  if (face.aqi) {
    // the dust reading: a big red dot, the number and a mask
    g.fillStyle = "#e23b3b";
    g.beginPath();
    g.arc(250, h / 2 + 10, 170, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = "#ffffff";
    g.font = font(70);
    g.fillText("PM2.5", 250, h / 2 - 70);
    g.font = font(150);
    g.fillText("92", 250, h / 2 + 50);
    g.fillStyle = "#ffffff";
    g.strokeStyle = "#ffffff";
    maskIcon(g, 720, h / 2 - 40, 190);
    // the colour scale underneath, from good to very bad
    const scale = ["#3bb3e0", "#53c26b", "#f5d33b", "#f08c2e", "#e23b3b"];
    scale.forEach((col, i) => {
      g.fillStyle = col;
      g.fillRect(500 + i * 85, 420, 80, 46);
    });
    g.strokeStyle = "#ffffff";
    g.lineWidth = 8;
    g.strokeRect(500 + 4 * 85 - 4, 416, 88, 54);
    return;
  }
  // pulse on the left, breathing on the right
  g.fillStyle = "#ff5a6e";
  heartIcon(g, 256, 170, 92);
  g.fillStyle = "#8fd3ff";
  lungsIcon(g, 768, 170, 110);
  g.font = font(190);
  g.fillStyle = "#ffffff";
  g.fillText(String(Math.round(face.bpm)), 256, 400);
  g.fillText(String(Math.round(face.breaths)), 768, 400);
  g.fillStyle = "#ffd166";
  g.fillRect(w / 2 - 4, 70, 8, h - 140);
}
