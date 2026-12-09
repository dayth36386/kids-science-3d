// Pieces the stations share: small builders, dots that travel along a path, tapering tubes, and the rings of
// sound that spread out from whatever is making it.
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import type { V3 } from "@/sound/lib/room";
import { LABEL_IDS, type LabelId } from "@/sound/lib/keys";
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

/** An additive sprite that glows, for sparkles of sunlight. */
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
 * Little drops that run along paths: sound going down the ear canal, or a message running along the nerve.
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

/**
 * Rings of sound spreading out from where it is made, flat to the reader so you can see them grow. A new ring leaves
 * every 1/`hz` seconds and moves out at `speed` metres a second, so a high note sends rings closer together than a
 * low one, and each ring fades as it spreads. `arc` limits them to a slice of a circle, centred on `aim` radians
 * (0 points along +x).
 */
export class Waves {
  private rings: THREE.Mesh<THREE.RingGeometry, THREE.MeshBasicMaterial>[] = [];
  constructor(
    parent: THREE.Object3D,
    color: THREE.ColorRepresentation,
    count = 8,
    width = 0.035,
    arc = Math.PI * 2,
    aim = 0,
  ) {
    const geo = new THREE.RingGeometry(1 - width, 1, 64, 1, aim - arc / 2, arc);
    for (let i = 0; i < count; i++) {
      const m = new THREE.Mesh(
        geo,
        new THREE.MeshBasicMaterial({
          color,
          transparent: true,
          depthWrite: false,
          side: THREE.DoubleSide,
          toneMapped: false,
        }),
      );
      m.userData.noShadow = true;
      m.renderOrder = 3;
      m.visible = false;
      parent.add(m);
      this.rings.push(m);
    }
  }

  /**
   * Draws the rings round `at` at time `t`. `loud(emitted)` says how strong the sound was when each ring left (so a
   * drum hit's rings fade as the drum dies away), and `reach` is how far a ring goes before it has faded out.
   */
  set(
    at: THREE.Vector3,
    t: number,
    hz: number,
    speed: number,
    reach: number,
    loud: (emitted: number) => number,
    strength = 1,
  ) {
    const life = reach / speed;
    const lead = (((t * hz) % 1) + 1) % 1;
    for (const [i, m] of this.rings.entries()) {
      const age = (lead + i) / hz;
      const emitted = t - age;
      const o = age < life ? loud(emitted) * strength : 0;
      const fade = (1 - age / life) ** 1.3;
      m.visible = o * fade > 0.01;
      if (!m.visible) continue;
      m.position.copy(at);
      m.scale.setScalar(Math.max(age * speed, 0.01));
      m.material.opacity = Math.min(1, o * fade);
    }
  }

  hide() {
    for (const m of this.rings) m.visible = false;
  }
}
