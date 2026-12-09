// Textures drawn on a canvas when the stage starts, so the field needs no image files.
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

/** Earth: dark crumbs, a few grits and pale stones. */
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

/**
 * A leaf seen from above, pale so a material's colour can tint it: a soft edge, a midrib and side veins. The alpha
 * gives its shape, so one flat card makes every leaf in the field.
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

/** A soft round spot, for the sun and sparkles of light. */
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

/** Meadow grass seen from above: fresh green with darker tufts, pale streaks and a few tiny flowers. */
export function meadowTexture(repeat: [number, number]) {
  const [c, g] = canvas(256, 256);
  g.fillStyle = "#7fbf4d";
  g.fillRect(0, 0, 256, 256);
  const r = rng(23);
  const greens = ["#6aad3c", "#8fcb57", "#5f9f36", "#9ad264", "#76b746"];
  for (let i = 0; i < 2200; i++) {
    g.strokeStyle = greens[Math.floor(r() * greens.length)];
    g.lineWidth = 1 + r() * 1.5;
    const x = r() * 256;
    const y = r() * 256;
    const a = -Math.PI / 2 + (r() - 0.5) * 1.2;
    const l = 3 + r() * 7;
    for (const dx of [-256, 0, 256])
      for (const dy of [-256, 0, 256]) {
        g.beginPath();
        g.moveTo(x + dx, y + dy);
        g.lineTo(x + dx + Math.cos(a) * l, y + dy + Math.sin(a) * l);
        g.stroke();
      }
  }
  const flowers = ["#ffffff", "#ffe066", "#f9a8d4"];
  for (let i = 0; i < 18; i++) {
    g.fillStyle = flowers[Math.floor(r() * flowers.length)];
    g.beginPath();
    g.arc(8 + r() * 240, 8 + r() * 240, 1.6, 0, Math.PI * 2);
    g.fill();
  }
  return texture(c, repeat);
}

/**
 * The countryside far behind the field: a clear sky with soft clouds, blue hills, a row of sugar palms, and green
 * paddies stepping away. Hung as one wide card, it needs nothing downloaded.
 */
export function landscapeTexture() {
  const W = 2048;
  const H = 512;
  const [c, g] = canvas(W, H);
  const sky = g.createLinearGradient(0, 0, 0, H);
  sky.addColorStop(0, "#7cc4ee");
  sky.addColorStop(0.5, "#cdeaf5");
  sky.addColorStop(0.64, "#e6f4ee");
  sky.addColorStop(1, "#e6f4ee");
  g.fillStyle = sky;
  g.fillRect(0, 0, W, H);
  const r = rng(61);
  g.fillStyle = "rgba(255,255,255,0.8)";
  for (let i = 0; i < 10; i++) {
    const x = r() * W;
    const y = 36 + r() * 120;
    for (let k = 0; k < 5; k++) {
      g.beginPath();
      g.ellipse(
        x + k * 34 - 60,
        y + Math.sin(k * 1.7) * 9,
        48,
        22,
        0,
        0,
        Math.PI * 2,
      );
      g.fill();
    }
  }
  // two rows of hills, the far one paler
  for (const [base, amp, col] of [
    [250, 70, "#a9c9d6"],
    [292, 46, "#8fbfa2"],
  ] as const) {
    g.fillStyle = col;
    g.beginPath();
    g.moveTo(0, H);
    for (let x = 0; x <= W; x += 16)
      g.lineTo(
        x,
        base -
          amp *
            (0.5 +
              0.5 * Math.sin(x * 0.004 + base) * Math.sin(x * 0.0017 + 1.3)),
      );
    g.lineTo(W, H);
    g.fill();
  }
  // paddies stepping away, in bands of green and gold
  const bands = ["#9fd16e", "#b9dc7a", "#8cc65e", "#d7d779", "#a5d470"];
  for (let i = 0; i < 6; i++) {
    g.fillStyle = bands[i % bands.length];
    g.fillRect(0, 318 + i * 30, W, 32);
  }
  // sugar palms: a tall thin trunk and a round head of fans
  for (let i = 0; i < 22; i++) {
    const x = (i + r() * 0.8) * (W / 22);
    const top = 160 + r() * 70;
    g.strokeStyle = "#6e5a48";
    g.lineWidth = 5;
    g.beginPath();
    g.moveTo(x, 330);
    g.quadraticCurveTo(x + (r() - 0.5) * 20, (330 + top) / 2, x, top);
    g.stroke();
    g.fillStyle = r() > 0.5 ? "#4f8f4a" : "#5d9c52";
    for (let k = 0; k < 9; k++) {
      const a = (k / 9) * Math.PI * 2;
      g.beginPath();
      g.ellipse(
        x + Math.cos(a) * 14,
        top + Math.sin(a) * 9,
        16,
        7,
        a,
        0,
        Math.PI * 2,
      );
      g.fill();
    }
  }
  return texture(c);
}

/** Tree bark: grey-brown, with deep furrows running up it. Also the moth's wings, so it hides on the trunk. */
export function barkTexture(repeat: [number, number]) {
  const [c, g] = canvas(128, 256);
  g.fillStyle = "#7b6550";
  g.fillRect(0, 0, 128, 256);
  const r = rng(31);
  for (let i = 0; i < 60; i++) {
    const x = r() * 128;
    g.strokeStyle =
      r() > 0.5 ? "rgba(50,36,24,0.55)" : "rgba(160,140,115,0.35)";
    g.lineWidth = 1 + r() * 3;
    g.beginPath();
    g.moveTo(x, -10);
    let y = -10;
    let xx = x;
    while (y < 266) {
      y += 12 + r() * 16;
      xx += (r() - 0.5) * 6;
      g.lineTo(xx, y);
    }
    g.stroke();
  }
  for (let i = 0; i < 400; i++) {
    g.fillStyle = `rgba(${r() > 0.5 ? "40,30,20" : "200,185,160"},${0.08 + r() * 0.1})`;
    g.fillRect(r() * 128, r() * 256, 1 + r() * 2, 2 + r() * 4);
  }
  return texture(c, repeat);
}

/** The end of a log: rings round a darker heart, and the bark round the edge. */
export function ringsTexture() {
  const [c, g] = canvas(128, 128);
  g.fillStyle = "#6b5440";
  g.fillRect(0, 0, 128, 128);
  for (let i = 9; i >= 0; i--) {
    g.fillStyle = i % 2 ? "#c9a57a" : "#b48d62";
    g.beginPath();
    g.arc(64 + i * 0.4, 64, 4 + i * 5.6, 0, Math.PI * 2);
    g.fill();
  }
  g.fillStyle = "#8a6a48";
  g.beginPath();
  g.arc(64, 64, 4, 0, Math.PI * 2);
  g.fill();
  return texture(c);
}

/** A snake's skin along its length: olive green with dark saddles and a pale belly line. */
export function snakeTexture() {
  const [c, g] = canvas(512, 64);
  g.fillStyle = "#7b9a3c";
  g.fillRect(0, 0, 512, 64);
  g.fillStyle = "#c9d68a";
  g.fillRect(0, 40, 512, 24);
  g.fillStyle = "#3f5a22";
  for (let x = 8; x < 512; x += 28) {
    g.beginPath();
    g.moveTo(x, 6);
    g.lineTo(x + 10, 20);
    g.lineTo(x, 34);
    g.lineTo(x - 10, 20);
    g.fill();
  }
  return texture(c);
}

/** Wet mud at the bottom of the paddy and the pond: grey-brown, smooth, with a few darker patches. */
export function mudTexture(repeat: [number, number]) {
  const [c, g] = canvas(256, 256);
  g.fillStyle = "#6e5c47";
  g.fillRect(0, 0, 256, 256);
  const r = rng(9);
  for (let i = 0; i < 180; i++) {
    g.fillStyle = `rgba(${r() > 0.5 ? "60,48,35" : "130,112,90"},${0.15 + r() * 0.2})`;
    const x = r() * 256;
    const y = r() * 256;
    const s = 4 + r() * 14;
    for (const dx of [-256, 0, 256])
      for (const dy of [-256, 0, 256]) {
        g.beginPath();
        g.ellipse(x + dx, y + dy, s, s * 0.6, r() * 3, 0, Math.PI * 2);
        g.fill();
      }
  }
  return texture(c, repeat);
}

/** A ring of light on water, for the ripples round the duck and where the fly lands. */
export function rippleTexture() {
  const [c, g] = canvas(64, 64);
  const grad = g.createRadialGradient(32, 32, 20, 32, 32, 31);
  grad.addColorStop(0, "rgba(255,255,255,0)");
  grad.addColorStop(0.6, "rgba(255,255,255,0.85)");
  grad.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = grad;
  g.fillRect(0, 0, 64, 64);
  return texture(c);
}

/** A dragonfly's wing: clear, faintly blue, with a net of fine veins and a dark spot near the tip. */
export function wingTexture() {
  const [c, g] = canvas(256, 64);
  const shape = new Path2D();
  shape.moveTo(4, 32);
  shape.bezierCurveTo(60, 4, 220, 8, 252, 28);
  shape.bezierCurveTo(240, 50, 70, 60, 4, 32);
  g.fillStyle = "rgba(225,246,255,0.42)";
  g.fill(shape);
  g.save();
  g.clip(shape);
  g.strokeStyle = "rgba(40,70,80,0.5)";
  g.lineWidth = 1;
  for (let x = 12; x < 256; x += 11) {
    g.beginPath();
    g.moveTo(x, 0);
    g.lineTo(x + 4, 64);
    g.stroke();
  }
  for (const y of [22, 32, 42]) {
    g.beginPath();
    g.moveTo(0, y);
    g.lineTo(256, y - 2);
    g.stroke();
  }
  g.fillStyle = "rgba(40,50,60,0.7)";
  g.fillRect(222, 15, 12, 8);
  g.restore();
  g.strokeStyle = "rgba(30,60,70,0.8)";
  g.lineWidth = 2;
  g.stroke(shape);
  return texture(c);
}
