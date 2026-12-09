// Textures drawn on a canvas when the stage starts, so the workshop needs no image files.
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
  g.fillStyle = "#cbd5e1";
  g.fillRect(0, 0, 256, 256);
  const r = rng(5);
  for (let i = 0; i < 500; i++) {
    g.fillStyle = `rgba(${r() < 0.5 ? "255,255,255" : "90,110,140"},${0.03 + r() * 0.04})`;
    g.fillRect(r() * 256, r() * 256, 2 + r() * 6, 2 + r() * 6);
  }
  return texture(c, repeat);
}

/** The pegboard behind the bench: hardboard with rows of little holes for hooks. */
export function pegboardTexture(repeat: [number, number]) {
  const [c, g] = canvas(256, 256);
  g.fillStyle = "#c9a477";
  g.fillRect(0, 0, 256, 256);
  const r = rng(12);
  for (let i = 0; i < 300; i++) {
    g.fillStyle = `rgba(${r() < 0.5 ? "255,240,210" : "120,80,40"},${0.04 + r() * 0.05})`;
    g.fillRect(r() * 256, r() * 256, 3 + r() * 10, 1 + r() * 2);
  }
  g.fillStyle = "#6e5232";
  for (let y = 16; y < 256; y += 32)
    for (let x = 16; x < 256; x += 32) {
      g.beginPath();
      g.arc(x, y, 4, 0, Math.PI * 2);
      g.fill();
    }
  return texture(c, repeat);
}

/**
 * A blueprint pinned on the wall: a battery, a switch and a bulb drawn in a loop with the symbols electricians use,
 * and little arrows showing which way the electricity goes.
 */
export function blueprintTexture() {
  const [c, g] = canvas(768, 512);
  g.fillStyle = "#1f4f8f";
  g.fillRect(0, 0, 768, 512);
  g.strokeStyle = "rgba(255,255,255,0.09)";
  g.lineWidth = 1;
  for (let x = 0; x < 768; x += 24) {
    g.beginPath();
    g.moveTo(x, 0);
    g.lineTo(x, 512);
    g.stroke();
  }
  for (let y = 0; y < 512; y += 24) {
    g.beginPath();
    g.moveTo(0, y);
    g.lineTo(768, y);
    g.stroke();
  }
  g.strokeStyle = "#eaf3ff";
  g.lineWidth = 6;
  g.lineCap = "round";
  const line = (pts: number[][]) => {
    g.beginPath();
    g.moveTo(pts[0][0], pts[0][1]);
    for (const p of pts.slice(1)) g.lineTo(p[0], p[1]);
    g.stroke();
  };
  // the loop, broken where the battery, the switch and the bulb sit
  line([
    [330, 120],
    [150, 120],
    [150, 392],
    [300, 392],
  ]);
  line([
    [460, 392],
    [618, 392],
    [618, 300],
  ]);
  line([
    [618, 210],
    [618, 120],
    [438, 120],
  ]);
  // the battery: a long line and a short one
  line([
    [350, 80],
    [350, 160],
  ]);
  g.lineWidth = 12;
  line([
    [400, 100],
    [400, 140],
  ]);
  g.lineWidth = 6;
  line([
    [400, 120],
    [438, 120],
  ]);
  line([
    [330, 120],
    [350, 120],
  ]);
  // the switch, open
  g.beginPath();
  g.arc(300, 392, 7, 0, Math.PI * 2);
  g.stroke();
  g.beginPath();
  g.arc(460, 392, 7, 0, Math.PI * 2);
  g.stroke();
  line([
    [306, 388],
    [440, 330],
  ]);
  // the bulb: a circle with a cross in it
  g.beginPath();
  g.arc(618, 255, 45, 0, Math.PI * 2);
  g.stroke();
  line([
    [586, 223],
    [650, 287],
  ]);
  line([
    [650, 223],
    [586, 287],
  ]);
  // + and − by the battery, and arrows for the flow
  g.fillStyle = "#ffd25a";
  g.font = "bold 44px sans-serif";
  g.textAlign = "center";
  g.fillText("+", 350, 66);
  g.fillText("−", 404, 66);
  g.strokeStyle = "#ffd25a";
  g.lineWidth = 5;
  for (const [x, y, dx, dy] of [
    [150, 260, 0, 1],
    [540, 392, 1, 0],
    [520, 120, -1, 0],
  ] as const) {
    line([
      [x - dx * 18 - dy * 12, y - dy * 18 - dx * 12],
      [x, y],
      [x - dx * 18 + dy * 12, y - dy * 18 + dx * 12],
    ]);
  }
  return texture(c);
}

/** A yellow warning triangle with a black lightning bolt, for above the socket. */
export function signTexture() {
  const [c, g] = canvas(256, 256);
  g.clearRect(0, 0, 256, 256);
  g.fillStyle = "#1c1a17";
  g.beginPath();
  g.moveTo(128, 12);
  g.lineTo(246, 226);
  g.lineTo(10, 226);
  g.closePath();
  g.fill();
  g.fillStyle = "#ffcf24";
  g.beginPath();
  g.moveTo(128, 40);
  g.lineTo(222, 210);
  g.lineTo(34, 210);
  g.closePath();
  g.fill();
  g.fillStyle = "#1c1a17";
  g.beginPath();
  g.moveTo(140, 78);
  g.lineTo(100, 150);
  g.lineTo(128, 150);
  g.lineTo(112, 196);
  g.lineTo(158, 122);
  g.lineTo(130, 122);
  g.closePath();
  g.fill();
  return texture(c);
}

/** Teak: warm brown with a long, close grain, for the top of the workbench. */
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
 * The countryside outside the workshop's windows at sunset: a sky going from evening blue to peach, pink clouds, blue
 * hills, a row of sugar palms and paddies stepping away. Hung as one wide card, it needs nothing downloaded.
 */
export function landscapeTexture() {
  const W = 2048;
  const H = 512;
  const [c, g] = canvas(W, H);
  const sky = g.createLinearGradient(0, 0, 0, H);
  sky.addColorStop(0, "#5d6fb0");
  sky.addColorStop(0.32, "#b49ac4");
  sky.addColorStop(0.52, "#f3b88f");
  sky.addColorStop(0.64, "#f8d6a8");
  sky.addColorStop(1, "#f8d6a8");
  g.fillStyle = sky;
  g.fillRect(0, 0, W, H);
  const r = rng(61);
  g.fillStyle = "rgba(255,206,196,0.55)";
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
