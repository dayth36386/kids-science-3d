// Pieces the stations share: small builders, the force arrows, the balls (Rolly and friends) with their floating
// hands, the cart and the crate.
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { LABEL_IDS, type LabelId } from "@/force/lib/keys";
import { BALL_R, type V3 } from "@/force/lib/yard";
import { ballTexture, plankTexture } from "./textures";
import { clamp01 } from "./world";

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
  return new THREE.MeshStandardMaterial({ color, roughness: 0.6, ...o });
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
  seg = 12,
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

/** Gives a geometry one flat colour, so many can be merged into one mesh. */
export function paint(
  geo: THREE.BufferGeometry,
  color: THREE.ColorRepresentation,
) {
  const g = geo.index ? geo.toNonIndexed() : geo;
  const c = new THREE.Color(color);
  const n = g.attributes.position.count;
  const arr = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) arr.set([c.r, c.g, c.b], i * 3);
  g.setAttribute("color", new THREE.BufferAttribute(arr, 3));
  if (!g.attributes.uv)
    g.setAttribute("uv", new THREE.BufferAttribute(new Float32Array(n * 2), 2));
  return g;
}
export const merged = (parts: THREE.BufferGeometry[]) =>
  mergeGeometries(parts.map((p) => (p.index ? p.toNonIndexed() : p)))!;

/** A hop from a to b that peaks `h` above the straight line, at u (0..1). */
export function arc(
  a: THREE.Vector3,
  b: THREE.Vector3,
  h: number,
  u: number,
  out: THREE.Vector3,
) {
  out.lerpVectors(a, b, u);
  out.y += h * 4 * u * (1 - u);
  return out;
}

/* ------------------------------------------------------------------ force arrows */

/** What each kind of force looks like: its colour is the same wherever it turns up. */
export const FORCE = {
  push: "#f07a1a",
  gravity: "#8a5cf5",
  friction: "#e2457c",
  magnet: "#2f7fe8",
  wall: "#16a38b",
  net: "#f2b705",
} as const;

const SHAFT = new THREE.CylinderGeometry(0.05, 0.05, 1, 16).translate(
  0,
  0.5,
  0,
);
const HEAD = new THREE.ConeGeometry(0.13, 0.26, 24).translate(0, 0.13, 0);
const HEAD_LEN = 0.26;
const RIM = new THREE.MeshBasicMaterial({
  color: "#ffffff",
  side: THREE.BackSide,
});
const RIM_TOP = new THREE.MeshBasicMaterial({
  color: "#ffffff",
  side: THREE.BackSide,
  depthTest: false,
  depthWrite: false,
});

/**
 * A fat arrow for a force: it starts where the force acts, points the way it pushes or pulls, and is as long as the
 * force is strong. A white rim keeps it clear against grass, wood and sky alike.
 */
export class Arrow {
  readonly group = new THREE.Group();
  private shaft: THREE.Mesh;
  private head: THREE.Mesh;
  private rims: THREE.Mesh[];
  private q = new THREE.Quaternion();
  /**
   * `thick` scales how fat the arrow is, for small things like paper clips and toy cars. `onTop` draws it over
   * everything, like a diagram in a book: for gravity, which pulls from the middle of a thing.
   */
  constructor(
    color: THREE.ColorRepresentation,
    parent: THREE.Object3D,
    private thick = 1,
    onTop = false,
  ) {
    const mat = std(color, {
      roughness: 0.35,
      emissive: color,
      emissiveIntensity: 0.28,
      depthTest: !onTop,
      depthWrite: !onTop,
    });
    this.shaft = mesh(SHAFT, mat, this.group);
    this.head = mesh(HEAD, mat, this.group);
    this.rims = [this.shaft, this.head].map((m) => {
      const r = mesh(m.geometry, onTop ? RIM_TOP : RIM, m);
      r.scale.setScalar(1.22);
      r.renderOrder = onTop ? 20 : -1;
      return r;
    });
    if (onTop) this.shaft.renderOrder = this.head.renderOrder = 21;
    this.group.visible = false;
    parent.add(this.group);
  }
  /** Shows the arrow from `from` along `dir` (need not be unit), `length` long, `grow` (0..1) of the way in. */
  set(from: THREE.Vector3, dir: THREE.Vector3, length: number, grow = 1) {
    const g = clamp01(grow);
    const L = length * g;
    this.group.visible = g > 0.01 && L > 0.02;
    if (!this.group.visible) return;
    this.group.position.copy(from);
    this.q.setFromUnitVectors(UP, dir.clone().normalize());
    this.group.quaternion.copy(this.q);
    const head = Math.min(HEAD_LEN * this.thick, L * 0.6);
    const w = (0.55 + 0.45 * g) * this.thick;
    this.shaft.scale.set(w, Math.max(L - head, 0.001), w);
    this.head.scale.set(w, head / HEAD_LEN, w);
    this.head.position.y = Math.max(L - head, 0);
    // the shaft's rim would poke past the head's tip if it kept its own length; keep it to the shaft
    this.rims[0].scale.set(1.22, 1, 1.22);
  }
  hide() {
    this.group.visible = false;
  }
}

/* ------------------------------------------------------------------ balls */

const SKIN = new THREE.SphereGeometry(BALL_R, 40, 28);
const EYE = new THREE.SphereGeometry(0.036, 16, 12).scale(1, 1.15, 0.5);
const SHINE = new THREE.SphereGeometry(0.012, 8, 6);
const SMILE = new THREE.TorusGeometry(0.05, 0.012, 8, 20, Math.PI);
const CHEEK = new THREE.CircleGeometry(0.03, 16);
const MITT = merged([
  new THREE.SphereGeometry(0.075, 18, 14).scale(1, 0.86, 0.72),
  new THREE.SphereGeometry(0.034, 12, 10).translate(0.055, 0.03, 0.012),
]);
const MITT_MAT = std("#ffffff", {
  roughness: 0.45,
  emissive: "#fff8ee",
  emissiveIntensity: 0.12,
});
const DARK = std("#1d1a2a", { roughness: 0.25 });
const WHITE = new THREE.MeshBasicMaterial({ color: "#ffffff" });
const BLUSH = new THREE.MeshBasicMaterial({
  color: "#ff8fa0",
  transparent: true,
  opacity: 0.7,
});

export type BallPose = {
  pos: THREE.Vector3;
  yaw: number;
  spin: THREE.Quaternion;
  /** + flattens, - stretches */
  squash: number;
  /** squashed across x, against a wall: + flattens the side */
  squashX?: number;
  scale: number;
  /** where the hands should be, in the world; null floats them beside the ball */
  hands: [THREE.Vector3 | null, THREE.Vector3 | null];
};

/**
 * A ball with a face and two floating mitten hands: Rolly, and Rolly's friends. The ball's skin rolls; the face stays
 * upright and looks the way the ball is facing. The hands live in the world, so they can hold a rope or a cart.
 */
export class Ball {
  readonly group = new THREE.Group();
  readonly body = new THREE.Group();
  readonly skin: THREE.Mesh;
  readonly face = new THREE.Group();
  readonly mitts: THREE.Mesh[];
  private eyes: THREE.Mesh[];
  private blinkAt: number;
  private q = new THREE.Quaternion();
  private aim = new THREE.Vector3();
  private side = new THREE.Vector3();
  constructor(color: string, band: string, world: THREE.Object3D, seed = 0) {
    this.group.add(this.body);
    this.skin = mesh(
      SKIN,
      std("#ffffff", {
        map: ballTexture(color, band),
        roughness: 0.42,
      }),
      this.body,
    );
    this.body.add(this.face);
    const z = BALL_R * 0.94;
    this.eyes = [-1, 1].map((s) => {
      const e = mesh(EYE, DARK, this.face, s * 0.075, 0.045, z);
      e.lookAt(e.position.clone().multiplyScalar(2));
      mesh(SHINE, WHITE, e, 0.012, 0.016, 0.016);
      return e;
    });
    const smile = mesh(SMILE, DARK, this.face, 0, -0.035, z + 0.004);
    smile.rotation.set(-0.25, 0, Math.PI);
    for (const s of [-1, 1]) {
      const c = mesh(CHEEK, BLUSH, this.face, s * 0.13, -0.01, BALL_R * 0.87);
      c.lookAt(c.position.clone().multiplyScalar(2));
    }
    this.mitts = [0, 1].map((i) => {
      const m = mesh(MITT, MITT_MAT, world);
      m.scale.x = i === 0 ? -1 : 1;
      return m;
    });
    world.add(this.group);
    this.blinkAt = seed * 1.3;
  }
  /** Puts the ball and its hands where the pose says. `dt` eases the hands; 0 snaps them. */
  pose(p: BallPose, t: number, dt: number, still: number) {
    const s = p.scale;
    const show = s > 0.01;
    this.group.visible = show;
    for (const m of this.mitts) m.visible = show;
    if (!show) return;
    this.group.position.copy(p.pos);
    const sq = p.squash;
    const breathe = 1 + Math.sin(t * 2.3 + this.blinkAt) * 0.012 * still;
    const qx = p.squashX ?? 0;
    const sy = (1 - sq) * breathe * (1 + qx * 0.4);
    const sx = 1 + sq * 0.5;
    this.body.scale.set(s * sx * (1 - qx), s * sy, s * sx * (1 + qx * 0.4));
    this.body.position.y = BALL_R * s * sy;
    this.skin.quaternion.copy(p.spin);
    this.face.rotation.y = p.yaw;
    const blink = (t + this.blinkAt) % 3.9 < 0.12 ? 0.12 : 1;
    for (const e of this.eyes) e.scale.y = blink;
    // the hands: held out to the sides, bobbing a little, unless something wants them
    this.side.set(Math.cos(p.yaw), 0, -Math.sin(p.yaw));
    const k = dt > 0 ? 1 - Math.exp(-dt * 16) : 1;
    this.mitts.forEach((m, i) => {
      const want = p.hands[i];
      const sign = i === 0 ? -1 : 1;
      if (want) this.aim.copy(want);
      else {
        const bob = Math.sin(t * 2.6 + i * 1.7 + this.blinkAt) * 0.025 * still;
        this.aim
          .copy(p.pos)
          .addScaledVector(this.side, sign * (BALL_R + 0.1) * s)
          .add({ x: 0, y: (BALL_R * 0.75 + bob) * s, z: 0 });
      }
      m.position.lerp(this.aim, k);
      this.q.setFromAxisAngle(UP, p.yaw);
      m.quaternion.slerp(this.q, k);
      m.scale.set(sign * s, s, s);
    });
  }
}

/* ------------------------------------------------------------------ the cart and the crate */

const WHEEL = new THREE.CylinderGeometry(0.085, 0.085, 0.05, 24).rotateX(
  Math.PI / 2,
);
const HUB = new THREE.CylinderGeometry(0.035, 0.035, 0.056, 12).rotateX(
  Math.PI / 2,
);

/** A red toy cart on four wheels. Its group stands on the ground; its back (towards -x) is where it gets pushed. */
export class Cart {
  readonly group = new THREE.Group();
  readonly wheels: THREE.Group[] = [];
  static readonly LEN = 0.78;
  static readonly WID = 0.46;
  static readonly TOP = 0.36;
  constructor(parent: THREE.Object3D) {
    const red = std("#e2412f", { roughness: 0.38 });
    const inside = std("#b92e22", { roughness: 0.5 });
    const L = Cart.LEN;
    const W = Cart.WID;
    mesh(
      new RoundedBoxGeometry(L, 0.2, W, 3, 0.035),
      red,
      this.group,
      0,
      0.24,
      0,
    );
    mesh(
      new THREE.BoxGeometry(L - 0.08, 0.02, W - 0.08),
      inside,
      this.group,
      0,
      0.345,
      0,
    );
    const tyre = std("#2a2c33", { roughness: 0.7 });
    const hub = std("#f4f1ea", { roughness: 0.35, metalness: 0.2 });
    for (const x of [-L / 2 + 0.16, L / 2 - 0.16])
      for (const z of [-W / 2 - 0.01, W / 2 + 0.01]) {
        const w = new THREE.Group();
        w.position.set(x, 0.085, z);
        mesh(WHEEL, tyre, w);
        mesh(HUB, hub, w);
        this.group.add(w);
        this.wheels.push(w);
      }
    parent.add(this.group);
  }
  /** Moves the cart to x along its row and turns its wheels to match how far it has gone. */
  place(x: number, z: number) {
    this.group.position.set(x, 0, z);
    for (const w of this.wheels) w.rotation.z = -x / 0.085;
  }
}

/** A wooden crate. Its group stands on the ground. */
export function crate(size: number, parent: THREE.Object3D, tone = 0) {
  const g = new THREE.Group();
  const s = size;
  const wood = std("#ffffff", {
    map: plankTexture([1, 1], tone),
    roughness: 0.7,
  });
  const frame = std(tone ? "#9b6a3c" : "#b07a45", { roughness: 0.7 });
  mesh(
    new THREE.BoxGeometry(s * 0.94, s * 0.94, s * 0.94),
    wood,
    g,
    0,
    s / 2,
    0,
  );
  const e = s * 0.12;
  const bars = [
    // the frame round each face's edges
    ...[-1, 1].flatMap((y) =>
      [-1, 1].map(
        (zz) =>
          [
            new THREE.BoxGeometry(s, e, e),
            0,
            s / 2 + (y * (s - e)) / 2,
            (zz * (s - e)) / 2,
          ] as const,
      ),
    ),
    ...[-1, 1].flatMap((y) =>
      [-1, 1].map(
        (xx) =>
          [
            new THREE.BoxGeometry(e, e, s),
            (xx * (s - e)) / 2,
            s / 2 + (y * (s - e)) / 2,
            0,
          ] as const,
      ),
    ),
    ...[-1, 1].flatMap((xx) =>
      [-1, 1].map(
        (zz) =>
          [
            new THREE.BoxGeometry(e, s, e),
            (xx * (s - e)) / 2,
            s / 2,
            (zz * (s - e)) / 2,
          ] as const,
      ),
    ),
  ];
  mesh(merged(bars.map(([geo, x, y, z]) => geo.translate(x, y, z))), frame, g);
  parent.add(g);
  return g;
}
