import * as THREE from "three";
import {
  mergeGeometries,
  mergeVertices,
} from "three/examples/jsm/utils/BufferGeometryUtils.js";
import {
  bodySdf,
  clamp01,
  ESOPHAGUS,
  HEAD_C,
  HEAD_R,
  HEART,
  lerp,
  LUNG,
  RECTUM,
  SEG_LEN,
  SEG_START,
  SEGMENTS,
  smooth,
  tubeRadius,
  type V3,
} from "@/body/lib/anatomy";

/* ------------------------------------------------------------------ noise */

function hash(x: number, y: number, z: number) {
  let h =
    Math.imul(x, 0x27d4eb2d) ^
    Math.imul(y, 0x165667b1) ^
    Math.imul(z, 0x9e3779b1);
  h = Math.imul(h ^ (h >>> 15), 0x85ebca6b);
  h ^= h >>> 13;
  return (h >>> 0) / 4294967296;
}

/** Smooth value noise, 0..1. */
export function noise(x: number, y: number, z: number) {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const iz = Math.floor(z);
  const fx = smooth(x - ix);
  const fy = smooth(y - iy);
  const fz = smooth(z - iz);
  const c = (dx: number, dy: number, dz: number) =>
    hash(ix + dx, iy + dy, iz + dz);
  const x00 = lerp(c(0, 0, 0), c(1, 0, 0), fx);
  const x10 = lerp(c(0, 1, 0), c(1, 1, 0), fx);
  const x01 = lerp(c(0, 0, 1), c(1, 0, 1), fx);
  const x11 = lerp(c(0, 1, 1), c(1, 1, 1), fx);
  return lerp(lerp(x00, x10, fy), lerp(x01, x11, fy), fz);
}

/** A small, repeatable random sequence. */
export function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

/* ------------------------------------------------------------------ shapes from distance fields */

type Sdf = (x: number, y: number, z: number) => number;

/**
 * Draws the surface where a distance field crosses zero (naive surface nets): one vertex per grid cell the surface
 * passes through, joined into quads, with normals from the field itself so the shading stays smooth.
 */
export function meshSdf(sdf: Sdf, min: V3, max: V3, step: number) {
  const nx = Math.ceil((max[0] - min[0]) / step) + 1;
  const ny = Math.ceil((max[1] - min[1]) / step) + 1;
  const nz = Math.ceil((max[2] - min[2]) / step) + 1;
  const field = new Float32Array(nx * ny * nz);
  let i = 0;
  for (let z = 0; z < nz; z++) {
    const pz = min[2] + z * step;
    for (let y = 0; y < ny; y++) {
      const py = min[1] + y * step;
      for (let x = 0; x < nx; x++) field[i++] = sdf(min[0] + x * step, py, pz);
    }
  }
  const at = (x: number, y: number, z: number) => field[x + nx * (y + ny * z)];

  const cx = nx - 1;
  const cy = ny - 1;
  const cz = nz - 1;
  const cells = new Int32Array(cx * cy * cz).fill(-1);
  const cell = (x: number, y: number, z: number) =>
    cells[x + cx * (y + cy * z)];
  const pos: number[] = [];
  const v = new Float32Array(8);
  const corner = (c: number) => [c & 1, (c >> 1) & 1, (c >> 2) & 1];
  const CORNERS = Array.from({ length: 8 }, (_, c) => corner(c));
  const EDGES: [number, number][] = [];
  for (let a = 0; a < 8; a++)
    for (const bit of [1, 2, 4]) if (!(a & bit)) EDGES.push([a, a | bit]);

  for (let z = 0; z < cz; z++)
    for (let y = 0; y < cy; y++)
      for (let x = 0; x < cx; x++) {
        let mask = 0;
        for (let c = 0; c < 8; c++) {
          const [dx, dy, dz] = CORNERS[c];
          v[c] = at(x + dx, y + dy, z + dz);
          if (v[c] < 0) mask |= 1 << c;
        }
        if (mask === 0 || mask === 255) continue;
        let sx = 0;
        let sy = 0;
        let sz = 0;
        let n = 0;
        for (const [a, b] of EDGES) {
          if (v[a] < 0 === v[b] < 0) continue;
          const t = v[a] / (v[a] - v[b]);
          sx += lerp(CORNERS[a][0], CORNERS[b][0], t);
          sy += lerp(CORNERS[a][1], CORNERS[b][1], t);
          sz += lerp(CORNERS[a][2], CORNERS[b][2], t);
          n++;
        }
        cells[x + cx * (y + cy * z)] = pos.length / 3;
        pos.push(
          min[0] + (x + sx / n) * step,
          min[1] + (y + sy / n) * step,
          min[2] + (z + sz / n) * step,
        );
      }

  const index: number[] = [];
  const quad = (a: number, b: number, c: number, d: number, out: boolean) => {
    if (a < 0 || b < 0 || c < 0 || d < 0) return;
    if (out) index.push(a, b, c, a, c, d);
    else index.push(a, c, b, a, d, c);
  };
  for (let z = 0; z < cz; z++)
    for (let y = 0; y < cy; y++)
      for (let x = 0; x < cx; x++) {
        const v0 = at(x, y, z);
        const inside = v0 < 0;
        if (y > 0 && z > 0 && inside !== at(x + 1, y, z) < 0)
          quad(
            cell(x, y, z),
            cell(x, y - 1, z),
            cell(x, y - 1, z - 1),
            cell(x, y, z - 1),
            inside,
          );
        if (z > 0 && x > 0 && inside !== at(x, y + 1, z) < 0)
          quad(
            cell(x, y, z),
            cell(x, y, z - 1),
            cell(x - 1, y, z - 1),
            cell(x - 1, y, z),
            inside,
          );
        if (x > 0 && y > 0 && inside !== at(x, y, z + 1) < 0)
          quad(
            cell(x, y, z),
            cell(x - 1, y, z),
            cell(x - 1, y - 1, z),
            cell(x, y - 1, z),
            inside,
          );
      }

  const normals = new Float32Array(pos.length);
  const e = step * 0.5;
  for (let k = 0; k < pos.length; k += 3) {
    const [x, y, z] = [pos[k], pos[k + 1], pos[k + 2]];
    const gx = sdf(x + e, y, z) - sdf(x - e, y, z);
    const gy = sdf(x, y + e, z) - sdf(x, y - e, z);
    const gz = sdf(x, y, z + e) - sdf(x, y, z - e);
    const l = Math.hypot(gx, gy, gz) || 1;
    normals[k] = gx / l;
    normals[k + 1] = gy / l;
    normals[k + 2] = gz / l;
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("normal", new THREE.BufferAttribute(normals, 3));
  g.setIndex(index);
  g.computeBoundingSphere();
  return g;
}

const ellipsoid = (
  x: number,
  y: number,
  z: number,
  rx: number,
  ry: number,
  rz: number,
) => {
  const a = Math.hypot(x / rx, y / ry, z / rz);
  const b = Math.hypot(x / (rx * rx), y / (ry * ry), z / (rz * rz));
  return b < 1e-9 ? -Math.min(rx, ry, rz) : (a * (a - 1)) / b;
};
const smin = (a: number, b: number, k: number) => {
  const h = clamp01(0.5 + (0.5 * (b - a)) / k);
  return lerp(b, a, h) - k * h * (1 - h);
};
const smax = (a: number, b: number, k: number) => -smin(-a, -b, k);

/** The child's skin, in one smooth piece. */
export const skinGeometry = () =>
  meshSdf(bodySdf, [-1.12, -0.06, -0.62], [1.12, 4.42, 0.7], 0.034);

/** A cap of hair over the top and back of the head, with a wavy fringe. */
export function hairGeometry() {
  const [hx, hy, hz] = HEAD_C;
  const [rx, ry, rz] = HEAD_R;
  const sdf: Sdf = (x, y, z) => {
    const px = x - hx;
    const py = y - hy;
    const pz = z - hz;
    const outer = ellipsoid(px, py, pz, rx + 0.05, ry + 0.06, rz + 0.045);
    const inner = ellipsoid(px, py, pz, rx - 0.02, ry - 0.02, rz - 0.02);
    const shell = smax(outer, -inner, 0.02);
    const front = pz / rz;
    // the hairline: high over the forehead, low at the nape, with a wavy fringe
    const line =
      0.06 +
      0.2 * front +
      0.035 * Math.sin(Math.atan2(px, pz) * 9) * smooth(clamp01(front * 2));
    return smax(shell, line - py, 0.03);
  };
  return meshSdf(
    sdf,
    [hx - rx - 0.1, hy - 0.45, hz - rz - 0.1],
    [hx + rx + 0.1, hy + ry + 0.1, hz + rz + 0.1],
    0.022,
  );
}

/** iq's rounded cone, from radius r1 at y = 0 up to r2 at y = h. */
function roundCone(
  x: number,
  y: number,
  z: number,
  r1: number,
  r2: number,
  h: number,
) {
  const qx = Math.hypot(x, z);
  const b = (r1 - r2) / h;
  const a = Math.sqrt(1 - b * b);
  const k = -b * qx + a * y;
  if (k < 0) return Math.hypot(qx, y) - r1;
  if (k > a * h) return Math.hypot(qx, y - h) - r2;
  return a * qx + b * y - r1;
}

/** A heart, about 0.27 tall, its tip pointing down (placed and tilted by the caller). */
export function heartGeometry() {
  const sdf: Sdf = (x, y, z) => {
    const zz = z / 0.78;
    const left = Math.hypot(x - 0.058, y - 0.035, zz) - 0.078;
    const right = Math.hypot(x + 0.058, y - 0.035, zz) - 0.078;
    const tip = roundCone(x, -(y - 0.05), zz, 0.1, 0.014, 0.17);
    return smin(smin(left, right, 0.035), tip, 0.05) * 0.8;
  };
  return meshSdf(sdf, [-0.17, -0.16, -0.12], [0.17, 0.15, 0.12], 0.0075);
}

/** One lung; the left one has a notch where the heart sits. Built round the lung's own centre. */
export function lungGeometry(left: boolean) {
  const [lx, ly, lz] = LUNG;
  const notch: V3 = [HEART[0] - lx, HEART[1] - ly, HEART[2] - lz];
  const sdf: Sdf = (x, y, z) => {
    const px = left ? x : -x;
    let d = ellipsoid(px, y, z, left ? 0.17 : 0.18, 0.31, 0.21);
    // rounded underneath where it rests on the diaphragm
    d = smax(d, -(Math.hypot(px + 0.02, y + 0.62, z) - 0.38), 0.03);
    if (left)
      d = smax(
        d,
        -(Math.hypot(px - notch[0], y - notch[1], z - notch[2]) - 0.15),
        0.04,
      );
    return d;
  };
  return meshSdf(sdf, [-0.24, -0.36, -0.26], [0.24, 0.36, 0.26], 0.011);
}

/** The liver: a big wedge under the right ribs, thinning towards the left. Built round its own centre. */
export function liverGeometry() {
  const sdf: Sdf = (x, y, z) => {
    const thin = 1 - 0.62 * smooth(clamp01((x + 0.05) / 0.35));
    return ellipsoid(x, y + 0.01 * thin, z, 0.31, 0.14 * thin, 0.24);
  };
  return meshSdf(sdf, [-0.36, -0.18, -0.29], [0.36, 0.18, 0.29], 0.01);
}

/* ------------------------------------------------------------------ shapes from a pushed-about sphere */

/** A smooth sphere whose every point is moved by `shape`. */
export function blob(detail: number, shape: (v: THREE.Vector3) => void) {
  let g: THREE.BufferGeometry = new THREE.IcosahedronGeometry(1, detail);
  g.deleteAttribute("normal");
  g.deleteAttribute("uv");
  g = mergeVertices(g);
  const p = g.attributes.position;
  const v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    shape(v);
    p.setXYZ(i, v.x, v.y, v.z);
  }
  g.computeVertexNormals();
  return g;
}

/** The brain, with winding folds and the groove between its two halves. Built round its own centre. */
export const brainGeometry = () =>
  blob(36, (v) => {
    const n =
      noise(v.x * 2.6 + 5, v.y * 2.6, v.z * 2.6) +
      0.5 * noise(v.x * 5.2, v.y * 5.2 + 3, v.z * 5.2);
    const folds = Math.pow(1 - Math.abs(Math.sin(n * 13)), 2.4);
    const groove =
      0.16 *
      Math.exp(-((v.x / 0.09) ** 2)) *
      smooth(clamp01((v.y + 0.2) / 0.7));
    v.multiplyScalar(0.97 + 0.055 * folds - groove);
    v.set(v.x * 0.4, v.y * 0.31, v.z * 0.44);
    if (v.y < -0.12) v.y = -0.12 + (v.y + 0.12) * 0.75;
  });

export const pancreasGeometry = () =>
  blob(10, (v) => {
    const along = (v.x + 1) / 2;
    const bump = 0.9 + 0.2 * noise(v.x * 6, v.y * 6, v.z * 6);
    const thick = lerp(1.35, 0.6, along) * bump;
    v.set(v.x * 0.2, v.y * 0.04 * thick, v.z * 0.045 * thick);
  });

export const gallGeometry = () =>
  blob(6, (v) => {
    const pear = 1 + 0.25 * v.y;
    v.set(v.x * 0.034 * pear, v.y * 0.06, v.z * 0.034 * pear);
  });

export const tongueGeometry = () =>
  blob(10, (v) => {
    const groove = v.y > 0 ? 0.35 * Math.exp(-((v.x / 0.25) ** 2)) : 0;
    v.set(v.x * 0.085, v.y * 0.03 * (1 - groove), v.z * 0.11);
  });

/** Khao, a spoonful of rice: a soft lumpy ball, radius about 1. */
export const khaoGeometry = () =>
  blob(14, (v) => {
    const lumps =
      0.07 * (noise(v.x * 2.6, v.y * 2.6, v.z * 2.6) - 0.5) +
      0.03 * (noise(v.x * 7 + 4, v.y * 7, v.z * 7) - 0.5);
    v.multiplyScalar(1 + lumps);
    v.y *= 0.9;
    if (v.y < -0.62) v.y = -0.62 + (v.y + 0.62) * 0.45;
  });

/** Where the rice grains and the bits of egg and greens sit on Khao, leaving the face clear. */
export function khaoSpots(count: number, seed: number) {
  const r = rng(seed);
  const out: { at: THREE.Vector3; spin: THREE.Quaternion; out: number }[] = [];
  const up = new THREE.Vector3(0, 1, 0);
  while (out.length < count) {
    const at = new THREE.Vector3(r() * 2 - 1, r() * 2 - 1, r() * 2 - 1);
    const l = at.length();
    if (l > 1 || l < 0.2) continue;
    at.divideScalar(l);
    if (at.z > 0.45 && Math.abs(at.y) < 0.55 && Math.abs(at.x) < 0.75) continue;
    // lie flat on the surface, pointing any way along it
    const along = new THREE.Vector3().crossVectors(at, up);
    if (along.lengthSq() < 1e-4) along.set(1, 0, 0);
    along.normalize().applyAxisAngle(at, r() * Math.PI * 2);
    const spin = new THREE.Quaternion().setFromUnitVectors(up, along);
    at.y *= 0.9;
    out.push({ at, spin, out: r() });
  }
  return out;
}

/* ------------------------------------------------------------------ the mouth */

const ARCH = { rx: 0.115, rz: 0.105, z: 0.335 };

/** Ten teeth on a horseshoe, like a child's ten baby teeth on top and ten below. */
export function teethGeometry(upper: boolean) {
  const parts: THREE.BufferGeometry[] = [];
  for (let i = 0; i < 10; i++) {
    const s = ((i + 0.5) / 10) * 2 - 1;
    const ang = s * 1.45;
    const front = 1 - Math.abs(s);
    const w = 0.026 + 0.016 * Math.abs(s);
    const h = 0.03 + 0.014 * front;
    const g = new THREE.CapsuleGeometry(w * 0.5, Math.max(h - w, 0.002), 3, 10);
    g.scale(1, 1, 0.8);
    g.rotateY(ang);
    g.translate(
      ARCH.rx * Math.sin(ang),
      upper ? -h * 0.3 : h * 0.3,
      ARCH.z + ARCH.rz * Math.cos(ang),
    );
    parts.push(g);
  }
  return mergeGeometries(parts)!;
}

/** The gums the teeth stand in. */
export function gumGeometry(upper: boolean) {
  const pts: THREE.Vector3[] = [];
  for (let i = 0; i <= 16; i++) {
    const ang = (i / 16) * 2 * 1.6 - 1.6;
    pts.push(
      new THREE.Vector3(
        ARCH.rx * Math.sin(ang),
        upper ? 0.012 : -0.012,
        ARCH.z + ARCH.rz * Math.cos(ang) - 0.004,
      ),
    );
  }
  return new THREE.TubeGeometry(
    new THREE.CatmullRomCurve3(pts),
    40,
    0.02,
    8,
    false,
  );
}

/* ------------------------------------------------------------------ tubes */

/**
 * The digestive tube along one curve of the path. Each vertex knows how far along the whole path it is (aS) and
 * how wide the tube is there (aR), so the shader can bulge it round Khao and send squeezing waves along it.
 */
export function tractGeometry(seg: number, radial = 18) {
  const curve = SEGMENTS[seg];
  const len = SEG_LEN[seg];
  const u0 = seg === ESOPHAGUS ? 0.16 : 0;
  const u1 = seg === RECTUM ? 0.35 : 1;
  const n = Math.max(24, Math.ceil(((u1 - u0) * len) / 0.011));
  const pos: number[] = [];
  const nor: number[] = [];
  const aS: number[] = [];
  const aR: number[] = [];
  const index: number[] = [];
  const P = new THREE.Vector3();
  const T = new THREE.Vector3();
  const prevT = new THREE.Vector3();
  const N = new THREE.Vector3();
  const B = new THREE.Vector3();
  const axis = new THREE.Vector3();
  const tmp = new THREE.Vector3();
  for (let i = 0; i <= n; i++) {
    const u = u0 + ((u1 - u0) * i) / n;
    curve.getPointAt(u, P);
    curve.getTangentAt(u, T).normalize();
    if (i === 0) {
      N.set(0, 0, 1);
      if (Math.abs(T.z) > 0.9) N.set(1, 0, 0);
    } else {
      // carry the frame along without twisting
      axis.crossVectors(prevT, T);
      const sin = axis.length();
      if (sin > 1e-6)
        N.applyAxisAngle(axis.divideScalar(sin), Math.atan2(sin, prevT.dot(T)));
    }
    N.sub(tmp.copy(T).multiplyScalar(N.dot(T))).normalize();
    B.crossVectors(T, N);
    prevT.copy(T);
    const r = Math.max(tubeRadius(seg, u), 0.004);
    for (let j = 0; j <= radial; j++) {
      const a = (j / radial) * Math.PI * 2;
      const c = Math.cos(a);
      const s = Math.sin(a);
      const nx = N.x * c + B.x * s;
      const ny = N.y * c + B.y * s;
      const nz = N.z * c + B.z * s;
      pos.push(P.x + r * nx, P.y + r * ny, P.z + r * nz);
      nor.push(nx, ny, nz);
      aS.push(SEG_START[seg] + u * len);
      aR.push(r);
    }
  }
  for (let i = 0; i < n; i++)
    for (let j = 0; j < radial; j++) {
      const a = i * (radial + 1) + j;
      const b = (i + 1) * (radial + 1) + j;
      index.push(a, a + 1, b, b, a + 1, b + 1);
    }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute("aS", new THREE.Float32BufferAttribute(aS, 1));
  g.setAttribute("aR", new THREE.Float32BufferAttribute(aR, 1));
  g.setAttribute(
    "aSeg",
    new THREE.Float32BufferAttribute(new Array(aS.length).fill(seg), 1),
  );
  g.setIndex(index);
  g.computeBoundingSphere();
  return g;
}

/** A plain round tube through the given points (windpipe, aorta). */
export const pipe = (pts: V3[], r: number, segments = 48) =>
  new THREE.TubeGeometry(
    new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p))),
    segments,
    r,
    10,
    false,
  );
