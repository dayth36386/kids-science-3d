// Textures drawn on a canvas when the stage starts, so the music room needs no image files.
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

/** Floorboards: long warm planks with a fine grain, a few knots and dark seams between them. */
export function floorTexture(repeat: [number, number]) {
  const [c, g] = canvas(512, 512);
  const r = rng(21);
  const rows = 6;
  const h = 512 / rows;
  const tones = [
    "#b9844e",
    "#c48f58",
    "#ad7843",
    "#bd8a52",
    "#a97546",
    "#c2925d",
  ];
  for (let i = 0; i < rows; i++) {
    // each row of planks is cut at a different place
    let x = -r() * 300;
    while (x < 512) {
      const len = 220 + r() * 220;
      g.fillStyle = tones[Math.floor(r() * tones.length)];
      g.fillRect(x, i * h, len, h);
      for (let k = 0; k < 14; k++) {
        g.strokeStyle = `rgba(80,45,15,${0.06 + r() * 0.08})`;
        g.lineWidth = 1 + r();
        const y = i * h + r() * h;
        g.beginPath();
        g.moveTo(x, y);
        g.bezierCurveTo(
          x + len * 0.3,
          y + (r() - 0.5) * 6,
          x + len * 0.6,
          y + (r() - 0.5) * 6,
          x + len,
          y,
        );
        g.stroke();
      }
      if (r() < 0.35) {
        g.fillStyle = "rgba(90,50,20,0.35)";
        g.beginPath();
        g.ellipse(x + r() * len, i * h + h / 2, 7, 4, 0, 0, Math.PI * 2);
        g.fill();
      }
      g.fillStyle = "rgba(60,32,12,0.55)";
      g.fillRect(x, i * h, 2, h);
      x += len;
    }
    g.fillStyle = "rgba(60,32,12,0.6)";
    g.fillRect(0, i * h, 512, 2);
  }
  return texture(c, repeat);
}

/** A painted plaster wall: warm cream, a little uneven, with a wooden rail along the bottom. */
export function wallTexture(repeat: [number, number]) {
  const [c, g] = canvas(256, 256);
  g.fillStyle = "#f1e4cc";
  g.fillRect(0, 0, 256, 256);
  const r = rng(5);
  for (let i = 0; i < 500; i++) {
    g.fillStyle = `rgba(${r() < 0.5 ? "255,255,255" : "150,110,60"},${0.03 + r() * 0.04})`;
    g.fillRect(r() * 256, r() * 256, 2 + r() * 6, 2 + r() * 6);
  }
  return texture(c, repeat);
}

/** The chalkboard: dark green, smudged, with a stave of music, a few notes and wavy lines chalked on it. */
export function boardTexture() {
  const [c, g] = canvas(1024, 512);
  g.fillStyle = "#2f4a3c";
  g.fillRect(0, 0, 1024, 512);
  const r = rng(8);
  for (let i = 0; i < 60; i++) {
    g.fillStyle = `rgba(255,255,255,${0.015 + r() * 0.03})`;
    g.beginPath();
    g.ellipse(
      r() * 1024,
      r() * 512,
      30 + r() * 90,
      10 + r() * 30,
      r() * 3,
      0,
      Math.PI * 2,
    );
    g.fill();
  }
  g.strokeStyle = "rgba(245,245,235,0.85)";
  g.fillStyle = "rgba(245,245,235,0.85)";
  g.lineCap = "round";
  // a stave of five lines with notes climbing up it
  g.lineWidth = 3;
  for (let i = 0; i < 5; i++) {
    g.beginPath();
    g.moveTo(70, 110 + i * 22);
    g.lineTo(560, 112 + i * 22);
    g.stroke();
  }
  for (let i = 0; i < 7; i++) {
    const x = 130 + i * 62;
    const y = 190 - i * 11;
    g.beginPath();
    g.ellipse(x, y, 13, 9, -0.4, 0, Math.PI * 2);
    g.fill();
    g.lineWidth = 3;
    g.beginPath();
    g.moveTo(x + 12, y - 2);
    g.lineTo(x + 12, y - 70);
    g.stroke();
  }
  // a slow wave and a fast one, the way the lesson draws low and high notes
  g.lineWidth = 4;
  g.strokeStyle = "rgba(150,200,255,0.85)";
  g.beginPath();
  for (let x = 620; x <= 960; x += 4)
    g.lineTo(x, 140 + Math.sin((x - 620) / 28) * 34);
  g.stroke();
  g.strokeStyle = "rgba(255,200,120,0.85)";
  g.beginPath();
  for (let x = 620; x <= 960; x += 3)
    g.lineTo(x, 330 + Math.sin((x - 620) / 9) * 34);
  g.stroke();
  // a wooden frame
  g.lineWidth = 22;
  g.strokeStyle = "#8a5a32";
  g.strokeRect(0, 0, 1024, 512);
  return texture(c);
}

/** A drum's wooden shell: lacquered red with gold bands and cords zig-zagging between them. */
export function shellTexture() {
  const [c, g] = canvas(512, 256);
  const grad = g.createLinearGradient(0, 0, 0, 256);
  grad.addColorStop(0, "#9c2b1c");
  grad.addColorStop(0.5, "#c23a22");
  grad.addColorStop(1, "#8a2416");
  g.fillStyle = grad;
  g.fillRect(0, 0, 512, 256);
  g.fillStyle = "#e0b04a";
  g.fillRect(0, 0, 512, 22);
  g.fillRect(0, 234, 512, 22);
  g.strokeStyle = "#f3e2b8";
  g.lineWidth = 5;
  g.beginPath();
  for (let i = 0; i <= 16; i++) g.lineTo(i * 32, i % 2 ? 228 : 28);
  g.stroke();
  return texture(c);
}

/** A drum's skin: creamy hide, a little blotchy, darker round the rim. */
export function skinTexture() {
  const [c, g] = canvas(256, 256);
  const grad = g.createRadialGradient(128, 128, 10, 128, 128, 128);
  grad.addColorStop(0, "#f6ead2");
  grad.addColorStop(0.8, "#ead6b0");
  grad.addColorStop(1, "#b99a6a");
  g.fillStyle = grad;
  g.fillRect(0, 0, 256, 256);
  const r = rng(13);
  for (let i = 0; i < 40; i++) {
    g.fillStyle = `rgba(160,120,70,${0.03 + r() * 0.05})`;
    g.beginPath();
    g.arc(r() * 256, r() * 256, 6 + r() * 20, 0, Math.PI * 2);
    g.fill();
  }
  return texture(c);
}

/** Teak: warm brown with a long, close grain, for the ranat and the one-string box. */
export function teakTexture(repeat: [number, number]) {
  const [c, g] = canvas(256, 256);
  g.fillStyle = "#8a5428";
  g.fillRect(0, 0, 256, 256);
  const r = rng(31);
  for (let i = 0; i < 70; i++) {
    g.strokeStyle = `rgba(${r() < 0.5 ? "60,30,10" : "190,120,60"},${0.12 + r() * 0.15})`;
    g.lineWidth = 1 + r() * 2;
    const y = r() * 256;
    g.beginPath();
    g.moveTo(0, y);
    g.bezierCurveTo(
      80,
      y + (r() - 0.5) * 10,
      170,
      y + (r() - 0.5) * 10,
      256,
      y,
    );
    g.stroke();
  }
  return texture(c, repeat);
}

/** A loudspeaker's cloth front: a fine dark weave. */
export function grilleTexture() {
  const [c, g] = canvas(128, 128);
  g.fillStyle = "#2b2b33";
  g.fillRect(0, 0, 128, 128);
  g.fillStyle = "rgba(255,255,255,0.06)";
  for (let y = 0; y < 128; y += 4) g.fillRect(0, y, 128, 1);
  for (let x = 0; x < 128; x += 4) g.fillRect(x, 0, 1, 128);
  return texture(c, [4, 4]);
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

/**
 * The countryside outside the music room's windows: a clear sky with soft clouds, blue hills, a row of sugar palms, and green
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
