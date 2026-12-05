// Pieces the stations share: small builders, the torch, the glowing beam and the rays of light, the teddy, the
// wooden doll and the stools things stand on.
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { LABEL_IDS, type LabelId } from "@/light/lib/keys";
import type { V3 } from "@/light/lib/room";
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

/** Tracing paper lives on this layer: only the first of the torch's two lights is stopped by it. */
export const PAPER_LAYER = 2;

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

/** An additive sprite that glows, for lenses, Flick's lantern and spots of light. */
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

/* ------------------------------------------------------------------ the torch */

const LIGHT = new THREE.Color("#fff0c4");

/** A torch: a plastic body with a lens that lights up. Its group sits at the lens and looks where it shines. */
export class Torch {
  group = new THREE.Group();
  private lens: THREE.MeshStandardMaterial;
  private flare: THREE.Sprite;
  /** the body, for taps */
  body: THREE.Mesh;

  constructor(parent: THREE.Object3D, color = "#e8483b") {
    parent.add(this.group);
    // built along +y with the lens at the top, then laid down so the lens faces +z
    const inner = new THREE.Group();
    inner.rotation.x = Math.PI / 2;
    this.group.add(inner);
    const plastic = std(color, { roughness: 0.4 });
    const rubber = std("#2b2f45", { roughness: 0.8 });
    const chrome = std("#d9dde6", { metalness: 1, roughness: 0.25 });
    mesh(
      new THREE.CylinderGeometry(0.06, 0.045, 0.075, 28),
      plastic,
      inner,
      0,
      -0.0375,
      0,
    );
    const bezel = mesh(
      new THREE.TorusGeometry(0.056, 0.007, 8, 32),
      chrome,
      inner,
      0,
      0,
      0,
    );
    bezel.rotation.x = Math.PI / 2;
    this.body = mesh(
      new THREE.CylinderGeometry(0.042, 0.042, 0.2, 24),
      plastic,
      inner,
      0,
      -0.175,
      0,
    );
    for (const y of [-0.14, -0.175, -0.21]) {
      const ring = mesh(
        new THREE.TorusGeometry(0.043, 0.005, 6, 24),
        rubber,
        inner,
        0,
        y,
        0,
      );
      ring.rotation.x = Math.PI / 2;
    }
    mesh(
      new THREE.CylinderGeometry(0.044, 0.04, 0.03, 24),
      rubber,
      inner,
      0,
      -0.29,
      0,
    );
    // the switch, on top once the torch is laid down
    mesh(box(0.024, 0.04, 0.016, 0.006), rubber, inner, 0, -0.1, -0.044);
    this.lens = new THREE.MeshStandardMaterial({
      color: "#fffbea",
      emissive: LIGHT,
      emissiveIntensity: 0,
      roughness: 0.2,
    });
    const lens = mesh(
      new THREE.CircleGeometry(0.05, 28),
      this.lens,
      inner,
      0,
      0.002,
      0,
    );
    lens.rotation.x = -Math.PI / 2;
    this.flare = glow(LIGHT, 0.3);
    this.flare.position.z = 0.01;
    this.group.add(this.flare);
  }

  /** Puts the lens at `lens`, pointing at `aim`. */
  place(lens: V3 | THREE.Vector3, aim: V3 | THREE.Vector3) {
    this.group.position.copy(Array.isArray(lens) ? v3(lens) : lens);
    this.group.lookAt(Array.isArray(aim) ? v3(aim) : aim);
  }

  /** How brightly the lens shines, 0 (off) to 1. */
  power(p: number) {
    this.lens.emissiveIntensity = 0.05 + p * 6;
    this.flare.material.opacity = p * 0.9;
    this.flare.visible = p > 0.01;
  }
}

/** A plain stool, `h` high, for a torch or a teddy to sit on. */
export function stool(
  h: number,
  parent: THREE.Object3D,
  color = "#b07a4f",
  r = 0.16,
) {
  const g = new THREE.Group();
  parent.add(g);
  const wood = std(color, { roughness: 0.7 });
  mesh(new THREE.CylinderGeometry(r, r, 0.04, 28), wood, g, 0, h - 0.02, 0);
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2 + 0.3;
    rod(
      [Math.cos(a) * r * 0.62, h - 0.03, Math.sin(a) * r * 0.62],
      [Math.cos(a) * r * 0.92, 0, Math.sin(a) * r * 0.92],
      0.016,
      wood,
      g,
      8,
    );
  }
  return g;
}

/* ------------------------------------------------------------------ light you can see */

const HAZE_VERT = /* glsl */ `
varying float vAlong;
varying vec3 vN;
varying vec3 vV;
void main() {
  vAlong = 1.0 - uv.y;
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  vV = mv.xyz;
  vN = normalize(normalMatrix * normal);
  gl_Position = projectionMatrix * mv;
}`;

const HAZE_FRAG = /* glsl */ `
uniform vec3 color;
uniform float strength;
uniform float start;
uniform float cut;
varying float vAlong;
varying vec3 vN;
varying vec3 vV;
void main() {
  // brightest through the middle of the cone, fading out at its edges and along its length
  float facing = abs(dot(normalize(vN), normalize(vV)));
  float body = facing * facing;
  float fade = (1.0 - vAlong * 0.7) * smoothstep(0.0, 0.08, vAlong);
  float ends = smoothstep(start - 0.015, start + 0.015, vAlong) * (1.0 - smoothstep(cut - 0.03, cut, vAlong));
  gl_FragColor = vec4(color * strength * body * fade * ends, 1.0);
}`;

/** A unit cone opening along +z from its tip at the origin, its far end 1 across. */
const coneGeometry = (() => {
  const g = new THREE.CylinderGeometry(0.015, 1, 1, 48, 1, true);
  g.translate(0, -0.5, 0);
  g.rotateX(-Math.PI / 2);
  return g;
})();

/** The glow of the torch's beam in the dusty air of the dark room: a soft cone from the lens to where it lands. */
export class Haze {
  mesh: THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial>;
  private dir = new THREE.Vector3();

  constructor(
    parent: THREE.Object3D,
    color: THREE.ColorRepresentation = LIGHT,
  ) {
    const mat = new THREE.ShaderMaterial({
      uniforms: {
        color: { value: new THREE.Color(color) },
        strength: { value: 0 },
        start: { value: 0 },
        cut: { value: 1 },
      },
      vertexShader: HAZE_VERT,
      fragmentShader: HAZE_FRAG,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      transparent: true,
      side: THREE.DoubleSide,
    });
    this.mesh = new THREE.Mesh(coneGeometry, mat);
    this.mesh.userData.noShadow = true;
    this.mesh.renderOrder = 2;
    parent.add(this.mesh);
  }

  /** A cone from `from` towards `to`, spreading `angle` degrees each side, shown from `start` to `cut` of the way. */
  set(
    from: THREE.Vector3,
    to: THREE.Vector3,
    angle: number,
    strength: number,
    start = 0,
    cut = 1,
  ) {
    const u = this.mesh.material.uniforms;
    u.strength.value = strength;
    u.start.value = start;
    u.cut.value = cut;
    this.mesh.visible = strength > 0.002;
    if (!this.mesh.visible) return;
    const len = this.dir.subVectors(to, from).length();
    const r = len * Math.tan((angle * Math.PI) / 180);
    this.mesh.position.copy(from);
    this.mesh.lookAt(to);
    this.mesh.scale.set(r, r, len);
  }
}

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
  gl_FragColor = vec4(color * strength * (0.55 + 1.7 * pulse) * tipFade, 1.0);
}`;

const rayGeometry = (() => {
  const g = new THREE.CylinderGeometry(1, 1, 1, 8, 1, true);
  g.translate(0, 0.5, 0);
  g.rotateX(Math.PI / 2);
  return g;
})();

/** Shared clock for the pulses on every ray. */
export const rayTime = { value: 0 };

/** A ray of light: a thin bright line with pulses running along it, so you can see which way the light goes. */
export class Ray {
  mesh: THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial>;
  private d = new THREE.Vector3();
  private end = new THREE.Vector3();

  constructor(
    parent: THREE.Object3D,
    color: THREE.ColorRepresentation = "#ffe9a0",
    private width = 0.011,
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
      blending: THREE.AdditiveBlending,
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

/* ------------------------------------------------------------------ the teddy and the doll */

const ball = (r: number) => new THREE.SphereGeometry(r, 24, 16);

/**
 * A honey-coloured teddy, about 0.38 tall standing (0.36 sitting), facing +z with its feet at the origin. Its
 * fluffy shape gives a shadow anyone can recognise: round ears, round head, chubby arms.
 */
export function teddy(parent: THREE.Object3D, sitting = false) {
  const g = new THREE.Group();
  parent.add(g);
  const fur = std("#c98a4b", { roughness: 0.95 });
  const light = std("#ecc48e", { roughness: 0.95 });
  const dark = std("#3a2418", { roughness: 0.4 });
  const legY = sitting ? 0.05 : 0.07;
  const bodyY = sitting ? 0.14 : 0.19;
  const headY = sitting ? 0.27 : 0.32;
  // legs: out in front when sitting, under the body when standing
  for (const s of [-1, 1]) {
    const leg = mesh(ball(0.05), fur, g, s * 0.055, legY, sitting ? 0.07 : 0);
    leg.scale.set(1, sitting ? 0.9 : 1.4, sitting ? 1.5 : 1);
    if (sitting)
      mesh(ball(0.032), light, g, s * 0.055, legY, 0.135).scale.z = 0.4;
  }
  const body = mesh(ball(0.1), fur, g, 0, bodyY, 0);
  body.scale.set(1, 1.15, 0.9);
  mesh(ball(0.06), light, g, 0, bodyY - 0.01, 0.055).scale.set(1, 1.2, 0.5);
  for (const s of [-1, 1]) {
    const arm = mesh(ball(0.038), fur, g, s * 0.105, bodyY + 0.02, 0.02);
    arm.scale.set(1, 1.7, 1);
    arm.rotation.z = s * 0.5;
  }
  mesh(ball(0.085), fur, g, 0, headY, 0);
  for (const s of [-1, 1]) {
    mesh(ball(0.034), fur, g, s * 0.068, headY + 0.065, -0.01).scale.z = 0.6;
    mesh(ball(0.019), light, g, s * 0.068, headY + 0.065, 0.006).scale.z = 0.4;
  }
  mesh(ball(0.038), light, g, 0, headY - 0.02, 0.07).scale.set(1.1, 0.85, 0.7);
  mesh(ball(0.013), dark, g, 0, headY - 0.006, 0.096);
  for (const s of [-1, 1])
    mesh(ball(0.011), dark, g, s * 0.032, headY + 0.022, 0.074);
  return g;
}

/** A wooden peg doll, `DOLL_H` tall: a painted body, a round head with hair, a little smile. Stands for "you". */
export function pegDoll(parent: THREE.Object3D) {
  const g = new THREE.Group();
  parent.add(g);
  const shirt = std("#e8574a", { roughness: 0.5 });
  const trousers = std("#3f63c8", { roughness: 0.5 });
  const skin = std("#f2c9a0", { roughness: 0.55 });
  const hair = std("#3a2418", { roughness: 0.6 });
  const dark = std("#2a1c14", { roughness: 0.4 });
  mesh(
    new THREE.CylinderGeometry(0.048, 0.055, 0.09, 24),
    trousers,
    g,
    0,
    0.045,
    0,
  );
  mesh(new THREE.CylinderGeometry(0.042, 0.048, 0.1, 24), shirt, g, 0, 0.14, 0);
  mesh(ball(0.052), skin, g, 0, 0.245, 0);
  const cap = mesh(
    new THREE.SphereGeometry(0.055, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2),
    hair,
    g,
    0,
    0.25,
    -0.004,
  );
  cap.rotation.x = -0.25;
  for (const s of [-1, 1]) mesh(ball(0.0075), dark, g, s * 0.018, 0.25, 0.048);
  return g;
}
