// Pieces the stations share: small builders, glows, dots that travel along a path, and tapering tubes.
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import type { V3 } from "@/circuit/lib/room";
import { LABEL_IDS, type LabelId } from "@/circuit/lib/keys";
import { glowTexture } from "./textures";

export type Frame = {
  t: number;
  dt: number;
  /** 0 when the reader prefers less motion: idle wiggles hold still */
  still: number;
};
export type Part = { group: THREE.Group; update?: (f: Frame) => void };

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

export const box = (w: number, h: number, d: number, r = 0.01) =>
  new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2, h / 2, d / 2));

export const ball = (r: number, w = 20, h = 14) =>
  new THREE.SphereGeometry(r, w, h);

/** An additive sprite that glows, round a lit bulb, a spark or Glim's tail. */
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

/* ------------------------------------------------------------------ leaves */

/**
 * Little dots that run along paths: electricity running along the wires, from the + end round to the − end.
 * Each drop has its own path and starting point, and shrinks in and out at the ends of its path.
 */
export class Drops {
  mesh: THREE.InstancedMesh;
  private m = new THREE.Matrix4();
  private p = new THREE.Vector3();
  private q = new THREE.Quaternion();
  private s = new THREE.Vector3();
  private lens: number[];

  constructor(
    parent: THREE.Object3D,
    public paths: THREE.Curve<THREE.Vector3>[],
    private count: number,
    color: THREE.ColorRepresentation,
    private size = 0.018,
    /** metres a second */
    private speed = 0.25,
  ) {
    const mat = new THREE.MeshStandardMaterial({
      color,
      emissive: color,
      emissiveIntensity: 0.55,
      roughness: 0.25,
    });
    this.mesh = new THREE.InstancedMesh(ball(1, 12, 8), mat, count);
    this.mesh.userData.noShadow = true;
    this.mesh.frustumCulled = false;
    this.lens = paths.map((c) => c.getLength());
    parent.add(this.mesh);
  }

  /** Moves the drops on to time `t`; `strength` (0..1) shrinks them all away. */
  update(t: number, strength: number) {
    const show = strength > 0.01;
    this.mesh.visible = show;
    if (!show) return;
    for (let i = 0; i < this.count; i++) {
      const k = i % this.paths.length;
      const lap = Math.floor(i / this.paths.length);
      const laps = Math.ceil(this.count / this.paths.length);
      const u =
        ((((t * this.speed) / this.lens[k] + lap / laps + k * 0.37) % 1) + 1) %
        1;
      this.paths[k].getPointAt(u, this.p);
      const end = Math.min(1, u / 0.08, (1 - u) / 0.08);
      this.s.setScalar(this.size * strength * end);
      this.m.compose(this.p, this.q, this.s);
      this.mesh.setMatrixAt(i, this.m);
    }
    this.mesh.instanceMatrix.needsUpdate = true;
  }
}

/* ------------------------------------------------------------------ lines that show which way things go */

/** A tube that tapers from `r0` at its start to `r1` at its end: an ear canal or a nerve. */
export function taperTube(
  c: THREE.Curve<THREE.Vector3>,
  segs: number,
  r0: number,
  r1: number,
  radial = 6,
) {
  const g = new THREE.TubeGeometry(c, segs, 1, radial, false);
  const p = g.attributes.position;
  const mid = new THREE.Vector3();
  const v = new THREE.Vector3();
  for (let i = 0; i <= segs; i++) {
    c.getPointAt(i / segs, mid);
    const r = r0 + (r1 - r0) * (i / segs);
    for (let j = 0; j <= radial; j++) {
      const k = i * (radial + 1) + j;
      v.fromBufferAttribute(p, k).sub(mid).multiplyScalar(r).add(mid);
      p.setXYZ(k, v.x, v.y, v.z);
    }
  }
  g.computeVertexNormals();
  return g;
}

/** A smooth curve through `points`. */
export const curve = (points: THREE.Vector3[]) =>
  new THREE.CatmullRomCurve3(points, false, "centripetal");
