// Small textures drawn on a canvas when the stage starts, so the bedroom needs no image files.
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

/** The wall: cream paint over plaster, faintly mottled so the torch's light has something to land on. */
export function plasterTexture(repeat: [number, number]) {
  const [c, g] = canvas(256, 256);
  g.fillStyle = "#efe5cf";
  g.fillRect(0, 0, 256, 256);
  const r = rng(3);
  for (let i = 0; i < 1600; i++) {
    const x = r() * 256;
    const y = r() * 256;
    const s = 1 + r() * 5;
    g.fillStyle =
      r() < 0.5 ? "rgba(255,250,236,0.14)" : "rgba(196,180,150,0.06)";
    for (const dx of [-256, 0, 256])
      for (const dy of [-256, 0, 256]) {
        g.beginPath();
        g.arc(x + dx, y + dy, s, 0, Math.PI * 2);
        g.fill();
      }
  }
  return texture(c, repeat);
}

/** The floor: warm wooden boards running across the room. */
export function boardTexture(repeat: [number, number], tone = 0) {
  const [c, g] = canvas(512, 256);
  const r = rng(9 + tone);
  const boards = 4;
  for (let i = 0; i < boards; i++) {
    const l = 44 + r() * 7 + tone * 14;
    g.fillStyle = `hsl(${24 + r() * 6}, ${44 + r() * 10}%, ${l}%)`;
    g.fillRect(0, (i * 256) / boards, 512, 256 / boards);
    g.strokeStyle = "hsla(20, 45%, 22%, 0.16)";
    g.lineWidth = 1.2;
    for (let k = 0; k < 6; k++) {
      const y = ((i + 0.1 + r() * 0.8) * 256) / boards;
      g.beginPath();
      g.moveTo(0, y);
      for (let x = 0; x <= 512; x += 32)
        g.lineTo(x, y + Math.sin(x * 0.015 + r() * 6) * 2);
      g.stroke();
    }
    g.fillStyle = "hsla(20, 40%, 18%, 0.45)";
    g.fillRect(0, (i * 256) / boards, 512, 3);
    // the boards are shorter than the room: a join somewhere along each
    g.fillRect(64 + r() * 380, (i * 256) / boards, 3, 256 / boards);
  }
  return texture(c, repeat);
}

/** Corrugated card, the brown of a cardboard box. */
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

/** Tracing paper: milky white with faint fibres. */
export function paperTexture() {
  const [c, g] = canvas(128, 128);
  g.fillStyle = "#fbf8ef";
  g.fillRect(0, 0, 128, 128);
  const r = rng(21);
  g.strokeStyle = "rgba(200,190,170,0.25)";
  for (let i = 0; i < 70; i++) {
    const x = r() * 128;
    const y = r() * 128;
    const a = r() * Math.PI;
    g.lineWidth = 0.5 + r() * 0.6;
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(x + Math.cos(a) * 9, y + Math.sin(a) * 9);
    g.stroke();
  }
  return texture(c);
}

/** Glass: clear, with a couple of soft diagonal glints so you can tell it is there. */
export function glintTexture() {
  const [c, g] = canvas(256, 256);
  g.clearRect(0, 0, 256, 256);
  const streak = (x: number, w: number, a: number) => {
    const grad = g.createLinearGradient(x, 0, x + w, 0);
    grad.addColorStop(0, "rgba(255,255,255,0)");
    grad.addColorStop(0.5, `rgba(255,255,255,${a})`);
    grad.addColorStop(1, "rgba(255,255,255,0)");
    g.save();
    g.translate(128, 128);
    g.rotate(-0.6);
    g.translate(-128, -128);
    g.fillStyle = grad;
    g.fillRect(x, -100, w, 460);
    g.restore();
  };
  streak(70, 46, 0.85);
  streak(130, 18, 0.6);
  return texture(c);
}

/** Stripes and dots for the party hat. */
export function hatTexture() {
  const [c, g] = canvas(256, 256);
  const colors = ["#ff6b8b", "#ffd166", "#5ec8f2", "#8be08a"];
  for (let i = 0; i < 8; i++) {
    g.fillStyle = colors[i % colors.length];
    g.fillRect(i * 32, 0, 32, 256);
  }
  g.fillStyle = "rgba(255,255,255,0.9)";
  for (let y = 16; y < 256; y += 40)
    for (let x = 8; x < 256; x += 32) {
      g.beginPath();
      g.arc(x + ((y / 40) % 2) * 16, y, 4, 0, Math.PI * 2);
      g.fill();
    }
  return texture(c);
}

/** The night outside the window: deep blue, a crescent moon and a scatter of stars. */
export function nightTexture() {
  const [c, g] = canvas(256, 320);
  const grad = g.createLinearGradient(0, 0, 0, 320);
  grad.addColorStop(0, "#0e1240");
  grad.addColorStop(1, "#28307a");
  g.fillStyle = grad;
  g.fillRect(0, 0, 256, 320);
  const r = rng(5);
  for (let i = 0; i < 70; i++) {
    g.fillStyle = `rgba(255,248,220,${0.4 + r() * 0.6})`;
    const s = 0.6 + r() * 1.6;
    g.beginPath();
    g.arc(r() * 256, r() * 300, s, 0, Math.PI * 2);
    g.fill();
  }
  // a crescent: a disc with a darker disc over one side
  g.fillStyle = "#fff4cf";
  g.beginPath();
  g.arc(170, 82, 30, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = "#121747";
  g.beginPath();
  g.arc(184, 72, 27, 0, Math.PI * 2);
  g.fill();
  return texture(c);
}

/** A soft round glow, for the torch's lens, Flick's lantern and the spot where light lands. */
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

/** The blanket on the bed: a patchwork of stars and moons on blue. */
export function blanketTexture() {
  const [c, g] = canvas(256, 256);
  const tiles = ["#3d58b8", "#4c69c9", "#3550a8", "#5874d1"];
  for (let i = 0; i < 4; i++)
    for (let j = 0; j < 4; j++) {
      g.fillStyle = tiles[(i + j * 3) % 4];
      g.fillRect(i * 64, j * 64, 64, 64);
      g.fillStyle = (i + j) % 2 ? "#ffd86b" : "#f5f0ff";
      g.beginPath();
      if ((i + j) % 2) {
        for (let k = 0; k < 10; k++) {
          const a = (k / 10) * Math.PI * 2 - Math.PI / 2;
          const rr = k % 2 ? 6 : 14;
          g.lineTo(
            i * 64 + 32 + Math.cos(a) * rr,
            j * 64 + 32 + Math.sin(a) * rr,
          );
        }
      } else g.arc(i * 64 + 32, j * 64 + 32, 5, 0, Math.PI * 2);
      g.fill();
    }
  g.strokeStyle = "rgba(255,255,255,0.35)";
  g.setLineDash([5, 5]);
  g.lineWidth = 2;
  for (let k = 1; k < 4; k++) {
    g.beginPath();
    g.moveTo(k * 64, 0);
    g.lineTo(k * 64, 256);
    g.moveTo(0, k * 64);
    g.lineTo(256, k * 64);
    g.stroke();
  }
  return texture(c);
}

/** A round rag rug: rings of colour. */
export function rugTexture() {
  const [c, g] = canvas(256, 256);
  const rings = [
    "#e9b15a",
    "#d9655b",
    "#f1dcb0",
    "#6aa8b8",
    "#e9b15a",
    "#9a6fb0",
    "#f1dcb0",
  ];
  for (let i = 0; i < rings.length; i++) {
    g.fillStyle = rings[i];
    g.beginPath();
    g.arc(128, 128, 128 - i * 17, 0, Math.PI * 2);
    g.fill();
  }
  return texture(c);
}

/** The play mat under the doll: soft green with a dotted path. */
export function matTexture() {
  const [c, g] = canvas(128, 256);
  g.fillStyle = "#6fae8c";
  g.fillRect(0, 0, 128, 256);
  g.strokeStyle = "rgba(255,255,255,0.5)";
  g.lineWidth = 4;
  g.strokeRect(8, 8, 112, 240);
  g.fillStyle = "rgba(255,255,255,0.35)";
  for (let y = 24; y < 240; y += 18) {
    g.beginPath();
    g.arc(64, y, 3, 0, Math.PI * 2);
    g.fill();
  }
  return texture(c);
}
