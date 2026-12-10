// Textures drawn on a canvas when the stage starts, so the fair needs no image files.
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

/** The temple grounds: grass worn thin by a fair's worth of feet. */
export function grassTexture(repeat: [number, number]) {
  const [c, g] = canvas(256, 256);
  g.fillStyle = "#86ad55";
  g.fillRect(0, 0, 256, 256);
  const r = rng(3);
  speckle(
    g,
    256,
    ["#7aa24a", "#94ba62", "#8db35a", "#a3c36d"],
    2200,
    r,
    0.6,
    1.8,
  );
  speckle(g, 256, ["rgba(176,150,104,0.35)"], 120, r, 3, 9);
  return texture(c, repeat);
}

/** The packed-earth walk between the stalls. */
export function earthTexture(repeat: [number, number]) {
  const [c, g] = canvas(256, 256);
  g.fillStyle = "#c9a77c";
  g.fillRect(0, 0, 256, 256);
  speckle(
    g,
    256,
    ["#bf9b6e", "#d4b48a", "#b8936a", "#dcc09a"],
    2600,
    rng(7),
    0.6,
    2.2,
  );
  return texture(c, repeat);
}

/** Gravel at the scrap shop. */
export function gravelTexture(repeat: [number, number]) {
  const [c, g] = canvas(256, 256);
  g.fillStyle = "#9c968c";
  g.fillRect(0, 0, 256, 256);
  speckle(
    g,
    256,
    ["#8a847a", "#b0aa9f", "#7d776e", "#c2bcb0"],
    3000,
    rng(11),
    0.8,
    2.6,
  );
  return texture(c, repeat);
}

/** A stall's awning: broad stripes, two colours. */
export function stripeTexture(a: string, b: string, n = 8) {
  const [c, g] = canvas(256, 64);
  for (let i = 0; i < n; i++) {
    g.fillStyle = i % 2 ? b : a;
    g.fillRect((i * 256) / n, 0, 256 / n + 1, 64);
  }
  return texture(c);
}

/** A table cloth: a woven check, the kind on every stall at a temple fair. */
export function clothTexture(a: string, b: string) {
  const [c, g] = canvas(128, 128);
  g.fillStyle = a;
  g.fillRect(0, 0, 128, 128);
  g.fillStyle = b;
  g.globalAlpha = 0.55;
  for (let i = 0; i < 8; i += 2) {
    g.fillRect(i * 16, 0, 16, 128);
    g.fillRect(0, i * 16, 128, 16);
  }
  g.globalAlpha = 1;
  return texture(c, [3, 2]);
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

/** A bar magnet's face: the north half red with an N, the south half blue with an S. Along u, N is at u = 1. */
export function barTexture() {
  const [c, g] = canvas(256, 64);
  g.fillStyle = "#2f5fd0";
  g.fillRect(0, 0, 128, 64);
  g.fillStyle = "#d8333f";
  g.fillRect(128, 0, 128, 64);
  g.fillStyle = "rgba(255,255,255,0.18)";
  g.fillRect(0, 6, 256, 10);
  g.fillStyle = "#ffffff";
  g.font = "bold 44px system-ui, sans-serif";
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.fillText("S", 40, 35);
  g.fillText("N", 216, 35);
  return texture(c);
}

/** A compass card: a white dial, ticks round the rim, and the four letters with N in red. */
export function dialTexture() {
  const [c, g] = canvas(256, 256);
  g.fillStyle = "#fbfaf5";
  g.beginPath();
  g.arc(128, 128, 126, 0, Math.PI * 2);
  g.fill();
  g.strokeStyle = "#2b2f3a";
  for (let i = 0; i < 36; i++) {
    const a = (i / 36) * Math.PI * 2;
    const r0 = i % 9 === 0 ? 92 : 104;
    g.lineWidth = i % 9 === 0 ? 4 : 2;
    g.beginPath();
    g.moveTo(128 + Math.cos(a) * r0, 128 + Math.sin(a) * r0);
    g.lineTo(128 + Math.cos(a) * 118, 128 + Math.sin(a) * 118);
    g.stroke();
  }
  g.font = "bold 40px system-ui, sans-serif";
  g.textAlign = "center";
  g.textBaseline = "middle";
  // the card lies flat with u along +x (north) and the top of the canvas away from the reader: N to the right, E
  // towards the reader, so the letters read upright from where the reader stands
  const letters: [string, number, number, string][] = [
    ["N", 196, 128, "#d8333f"],
    ["S", 60, 128, "#2b2f3a"],
    ["E", 128, 196, "#2b2f3a"],
    ["W", 128, 60, "#2b2f3a"],
  ];
  for (const [s, x, y, col] of letters) {
    g.fillStyle = col;
    g.fillText(s, x, y + 2);
  }
  return texture(c);
}

/** A globe: blue sea, green and sand-coloured lands, and white ice at both poles. Lands are made up, not a map. */
export function globeTexture() {
  const [c, g] = canvas(512, 256);
  const sea = g.createLinearGradient(0, 0, 0, 256);
  sea.addColorStop(0, "#3b8fd0");
  sea.addColorStop(0.5, "#2f7cc4");
  sea.addColorStop(1, "#3b8fd0");
  g.fillStyle = sea;
  g.fillRect(0, 0, 512, 256);
  const r = rng(29);
  const blob = (x: number, y: number, s: number, col: string) => {
    g.fillStyle = col;
    for (let i = 0; i < 18; i++) {
      const a = r() * Math.PI * 2;
      const d = r() * s;
      g.beginPath();
      g.ellipse(
        x + Math.cos(a) * d * 1.4,
        y + Math.sin(a) * d,
        s * (0.35 + r() * 0.4),
        s * (0.3 + r() * 0.35),
        r() * 3,
        0,
        Math.PI * 2,
      );
      g.fill();
    }
  };
  const lands: [number, number, number][] = [
    [90, 80, 34],
    [120, 160, 30],
    [250, 70, 28],
    [270, 140, 40],
    [370, 85, 46],
    [420, 175, 22],
    [470, 120, 16],
  ];
  for (const [x, y, s] of lands) {
    blob(x, y, s, "#5fa346");
    blob(x + s * 0.2, y + s * 0.1, s * 0.45, "#c8b273");
  }
  g.fillStyle = "#f4f8fb";
  g.fillRect(0, 0, 512, 16);
  g.fillRect(0, 240, 512, 16);
  return texture(c);
}

/** A tin can's printed label: a band of colour and a pale stripe. */
export function labelTexture(a: string, b: string) {
  const [c, g] = canvas(128, 64);
  g.fillStyle = a;
  g.fillRect(0, 0, 128, 64);
  g.fillStyle = b;
  g.fillRect(0, 22, 128, 20);
  g.fillStyle = "rgba(255,255,255,0.5)";
  g.fillRect(40, 26, 30, 12);
  return texture(c);
}

/** A ruler: pale wood with a ruled edge. */
export function rulerTexture() {
  const [c, g] = canvas(256, 32);
  g.fillStyle = "#e2bf86";
  g.fillRect(0, 0, 256, 32);
  g.fillStyle = "#5b3d1e";
  for (let i = 0; i <= 50; i++) {
    const x = 3 + i * 5;
    g.fillRect(x, 0, 1.2, i % 10 === 0 ? 14 : i % 5 === 0 ? 10 : 6);
  }
  return texture(c);
}

/** A letter on a plain tile: the N and S painted on a magnet's poles. */
export function letterTexture(letter: string, bg: string) {
  const [c, g] = canvas(64, 64);
  g.fillStyle = bg;
  g.fillRect(0, 0, 64, 64);
  g.fillStyle = "#ffffff";
  g.font = "bold 46px system-ui, sans-serif";
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.fillText(letter, 32, 35);
  return texture(c);
}
