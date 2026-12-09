// Pieces the stations share: small builders, leaves, stalks that bend, pots, jars and flowers, the drops and
// bubbles that show what travels through a plant, and rays of sunlight.
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import type { V3 } from "@/plant/lib/house";
import { LABEL_IDS, type LabelId } from "@/plant/lib/keys";
import { glowTexture, leafTexture } from "./textures";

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

let leafMap: THREE.Texture | null = null;
/** A leaf's skin, tinted `color`: the leaf's shape and veins come from one drawn texture. */
export function leafMaterial(color: THREE.ColorRepresentation) {
  leafMap ??= leafTexture();
  return new THREE.MeshStandardMaterial({
    color,
    map: leafMap,
    alphaTest: 0.5,
    side: THREE.DoubleSide,
    roughness: 0.55,
  });
}

/**
 * A leaf `len` long from stalk to tip and `width` across, built pointing up +y from its stalk at the origin. Turned
 * with `rotation.x = PI / 2 - tilt` it points out along +z, raised by `tilt`, with its tip drooping by `curl` and its
 * two halves folded up a little along the midrib.
 */
export function leafGeometry(
  len: number,
  width: number,
  curl = 0.22,
  fold = 0.22,
) {
  const g = new THREE.PlaneGeometry(width, len, 6, 10);
  g.translate(0, len / 2, 0);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const t = p.getY(i) / len;
    p.setZ(i, curl * len * t * t - fold * Math.abs(p.getX(i)));
  }
  g.computeVertexNormals();
  return g;
}

/** Hangs a leaf on `parent`: turned `yaw` round the stem, raised `tilt` and drooping by `curl`. */
export function addLeaf(
  parent: THREE.Object3D,
  len: number,
  width: number,
  mat: THREE.Material,
  yaw: number,
  tilt: number,
  curl = 0.22,
) {
  const hinge = new THREE.Group();
  hinge.rotation.y = yaw;
  parent.add(hinge);
  const leaf = mesh(leafGeometry(len, width, curl), mat, hinge);
  leaf.rotation.x = Math.PI / 2 - tilt;
  return { hinge, leaf };
}

/* ------------------------------------------------------------------ stalks that bend */

/**
 * A stem made of short pieces, each hinged on the one below, so the whole stem bends smoothly when its joints turn:
 * the sunflower leaning in the wind, the bean bending to the light. It tapers from `r0` at the bottom to `r1`.
 */
export class Stalk {
  group = new THREE.Group();
  private joints: THREE.Group[] = [];
  private seg: number;
  /** the top of the stalk, to put a flower or a bud on */
  tip = new THREE.Group();

  constructor(
    parent: THREE.Object3D,
    public length: number,
    r0: number,
    r1: number,
    mat: THREE.Material,
    private n = 10,
  ) {
    parent.add(this.group);
    this.seg = length / n;
    let prev: THREE.Object3D = this.group;
    for (let i = 0; i < n; i++) {
      const j = new THREE.Group();
      j.position.y = i === 0 ? 0 : this.seg;
      prev.add(j);
      const ra = r0 + (r1 - r0) * (i / n);
      const rb = r0 + (r1 - r0) * ((i + 1) / n);
      mesh(
        new THREE.CylinderGeometry(rb, ra, this.seg, 10),
        mat,
        j,
        0,
        this.seg / 2,
        0,
      );
      // a round knuckle hides the gap when the joint turns
      mesh(ball(ra, 10, 8), mat, j);
      this.joints.push(j);
      prev = j;
    }
    this.tip.position.y = this.seg;
    prev.add(this.tip);
  }

  /** A point `f` of the way up the stalk (0..1) that moves with it, to hang a leaf on. */
  node(f: number) {
    const k = Math.min(this.n - 1, Math.floor(f * this.n));
    const g = new THREE.Group();
    g.position.y = (f * this.n - k) * this.seg;
    this.joints[k].add(g);
    return g;
  }

  /**
   * Bends the stalk `ax` radians about x and `az` about z in all, spread over its joints. `top` > 0 puts more of the
   * bend near the top, like a stem bending to the light; < 0 puts it near the bottom, like one pushed by the wind.
   */
  bend(ax: number, az: number, top = 0) {
    for (let i = 0; i < this.n; i++) {
      const w = (1 + top * (i / (this.n - 1) - 0.5) * 2) / this.n;
      this.joints[i].rotation.set(ax * w, 0, az * w);
    }
  }

  /** Scales the stalk's height, for a plant that grows. */
  grow(h: number) {
    this.group.scale.y = Math.max(h, 1e-3);
  }
}

/* ------------------------------------------------------------------ pots and jars */

/** A terracotta pot `h` tall with a mouth `r` across, with soil near the top. Its group sits on its base. */
export function pot(
  parent: THREE.Object3D,
  r: number,
  h: number,
  color = "#c8724a",
) {
  const group = new THREE.Group();
  parent.add(group);
  const clay = std(color, { roughness: 0.85 });
  const pts = [
    new THREE.Vector2(0, 0),
    new THREE.Vector2(r * 0.72, 0),
    new THREE.Vector2(r * 0.94, h * 0.84),
    new THREE.Vector2(r * 1.08, h * 0.85),
    new THREE.Vector2(r * 1.08, h),
    new THREE.Vector2(r * 0.96, h),
    new THREE.Vector2(r * 0.9, h * 0.86),
  ];
  mesh(new THREE.LatheGeometry(pts, 28), clay, group);
  const soilMat = std("#4b3020", { roughness: 1 });
  const soil = mesh(
    new THREE.CircleGeometry(r * 0.9, 28),
    soilMat,
    group,
    0,
    h * 0.9,
    0,
  );
  soil.rotation.x = -Math.PI / 2;
  return { group, soil, soilMat, top: h * 0.9 };
}

let glassMat: THREE.MeshStandardMaterial | null = null;
/** See-through glass, faintly blue, for jars and the planter's front. */
export function glass(env?: THREE.Texture) {
  glassMat ??= new THREE.MeshStandardMaterial({
    color: "#e8f4f6",
    transparent: true,
    opacity: 0.2,
    roughness: 0.05,
    metalness: 0.1,
    envMap: env ?? null,
    envMapIntensity: 1.2,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  return glassMat;
}

/** A glass jar with water `level` of the way up, coloured `water`. Its group sits on its base. */
export function jar(
  parent: THREE.Object3D,
  r: number,
  h: number,
  water: THREE.ColorRepresentation,
  level: number,
  env?: THREE.Texture,
) {
  const group = new THREE.Group();
  parent.add(group);
  const shell = mesh(
    new THREE.CylinderGeometry(r, r, h, 28, 1, true),
    glass(env),
    group,
    0,
    h / 2,
    0,
  );
  shell.userData.noShadow = true;
  mesh(
    new THREE.CircleGeometry(r, 28),
    glass(env),
    group,
    0,
    0.003,
    0,
  ).rotation.x = -Math.PI / 2;
  const waterMat = new THREE.MeshStandardMaterial({
    color: water,
    transparent: true,
    opacity: 0.72,
    roughness: 0.1,
  });
  const w = mesh(
    new THREE.CylinderGeometry(r * 0.94, r * 0.94, h * level, 28),
    waterMat,
    group,
    0,
    (h * level) / 2 + 0.004,
    0,
  );
  w.userData.noShadow = true;
  return { group, waterMat };
}

/* ------------------------------------------------------------------ flowers */

/** A white flower like a daisy: a ring of long petals round a yellow middle, facing +z. `petals` tints them. */
export function daisy(parent: THREE.Object3D, r: number) {
  const group = new THREE.Group();
  parent.add(group);
  const petals = std("#ffffff", { roughness: 0.6 });
  const n = 18;
  const geo = ball(1, 12, 8);
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    const p = mesh(
      geo,
      petals,
      group,
      Math.cos(a) * r * 0.55,
      Math.sin(a) * r * 0.55,
      0,
    );
    p.scale.set(r * 0.5, r * 0.13, r * 0.06);
    p.rotation.z = a;
    p.rotation.y = -0.18 * Math.cos(a);
    p.rotation.x = 0.18 * Math.sin(a);
  }
  const middle = mesh(
    ball(r * 0.28, 16, 10),
    std("#f3c43a", { roughness: 0.8 }),
    group,
    0,
    0,
    r * 0.05,
  );
  middle.scale.z = 0.5;
  return { group, petals };
}

/** A tomato flower: five pointed yellow petals swept back round a yellow cone, facing +z. */
export function tomatoFlower(parent: THREE.Object3D, s: number) {
  const group = new THREE.Group();
  parent.add(group);
  const petalMat = std("#ffd431", { roughness: 0.55, side: THREE.DoubleSide });
  const petalGeo = new THREE.ConeGeometry(s * 0.28, s * 1.1, 4, 1);
  petalGeo.translate(0, s * 0.55, 0);
  petalGeo.scale(1, 1, 0.25);
  const petals: THREE.Mesh[] = [];
  for (let i = 0; i < 5; i++) {
    const hinge = new THREE.Group();
    hinge.rotation.z = (i / 5) * Math.PI * 2;
    group.add(hinge);
    const p = mesh(petalGeo, petalMat, hinge);
    p.rotation.x = -0.55;
    petals.push(p);
  }
  const cone = mesh(
    new THREE.ConeGeometry(s * 0.2, s * 0.6, 12),
    std("#f0b81c", { roughness: 0.6 }),
    group,
    0,
    0,
    s * 0.3,
  );
  cone.rotation.x = Math.PI / 2;
  // the green star of the calyx behind
  const calyx = std("#4e9a3a", { roughness: 0.6, side: THREE.DoubleSide });
  for (let i = 0; i < 5; i++) {
    const hinge = new THREE.Group();
    hinge.rotation.z = (i / 5) * Math.PI * 2 + Math.PI / 5;
    group.add(hinge);
    const p = mesh(petalGeo, calyx, hinge, 0, 0, -s * 0.06);
    p.scale.set(0.6, 0.6, 1);
    p.rotation.x = 0.4;
  }
  return { group, petals, petalMat, cone };
}

/* ------------------------------------------------------------------ what travels through a plant */

/**
 * Little drops that run along paths: water climbing a stem, food going down it, coloured water rising to a petal.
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

/* ------------------------------------------------------------------ rays of sunlight */

const RAY_VERT = /* glsl */ `
varying float vAlong;
void main() {
  vAlong = uv.y;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`;

const RAY_FRAG = /* glsl */ `
uniform vec3 color;
uniform float strength;
uniform float len;
uniform float time;
varying float vAlong;
void main() {
  // bright pulses run along the line, from where the light starts to where it goes
  float p = fract(vAlong * len / 0.2 - time * 1.6);
  float pulse = smoothstep(0.0, 0.3, p) * (1.0 - smoothstep(0.5, 0.8, p));
  float tipFade = smoothstep(0.0, 0.04, vAlong);
  // painted over the daylit glasshouse rather than added to it, so the line still shows against a bright sky
  gl_FragColor = vec4(color * (1.0 + 0.7 * pulse), strength * (0.5 + 0.5 * pulse) * tipFade);
}`;

const rayGeometry = (() => {
  const g = new THREE.CylinderGeometry(1, 1, 1, 8, 1, true);
  g.translate(0, 0.5, 0);
  g.rotateX(Math.PI / 2);
  return g;
})();

/** Shared clock for the pulses on every ray. */
export const rayTime = { value: 0 };

/** A ray of sunlight: a thin golden line with pulses running along it, so you can see which way the light goes. */
export class Ray {
  mesh: THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial>;
  private d = new THREE.Vector3();
  private end = new THREE.Vector3();

  constructor(
    parent: THREE.Object3D,
    color: THREE.ColorRepresentation = "#ffe28a",
    private width = 0.012,
  ) {
    const mat = new THREE.ShaderMaterial({
      uniforms: {
        color: { value: new THREE.Color(color) },
        strength: { value: 0 },
        len: { value: 1 },
        time: rayTime,
      },
      vertexShader: RAY_VERT,
      fragmentShader: RAY_FRAG,
      depthWrite: false,
      transparent: true,
    });
    this.mesh = new THREE.Mesh(rayGeometry, mat);
    this.mesh.userData.noShadow = true;
    this.mesh.renderOrder = 3;
    parent.add(this.mesh);
  }

  /** A ray from a towards b, drawn `grow` of the way there (0..1), at `strength`. */
  set(a: THREE.Vector3, b: THREE.Vector3, grow: number, strength: number) {
    const show = grow > 0.001 && strength > 0.002;
    this.mesh.visible = show;
    if (!show) return;
    this.end.lerpVectors(a, b, Math.min(grow, 1));
    const len = this.d.subVectors(this.end, a).length();
    this.mesh.position.copy(a);
    this.mesh.lookAt(this.end);
    this.mesh.scale.set(this.width, this.width, Math.max(len, 1e-4));
    const u = this.mesh.material.uniforms;
    u.strength.value = strength;
    u.len.value = len;
  }
}
