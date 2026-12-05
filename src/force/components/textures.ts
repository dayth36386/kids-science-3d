// Small textures drawn on a canvas when the stage starts, so the playground needs no image files.
import * as THREE from "three";
import { rng } from "./world";

function canvas(w: number, h: number) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return [c, c.getContext("2d")!] as const;
}

function texture(c: HTMLCanvasElement, repeat?: [number, number]) {
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  if (repeat) {
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(...repeat);
  }
  return t;
}

/** Speckles of `colors` over a base, for grass, rubber flooring and sand. */
function speckle(
  base: string,
  colors: string[],
  count: number,
  size: [number, number],
  seed: number,
  repeat: [number, number],
) {
  const [c, g] = canvas(256, 256);
  g.fillStyle = base;
  g.fillRect(0, 0, 256, 256);
  const r = rng(seed);
  for (let i = 0; i < count; i++) {
    g.fillStyle = colors[Math.floor(r() * colors.length)];
    const s = size[0] + r() * (size[1] - size[0]);
    const x = r() * 256;
    const y = r() * 256;
    // drawn three times across the edges, so the tile repeats without a seam
    for (const dx of [-256, 0, 256])
      for (const dy of [-256, 0, 256]) {
        g.beginPath();
        g.ellipse(x + dx, y + dy, s, s * 0.8, r() * 3, 0, Math.PI * 2);
        g.fill();
      }
  }
  return texture(c, repeat);
}

/** The school field: short grass, a little patchy. */
export const grassTexture = (repeat: [number, number]) =>
  speckle(
    "#86c46a",
    ["#7ab95f", "#93cf74", "#6fae57", "#9dd37c"],
    2600,
    [1, 3.2],
    11,
    repeat,
  );

/** The soft rubber floor under the play things: blue, in little crumbs of colour. */
export const rubberTexture = (repeat: [number, number]) =>
  speckle(
    "#74b3da",
    ["#649fca", "#86c2e6", "#5891bd", "#9bd0ec", "#f4cf72"],
    5200,
    [0.6, 1.5],
    5,
    repeat,
  );

/** Sand for the last lane: pale and grainy. */
export const sandTexture = (repeat: [number, number]) =>
  speckle(
    "#ecd3a0",
    ["#e0c38b", "#f4e0b6", "#d4b47a", "#fff1d2"],
    4200,
    [0.6, 1.6],
    23,
    repeat,
  );

/** Ice for the first lane: pale blue, with white scratches from skates. */
export function iceTexture(repeat: [number, number]) {
  const [c, g] = canvas(256, 256);
  const grad = g.createLinearGradient(0, 0, 256, 256);
  grad.addColorStop(0, "#d6f1fb");
  grad.addColorStop(1, "#bfe6f6");
  g.fillStyle = grad;
  g.fillRect(0, 0, 256, 256);
  const r = rng(31);
  g.strokeStyle = "rgba(255,255,255,0.7)";
  for (let i = 0; i < 46; i++) {
    g.lineWidth = 0.6 + r() * 1.4;
    const x = r() * 256;
    const y = r() * 256;
    const a = (r() - 0.5) * 0.8;
    g.beginPath();
    g.moveTo(x, y);
    g.quadraticCurveTo(
      x + 30,
      y + a * 30 + (r() - 0.5) * 10,
      x + 60 + r() * 60,
      y + a * 80,
    );
    g.stroke();
  }
  return texture(c, repeat);
}

/** Planks of pale wood running along x: the wooden lane, the crates, the picnic table. */
export function plankTexture(repeat: [number, number], tone = 0) {
  const [c, g] = canvas(512, 256);
  const r = rng(7 + tone);
  const planks = 4;
  for (let i = 0; i < planks; i++) {
    const l = 64 + r() * 8 - tone * 10;
    g.fillStyle = `hsl(${30 + r() * 6}, ${50 + r() * 10}%, ${l}%)`;
    g.fillRect(0, (i * 256) / planks, 512, 256 / planks);
    g.strokeStyle = "hsla(26, 45%, 35%, 0.12)";
    g.lineWidth = 1.2;
    for (let k = 0; k < 6; k++) {
      const y = ((i + 0.1 + r() * 0.8) * 256) / planks;
      g.beginPath();
      g.moveTo(0, y);
      for (let x = 0; x <= 512; x += 32)
        g.lineTo(x, y + Math.sin(x * 0.015 + r() * 6) * 2);
      g.stroke();
    }
    g.fillStyle = "hsla(26, 40%, 30%, 0.35)";
    g.fillRect(0, (i * 256) / planks, 512, 2.5);
  }
  return texture(c, repeat);
}

/** Bricks for the low wall Rolly bounces off. */
export function brickTexture(repeat: [number, number]) {
  const [c, g] = canvas(256, 128);
  g.fillStyle = "#efe3cf";
  g.fillRect(0, 0, 256, 128);
  const r = rng(17);
  for (let row = 0; row < 4; row++)
    for (let col = -1; col < 4; col++) {
      const x = col * 80 + (row % 2) * 40 + 3;
      const y = row * 32 + 3;
      g.fillStyle = `hsl(${12 + r() * 8}, ${58 + r() * 12}%, ${50 + r() * 8}%)`;
      g.beginPath();
      g.roundRect(x, y, 74, 26, 3);
      g.fill();
    }
  return texture(c, repeat);
}

/** The school building's front: cream walls, rows of teal windows, a band of orange at the top. */
export function facadeTexture(repeat: [number, number]) {
  const [c, g] = canvas(256, 256);
  g.fillStyle = "#f6ead2";
  g.fillRect(0, 0, 256, 256);
  g.fillStyle = "#ef9a5a";
  g.fillRect(0, 0, 256, 18);
  for (const y of [44, 150]) {
    for (let x = 18; x < 256; x += 80) {
      g.fillStyle = "#7fb9c2";
      g.beginPath();
      g.roundRect(x, y, 48, 66, 4);
      g.fill();
      g.fillStyle = "rgba(255,255,255,0.45)";
      g.fillRect(x + 6, y + 6, 14, 54);
      g.strokeStyle = "#e9dcc2";
      g.lineWidth = 4;
      g.beginPath();
      g.moveTo(x + 24, y);
      g.lineTo(x + 24, y + 66);
      g.stroke();
    }
    g.fillStyle = "#e7d6b6";
    g.fillRect(0, y + 70, 256, 6);
  }
  return texture(c, repeat);
}

/** The face of the spring scale: newtons marked from 0 at the top down to `max`. */
export function rulerTexture(max: number, perN: number, length: number) {
  const H = 1024;
  const [c, g] = canvas(128, H);
  g.fillStyle = "#fffdf7";
  g.fillRect(0, 0, 128, H);
  const px = H / length;
  g.fillStyle = "#1d2a44";
  g.textAlign = "left";
  g.textBaseline = "middle";
  g.font = "700 44px system-ui, sans-serif";
  for (let n = 0; n <= max * 2; n++) {
    const y = 40 + (n / 2) * perN * px;
    const whole = n % 2 === 0;
    g.fillRect(0, y - 2, whole ? 52 : 30, 4);
    if (whole) g.fillText(String(n / 2), 64, y + 2);
  }
  g.font = "700 34px system-ui, sans-serif";
  g.fillText("N", 70, H - 50);
  return texture(c);
}

/** A tall card with one big number on it, for the metre marks along the lanes. */
export function signTexture(text: string, color = "#1d2a44") {
  const [c, g] = canvas(256, 128);
  g.fillStyle = "#ffffff";
  g.beginPath();
  g.roundRect(4, 4, 248, 120, 22);
  g.fill();
  g.fillStyle = color;
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.font = "800 76px system-ui, sans-serif";
  g.fillText(text, 128, 70);
  return texture(c);
}

/** One letter for the end of a bar magnet. */
export function letterTexture(letter: string) {
  const [c, g] = canvas(128, 128);
  g.clearRect(0, 0, 128, 128);
  g.fillStyle = "#ffffff";
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.font = "900 96px system-ui, sans-serif";
  g.fillText(letter, 64, 70);
  return texture(c);
}

/** The ball's skin: a white band round the middle and a star, so you can see it roll. */
export function ballTexture(color: string, band: string) {
  const [c, g] = canvas(512, 256);
  g.fillStyle = color;
  g.fillRect(0, 0, 512, 256);
  g.fillStyle = band;
  g.fillRect(0, 110, 512, 36);
  const star = (x: number, y: number, r: number) => {
    g.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
      const rr = i % 2 ? r * 0.45 : r;
      g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
    }
    g.closePath();
    g.fill();
  };
  star(128, 60, 30);
  star(384, 196, 30);
  return texture(c);
}

/** A soft round puff, for dust kicked up by a landing and for clouds. */
export function puffTexture() {
  const [c, g] = canvas(64, 64);
  const grad = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  grad.addColorStop(0, "rgba(255,255,255,1)");
  grad.addColorStop(0.5, "rgba(255,255,255,0.55)");
  grad.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = grad;
  g.fillRect(0, 0, 64, 64);
  return texture(c);
}

/** The sky behind the school: deep blue overhead, fading to pale at the horizon. */
export function skyTexture() {
  const [c, g] = canvas(16, 256);
  const grad = g.createLinearGradient(0, 0, 0, 256);
  grad.addColorStop(0, "#5fb1ea");
  grad.addColorStop(0.42, "#9fd3f3");
  grad.addColorStop(0.5, "#dff1fb");
  grad.addColorStop(1, "#dff1fb");
  g.fillStyle = grad;
  g.fillRect(0, 0, 16, 256);
  return texture(c);
}
