// The animals of the field, each built from simple round shapes so they read clearly from far off and look friendly
// up close. Animals that walk are built facing +x, the hawk perched upright facing +z. Each builder returns its group
// and the pieces a station moves: a head that turns, a tongue that flicks, legs that paddle.
import * as THREE from "three";
import { ball, box, curve, mesh, rod, std, taperTube } from "./parts";
import type { V3 } from "@/food-chain/lib/field";
import { snakeTexture } from "./textures";

const vec = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

const INK = std("#16130e", { roughness: 0.25 });
const WHITE = std("#ffffff", { roughness: 0.3 });

/** A round eye at `p`: white, a dark pupil looking along `dir`, and a glint. */
function eye(parent: THREE.Object3D, p: V3, r: number, dir: V3) {
  const d = vec(...dir).normalize();
  mesh(ball(r, 14, 10), WHITE, parent, ...p);
  const pupil = mesh(ball(r * 0.6, 12, 8), INK, parent);
  pupil.position.set(
    p[0] + d.x * r * 0.55,
    p[1] + d.y * r * 0.55,
    p[2] + d.z * r * 0.55,
  );
  const glint = mesh(ball(r * 0.2, 8, 6), WHITE, parent);
  glint.position
    .copy(pupil.position)
    .add(vec(0, r * 0.3, 0))
    .addScaledVector(d, r * 0.5);
}

/* ------------------------------------------------------------------ grasshopper */

/** A grasshopper about 16 cm long: a green body, a round head, long back legs bent like a Z, and feelers. */
export function grasshopper(color = "#7dc142") {
  const group = new THREE.Group();
  const skin = std(color, { roughness: 0.45 });
  const dark = std(new THREE.Color(color).multiplyScalar(0.72), {
    roughness: 0.5,
  });

  const body = mesh(
    new THREE.CapsuleGeometry(0.02, 0.09, 6, 12),
    skin,
    group,
    -0.01,
    0.045,
    0,
  );
  body.rotation.z = Math.PI / 2;
  const wing = mesh(
    new THREE.CapsuleGeometry(0.013, 0.085, 4, 8),
    dark,
    group,
    -0.03,
    0.06,
    0,
  );
  wing.rotation.z = Math.PI / 2 + 0.1;
  wing.scale.set(1, 1, 1.35);

  const head = new THREE.Group();
  head.position.set(0.058, 0.05, 0);
  group.add(head);
  mesh(ball(0.024, 16, 12), skin, head, 0.008, 0.004, 0).scale.set(
    0.95,
    1.15,
    0.9,
  );
  for (const s of [-1, 1]) {
    eye(head, [0.018, 0.016, s * 0.016], 0.008, [0.4, 0.2, s]);
    const c = curve([
      vec(0.012, 0.024, s * 0.006),
      vec(0.04, 0.07, s * 0.016),
      vec(0.085, 0.085, s * 0.03),
    ]);
    mesh(new THREE.TubeGeometry(c, 8, 0.0017, 4), dark, head);
  }

  // the long back legs, bent up like a Z, and four short front ones
  for (const s of [-1, 1]) {
    const knee: V3 = [-0.05, 0.1, s * 0.03];
    rod([0.005, 0.05, s * 0.022], knee, 0.0075, skin, group, 6);
    rod(knee, [-0.09, 0.004, s * 0.032], 0.0038, dark, group, 6);
    rod(
      [0.035, 0.035, s * 0.014],
      [0.055, 0.002, s * 0.034],
      0.0032,
      dark,
      group,
      6,
    );
    rod(
      [0.01, 0.033, s * 0.016],
      [0.0, 0.002, s * 0.04],
      0.0032,
      dark,
      group,
      6,
    );
  }
  return { group, head, skin };
}

/* ------------------------------------------------------------------ frog */

/** A plump frog about 20 cm long, sitting up: big eyes on top, a pale throat that puffs, and a long sticky tongue. */
export function frog(color = "#58a83b") {
  const group = new THREE.Group();
  const skin = std(color, { roughness: 0.3 });
  const belly = std("#dfe9a8", { roughness: 0.5 });
  const pink = std("#e8708c", { roughness: 0.35 });

  const body = mesh(ball(0.07, 24, 18), skin, group, -0.005, 0.058, 0);
  body.scale.set(1.15, 0.8, 1.02);
  body.rotation.z = 0.28;
  mesh(ball(0.055, 20, 14), skin, group, 0.058, 0.074, 0).scale.set(
    1.05,
    0.72,
    1.08,
  );
  const throat = mesh(ball(0.032, 14, 10), belly, group, 0.072, 0.05, 0);
  throat.scale.set(1, 0.75, 1.15);
  // the mouth, a thin dark smile from cheek to cheek
  const smile = mesh(
    new THREE.TorusGeometry(0.05, 0.0022, 5, 24, Math.PI * 0.7),
    INK,
    group,
    0.052,
    0.07,
    0,
  );
  smile.rotation.set(Math.PI / 2, 0, -Math.PI * 0.35);
  for (const s of [-1, 1]) {
    mesh(ball(0.022, 14, 10), skin, group, 0.066, 0.108, s * 0.032);
    eye(group, [0.074, 0.117, s * 0.037], 0.016, [1, 0.25, s * 0.6]);
    // folded back legs and big flat feet, short front legs
    mesh(ball(0.036, 14, 10), skin, group, -0.04, 0.038, s * 0.058).scale.set(
      1.45,
      0.8,
      0.8,
    );
    mesh(ball(0.026, 12, 8), skin, group, 0.005, 0.006, s * 0.08).scale.set(
      1.7,
      0.3,
      0.9,
    );
    rod(
      [0.05, 0.05, s * 0.038],
      [0.072, 0.004, s * 0.058],
      0.009,
      skin,
      group,
      8,
    );
    mesh(ball(0.014, 10, 8), skin, group, 0.078, 0.004, s * 0.062).scale.set(
      1.4,
      0.35,
      1.2,
    );
  }

  // the tongue: a pink rod that shoots out along +x from the mouth, with a round sticky tip
  const tongue = new THREE.Group();
  tongue.position.set(0.1, 0.066, 0);
  group.add(tongue);
  const rodGeo = new THREE.CylinderGeometry(0.0055, 0.0055, 1, 8);
  rodGeo.translate(0, 0.5, 0);
  rodGeo.rotateZ(-Math.PI / 2);
  const shaft = mesh(rodGeo, pink, tongue);
  const tip = mesh(ball(0.011, 10, 8), pink, tongue);
  /** Shoots the tongue `len` metres towards `dir` (in the frog's own space); 0 puts it away. */
  const lick = (len: number, dir?: THREE.Vector3) => {
    tongue.visible = len > 0.004;
    if (dir) tongue.quaternion.setFromUnitVectors(vec(1, 0, 0), dir);
    shaft.scale.x = Math.max(len, 1e-3);
    tip.position.x = len;
  };
  lick(0);
  return { group, throat, lick, skin };
}

/* ------------------------------------------------------------------ snake */

/**
 * A snake lying along `points`, head first: a tube that tapers to the tail, patterned in olive saddles, with a
 * rounded head, two eyes and a forked tongue that flicks.
 */
export function snake(points: THREE.Vector3[], r = 0.028) {
  const group = new THREE.Group();
  const map = snakeTexture();
  map.wrapS = THREE.RepeatWrapping;
  map.repeat.set(Math.max(1, Math.round(points.length / 2)), 1);
  const skin = std("#ffffff", { map, roughness: 0.4 });
  const headMat = std("#6f8f35", { roughness: 0.4 });
  const red = std("#c8324a", { roughness: 0.4 });
  const c = curve(points);
  mesh(taperTube(c, 80, r, r * 0.12, 10), skin, group);

  const head = new THREE.Group();
  head.position.copy(points[0]);
  const ahead = points[0].clone().sub(points[1]).normalize();
  head.quaternion.setFromUnitVectors(vec(1, 0, 0), ahead);
  group.add(head);
  mesh(ball(r * 1.25, 16, 12), headMat, head, r * 0.6, 0, 0).scale.set(
    1.55,
    0.8,
    1.05,
  );
  for (const s of [-1, 1])
    eye(head, [r * 1.2, r * 0.6, s * r * 0.85], r * 0.38, [0.6, 0.2, s]);
  const tongue = new THREE.Group();
  tongue.position.set(r * 2.4, -r * 0.2, 0);
  head.add(tongue);
  for (const s of [-1, 1]) {
    const f = rod(
      [0, 0, 0],
      [r * 1.4, 0, s * r * 0.35],
      r * 0.08,
      red,
      tongue,
      4,
    );
    f.userData.noShadow = true;
  }
  tongue.scale.x = 0;
  return { group, head, tongue, curve: c };
}

/* ------------------------------------------------------------------ hawk */

/** A hawk about 45 cm tall, perched upright facing +z: brown wings folded, a pale chest, a hooked beak and sharp eyes. */
export function hawk() {
  const group = new THREE.Group();
  const brown = std("#7a4b2a", { roughness: 0.75 });
  const cream = std("#f1e3c6", { roughness: 0.8 });
  const dark = std("#4b2e1a", { roughness: 0.75 });
  const beakMat = std("#2f2f33", { roughness: 0.35 });
  const yellow = std("#f2c230", { roughness: 0.45 });

  mesh(ball(0.1, 22, 16), brown, group, 0, 0.21, 0).scale.set(0.95, 1.35, 0.9);
  mesh(ball(0.085, 20, 14), cream, group, 0, 0.2, 0.035).scale.set(
    0.82,
    1.25,
    0.7,
  );
  // speckles on the chest
  for (let i = 0; i < 9; i++) {
    const a = (i % 3) - 1;
    const y = 0.14 + Math.floor(i / 3) * 0.05;
    mesh(
      ball(0.008, 6, 4),
      dark,
      group,
      a * 0.03,
      y,
      0.093 - Math.abs(a) * 0.006,
    ).scale.set(1, 1.6, 0.5);
  }
  for (const s of [-1, 1]) {
    const w = mesh(ball(0.09, 18, 12), dark, group, s * 0.078, 0.21, -0.02);
    w.scale.set(0.35, 1.4, 0.95);
    w.rotation.z = s * 0.14;
  }
  const tail = mesh(box(0.1, 0.18, 0.03, 0.012), dark, group, 0, 0.05, -0.07);
  tail.rotation.x = 0.35;

  const head = new THREE.Group();
  head.position.set(0, 0.38, 0.01);
  group.add(head);
  mesh(ball(0.068, 20, 14), brown, head);
  mesh(ball(0.05, 16, 12), cream, head, 0, -0.02, 0.03).scale.set(1, 0.8, 0.8);
  for (const s of [-1, 1]) {
    mesh(ball(0.019, 12, 10), yellow, head, s * 0.035, 0.012, 0.048);
    mesh(ball(0.011, 10, 8), INK, head, s * 0.037, 0.012, 0.063);
    mesh(ball(0.0035, 6, 4), WHITE, head, s * 0.034, 0.017, 0.072);
    // a stern brow
    const brow = mesh(
      box(0.034, 0.008, 0.02, 0.004),
      dark,
      head,
      s * 0.034,
      0.032,
      0.054,
    );
    brow.rotation.z = s * -0.25;
  }
  mesh(ball(0.016, 10, 8), yellow, head, 0, -0.002, 0.062);
  const beak = mesh(
    new THREE.ConeGeometry(0.016, 0.05, 10),
    beakMat,
    head,
    0,
    -0.02,
    0.078,
  );
  beak.rotation.x = Math.PI / 2 + 0.75;

  for (const s of [-1, 1]) {
    rod(
      [s * 0.03, 0.08, 0.01],
      [s * 0.032, 0.012, 0.02],
      0.008,
      yellow,
      group,
      6,
    );
    for (const a of [-0.5, 0, 0.5])
      rod(
        [s * 0.032, 0.012, 0.02],
        [s * 0.032 + Math.sin(a) * 0.03, 0.002, 0.02 + Math.cos(a) * 0.03],
        0.004,
        beakMat,
        group,
        5,
      );
  }
  return { group, head };
}

/* ------------------------------------------------------------------ water buffalo */

/** A water buffalo about 1.4 m long: slate grey, sweeping horns, and a neck that lowers its head to graze. */
export function buffalo() {
  const group = new THREE.Group();
  const hide = std("#4c5058", { roughness: 0.85 });
  const horn = std("#d9ccb0", { roughness: 0.5 });
  const hoof = std("#26262a", { roughness: 0.6 });
  const nose = std("#7b7e86", { roughness: 0.55 });

  mesh(box(1.0, 0.48, 0.52, 0.2), hide, group, 0, 0.74, 0);
  mesh(ball(0.3, 20, 14), hide, group, 0.3, 0.8, 0).scale.set(1, 0.92, 0.88);
  mesh(ball(0.28, 20, 14), hide, group, -0.36, 0.76, 0).scale.set(1, 0.9, 0.92);
  for (const x of [0.36, -0.38])
    for (const s of [-1, 1]) {
      mesh(
        new THREE.CylinderGeometry(0.068, 0.056, 0.52, 10),
        hide,
        group,
        x,
        0.27,
        s * 0.16,
      );
      mesh(
        new THREE.CylinderGeometry(0.06, 0.066, 0.05, 10),
        hoof,
        group,
        x,
        0.025,
        s * 0.16,
      );
    }
  rod([-0.62, 0.88, 0], [-0.7, 0.42, 0], 0.02, hide, group, 6);
  mesh(ball(0.04, 10, 8), hoof, group, -0.7, 0.4, 0).scale.y = 1.6;

  // the neck turns about its base, so the head comes down to the grass
  const neck = new THREE.Group();
  neck.position.set(0.48, 0.86, 0);
  group.add(neck);
  mesh(ball(0.19, 16, 12), hide, neck, 0.1, -0.02, 0).scale.set(1.35, 1, 0.9);
  const head = new THREE.Group();
  head.position.set(0.3, -0.04, 0);
  neck.add(head);
  mesh(box(0.34, 0.24, 0.25, 0.09), hide, head, 0.08, 0, 0);
  const muzzle = mesh(ball(0.1, 16, 12), nose, head, 0.25, -0.05, 0);
  muzzle.scale.set(1, 0.82, 1.15);
  for (const s of [-1, 1]) {
    mesh(ball(0.016, 8, 6), INK, head, 0.33, -0.03, s * 0.045);
    eye(head, [0.15, 0.05, s * 0.115], 0.026, [0.5, 0.1, s]);
    mesh(ball(0.05, 10, 8), hide, head, -0.03, 0.04, s * 0.16).scale.set(
      0.6,
      0.3,
      1.5,
    );
    const c = curve([
      vec(0.0, 0.1, s * 0.09),
      vec(-0.04, 0.15, s * 0.26),
      vec(-0.18, 0.2, s * 0.34),
      vec(-0.3, 0.3, s * 0.26),
    ]);
    mesh(taperTube(c, 20, 0.045, 0.01, 10), horn, head);
  }
  return { group, neck, head };
}

/* ------------------------------------------------------------------ hen */

/** A brown hen about 38 cm tall: a round body that tips forward to peck, a red comb and a yellow beak. */
export function hen() {
  const group = new THREE.Group();
  const feather = std("#c9773b", { roughness: 0.8 });
  const light = std("#ecb57d", { roughness: 0.8 });
  const red = std("#e0392e", { roughness: 0.5 });
  const yellow = std("#f2b632", { roughness: 0.45 });

  for (const s of [-1, 1]) {
    rod([0, 0.13, s * 0.04], [0.01, 0.005, s * 0.045], 0.008, yellow, group, 6);
    for (const a of [-0.6, 0, 0.6])
      rod(
        [0.01, 0.005, s * 0.045],
        [0.01 + Math.cos(a) * 0.04, 0.002, s * 0.045 + Math.sin(a) * 0.03],
        0.0045,
        yellow,
        group,
        5,
      );
  }
  // the body tips forward from the hips to peck
  const body = new THREE.Group();
  body.position.set(0, 0.15, 0);
  group.add(body);
  mesh(ball(0.12, 20, 14), feather, body, 0, 0.04, 0).scale.set(
    1.25,
    0.95,
    0.92,
  );
  mesh(ball(0.095, 16, 12), light, body, 0.07, 0.02, 0).scale.set(0.9, 1, 0.85);
  const tail = mesh(
    new THREE.ConeGeometry(0.075, 0.16, 10),
    feather,
    body,
    -0.14,
    0.12,
    0,
  );
  tail.rotation.z = 0.75;
  tail.scale.z = 0.45;
  for (const s of [-1, 1]) {
    const w = mesh(ball(0.08, 14, 10), feather, body, -0.01, 0.05, s * 0.095);
    w.scale.set(1.3, 0.7, 0.3);
  }
  const head = new THREE.Group();
  head.position.set(0.13, 0.13, 0);
  body.add(head);
  mesh(ball(0.052, 16, 12), feather, head);
  for (let i = 0; i < 3; i++)
    mesh(
      ball(0.017, 8, 6),
      red,
      head,
      -0.012 + i * 0.016,
      0.052 - Math.abs(i - 1) * 0.004,
      0,
    );
  mesh(ball(0.014, 8, 6), red, head, 0.04, -0.035, 0).scale.y = 1.5;
  const beak = mesh(
    new THREE.ConeGeometry(0.014, 0.04, 8),
    yellow,
    head,
    0.064,
    -0.006,
    0,
  );
  beak.rotation.z = -Math.PI / 2;
  for (const s of [-1, 1])
    eye(head, [0.03, 0.016, s * 0.038], 0.011, [0.5, 0.1, s]);
  return { group, body, head };
}

/* ------------------------------------------------------------------ earthworm */

/** An earthworm made of round segments that wriggle along x, pinkish brown with a pale band near the front. */
export class Worm {
  group = new THREE.Group();
  private segs: THREE.Mesh[] = [];
  constructor(
    private n = 14,
    private r = 0.011,
  ) {
    const pink = std("#d77f8a", { roughness: 0.4 });
    const band = std("#e8a7a6", { roughness: 0.4 });
    for (let i = 0; i < n; i++) {
      const taper = 1 - Math.abs(i / (n - 1) - 0.35) * 0.6;
      const m = mesh(
        ball(r * taper, 10, 8),
        i === 3 || i === 4 ? band : pink,
        this.group,
      );
      this.segs.push(m);
    }
  }
  /** Wriggles the worm at time `t`. */
  update(t: number) {
    for (const [i, m] of this.segs.entries()) {
      const k = i / (this.n - 1);
      m.position.set(
        -i * this.r * 1.45,
        this.r * 0.8,
        Math.sin(t * 3 - k * 6) * 0.018 * (0.4 + k),
      );
    }
  }
}

/* ------------------------------------------------------------------ mouse */

/** A field mouse about 12 cm long, with round pink ears and a long tail. */
export function mouse() {
  const group = new THREE.Group();
  const fur = std("#9c8c7e", { roughness: 0.85 });
  const pale = std("#d9cbbb", { roughness: 0.85 });
  const pink = std("#eea0ab", { roughness: 0.5 });
  mesh(ball(0.045, 16, 12), fur, group, 0, 0.042, 0).scale.set(1.45, 0.95, 1);
  mesh(ball(0.035, 12, 10), pale, group, 0.012, 0.03, 0).scale.set(
    1.3,
    0.8,
    0.95,
  );
  const head = new THREE.Group();
  head.position.set(0.058, 0.05, 0);
  group.add(head);
  mesh(ball(0.032, 14, 10), fur, head, 0.006, 0, 0).scale.set(1.3, 0.95, 0.95);
  mesh(ball(0.008, 8, 6), pink, head, 0.048, -0.002, 0);
  for (const s of [-1, 1]) {
    const ear = mesh(
      new THREE.CylinderGeometry(0.021, 0.021, 0.005, 16),
      pink,
      head,
      -0.004,
      0.03,
      s * 0.024,
    );
    ear.rotation.set(s * -0.4, 0, Math.PI / 2 - 0.2);
    eye(head, [0.026, 0.012, s * 0.02], 0.0075, [0.6, 0.1, s]);
  }
  const c = curve([
    vec(-0.06, 0.03, 0),
    vec(-0.11, 0.012, 0.03),
    vec(-0.17, 0.01, -0.01),
    vec(-0.2, 0.03, 0.02),
  ]);
  mesh(taperTube(c, 16, 0.005, 0.0025, 5), pink, group);
  return { group, head };
}

/* ------------------------------------------------------------------ fish */

/** A round orange fish about 22 cm long with a flicking tail, fins, and a gill cover behind its eye. */
export function fish(color = "#f08a24") {
  const group = new THREE.Group();
  const skin = std(color, { roughness: 0.3 });
  const fin = std(
    new THREE.Color(color).lerp(new THREE.Color("#ffffff"), 0.35),
    {
      roughness: 0.4,
      side: THREE.DoubleSide,
    },
  );
  const gill = std(new THREE.Color(color).multiplyScalar(0.6), {
    roughness: 0.4,
  });
  mesh(ball(0.06, 20, 14), skin, group).scale.set(1.8, 1, 0.55);
  const tail = new THREE.Group();
  tail.position.x = -0.1;
  group.add(tail);
  const shape = new THREE.Shape();
  shape.moveTo(0, 0);
  shape.quadraticCurveTo(-0.05, 0.07, -0.085, 0.06);
  shape.quadraticCurveTo(-0.06, 0, -0.085, -0.06);
  shape.quadraticCurveTo(-0.05, -0.07, 0, 0);
  mesh(new THREE.ShapeGeometry(shape, 8), fin, tail);
  const dorsal = new THREE.Shape();
  dorsal.moveTo(-0.05, 0);
  dorsal.quadraticCurveTo(-0.01, 0.06, 0.04, 0);
  mesh(new THREE.ShapeGeometry(dorsal, 6), fin, group, 0, 0.05, 0);
  for (const s of [-1, 1]) {
    const arc = mesh(
      new THREE.TorusGeometry(0.03, 0.0035, 6, 16, Math.PI * 0.9),
      gill,
      group,
      0.05,
      0,
      s * 0.028,
    );
    arc.rotation.z = -Math.PI * 0.45;
    eye(group, [0.072, 0.015, s * 0.026], 0.011, [0.3, 0, s]);
  }
  return { group, tail };
}

/* ------------------------------------------------------------------ duck */

/** A white duck about 35 cm long that floats, with an orange bill and webbed orange feet that paddle underneath. */
export function duck() {
  const group = new THREE.Group();
  const white = std("#f6f1e4", { roughness: 0.7 });
  const wing = std("#e3dccb", { roughness: 0.7 });
  const orange = std("#f39a1d", { roughness: 0.45, side: THREE.DoubleSide });
  mesh(ball(0.1, 20, 14), white, group, 0, 0.04, 0).scale.set(1.5, 0.8, 1);
  const tail = mesh(
    new THREE.ConeGeometry(0.045, 0.09, 10),
    white,
    group,
    -0.15,
    0.08,
    0,
  );
  tail.rotation.z = 1.1;
  for (const s of [-1, 1])
    mesh(ball(0.07, 14, 10), wing, group, -0.03, 0.07, s * 0.075).scale.set(
      1.45,
      0.6,
      0.35,
    );
  rod([0.09, 0.07, 0], [0.12, 0.16, 0], 0.04, white, group, 12);
  const head = new THREE.Group();
  head.position.set(0.125, 0.18, 0);
  group.add(head);
  mesh(ball(0.052, 16, 12), white, head);
  mesh(box(0.07, 0.016, 0.046, 0.007), orange, head, 0.068, -0.012, 0);
  for (const s of [-1, 1])
    eye(head, [0.03, 0.016, s * 0.038], 0.01, [0.5, 0.1, s]);

  // webbed feet: three toes joined by skin, swinging back and forth under the water
  const legs: THREE.Group[] = [];
  const web = new THREE.Shape();
  web.moveTo(0, 0);
  web.lineTo(0.06, -0.03);
  web.quadraticCurveTo(0.055, 0, 0.065, 0.004);
  web.quadraticCurveTo(0.055, 0.008, 0.06, 0.034);
  web.lineTo(0, 0);
  for (const s of [-1, 1]) {
    const leg = new THREE.Group();
    leg.position.set(-0.01, -0.01, s * 0.045);
    group.add(leg);
    rod([0, 0, 0], [0, -0.08, 0], 0.006, orange, leg, 5);
    const foot = mesh(
      new THREE.ShapeGeometry(web, 4),
      orange,
      leg,
      0,
      -0.082,
      0,
    );
    foot.rotation.x = -Math.PI / 2;
    legs.push(leg);
  }
  return { group, head, legs };
}

/* ------------------------------------------------------------------ moth */

/** A moth resting flat with its wings spread, facing +z, in a bark pattern so it is hard to see on a tree trunk. */
export function moth(bark: THREE.Texture) {
  const group = new THREE.Group();
  const map = bark.clone();
  map.repeat.set(0.6, 0.3);
  map.needsUpdate = true;
  const wingMat = std("#b8a58b", {
    map,
    roughness: 0.95,
    side: THREE.DoubleSide,
  });
  const body = std("#5d4a37", { roughness: 0.9 });
  const fore = new THREE.Shape();
  fore.moveTo(0, 0.01);
  fore.quadraticCurveTo(0.05, 0.05, 0.075, 0.03);
  fore.quadraticCurveTo(0.07, -0.02, 0.03, -0.035);
  fore.quadraticCurveTo(0.01, -0.03, 0, -0.01);
  const geo = new THREE.ShapeGeometry(fore, 8);
  for (const s of [-1, 1]) {
    const w = mesh(geo, wingMat, group, 0, 0, 0.002);
    w.scale.x = s;
  }
  mesh(new THREE.CapsuleGeometry(0.007, 0.04, 4, 8), body, group, 0, 0, 0.006);
  for (const s of [-1, 1])
    rod(
      [s * 0.003, 0.022, 0.006],
      [s * 0.02, 0.045, 0.008],
      0.0015,
      body,
      group,
      4,
    );
  return { group };
}

/* ------------------------------------------------------------------ mushroom */

/** A mushroom `h` tall with a cap `r` across: a pale stem, a brown cap, and gills underneath. */
export function mushroom(h: number, r: number, cap = "#9c5b35") {
  const group = new THREE.Group();
  const stem = std("#efe4cf", { roughness: 0.8 });
  const capMat = std(cap, { roughness: 0.6 });
  const gills = std("#c9b294", { roughness: 0.9 });
  mesh(
    new THREE.CylinderGeometry(r * 0.28, r * 0.36, h, 10),
    stem,
    group,
    0,
    h / 2,
    0,
  );
  const top = mesh(
    new THREE.SphereGeometry(r, 18, 8, 0, Math.PI * 2, 0, Math.PI / 2),
    capMat,
    group,
    0,
    h,
    0,
  );
  top.scale.y = 0.6;
  const under = mesh(
    new THREE.CircleGeometry(r * 0.98, 18),
    gills,
    group,
    0,
    h + 0.001,
    0,
  );
  under.rotation.x = Math.PI / 2;
  return { group };
}
