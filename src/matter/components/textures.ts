// Small textures drawn on a canvas when the stage starts, so the kitchen needs no image files.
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
  t.anisotropy = 4;
  if (repeat) {
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(...repeat);
  }
  return t;
}

/** Butcher-block counter: strips of pale wood with a faint grain, running left to right. */
export function woodTexture(repeat: [number, number]) {
  const [c, g] = canvas(512, 256);
  const r = rng(7);
  const strips = 8;
  for (let i = 0; i < strips; i++) {
    const l = 74 + r() * 8;
    g.fillStyle = `hsl(${32 + r() * 6}, ${48 + r() * 10}%, ${l}%)`;
    g.fillRect(0, (i * 256) / strips, 512, 256 / strips);
    g.strokeStyle = `hsla(28, 45%, 45%, 0.10)`;
    g.lineWidth = 1;
    for (let k = 0; k < 5; k++) {
      const y = ((i + r()) * 256) / strips;
      g.beginPath();
      g.moveTo(0, y);
      for (let x = 0; x <= 512; x += 32)
        g.lineTo(x, y + Math.sin(x * 0.02 + r() * 6) * 1.5);
      g.stroke();
    }
    g.fillStyle = "hsla(28, 40%, 40%, 0.18)";
    g.fillRect(0, (i * 256) / strips, 512, 1.5);
  }
  return texture(c, repeat);
}

/** Subway tiles behind the counter: pale sky blue, with soft grout. */
export function tileTexture(repeat: [number, number]) {
  const [c, g] = canvas(256, 256);
  g.fillStyle = "#b9d5dc";
  g.fillRect(0, 0, 256, 256);
  const r = rng(3);
  for (let row = 0; row < 4; row++)
    for (let col = -1; col < 2; col++) {
      const x = col * 128 + (row % 2) * 64 + 3;
      const y = row * 64 + 3;
      const l = 90 + r() * 3;
      const grad = g.createLinearGradient(x, y, x, y + 58);
      grad.addColorStop(0, `hsl(192, 55%, ${l}%)`);
      grad.addColorStop(1, `hsl(196, 45%, ${l - 4}%)`);
      g.fillStyle = grad;
      g.beginPath();
      g.roundRect(x, y, 122, 58, 6);
      g.fill();
    }
  return texture(c, repeat);
}

/** Cupboard doors under the counter: a raised panel and a brass knob on each. */
export function doorTexture(repeat: [number, number]) {
  const [c, g] = canvas(256, 512);
  g.fillStyle = "#4b9e93";
  g.fillRect(0, 0, 256, 512);
  g.fillStyle = "#3d8a80";
  g.fillRect(0, 0, 6, 512);
  g.fillRect(250, 0, 6, 512);
  g.fillStyle = "#57ab9f";
  g.beginPath();
  g.roundRect(30, 34, 196, 444, 10);
  g.fill();
  g.strokeStyle = "#3f8f85";
  g.lineWidth = 5;
  g.stroke();
  g.fillStyle = "#e8b04a";
  g.beginPath();
  g.arc(128, 70, 11, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = "#ffe2a0";
  g.beginPath();
  g.arc(125, 67, 4, 0, Math.PI * 2);
  g.fill();
  return texture(c, repeat);
}

/** The mesh of the sieve: fine wire squares, see-through between the wires. */
export function meshTexture(repeat: number) {
  const [c, g] = canvas(32, 32);
  g.clearRect(0, 0, 32, 32);
  g.fillStyle = "#ffffff";
  g.fillRect(0, 0, 32, 5);
  g.fillRect(0, 0, 5, 32);
  const t = texture(c, [repeat, repeat]);
  t.colorSpace = THREE.NoColorSpace;
  return t;
}

/** A soft round puff for steam and vapour. */
export function puffTexture() {
  const [c, g] = canvas(64, 64);
  const grad = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  grad.addColorStop(0, "rgba(255,255,255,1)");
  grad.addColorStop(0.45, "rgba(255,255,255,0.5)");
  grad.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = grad;
  g.fillRect(0, 0, 64, 64);
  return texture(c);
}

/** The view out of the window: morning sky with a couple of clouds. */
export function skyTexture() {
  const [c, g] = canvas(256, 256);
  const grad = g.createLinearGradient(0, 0, 0, 256);
  grad.addColorStop(0, "#8fd0f2");
  grad.addColorStop(1, "#e4f5ff");
  g.fillStyle = grad;
  g.fillRect(0, 0, 256, 256);
  g.fillStyle = "rgba(255,255,255,0.9)";
  for (const [x, y, s] of [
    [70, 90, 1],
    [190, 150, 0.8],
  ]) {
    for (const [dx, dy, r] of [
      [0, 0, 22],
      [24, -8, 26],
      [50, 2, 20],
      [24, 8, 22],
    ]) {
      g.beginPath();
      g.arc(x + dx * s, y + dy * s, r * s, 0, Math.PI * 2);
      g.fill();
    }
  }
  return texture(c);
}
