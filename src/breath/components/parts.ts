// Pieces the stations share: small builders, tubes along a path (plain, or shading from one colour to another, the way
// blood changes from low on oxygen to full of it), things that flow along a path, and arrows that show which way
// something moves.
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import type { V3 } from "@/breath/lib/field";
import { LABEL_IDS, type LabelId } from "@/breath/lib/keys";
import { glowTexture } from "./textures";

export type Frame = {
  t: number;
  dt: number;
  /** 0 when the reader prefers less motion: idle wiggles hold still */
  still: number;
};
export type Part = { group: THREE.Group; update?: (f: Frame) => void };

export const UP = new THREE.Vector3(0, 1, 0);
export const v3 = (p: readonly number[]) => new THREE.Vector3(p[0], p[1], p[2]);
export const vec = (x: number, y: number, z: number) =>
  new THREE.Vector3(x, y, z);
export const path = (points: THREE.Vector3[], closed = false) =>
  new THREE.CatmullRomCurve3(points, closed, "centripetal");

/** Where each label points, kept up to date by the parts that move. */
export const anchor = Object.fromEntries(
  LABEL_IDS.map((id) => [id, new THREE.Vector3()]),
) as Record<LabelId, THREE.Vector3>;
export const at = (id: LabelId, base: V3 | THREE.Vector3, off: V3) => {
  const [x, y, z] = Array.isArray(base) ? base : [base.x, base.y, base.z];
  return anchor[id].set(x + off[0], y + off[1], z + off[2]);
};

export function std(
  color: THREE.ColorRepresentation,
  o: THREE.MeshStandardMaterialParameters = {},
) {
  return new THREE.MeshStandardMaterial({ color, roughness: 0.65, ...o });
}

export function mesh(
  geo: THREE.BufferGeometry,
  mat: THREE.Material | THREE.Material[],
  parent: THREE.Object3D,
  x = 0,
  y = 0,
  z = 0,
) {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  parent.add(m);
  return m;
}

/** A rod from one point to another. */
export function rod(
  from: V3,
  to: V3,
  r: number,
  mat: THREE.Material,
  parent: THREE.Object3D,
  seg = 10,
) {
  const a = v3(from);
  const b = v3(to);
  const m = mesh(
    new THREE.CylinderGeometry(r, r, a.distanceTo(b), seg),
    mat,
    parent,
  );
  m.position.copy(a).add(b).multiplyScalar(0.5);
  m.quaternion.setFromUnitVectors(UP, b.sub(a).normalize());
  return m;
}

export const box = (w: number, h: number, d: number, r = 0.01) =>
  new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2, h / 2, d / 2));

export const ball = (r: number, w = 20, h = 14) =>
  new THREE.SphereGeometry(r, w, h);

/** A capsule from one point to another: an arm, a leg. */
export function limb(
  from: V3,
  to: V3,
  r: number,
  mat: THREE.Material,
  parent: THREE.Object3D,
) {
  const a = v3(from);
  const b = v3(to);
  const m = mesh(
    new THREE.CapsuleGeometry(r, Math.max(a.distanceTo(b), 0.001), 8, 20),
    mat,
    parent,
  );
  m.position.copy(a).add(b).multiplyScalar(0.5);
  m.quaternion.setFromUnitVectors(UP, b.sub(a).normalize());
  return m;
}

/** An additive sprite that glows. */
let glowMap: THREE.Texture | null = null;
export function glow(color: THREE.ColorRepresentation, size: number) {
  glowMap ??= glowTexture();
  const s = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: glowMap,
      color,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      transparent: true,
    }),
  );
  s.scale.setScalar(size);
  s.userData.noShadow = true;
  return s;
}

/* ------------------------------------------------------------------ tubes */

/** A tube along a curve. */
export function tube(
  c: THREE.Curve<THREE.Vector3>,
  r: number,
  mat: THREE.Material,
  parent: THREE.Object3D,
  segs = 48,
  radial = 10,
) {
  return mesh(new THREE.TubeGeometry(c, segs, r, radial), mat, parent);
}

/** A tube that tapers from `r0` at its start to `r1` at its end: an airway that narrows as it branches. */
export function taperTube(
  c: THREE.Curve<THREE.Vector3>,
  r0: number,
  r1: number,
  segs = 16,
  radial = 8,
) {
  const geo = new THREE.TubeGeometry(c, segs, 1, radial);
  const pos = geo.attributes.position;
  const p = new THREE.Vector3();
  const centre = new THREE.Vector3();
  for (let i = 0; i <= segs; i++) {
    const u = i / segs;
    c.getPointAt(u, centre);
    const r = r0 + (r1 - r0) * u;
    for (let j = 0; j <= radial; j++) {
      const k = i * (radial + 1) + j;
      p.fromBufferAttribute(pos, k).sub(centre).multiplyScalar(r).add(centre);
      pos.setXYZ(k, p.x, p.y, p.z);
    }
  }
  geo.computeVertexNormals();
  return geo;
}

/**
 * A tube whose colour shades along its length, through the colours in `stops` ([place along the tube, colour]):
 * a blood vessel loop that leaves the heart blue and comes back red.
 */
export function shadedTube(
  c: THREE.Curve<THREE.Vector3>,
  r: number,
  stops: [number, THREE.ColorRepresentation][],
  segs = 96,
  radial = 10,
) {
  const geo = new THREE.TubeGeometry(c, segs, r, radial);
  const colors = new Float32Array(geo.attributes.position.count * 3);
  const col = new THREE.Color();
  for (let i = 0; i <= segs; i++) {
    shade(stops, i / segs, col);
    for (let j = 0; j <= radial; j++)
      col.toArray(colors, (i * (radial + 1) + j) * 3);
  }
  geo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
  return geo;
}

/** The colour at place `u` along `stops`, blended between the nearest two. */
export function shade(
  stops: [number, THREE.ColorRepresentation][],
  u: number,
  out: THREE.Color,
) {
  let i = 0;
  while (i < stops.length - 2 && u > stops[i + 1][0]) i++;
  const [u0, c0] = stops[i];
  const [u1, c1] = stops[Math.min(i + 1, stops.length - 1)];
  const f = u1 > u0 ? Math.min(1, Math.max(0, (u - u0) / (u1 - u0))) : 0;
  return out.set(c0).lerp(tmpColor.set(c1), f);
}
const tmpColor = new THREE.Color();

/* ------------------------------------------------------------------ things that flow */

/**
 * Little things flowing along a curve, spaced out evenly and wrapping round at the end: air in an airway, red blood
 * cells in a vessel. `move(by)` slides them all along; each may take the colour of the vessel where it is.
 */
export class Flow {
  readonly mesh: THREE.InstancedMesh;
  private readonly u: Float32Array;
  private readonly m = new THREE.Matrix4();
  private readonly q = new THREE.Quaternion();
  private readonly p = new THREE.Vector3();
  private readonly tan = new THREE.Vector3();
  private readonly s = new THREE.Vector3();
  private readonly col = new THREE.Color();
  /** how far along they have all slid */
  offset = 0;

  constructor(
    readonly curve: THREE.Curve<THREE.Vector3>,
    geo: THREE.BufferGeometry,
    mat: THREE.Material,
    count: number,
    parent: THREE.Object3D,
    readonly stops: [number, THREE.ColorRepresentation][] | null = null,
    readonly size = 1,
    /** only the stretch of the curve from `from` to `to` shows things */
    readonly from = 0,
    readonly to = 1,
    seed = 0,
  ) {
    this.mesh = new THREE.InstancedMesh(geo, mat, count);
    this.mesh.frustumCulled = false;
    this.mesh.userData.noShadow = true;
    this.u = new Float32Array(count);
    for (let i = 0; i < count; i++)
      this.u[i] = (i + 0.5 * Math.sin(i * 12.9898 + seed) ** 2) / count;
    parent.add(this.mesh);
    this.move(0);
  }

  move(by: number) {
    this.offset += by;
    const span = this.to - this.from;
    for (let i = 0; i < this.u.length; i++) {
      const f = (((this.u[i] + this.offset) % 1) + 1) % 1;
      const u = this.from + f * span;
      this.curve.getPointAt(u, this.p);
      this.curve.getTangentAt(u, this.tan);
      // discs face along the vessel, and shrink away at the ends of the stretch so they don't pop
      this.q.setFromUnitVectors(UP, this.tan);
      const edge = Math.min(1, f * 12, (1 - f) * 12);
      this.s.setScalar(this.size * edge);
      this.m.compose(this.p, this.q, this.s);
      this.mesh.setMatrixAt(i, this.m);
      if (this.stops) this.mesh.setColorAt(i, shade(this.stops, u, this.col));
    }
    this.mesh.instanceMatrix.needsUpdate = true;
    if (this.mesh.instanceColor) this.mesh.instanceColor.needsUpdate = true;
  }
}

/**
 * A red blood cell's shape: a round disc, dimpled in the middle on both sides, lying flat in xz (the Evans and Fung
 * outline of a real one, scaled to radius `r`).
 */
export function discGeometry(r: number, segs = 24) {
  const half = (rho: number) =>
    0.5 *
    Math.sqrt(Math.max(0, 1 - rho * rho)) *
    (0.207 + 2.003 * rho * rho - 1.123 * rho ** 4);
  const pts: THREE.Vector2[] = [];
  const n = 12;
  for (let i = 0; i <= n; i++) {
    const rho = Math.sin(((i / n) * Math.PI) / 2);
    pts.push(new THREE.Vector2(Math.max(rho * r, 0.0001), half(rho) * r));
  }
  for (let i = n - 1; i >= 0; i--) {
    const rho = Math.sin(((i / n) * Math.PI) / 2);
    pts.push(new THREE.Vector2(Math.max(rho * r, 0.0001), -half(rho) * r));
  }
  // from the bottom up, so the faces point outwards
  const geo = new THREE.LatheGeometry(pts.reverse(), segs);
  geo.computeVertexNormals();
  return geo;
}

/* ------------------------------------------------------------------ arrows */

/** A fat arrow pointing up +y from its base, `len` long: turn its group to point it somewhere else. */
export function arrow(len: number, r: number, mat: THREE.Material) {
  const g = new THREE.Group();
  const head = Math.min(len * 0.45, r * 3.2);
  mesh(
    new THREE.CylinderGeometry(r, r, len - head, 14),
    mat,
    g,
    0,
    (len - head) / 2,
    0,
  );
  mesh(new THREE.ConeGeometry(r * 2.3, head, 18), mat, g, 0, len - head / 2, 0);
  g.traverse((o) => (o.userData.noShadow = true));
  return g;
}

/** Turns `o` (built pointing up +y) to point along `dir`. */
export function pointAlong(o: THREE.Object3D, dir: THREE.Vector3) {
  o.quaternion.setFromUnitVectors(UP, tmpDir.copy(dir).normalize());
}
const tmpDir = new THREE.Vector3();
