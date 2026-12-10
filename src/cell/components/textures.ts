// Textures drawn on a canvas when the stage starts, so the lab needs no image files.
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

/** Pale floor tiles, the kind every school lab has. */
export function tileTexture(repeat: [number, number]) {
  const [c, g] = canvas(256, 256);
  g.fillStyle = "#e9ecef";
  g.fillRect(0, 0, 256, 256);
  speckle(g, 256, ["#dfe3e7", "#f3f5f7", "#d8dde2"], 900, rng(3), 0.6, 1.6);
  g.strokeStyle = "#c9cfd6";
  g.lineWidth = 3;
  g.strokeRect(0, 0, 256, 256);
  return texture(c, repeat);
}

/** The bench's top: a smooth, slightly mottled grey-green lab worktop. */
export function worktopTexture(repeat: [number, number]) {
  const [c, g] = canvas(256, 256);
  g.fillStyle = "#4f6b66";
  g.fillRect(0, 0, 256, 256);
  speckle(g, 256, ["#587570", "#486360", "#5d7b75"], 1600, rng(9), 0.6, 1.8);
  return texture(c, repeat);
}

/**
 * Onion skin under the microscope: long box-shaped cells in rows, each with a dark nucleus, stained pale amber by
 * iodine. Drawn in a circle, as it looks down the eyepiece.
 */
export function onionTexture() {
  const S = 256;
  const [c, g] = canvas(S, S);
  g.fillStyle = "#f6e7b8";
  g.fillRect(0, 0, S, S);
  const rnd = rng(7);
  g.strokeStyle = "#a9813a";
  g.lineWidth = 2.5;
  for (let row = 0; row < 7; row++) {
    const y = row * 40 - 10;
    let x = -((row * 23) % 60);
    while (x < S) {
      const w = 70 + rnd() * 40;
      g.strokeRect(x, y, w, 40);
      g.fillStyle = "#7a5420";
      g.beginPath();
      g.ellipse(x + w * (0.3 + rnd() * 0.4), y + 20, 6, 5, 0, 0, Math.PI * 2);
      g.fill();
      x += w;
    }
  }
  // the round view of the eyepiece
  g.globalCompositeOperation = "destination-in";
  const grad = g.createRadialGradient(
    S / 2,
    S / 2,
    S * 0.4,
    S / 2,
    S / 2,
    S * 0.5,
  );
  grad.addColorStop(0, "rgba(0,0,0,1)");
  grad.addColorStop(1, "rgba(0,0,0,0)");
  g.fillStyle = grad;
  g.fillRect(0, 0, S, S);
  return texture(c);
}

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
