import * as THREE from "three";

/** A soft round glow, white in the middle, for sprites. */
export function glowTexture(size = 256, falloff = 2.2) {
  const c = document.createElement("canvas");
  c.width = c.height = size;
  const g = c.getContext("2d")!;
  const img = g.createImageData(size, size);
  for (let y = 0; y < size; y++)
    for (let x = 0; x < size; x++) {
      const d = Math.hypot(x - size / 2 + 0.5, y - size / 2 + 0.5) / (size / 2);
      const a = Math.pow(Math.max(1 - d, 0), falloff);
      const i = (y * size + x) * 4;
      img.data[i] = img.data[i + 1] = img.data[i + 2] = 255;
      img.data[i + 3] = Math.round(a * 255);
    }
  g.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

let wing: THREE.CanvasTexture | null = null;

/**
 * One right wing of a lime swallowtail, the butterfly of Thai lime and orange trees: black with pale yellow
 * spots and bands, and a red and blue eyespot on the hind wing. The hinge is the canvas's left edge.
 */
export function wingTexture() {
  if (wing) return wing;
  const S = 256;
  const c = document.createElement("canvas");
  c.width = c.height = S;
  const g = c.getContext("2d")!;
  const black = "#1c1a17";
  const cream = "#f6e7a1";

  // fore wing (top half) and hind wing (bottom half), meeting at the hinge on the left
  const fore = new Path2D();
  fore.moveTo(4, 122);
  fore.bezierCurveTo(40, 60, 150, 14, 246, 26);
  fore.bezierCurveTo(240, 70, 222, 112, 196, 134);
  fore.bezierCurveTo(140, 140, 60, 136, 4, 132);
  fore.closePath();
  const hind = new Path2D();
  hind.moveTo(4, 128);
  hind.bezierCurveTo(80, 132, 170, 140, 186, 168);
  hind.bezierCurveTo(196, 196, 168, 226, 132, 236);
  hind.lineTo(118, 252);
  hind.lineTo(108, 234);
  hind.bezierCurveTo(70, 226, 30, 196, 4, 140);
  hind.closePath();

  g.fillStyle = black;
  g.fill(fore);
  g.fill(hind);

  g.save();
  g.clip(fore);
  g.fillStyle = cream;
  // a broad pale band across the middle of the fore wing, and spots along its edge
  for (let i = 0; i < 9; i++) {
    const t = i / 8;
    g.beginPath();
    g.ellipse(
      70 + t * 90,
      112 - t * 66,
      11 - t * 3,
      7 - t * 2,
      -0.6,
      0,
      Math.PI * 2,
    );
    g.fill();
  }
  for (let i = 0; i < 8; i++) {
    const t = i / 7;
    g.beginPath();
    g.arc(214 - t * 34, 40 + t * 80, 4.5, 0, Math.PI * 2);
    g.fill();
  }
  g.restore();

  g.save();
  g.clip(hind);
  g.fillStyle = cream;
  g.beginPath();
  g.ellipse(76, 160, 52, 22, 0.35, 0, Math.PI * 2);
  g.fill();
  for (let i = 0; i < 6; i++) {
    g.beginPath();
    g.arc(170 - i * 14, 182 + i * 7, 4.5, 0, Math.PI * 2);
    g.fill();
  }
  // the eyespot: red with a blue cap, near the body
  g.fillStyle = "#e0482c";
  g.beginPath();
  g.ellipse(44, 196, 13, 9, 0.5, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = "#3c74d6";
  g.beginPath();
  g.ellipse(48, 186, 9, 5, 0.5, 0, Math.PI * 2);
  g.fill();
  g.restore();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  wing = tex;
  return tex;
}

/** A small repeatable random number source, so the textures come out the same every time. */
function seeded(seed: number) {
  let s = seed;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}

let egg: THREE.CanvasTexture | null = null;

/**
 * A brown hen's egg: warm tan, with soft cloudy patches and fine freckles. It wraps round, the left edge
 * meeting the right; the bottom edge is the pointed end and the top the round end.
 */
export function eggTexture() {
  if (egg) return egg;
  const W = 512;
  const H = 256;
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const g = c.getContext("2d")!;
  const rand = seeded(7);
  g.fillStyle = "#f1d9b2";
  g.fillRect(0, 0, W, H);
  /** draws once, and again a canvas-width away when it hangs over an edge, so the seam doesn't show */
  const wrapped = (x: number, r: number, draw: (x: number) => void) => {
    draw(x);
    if (x < r) draw(x + W);
    if (x > W - r) draw(x - W);
  };
  for (let i = 0; i < 80; i++) {
    const x = rand() * W;
    const y = rand() * H;
    const r = 18 + rand() * 46;
    // each patch fades to its own colour: fading to transparent black would grey the whole shell
    const tint = rand() < 0.5 ? "252,238,214" : "214,172,118";
    const alpha = tint.startsWith("252") ? 0.4 : 0.2;
    wrapped(x, r, (xx) => {
      const grad = g.createRadialGradient(xx, y, 0, xx, y, r);
      grad.addColorStop(0, `rgba(${tint},${alpha})`);
      grad.addColorStop(1, `rgba(${tint},0)`);
      g.fillStyle = grad;
      g.fillRect(xx - r, y - r, r * 2, r * 2);
    });
  }
  for (let i = 0; i < 1100; i++) {
    const x = rand() * W;
    const y = rand() * H;
    const r = 0.45 + rand() * rand() * 2;
    const squash = 0.6 + rand() * 0.5;
    g.fillStyle =
      rand() < 0.8
        ? `rgba(158,104,58,${0.14 + rand() * 0.36})`
        : `rgba(255,247,231,${0.3 + rand() * 0.4})`;
    wrapped(x, r, (xx) => {
      g.beginPath();
      g.ellipse(xx, y, r, r * squash, 0, 0, Math.PI * 2);
      g.fill();
    });
  }
  egg = new THREE.CanvasTexture(c);
  egg.colorSpace = THREE.SRGBColorSpace;
  egg.wrapS = THREE.RepeatWrapping;
  egg.anisotropy = 4;
  return egg;
}

let fur: THREE.DataTexture | null = null;

/**
 * Down, for fur drawn as see-through shells: each texel is one strand, its brightness how far out it reaches
 * (black for a gap), so each shell further out keeps only the longer strands.
 */
export function furTexture() {
  if (fur) return fur;
  const W = 256;
  const H = 128;
  const rand = seeded(11);
  const data = new Uint8Array(W * H * 4);
  for (let i = 0; i < W * H; i++) {
    const v = rand() < 0.78 ? 0.32 + 0.68 * rand() : 0;
    data.fill(Math.round(v * 255), i * 4, i * 4 + 3);
    data[i * 4 + 3] = 255;
  }
  fur = new THREE.DataTexture(data, W, H);
  fur.wrapS = fur.wrapT = THREE.RepeatWrapping;
  fur.magFilter = THREE.LinearFilter;
  fur.minFilter = THREE.LinearMipmapLinearFilter;
  fur.generateMipmaps = true;
  fur.needsUpdate = true;
  return fur;
}

let straw: THREE.CanvasTexture | null = null;

/** Straw lying one way, along the texture's width: long pale and dark strands over a golden base. */
export function strawTexture() {
  if (straw) return straw;
  const W = 512;
  const H = 128;
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const g = c.getContext("2d")!;
  const rand = seeded(23);
  g.fillStyle = "#b98d40";
  g.fillRect(0, 0, W, H);
  const tones = ["#e7c46a", "#d2a44c", "#f1d993", "#9f7432", "#c79a45"];
  for (let i = 0; i < 520; i++) {
    const x = rand() * W;
    const y = rand() * H;
    const len = 30 + rand() * 120;
    const tilt = (rand() - 0.5) * 0.25;
    g.strokeStyle = tones[Math.floor(rand() * tones.length)];
    g.globalAlpha = 0.55 + rand() * 0.45;
    g.lineWidth = 0.8 + rand() * 2;
    for (const dx of [0, -W, W]) {
      g.beginPath();
      g.moveTo(x + dx, y);
      g.quadraticCurveTo(
        x + dx + len / 2,
        y + tilt * len + (rand() - 0.5) * 4,
        x + dx + len,
        y + tilt * len * 2,
      );
      g.stroke();
    }
  }
  g.globalAlpha = 1;
  straw = new THREE.CanvasTexture(c);
  straw.colorSpace = THREE.SRGBColorSpace;
  straw.wrapS = straw.wrapT = THREE.RepeatWrapping;
  straw.anisotropy = 4;
  return straw;
}
