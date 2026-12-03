import * as THREE from "three";
import { feature } from "topojson-client";
import type { Topology, GeometryCollection } from "topojson-specification";
import land from "world-atlas/land-110m.json";

/* Globe and Moon surfaces, painted at load time in a picture-book style: no image files to download. */

// ------------------------------------------------------------------ noise
function hash(x: number, y: number, z: number) {
  let h = (x * 374761393 + y * 668265263 + z * 2147483647) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}
const fade = (t: number) => t * t * (3 - 2 * t);
function noise3(x: number, y: number, z: number) {
  const xi = Math.floor(x),
    yi = Math.floor(y),
    zi = Math.floor(z);
  const xf = fade(x - xi),
    yf = fade(y - yi),
    zf = fade(z - zi);
  const l = (a: number, b: number, t: number) => a + (b - a) * t;
  const c = (dx: number, dy: number, dz: number) =>
    hash(xi + dx, yi + dy, zi + dz);
  return l(
    l(l(c(0, 0, 0), c(1, 0, 0), xf), l(c(0, 1, 0), c(1, 1, 0), xf), yf),
    l(l(c(0, 0, 1), c(1, 0, 1), xf), l(c(0, 1, 1), c(1, 1, 1), xf), yf),
    zf,
  );
}
function fbm(x: number, y: number, z: number, octaves = 5) {
  let sum = 0,
    amp = 0.5,
    f = 1;
  for (let i = 0; i < octaves; i++) {
    sum += amp * noise3(x * f, y * f, z * f);
    f *= 2.03;
    amp *= 0.5;
  }
  return sum;
}
/** Seamless noise over a globe: sampled on the sphere so the left and right edges meet. */
function sphereNoise(u: number, v: number, scale: number, octaves = 5) {
  const lon = u * Math.PI * 2;
  const lat = (v - 0.5) * Math.PI;
  const x = Math.cos(lat) * Math.cos(lon);
  const y = Math.sin(lat);
  const z = Math.cos(lat) * Math.sin(lon);
  return fbm(x * scale + 11.3, y * scale + 7.1, z * scale + 3.7, octaves);
}

function canvas(w: number, h: number) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return [c, c.getContext("2d")!] as const;
}

function finish(c: HTMLCanvasElement, srgb = true) {
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  t.wrapS = THREE.RepeatWrapping;
  return t;
}

// ------------------------------------------------------------------ Earth
type Ring = [number, number][];

function landPath(ctx: CanvasRenderingContext2D, w: number, h: number) {
  const topo = land as unknown as Topology<{ land: GeometryCollection }>;
  const geo = feature(topo, topo.objects.land);
  const features = "features" in geo ? geo.features : [geo];
  const x = (lon: number) => ((lon + 180) / 360) * w;
  const y = (lat: number) => ((90 - lat) / 180) * h;
  ctx.beginPath();
  for (const f of features) {
    const g = f.geometry;
    const polys: Ring[][] =
      g.type === "Polygon"
        ? [g.coordinates as Ring[]]
        : g.type === "MultiPolygon"
          ? (g.coordinates as Ring[][])
          : [];
    for (const poly of polys) {
      for (const ring of poly) {
        ring.forEach(([lon, lat], i) => {
          // a jump across the date line starts a new run instead of drawing across the map
          const jump = i > 0 && Math.abs(lon - ring[i - 1][0]) > 180;
          if (i === 0 || jump) ctx.moveTo(x(lon), y(lat));
          else ctx.lineTo(x(lon), y(lat));
        });
        ctx.closePath();
      }
    }
  }
}

export function earthTexture() {
  const w = 2048,
    h = 1024;
  const [c, ctx] = canvas(w, h);

  // ocean: deeper blue towards the poles
  const sea = ctx.createLinearGradient(0, 0, 0, h);
  sea.addColorStop(0, "#1d4fae");
  sea.addColorStop(0.3, "#2a78d8");
  sea.addColorStop(0.5, "#2f8fe4");
  sea.addColorStop(0.7, "#2a78d8");
  sea.addColorStop(1, "#1d4fae");
  ctx.fillStyle = sea;
  ctx.fillRect(0, 0, w, h);

  // shallow water glow around the coasts
  landPath(ctx, w, h);
  ctx.save();
  ctx.strokeStyle = "rgba(120, 220, 235, 0.55)";
  ctx.lineWidth = 10;
  ctx.lineJoin = "round";
  ctx.filter = "blur(6px)";
  ctx.stroke();
  ctx.restore();

  // land: green tropics, golden dry belts, green again, then snow
  const ground = ctx.createLinearGradient(0, 0, 0, h);
  const band: [number, string][] = [
    [90, "#f4f8ff"],
    [68, "#e8f0f8"],
    [60, "#5fae5a"],
    [42, "#6cbf55"],
    [30, "#d8bd68"],
    [18, "#cdb15c"],
    [8, "#3fae5e"],
    [-8, "#3aa95c"],
    [-20, "#cdb15c"],
    [-32, "#d8bd68"],
    [-44, "#6cbf55"],
    [-58, "#5fae5a"],
    [-64, "#f4f8ff"],
    [-90, "#f4f8ff"],
  ];
  for (const [lat, col] of band) ground.addColorStop((90 - lat) / 180, col);
  landPath(ctx, w, h);
  ctx.fillStyle = ground;
  ctx.fill("evenodd");

  // soft patches so the land is not flat colour
  const img = ctx.getImageData(0, 0, w, h);
  const d = img.data;
  const step = 2;
  for (let py = 0; py < h; py += step) {
    for (let px = 0; px < w; px += step) {
      const n = sphereNoise(px / w, py / h, 4.2, 4) - 0.5;
      for (let oy = 0; oy < step; oy++) {
        for (let ox = 0; ox < step; ox++) {
          const i = ((py + oy) * w + px + ox) * 4;
          // only touch land (warm or green pixels), leave the sea alone
          if (d[i + 2] > d[i + 1] + 10) continue;
          const k = 1 + n * 0.32;
          d[i] = Math.min(255, d[i] * k);
          d[i + 1] = Math.min(255, d[i + 1] * k);
          d[i + 2] = Math.min(255, d[i + 2] * k);
        }
      }
    }
  }
  ctx.putImageData(img, 0, 0);

  // sea ice along the top and bottom edges
  const ice = ctx.createLinearGradient(0, 0, 0, h * 0.07);
  ice.addColorStop(0, "rgba(244,248,255,1)");
  ice.addColorStop(1, "rgba(244,248,255,0)");
  ctx.fillStyle = ice;
  ctx.fillRect(0, 0, w, h * 0.07);

  // coastline
  landPath(ctx, w, h);
  ctx.strokeStyle = "rgba(20, 70, 60, 0.35)";
  ctx.lineWidth = 1.2;
  ctx.stroke();

  return finish(c);
}

export function cloudTexture() {
  const w = 1024,
    h = 512;
  const [c, ctx] = canvas(w, h);
  const img = ctx.createImageData(w, h);
  const d = img.data;
  for (let y = 0; y < h; y++) {
    const lat = Math.abs(y / h - 0.5) * 2;
    // fewer clouds over the poles and the dry belts
    const bias = 0.1 * Math.cos(lat * Math.PI * 3);
    for (let x = 0; x < w; x++) {
      const n = sphereNoise(x / w, y / h, 3.2, 5) + bias;
      const a = Math.min(Math.max((n - 0.52) / 0.14, 0), 1);
      const i = (y * w + x) * 4;
      d[i] = d[i + 1] = d[i + 2] = 255;
      d[i + 3] = Math.round(a * a * 235);
    }
  }
  ctx.putImageData(img, 0, 0);
  return finish(c);
}

// ------------------------------------------------------------------ Moon
export function moonTexture() {
  const w = 1024,
    h = 512;
  const [c, ctx] = canvas(w, h);
  const img = ctx.createImageData(w, h);
  const d = img.data;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const u = x / w,
        v = y / h;
      // dark seas ("maria") on the near side, fine speckle everywhere
      const maria = sphereNoise(u + 0.13, v, 1.6, 4);
      const sea = Math.min(Math.max((maria - 0.5) / 0.08, 0), 1);
      const grain = sphereNoise(u, v, 24, 3) - 0.5;
      const base = 205 - sea * 62 + grain * 26;
      const i = (y * w + x) * 4;
      d[i] = base;
      d[i + 1] = base + 2;
      d[i + 2] = base + 12;
      d[i + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);

  // craters: a dark bowl with a bright rim, squeezed towards the poles like the map projection
  let seed = 7;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
  for (let i = 0; i < 170; i++) {
    const cx = rand() * w;
    const cy = h * (0.08 + rand() * 0.84);
    const r = 3 + Math.pow(rand(), 3) * 26;
    const lat = (cy / h - 0.5) * Math.PI;
    const sx = 1 / Math.max(Math.cos(lat), 0.25);
    for (const dx of [-w, 0, w]) {
      ctx.save();
      ctx.translate(cx + dx, cy);
      ctx.scale(sx, 1);
      const bowl = ctx.createRadialGradient(0, 0, 0, 0, 0, r);
      bowl.addColorStop(0, "rgba(70,72,90,0.32)");
      bowl.addColorStop(0.72, "rgba(70,72,90,0.18)");
      bowl.addColorStop(0.86, "rgba(255,255,255,0.32)");
      bowl.addColorStop(1, "rgba(255,255,255,0)");
      ctx.fillStyle = bowl;
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }
  return finish(c);
}

// ------------------------------------------------------------------ glow
export function glowTexture(inner: string, outer: string) {
  const s = 256;
  const [c, ctx] = canvas(s, s);
  const g = ctx.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
  g.addColorStop(0, inner);
  g.addColorStop(0.25, inner);
  g.addColorStop(0.5, outer);
  g.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, s, s);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
