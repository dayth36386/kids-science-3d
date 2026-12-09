// Textures drawn on a canvas when the stage starts, so the glasshouse needs no image files.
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

/** Garden soil: dark crumbs, a few grits and pale stones. */
export function soilTexture(repeat: [number, number]) {
  const [c, g] = canvas(256, 256);
  g.fillStyle = "#5a3b25";
  g.fillRect(0, 0, 256, 256);
  const r = rng(5);
  const colors = ["#4a2f1d", "#6b4a31", "#3d2617", "#7a5a3e", "#553621"];
  for (let i = 0; i < 2600; i++) {
    g.fillStyle = colors[Math.floor(r() * colors.length)];
    const s = 0.8 + r() * 2.4;
    const x = r() * 256;
    const y = r() * 256;
    // drawn across the edges too, so the tile repeats without a seam
    for (const dx of [-256, 0, 256])
      for (const dy of [-256, 0, 256]) {
        g.beginPath();
        g.ellipse(x + dx, y + dy, s, s * 0.8, r() * 3, 0, Math.PI * 2);
        g.fill();
      }
  }
  for (let i = 0; i < 26; i++) {
    g.fillStyle = r() > 0.5 ? "#b9a58c" : "#9c8a74";
    const x = r() * 240 + 8;
    const y = r() * 240 + 8;
    g.beginPath();
    g.ellipse(x, y, 2 + r() * 3, 1.5 + r() * 2, r() * 3, 0, Math.PI * 2);
    g.fill();
  }
  return texture(c, repeat);
}

/** The glasshouse floor: old red brick paving laid in a basket weave. */
export function pavingTexture(repeat: [number, number]) {
  const [c, g] = canvas(256, 256);
  g.fillStyle = "#cdb9a0";
  g.fillRect(0, 0, 256, 256);
  const r = rng(17);
  for (let bx = 0; bx < 4; bx++)
    for (let by = 0; by < 4; by++) {
      const flip = (bx + by) % 2 === 0;
      for (let k = 0; k < 2; k++) {
        const x = bx * 64 + (flip ? 0 : k * 32) + 2;
        const y = by * 64 + (flip ? k * 32 : 0) + 2;
        const w = flip ? 60 : 28;
        const h = flip ? 28 : 60;
        g.fillStyle = `hsl(${10 + r() * 10}, ${42 + r() * 14}%, ${50 + r() * 9}%)`;
        g.beginPath();
        g.roundRect(x, y, w, h, 3);
        g.fill();
        g.fillStyle = "rgba(255,240,220,0.08)";
        g.fillRect(x + 3, y + 3, w - 6, 3);
      }
    }
  return texture(c, repeat);
}

/** The low wall under the glass: pale bricks in white mortar. */
export function brickTexture(repeat: [number, number]) {
  const [c, g] = canvas(256, 128);
  g.fillStyle = "#efe7da";
  g.fillRect(0, 0, 256, 128);
  const r = rng(23);
  for (let row = 0; row < 4; row++)
    for (let col = -1; col < 4; col++) {
      const x = col * 80 + (row % 2) * 40 + 3;
      const y = row * 32 + 3;
      g.fillStyle = `hsl(${16 + r() * 8}, ${44 + r() * 10}%, ${58 + r() * 8}%)`;
      g.beginPath();
      g.roundRect(x, y, 74, 26, 3);
      g.fill();
    }
  return texture(c, repeat);
}

/** Slats of weathered wood, running along x: the potting benches and the crates. */
export function slatTexture(repeat: [number, number], tone = 0) {
  const [c, g] = canvas(512, 256);
  const r = rng(7 + tone);
  const slats = 4;
  for (let i = 0; i < slats; i++) {
    const y0 = (i * 256) / slats;
    g.fillStyle = `hsl(${30 + r() * 6}, ${32 + r() * 10}%, ${58 + r() * 8 - tone * 8}%)`;
    g.fillRect(0, y0, 512, 256 / slats);
    g.strokeStyle = "hsla(28, 35%, 30%, 0.12)";
    g.lineWidth = 1.2;
    for (let k = 0; k < 5; k++) {
      const y = y0 + (0.15 + r() * 0.7) * (256 / slats);
      g.beginPath();
      g.moveTo(0, y);
      for (let x = 0; x <= 512; x += 32)
        g.lineTo(x, y + Math.sin(x * 0.02 + r() * 6) * 1.6);
      g.stroke();
    }
    // the gap between slats
    g.fillStyle = "rgba(40,28,18,0.55)";
    g.fillRect(0, y0, 512, 4);
  }
  return texture(c, repeat);
}

/** The garden seen through the glass: sky, a far hedge, fruit trees and a row of flowers, softly out of focus. */
export function gardenTexture() {
  const W = 2048;
  const H = 512;
  const [c, g] = canvas(W, H);
  const sky = g.createLinearGradient(0, 0, 0, H);
  sky.addColorStop(0, "#8fcdf2");
  sky.addColorStop(0.55, "#d8f0f7");
  sky.addColorStop(0.62, "#e9f5e4");
  sky.addColorStop(1, "#e9f5e4");
  g.fillStyle = sky;
  g.fillRect(0, 0, W, H);
  const r = rng(41);
  // soft clouds
  g.fillStyle = "rgba(255,255,255,0.75)";
  for (let i = 0; i < 9; i++) {
    const x = r() * W;
    const y = 40 + r() * 110;
    for (let k = 0; k < 5; k++) {
      g.beginPath();
      g.ellipse(
        x + k * 34 - 60,
        y + Math.sin(k) * 8,
        46,
        22,
        0,
        0,
        Math.PI * 2,
      );
      g.fill();
    }
  }
  // a far hedge, then round fruit trees
  g.fillStyle = "#9ccf8a";
  g.beginPath();
  g.moveTo(0, H);
  for (let x = 0; x <= W; x += 24)
    g.lineTo(x, 300 + Math.sin(x * 0.01) * 10 + r() * 10);
  g.lineTo(W, H);
  g.fill();
  for (let i = 0; i < 16; i++) {
    const x = (i + r() * 0.6) * (W / 16);
    const h = 120 + r() * 70;
    g.fillStyle = "#8a6a4c";
    g.fillRect(x - 6, 330 - 30, 12, 80);
    g.fillStyle = r() > 0.5 ? "#6fb36a" : "#7fbf74";
    for (let k = 0; k < 4; k++) {
      g.beginPath();
      g.arc(
        x + (k - 1.5) * 26,
        330 - h * 0.55 + (k % 2) * 18,
        46 + r() * 16,
        0,
        Math.PI * 2,
      );
      g.fill();
    }
    // a few oranges in the trees
    g.fillStyle = "#f2a13b";
    for (let k = 0; k < 4; k++) {
      g.beginPath();
      g.arc(
        x + (r() - 0.5) * 100,
        330 - h * 0.55 + (r() - 0.3) * 60,
        5,
        0,
        Math.PI * 2,
      );
      g.fill();
    }
  }
  // the lawn and a row of flowers
  g.fillStyle = "#a9d98f";
  g.fillRect(0, 380, W, H - 380);
  const petals = ["#ffd34d", "#ff8fb1", "#ffffff", "#c9a2ff", "#ff7a59"];
  for (let i = 0; i < 160; i++) {
    g.fillStyle = petals[Math.floor(r() * petals.length)];
    g.beginPath();
    g.arc(r() * W, 392 + r() * 40, 4 + r() * 4, 0, Math.PI * 2);
    g.fill();
  }
  return texture(c);
}

/**
 * A leaf seen from above, pale so a material's colour can tint it: a soft edge, a midrib and side veins. The alpha
 * gives its shape, so one flat card makes the sunflower's, the bean's and the tomato's leaves.
 */
export function leafTexture() {
  const [c, g] = canvas(256, 512);
  const path = new Path2D();
  // the tip at the top, the stalk at the bottom middle
  path.moveTo(128, 8);
  path.bezierCurveTo(236, 120, 250, 330, 128, 500);
  path.bezierCurveTo(6, 330, 20, 120, 128, 8);
  g.fillStyle = "#f2f7ec";
  g.fill(path);
  g.save();
  g.clip(path);
  const shade = g.createLinearGradient(0, 0, 256, 0);
  shade.addColorStop(0, "rgba(40,70,20,0.18)");
  shade.addColorStop(0.5, "rgba(255,255,255,0.12)");
  shade.addColorStop(1, "rgba(40,70,20,0.18)");
  g.fillStyle = shade;
  g.fillRect(0, 0, 256, 512);
  g.strokeStyle = "rgba(255,255,240,0.75)";
  g.lineWidth = 6;
  g.beginPath();
  g.moveTo(128, 500);
  g.lineTo(128, 30);
  g.stroke();
  g.lineWidth = 3;
  for (let k = 0; k < 7; k++) {
    const y = 430 - k * 56;
    for (const s of [-1, 1]) {
      g.beginPath();
      g.moveTo(128, y);
      g.quadraticCurveTo(128 + s * 50, y - 30, 128 + s * (100 - k * 8), y - 70);
      g.stroke();
    }
  }
  g.restore();
  return texture(c);
}

/** The middle of the sunflower: brown seeds packed in spirals, the way a real one grows them. */
export function sunflowerTexture() {
  const [c, g] = canvas(512, 512);
  g.fillStyle = "#4b2e16";
  g.fillRect(0, 0, 512, 512);
  const golden = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < 900; i++) {
    const rr = 8 * Math.sqrt(i);
    if (rr > 250) break;
    const a = i * golden;
    const x = 256 + Math.cos(a) * rr;
    const y = 256 + Math.sin(a) * rr;
    const t = rr / 250;
    g.fillStyle = `hsl(${28 + t * 12}, ${55 - t * 15}%, ${16 + t * 18}%)`;
    g.beginPath();
    g.ellipse(x, y, 4.2, 3.2, a, 0, Math.PI * 2);
    g.fill();
  }
  // the little yellow florets still open round the rim
  g.fillStyle = "#e8a92a";
  for (let i = 0; i < 70; i++) {
    const a = (i / 70) * Math.PI * 2;
    g.beginPath();
    g.arc(256 + Math.cos(a) * 238, 256 + Math.sin(a) * 238, 6, 0, Math.PI * 2);
    g.fill();
  }
  return texture(c);
}

/** The cut face of a tomato: red flesh, paler walls, and seeds in jelly in each chamber. */
export function tomatoCutTexture() {
  const [c, g] = canvas(256, 256);
  g.fillStyle = "#e0392b";
  g.beginPath();
  g.arc(128, 128, 126, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = "#f36b4f";
  g.beginPath();
  g.arc(128, 128, 112, 0, Math.PI * 2);
  g.fill();
  const r = rng(9);
  for (let k = 0; k < 4; k++) {
    const a = (k / 4) * Math.PI * 2 + Math.PI / 4;
    const cx = 128 + Math.cos(a) * 58;
    const cy = 128 + Math.sin(a) * 58;
    g.fillStyle = "#f9b28d";
    g.beginPath();
    g.ellipse(cx, cy, 40, 30, a, 0, Math.PI * 2);
    g.fill();
    for (let i = 0; i < 9; i++) {
      const sa = a + (r() - 0.5) * 1.6;
      const sr = 14 + r() * 18;
      g.fillStyle = "#f7e7a6";
      g.beginPath();
      g.ellipse(
        cx + Math.cos(sa) * sr * 0.9,
        cy + Math.sin(sa) * sr * 0.7,
        5,
        3.4,
        sa,
        0,
        Math.PI * 2,
      );
      g.fill();
    }
  }
  g.fillStyle = "#f7c3a8";
  g.beginPath();
  g.arc(128, 128, 18, 0, Math.PI * 2);
  g.fill();
  return texture(c);
}

/** Bumble's coat: yellow and black bands round her body, with a fuzzy edge between them. */
export function stripeTexture() {
  const [c, g] = canvas(64, 256);
  const bands = [
    "#2a2117",
    "#f6c12f",
    "#2a2117",
    "#f6c12f",
    "#2a2117",
    "#f2a91f",
    "#2a2117",
  ];
  const stops = [0, 0.2, 0.33, 0.5, 0.63, 0.78, 0.9, 1];
  for (let i = 0; i < bands.length; i++) {
    g.fillStyle = bands[i];
    g.fillRect(0, stops[i] * 256, 64, (stops[i + 1] - stops[i]) * 256 + 1);
  }
  const r = rng(3);
  for (let i = 0; i < 500; i++) {
    g.fillStyle = r() > 0.5 ? "rgba(255,240,200,0.18)" : "rgba(30,20,10,0.18)";
    g.fillRect(r() * 64, r() * 256, 1, 2 + r() * 3);
  }
  return texture(c);
}

/** Corrugated card for the box that keeps the bean in the dark. */
export function cardboardTexture() {
  const [c, g] = canvas(256, 256);
  g.fillStyle = "#c99a62";
  g.fillRect(0, 0, 256, 256);
  for (let x = 0; x < 256; x += 6) {
    g.fillStyle = "rgba(120,80,40,0.08)";
    g.fillRect(x, 0, 3, 256);
  }
  const r = rng(13);
  for (let i = 0; i < 300; i++) {
    g.fillStyle = `rgba(90,60,30,${0.04 + r() * 0.05})`;
    g.fillRect(r() * 256, r() * 256, 1 + r() * 2, 1 + r() * 2);
  }
  return texture(c);
}

/** A soft round spot, for sparkles of light, drops and bubbles. */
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

/** A bubble: a clear ring with a glint, for the gases going in and out of the leaf. */
export function bubbleTexture() {
  const [c, g] = canvas(64, 64);
  const grad = g.createRadialGradient(32, 32, 18, 32, 32, 30);
  grad.addColorStop(0, "rgba(255,255,255,0.08)");
  grad.addColorStop(0.75, "rgba(255,255,255,0.55)");
  grad.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = grad;
  g.beginPath();
  g.arc(32, 32, 30, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = "rgba(255,255,255,0.9)";
  g.beginPath();
  g.ellipse(23, 22, 6, 4, -0.7, 0, Math.PI * 2);
  g.fill();
  return texture(c);
}

/**
 * A dark, soft-edged patch for wet soil. `edge` puts its darkest part along the top edge, for the soil seen through
 * the glass, where the water soaks down from the top; otherwise it is darkest in the middle.
 */
export function wetTexture(edge: boolean) {
  const [c, g] = canvas(128, 128);
  const grad = edge
    ? g.createRadialGradient(64, 0, 0, 64, 0, 128)
    : g.createRadialGradient(64, 64, 0, 64, 64, 64);
  grad.addColorStop(0, "rgba(255,255,255,1)");
  grad.addColorStop(0.55, "rgba(255,255,255,0.7)");
  grad.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = grad;
  g.fillRect(0, 0, 128, 128);
  return texture(c);
}

/** Knitted shade cloth, the kind plant nurseries stretch over their benches: threads with small gaps for the light. */
export function netTexture(repeat: [number, number]) {
  const [c, g] = canvas(64, 64);
  g.fillStyle = "#ffffff";
  for (let i = 0; i < 4; i++) {
    g.fillRect(i * 16, 0, 9, 64);
    g.fillRect(0, i * 16, 64, 9);
  }
  return texture(c, repeat);
}
