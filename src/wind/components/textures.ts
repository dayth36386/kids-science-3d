// Textures drawn on a canvas when the stage starts, so the beach needs no image files.
import * as THREE from "three";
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

/** Fine speckle, light and dark round a middle grey, laid over the sand and grass so they don't look like plastic. */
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
  // soft blotches, so the repeat doesn't show
  for (let i = 0; i < 40; i++) {
    const x = r() * 256;
    const y = r() * 256;
    const rad = 10 + r() * 30;
    const grad = g.createRadialGradient(x, y, 0, x, y, rad);
    const v = r() < 0.5 ? "255,255,255" : "120,120,120";
    grad.addColorStop(0, `rgba(${v},0.12)`);
    grad.addColorStop(1, `rgba(${v},0)`);
    g.fillStyle = grad;
    g.fillRect(x - rad, y - rad, rad * 2, rad * 2);
  }
  return texture(c, repeat);
}

/** Dry thatch: rows of straw strands, golden and grey, for the roof of the beach hut. */
export function thatchTexture(repeat: [number, number]) {
  const [c, g] = canvas(256, 256);
  g.fillStyle = "#a88a55";
  g.fillRect(0, 0, 256, 256);
  const r = rng(9);
  const rows = 8;
  for (let row = 0; row < rows; row++) {
    const y0 = (row / rows) * 256;
    for (let i = 0; i < 150; i++) {
      const x = r() * 256;
      const len = 26 + r() * 14;
      const tone = r();
      g.strokeStyle =
        tone < 0.4
          ? `rgba(214,182,118,${0.6 + r() * 0.4})`
          : tone < 0.75
            ? `rgba(150,118,70,${0.6 + r() * 0.4})`
            : `rgba(110,98,80,${0.5 + r() * 0.4})`;
      g.lineWidth = 1 + r() * 1.5;
      g.beginPath();
      g.moveTo(x, y0);
      g.lineTo(x + (r() - 0.5) * 6, y0 + len);
      g.stroke();
    }
    // the shadow under each row's ragged edge
    g.fillStyle = "rgba(60,40,20,0.28)";
    g.fillRect(0, y0 + 256 / rows - 4, 256, 4);
  }
  return texture(c, repeat);
}

/** Weathered planks for the pier and the hut. */
export function plankTexture(repeat: [number, number]) {
  const [c, g] = canvas(256, 256);
  g.fillStyle = "#8f6a45";
  g.fillRect(0, 0, 256, 256);
  const r = rng(31);
  const boards = 4;
  for (let b = 0; b < boards; b++) {
    const y0 = (b / boards) * 256;
    const tone = 0.85 + r() * 0.3;
    g.fillStyle = `rgba(${Math.round(150 * tone)},${Math.round(112 * tone)},${Math.round(76 * tone)},1)`;
    g.fillRect(0, y0, 256, 256 / boards);
    for (let i = 0; i < 18; i++) {
      g.strokeStyle = `rgba(${r() < 0.5 ? "70,45,25" : "200,170,130"},${0.12 + r() * 0.15})`;
      g.lineWidth = 1 + r();
      const y = y0 + r() * (256 / boards);
      g.beginPath();
      g.moveTo(0, y);
      g.bezierCurveTo(
        90,
        y + (r() - 0.5) * 6,
        170,
        y + (r() - 0.5) * 6,
        256,
        y,
      );
      g.stroke();
    }
    g.fillStyle = "rgba(40,25,12,0.55)";
    g.fillRect(0, y0, 256, 3);
  }
  return texture(c, repeat);
}

/** A soft round spot, for the sun, lamps and sparkles. */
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

/** A lumpy white puff: a few soft blobs heaped together, for clouds and fog. */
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

/** The gores of the hot-air balloon: red, yellow and white stripes running top to bottom, with a blue band. */
export function balloonTexture() {
  const [c, g] = canvas(512, 256);
  const colors = [
    "#e4402f",
    "#ffc83a",
    "#ffffff",
    "#e4402f",
    "#ffc83a",
    "#2f7fd6",
  ];
  const n = 12;
  for (let i = 0; i < n; i++) {
    g.fillStyle = colors[i % colors.length];
    g.fillRect((i / n) * 512, 0, 512 / n + 1, 256);
  }
  // seams between the gores
  g.fillStyle = "rgba(60,30,20,0.25)";
  for (let i = 0; i < n; i++) g.fillRect((i / n) * 512, 0, 2, 256);
  // a band round the middle
  g.fillStyle = "#1f4f9a";
  g.fillRect(0, 150, 512, 16);
  g.fillStyle = "#ffffff";
  for (let i = 0; i < 24; i++) g.fillRect(i * 21.3 + 6, 155, 8, 6);
  return texture(c);
}

/**
 * Kit's face, on a diamond kite: red, with a white centre panel, round eyes with a shine, rosy cheeks and a smile.
 * Drawn on a square that the kite's diamond is cut from.
 */
export function kiteTexture() {
  const [c, g] = canvas(256, 256);
  // two halves in two reds, as a real paper kite is often made
  g.fillStyle = "#e5322d";
  g.fillRect(0, 0, 128, 256);
  g.fillStyle = "#f2553a";
  g.fillRect(128, 0, 128, 256);
  // a yellow diamond border inside the edge
  g.strokeStyle = "#ffd23f";
  g.lineWidth = 10;
  g.beginPath();
  g.moveTo(128, 18);
  g.lineTo(238, 128);
  g.lineTo(128, 238);
  g.lineTo(18, 128);
  g.closePath();
  g.stroke();
  // eyes
  for (const x of [98, 158]) {
    g.fillStyle = "#ffffff";
    g.beginPath();
    g.ellipse(x, 112, 17, 20, 0, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = "#1c1a24";
    g.beginPath();
    g.ellipse(x + 2, 116, 10, 12, 0, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = "#ffffff";
    g.beginPath();
    g.arc(x + 6, 110, 4, 0, Math.PI * 2);
    g.fill();
  }
  // cheeks
  g.fillStyle = "rgba(255,170,170,0.75)";
  for (const x of [76, 180]) {
    g.beginPath();
    g.ellipse(x, 146, 12, 7, 0, 0, Math.PI * 2);
    g.fill();
  }
  // smile
  g.strokeStyle = "#1c1a24";
  g.lineWidth = 6;
  g.lineCap = "round";
  g.beginPath();
  g.arc(128, 140, 20, 0.2 * Math.PI, 0.8 * Math.PI);
  g.stroke();
  return texture(c);
}

/** The compass painted on the weather post's platform: eight points, north in red, with N, E, S and W. */
export function compassTexture() {
  const [c, g] = canvas(512, 512);
  g.fillStyle = "#e9e2d2";
  g.fillRect(0, 0, 512, 512);
  g.translate(256, 256);
  g.strokeStyle = "#2a3f55";
  g.lineWidth = 6;
  g.beginPath();
  g.arc(0, 0, 220, 0, Math.PI * 2);
  g.stroke();
  g.lineWidth = 2;
  g.beginPath();
  g.arc(0, 0, 196, 0, Math.PI * 2);
  g.stroke();
  const point = (
    a: number,
    len: number,
    w: number,
    dark: string,
    light: string,
  ) => {
    g.save();
    g.rotate(a);
    g.fillStyle = dark;
    g.beginPath();
    g.moveTo(0, -len);
    g.lineTo(w, 0);
    g.lineTo(0, 0);
    g.closePath();
    g.fill();
    g.fillStyle = light;
    g.beginPath();
    g.moveTo(0, -len);
    g.lineTo(-w, 0);
    g.lineTo(0, 0);
    g.closePath();
    g.fill();
    g.restore();
  };
  for (let i = 0; i < 4; i++)
    point(Math.PI / 4 + (i * Math.PI) / 2, 130, 22, "#7d8c9c", "#b9c4cf");
  for (let i = 0; i < 4; i++)
    point(
      (i * Math.PI) / 2,
      190,
      34,
      i === 0 ? "#b3261e" : "#2a3f55",
      i === 0 ? "#e4574c" : "#5d7690",
    );
  g.fillStyle = "#2a3f55";
  g.font = "bold 44px sans-serif";
  g.textAlign = "center";
  g.textBaseline = "middle";
  const letters: [string, number][] = [
    ["N", 0],
    ["E", Math.PI / 2],
    ["S", Math.PI],
    ["W", -Math.PI / 2],
  ];
  for (const [l, a] of letters) {
    g.fillStyle = l === "N" ? "#b3261e" : "#2a3f55";
    g.fillText(l, Math.sin(a) * 222, -Math.cos(a) * 222 + 2);
  }
  return texture(c);
}

/** A striped red and white cloth, for the windsocks. */
export function sockTexture() {
  const [c, g] = canvas(256, 64);
  for (let i = 0; i < 5; i++) {
    g.fillStyle = i % 2 ? "#ffffff" : "#ec5b24";
    g.fillRect((i / 5) * 256, 0, 256 / 5 + 1, 64);
  }
  return texture(c);
}

/**
 * One coconut-palm frond seen from above: a stem down the middle with long thin leaflets slanting out on both sides,
 * on a clear background, so a bent strip cut by its alpha looks like a whole frond.
 */
export function frondTexture() {
  const [c, g] = canvas(128, 512);
  const r = rng(13);
  g.lineCap = "round";
  for (let i = 0; i < 46; i++) {
    const y = 20 + (i / 46) * 480;
    const len = 52 * Math.sin((0.15 + (i / 46) * 0.85) * Math.PI) + 6;
    for (const s of [-1, 1]) {
      const tone = 0.8 + r() * 0.35;
      g.strokeStyle = `rgb(${Math.round(78 * tone)},${Math.round(132 * tone)},${Math.round(52 * tone)})`;
      g.lineWidth = 3.4;
      g.beginPath();
      g.moveTo(64, y);
      g.quadraticCurveTo(
        64 + s * len * 0.5,
        y + 6,
        64 + s * len,
        y + 26 + r() * 6,
      );
      g.stroke();
    }
  }
  g.strokeStyle = "#8a8a3c";
  g.lineWidth = 5;
  g.beginPath();
  g.moveTo(64, 0);
  g.lineTo(64, 512);
  g.stroke();
  return texture(c);
}
