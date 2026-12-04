// The three animals, built from simple shapes. Each one takes a growth value g: 0 egg, then stages 1, 2 and 3,
// and back to the egg at 4. Between whole numbers it grows smoothly, so a slider or a scroll can scrub through.
import * as THREE from "three";
import { sliceMaterial } from "./shaders";
import { eggTexture, furTexture, wingTexture } from "./textures";

type V = [number, number, number];

const TAU = Math.PI * 2;
const clamp01 = (t: number) => Math.min(Math.max(t, 0), 1);
const smooth = (t: number) => {
  const x = clamp01(t);
  return x * x * (3 - 2 * x);
};
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
/** 0 before a, easing up to 1 at b */
const ramp = (x: number, a: number, b: number) => smooth((x - a) / (b - a));
/** g folded into 0..4 */
export const wrap = (g: number) => ((g % 4) + 4) % 4;

const SPHERE = new THREE.SphereGeometry(1, 28, 18);
const SPHERE_LO = new THREE.SphereGeometry(1, 14, 10);
const CYL = new THREE.CylinderGeometry(1, 1, 1, 10);
const CONE = new THREE.ConeGeometry(1, 1, 14);
const UP = new THREE.Vector3(0, 1, 0);

function std(
  color: string,
  o: Partial<THREE.MeshStandardMaterialParameters> = {},
) {
  return new THREE.MeshStandardMaterial({ color, roughness: 0.62, ...o });
}

function ball(
  mat: THREE.Material,
  s: V,
  p: V = [0, 0, 0],
  geo: THREE.BufferGeometry = SPHERE,
) {
  const m = new THREE.Mesh(geo, mat);
  m.scale.set(...s);
  m.position.set(...p);
  return m;
}

/** A round stick from a to b. */
function stick(mat: THREE.Material, r: number, a: V, b: V) {
  const va = new THREE.Vector3(...a);
  const d = new THREE.Vector3(...b).sub(va);
  const m = new THREE.Mesh(CYL, mat);
  m.scale.set(r, d.length(), r);
  m.position.copy(va).addScaledVector(d, 0.5);
  m.quaternion.setFromUnitVectors(UP, d.normalize());
  return m;
}

/** Scales a part, and skips drawing it once it has shrunk to nothing. */
function size(o: THREE.Object3D, s: number) {
  o.visible = s > 0.003;
  o.scale.setScalar(Math.max(s, 0.0001));
}

const col = (hex: string) => new THREE.Color(hex);
const tmpC = new THREE.Color();

/* ------------------------------------------------------------------ chickens */

const BIRD = {
  chick: col("#ffd03c"),
  young: col("#e2ae5c"),
  hen: col("#b4612b"),
  chickBreast: col("#ffe78f"),
  henBreast: col("#d5904f"),
  chickWing: col("#f6c538"),
  henWing: col("#8a4420"),
  raw: col("#f3a6a0"),
  /** down still damp from the egg: deeper yellow, slicked flat */
  wet: col("#eaa92c"),
};
const WHITE = col("#ffffff");
const tmpB = new THREE.Color();

/** Down or feathers: a soft velvety sheen at the edges, strongest on a fluffy chick. */
const down = (color: string, roughness: number) =>
  new THREE.MeshPhysicalMaterial({
    color,
    roughness,
    sheen: 1,
    sheenRoughness: 0.5,
    sheenColor: col("#fff3c4"),
  });

export type Bird = ReturnType<typeof makeBird>;

/**
 * A chicken of any age, a = 0 a fluffy chick to a = 1 a grown hen: the same shape all the way, just bigger,
 * browner, with a comb, wattles and a tail growing in. Feet at y = 0, facing +z.
 */
export function makeBird() {
  const body = down("#ffd84a", 0.8);
  const breast = down("#ffe78f", 0.85);
  const wingM = down("#f6c538", 0.8);
  const tailM = std("#4a2410", { roughness: 0.7 });
  const beakM = std("#f2a321", { roughness: 0.45 });
  const red = std("#d9262c", { roughness: 0.5 });
  const legM = std("#efae38", { roughness: 0.5 });
  const eyeM = new THREE.MeshBasicMaterial({ color: "#17120d" });
  const shine = new THREE.MeshBasicMaterial({ color: "#ffffff" });

  const group = new THREE.Group();
  const rig = new THREE.Group();
  group.add(rig);
  const torso = new THREE.Group();
  rig.add(torso);
  const trunk = ball(body, [0.17, 0.15, 0.22], [0, 0.27, 0]);
  const chest = ball(breast, [0.135, 0.125, 0.12], [0, 0.25, 0.085]);
  torso.add(trunk, chest);
  const wings = [-1, 1].map((s) => {
    const w = ball(wingM, [0.045, 0.1, 0.15], [0.155 * s, 0.29, -0.01]);
    torso.add(w);
    return w;
  });
  const tail = new THREE.Group();
  tail.position.set(0, 0.33, -0.17);
  torso.add(tail);
  for (const fan of [0, 0.38, -0.38]) {
    const pivot = new THREE.Group();
    pivot.rotation.set(-0.55, 0, fan);
    pivot.add(ball(tailM, [0.03, 0.13, 0.065], [0, 0.1, 0]));
    tail.add(pivot);
  }
  const head = new THREE.Group();
  head.position.set(0, 0.43, 0.13);
  torso.add(head);
  const skull = ball(body, [0.085, 0.085, 0.085], [0, 0.03, 0.01]);
  head.add(skull);
  // the beak in two parts, and the egg tooth: the little white tip a chick uses to break out, soon gone
  const beak = new THREE.Mesh(CONE, beakM);
  beak.scale.set(0.024, 0.065, 0.018);
  beak.rotation.x = Math.PI / 2;
  beak.position.set(0, 0.02, 0.115);
  const chin = new THREE.Mesh(CONE, beakM);
  chin.scale.set(0.017, 0.042, 0.011);
  chin.rotation.x = Math.PI / 2;
  chin.position.set(0, 0.004, 0.106);
  const tooth = ball(
    std("#fffaf0", { roughness: 0.4 }),
    [1, 1, 1],
    [0, 0.024, 0.136],
  );
  head.add(beak, chin, tooth);
  // a tuft of down on top of a chick's head
  const tuft = new THREE.Group();
  tuft.position.set(0, 0.105, 0);
  head.add(tuft);
  for (const [rx, rz] of [
    [-0.45, 0.3],
    [0.05, -0.12],
    [0.45, 0.22],
  ]) {
    const pivot = new THREE.Group();
    pivot.rotation.set(rx, 0, rz);
    pivot.add(ball(body, [0.011, 0.03, 0.009], [0, 0.022, 0], SPHERE_LO));
    tuft.add(pivot);
  }
  const eyes: THREE.Group[] = [];
  for (const s of [-1, 1]) {
    // each eye blinks round its own middle
    const eye = new THREE.Group();
    eye.position.set(0.056 * s, 0.048, 0.06);
    eye.add(ball(eyeM, [0.015, 0.017, 0.012], [0, 0, 0], SPHERE_LO));
    eye.add(
      ball(shine, [0.005, 0.005, 0.005], [0.003 * s, 0.007, 0.01], SPHERE_LO),
      ball(
        shine,
        [0.0025, 0.0025, 0.0025],
        [-0.004 * s, -0.006, 0.01],
        SPHERE_LO,
      ),
    );
    head.add(eye);
    eyes.push(eye);
  }
  const comb = new THREE.Group();
  comb.position.set(0, 0.1, 0.02);
  head.add(comb);
  [-0.035, 0, 0.035].forEach((z, i) =>
    comb.add(
      ball(
        red,
        [0.02, i === 1 ? 0.038 : 0.03, 0.022],
        [0, i === 1 ? 0.008 : 0, z],
      ),
    ),
  );
  const wattle = new THREE.Group();
  wattle.position.set(0, -0.035, 0.085);
  head.add(wattle);
  for (const s of [-1, 1])
    wattle.add(ball(red, [0.013, 0.022, 0.012], [0.012 * s, 0, 0]));
  const legs = new THREE.Group();
  rig.add(legs);
  // each leg swings from the hip, so the bird can walk
  const HIP = 0.2;
  const legPivots = [-1, 1].map((s) => {
    const x = 0.055 * s;
    const leg = new THREE.Group();
    leg.position.set(x, HIP, 0.01);
    leg.add(stick(legM, 0.016, [0, 0, 0], [0, 0.005 - HIP, 0.02]));
    for (const a of [-0.55, 0, 0.55])
      leg.add(
        stick(
          legM,
          0.008,
          [0, 0.006 - HIP, 0.02],
          [0.05 * Math.sin(a), 0.004 - HIP, 0.02 + 0.055 * Math.cos(a)],
        ),
      );
    leg.add(
      stick(legM, 0.007, [0, 0.006 - HIP, 0.02], [0, 0.004 - HIP, -0.03]),
    );
    legs.add(leg);
    return leg;
  });
  // down: see-through shells round the body, chest and head, each a little bigger and keeping only the longer
  // strands, so a chick looks fluffy right to its edges
  const furTex = furTexture();
  const fur = (
    [
      [trunk, "body"],
      [chest, "breast"],
      [skull, "body"],
    ] as const
  ).flatMap(([part, from]) =>
    [0, 1, 2, 3].map((i) => {
      const mat = new THREE.MeshStandardMaterial({
        alphaMap: furTex,
        alphaTest: 0.3 + 0.18 * i,
        roughness: 1,
      });
      const mesh = new THREE.Mesh(SPHERE, mat);
      part.add(mesh);
      return { mesh, mat, from, i };
    }),
  );
  /** a hash in 0..1 for step n, so head turns land somewhere new each time but the same every run */
  const pickAt = (n: number) => {
    const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
    return x - Math.floor(x);
  };

  return {
    group,
    /**
     * a: 0 chick .. 1 grown; sit: 0 standing .. 1 settled on a nest; raw: 0 .. 1 bare pink, for the chick in the egg;
     * walk: 0 .. 1 how much it is walking, step: how far round its stride; flap: wings beating, as when it jumps;
     * wet: 0 .. 1 how damp its down still is, just out of the egg.
     */
    set(
      a: number,
      t: number,
      o: {
        sit?: number;
        peck?: number;
        seed?: number;
        raw?: number;
        walk?: number;
        step?: number;
        flap?: number;
        wet?: number;
      } = {},
    ) {
      const k = 1 - ramp(a, 0, 0.6);
      rig.scale.setScalar(0.38 + 0.62 * smooth(a));
      trunk.scale.set(0.17, 0.15 + 0.02 * k, lerp(0.22, 0.17, k));
      head.scale.setScalar(lerp(1, 1.45, k));
      head.position.set(0, lerp(0.43, 0.41, k), lerp(0.13, 0.1, k));
      size(comb, ramp(a, 0.35, 1));
      size(wattle, ramp(a, 0.45, 1));
      size(tail, ramp(a, 0.15, 0.9));
      const wet = o.wet ?? 0;
      size(tuft, k * (1 - 0.6 * wet));
      size(tooth, 0.0035 * (1 - ramp(a, 0.05, 0.25)));
      const sit = o.sit ?? 0;
      const seed = o.seed ?? 0;
      const walk = o.walk ?? 0;
      const step = o.step ?? 0;
      const flap = o.flap ?? 0;
      wings.forEach((w, i) => {
        const ws = lerp(1, 0.62, k);
        w.scale.set(0.045, 0.1 * ws, 0.15 * ws);
        const beat = flap * (0.5 + 0.5 * Math.sin(t * 34)) * 1.1;
        w.rotation.z = (0.12 + 0.3 * sit + beat) * (i ? 1 : -1);
        w.position.x = lerp(0.155, 0.14, k) * (i ? 1 : -1);
      });
      if (a < 0.45) tmpC.copy(BIRD.chick).lerp(BIRD.young, a / 0.45);
      else tmpC.copy(BIRD.young).lerp(BIRD.hen, (a - 0.45) / 0.55);
      const raw = o.raw ?? 0;
      // fluffy while it is a chick and dry; the down under the fluff a little darker, as if in its own shade
      const fuzz = k * (1 - wet) * (1 - raw);
      tmpC.lerp(BIRD.raw, raw).lerp(BIRD.wet, 0.55 * wet);
      tmpB
        .copy(BIRD.chickBreast)
        .lerp(BIRD.henBreast, smooth(a))
        .lerp(BIRD.raw, raw)
        .lerp(BIRD.wet, 0.55 * wet);
      body.color.copy(tmpC).multiplyScalar(1 - 0.08 * fuzz);
      breast.color.copy(tmpB).multiplyScalar(1 - 0.08 * fuzz);
      wingM.color
        .copy(BIRD.chickWing)
        .lerp(BIRD.henWing, smooth((a - 0.2) / 0.8))
        .lerp(BIRD.raw, raw)
        .lerp(BIRD.wet, 0.55 * wet);
      for (const m of [body, breast, wingM]) {
        m.roughness = lerp(0.82, 0.38, wet);
        m.sheen = 0.02 + 0.9 * fuzz;
        m.sheenColor.copy(m.color).lerp(WHITE, 0.6);
      }
      for (const f of fur) {
        f.mesh.visible = fuzz > 0.02;
        f.mesh.scale.setScalar(1 + 0.028 * (f.i + 1) * fuzz);
        f.mat.color
          .copy(f.from === "body" ? tmpC : tmpB)
          .multiplyScalar(0.95 + 0.05 * f.i);
      }
      legs.visible = sit < 0.6;
      // walking: legs swing in turn, the body bobs and rolls a little, the head pumps back and forth
      legPivots.forEach((leg, i) => {
        leg.rotation.x = Math.sin(step + i * Math.PI) * 0.55 * walk;
      });
      torso.position.y = -0.11 * sit + Math.abs(Math.sin(step)) * 0.012 * walk;
      torso.rotation.z = Math.sin(step) * 0.06 * walk;
      // a peck every couple of seconds (not while walking), and a little breathing
      const ph = (t * 0.45 + seed) % 1;
      const pk =
        (o.peck ?? 1) *
        (1 - walk) *
        (ph > 0.75 ? Math.sin(((ph - 0.75) / 0.25) * Math.PI) : 0);
      head.rotation.x = 0.95 * pk;
      torso.rotation.x = 0.28 * pk * (1 - sit);
      torso.scale.y = 1 + 0.015 * Math.sin(t * 3 + seed * 9);
      head.position.z += Math.sin(step * 2) * 0.018 * walk;
      // chickens turn their heads in quick little jerks, then hold still to look
      const beat = t * 0.75 + seed * 3;
      const n = Math.floor(beat);
      const turn = (pickAt(n) - 0.5) * 1.1;
      const before = (pickAt(n - 1) - 0.5) * 1.1;
      head.rotation.y =
        lerp(before, turn, smooth((beat - n) / 0.08)) * (1 - pk);
      // and blink now and then
      const blink = (t * 0.27 + seed * 0.61) % 1 < 0.03 ? 0.12 : 1;
      const big = lerp(1, 1.18, k);
      eyes.forEach((e) => e.scale.set(big, big * blink, big));
    },
  };
}

/* ------------------------------------------------------------------ the chicken's egg */

const EGG_L = 0.24;
const EGG_R = 0.088;
/** the shell's inside, as a share of its outside: thick enough to see where it breaks */
const EGG_IN = 0.94;
/** where the shell breaks round, as u from -1 (pointed end) to 1 (round end): a ragged ring of teeth about here */
const EGG_SPLIT = 0.36;
const TEETH = 14;
/** samples round the egg; every tooth's tip and notch falls on one */
const EGG_SEG = TEETH * 8;
/** a hash in 0..1, the same every run */
const hash = (n: number) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const SPLIT_AT = Array.from(
  { length: 2 * TEETH },
  (_, k) => EGG_SPLIT + (k % 2 ? 1 : -1) * (0.03 + 0.07 * hash(k + 0.5)),
);
/** the break's height (as u) at angle phi round the egg */
function splitAt(phi: number) {
  const s = ((((phi / TAU) % 1) + 1) % 1) * 2 * TEETH;
  const k = Math.floor(s);
  return lerp(
    SPLIT_AT[k % (2 * TEETH)],
    SPLIT_AT[(k + 1) % (2 * TEETH)],
    s - k,
  );
}

const eggN = new THREE.Vector3();
/**
 * A point on the egg, standing up: theta runs from -π/2 at the pointed end to π/2 at the round end, phi round
 * it, and k shrinks it (EGG_IN for the inside of the shell). Its outward normal goes in n.
 */
function eggAt(
  theta: number,
  phi: number,
  k: number,
  p: THREE.Vector3,
  n = eggN,
) {
  const s = Math.sin(theta);
  const c = Math.cos(theta);
  const r = EGG_R * c * (1 + 0.14 * s) * k;
  p.set(Math.sin(phi) * r, (EGG_L / 2) * s * k, Math.cos(phi) * r);
  const dh = (EGG_L / 2) * c;
  const dr = EGG_R * (-s * (1 + 0.14 * s) + 0.14 * c * c);
  n.set(Math.sin(phi) * dh, -dr, Math.cos(phi) * dh).normalize();
  return p;
}

/**
 * A piece of shell from height lo(phi) to hi(phi) (as u), round from phi0 for phiLen. Three material groups:
 * the outside, the inside facing in, and the raw thickness along its broken edge, if it has one.
 */
function shellGeometry(
  lo: (phi: number) => number,
  hi: (phi: number) => number,
  phi0: number,
  phiLen: number,
  broken: "lo" | "hi" | "none",
  rows = 22,
) {
  const nP = Math.max(2, Math.round((phiLen / TAU) * EGG_SEG));
  const pos: number[] = [];
  const nor: number[] = [];
  const uv: number[] = [];
  const parts: number[][] = [[], [], []];
  const p = new THREE.Vector3();
  const n = new THREE.Vector3();
  const q = new THREE.Vector3();
  const vert = (s: number, t: number) => {
    pos.push(p.x, p.y, p.z);
    nor.push(n.x, n.y, n.z);
    uv.push(s, t);
  };
  const angle = (j: number) => phi0 + (j / nP) * phiLen;
  for (const inside of [false, true]) {
    const base = pos.length / 3;
    for (let j = 0; j <= nP; j++) {
      const phi = angle(j);
      const t0 = Math.asin(lo(phi));
      const t1 = Math.asin(hi(phi));
      for (let i = 0; i <= rows; i++) {
        const th = lerp(t0, t1, i / rows);
        eggAt(th, phi, inside ? EGG_IN : 1, p, n);
        if (inside) n.negate();
        vert(phi / TAU, th / Math.PI + 0.5);
      }
    }
    const tri = parts[inside ? 1 : 0];
    for (let j = 0; j < nP; j++)
      for (let i = 0; i < rows; i++) {
        const a = base + j * (rows + 1) + i;
        const b = a + rows + 1;
        if (inside) tri.push(a, a + 1, b, b, a + 1, b + 1);
        else tri.push(a, b, a + 1, b, b + 1, a + 1);
      }
  }
  if (broken !== "none") {
    const away = broken === "hi" ? 1 : -1;
    const edge = broken === "hi" ? hi : lo;
    const base = pos.length / 3;
    for (let j = 0; j <= nP; j++) {
      const phi = angle(j);
      const th = Math.asin(edge(phi));
      // the broken edge faces along the shell, away from the piece
      eggAt(th + 0.01 * away, phi, 1, q);
      eggAt(th, phi, 1, p);
      n.subVectors(q, p).normalize();
      vert(0, 0);
      eggAt(th, phi, EGG_IN, p);
      vert(0, 0);
    }
    for (let j = 0; j < nP; j++) {
      const o = base + j * 2;
      if (away > 0) parts[2].push(o, o + 2, o + 1, o + 2, o + 3, o + 1);
      else parts[2].push(o, o + 1, o + 2, o + 2, o + 1, o + 3);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(parts.flat());
  let start = 0;
  parts.forEach((ix, m) => {
    g.addGroup(start, ix.length, m);
    start += ix.length;
  });
  return g;
}

/** The shell's materials: speckled outside, the pale skin lining it, and the chalky white of a fresh break. */
function shellMaterials(transparent: boolean) {
  const tex = eggTexture();
  return [
    new THREE.MeshStandardMaterial({ map: tex, roughness: 0.48, transparent }),
    std("#fbf2df", { roughness: 0.92, transparent }),
    std("#fffaf0", { roughness: 0.95, side: THREE.DoubleSide, transparent }),
  ];
}

const Z_AXIS = new THREE.Vector3(0, 0, 1);
/** the egg lies on its side, round end towards +x */
const Q_LIE = new THREE.Quaternion().setFromAxisAngle(Z_AXIS, -Math.PI / 2);
/** the top of the egg as it lies, where the chick pecks through first and the cap hinges */
const PIP = 1.5 * Math.PI;
/** the cap's middle, in the egg's own standing-up space */
const CAP_MID = new THREE.Vector3(0, 0.078, 0);
/** the straw under the egg, measured from the egg's middle */
const EGG_FLOOR = -EGG_R * 0.97;
/** a few chips of shell knocked off as the chick breaks out: where they land, how big */
const CHIPS = Array.from({ length: 8 }, (_, i) => ({
  x: 0.13 + 0.15 * hash(i + 21),
  z: (hash(i + 41) - 0.5) * 0.34,
  tilt: hash(i + 61) < 0.6 ? -Math.PI / 2 : Math.PI / 2,
  yaw: hash(i + 81) * TAU,
  s: 0.3 + 0.28 * hash(i + 101),
}));

/**
 * A hen's egg lying on its side. It can lift away its front half to show the chick growing inside; then a
 * crack runs round its round end from the first peck, the chick pushes the cap up and knocks it off onto the
 * straw, and a few chips of shell fall round it.
 */
function makeEgg() {
  const back = shellMaterials(false);
  const front = shellMaterials(true);
  const BACK = Math.PI / 2;
  const FRONT = -Math.PI / 2;
  const bottom = () => -1;
  const top = () => 1;

  const group = new THREE.Group();
  // rocks as the chick inside pushes; holds the lying egg and its cap
  const rock = new THREE.Group();
  group.add(rock);
  const lie = new THREE.Group();
  lie.quaternion.copy(Q_LIE);
  rock.add(lie);

  const cupBack = new THREE.Mesh(
    shellGeometry(bottom, splitAt, BACK, Math.PI, "hi"),
    back,
  );
  const cupFront = new THREE.Mesh(
    shellGeometry(bottom, splitAt, FRONT, Math.PI, "hi"),
    front,
  );
  lie.add(cupBack, cupFront);

  // the cap: built in the lying egg's space, and posed in the rocking one
  const capBack = new THREE.Mesh(
    shellGeometry(splitAt, top, BACK, Math.PI, "lo"),
    back,
  );
  const capFront = new THREE.Mesh(
    shellGeometry(splitAt, top, FRONT, Math.PI, "lo"),
    front,
  );
  const cap = new THREE.Group();
  cap.add(capBack, capFront);
  rock.add(cap);
  const hinge = eggAt(
    Math.asin(splitAt(PIP)),
    PIP,
    1,
    new THREE.Vector3(),
  ).applyQuaternion(Q_LIE);
  // at rest: on the straw in front of where the chick steps out, its open side tipped up to show the inside
  const restQ = new THREE.Quaternion().setFromUnitVectors(
    new THREE.Vector3(0, 1, 0),
    new THREE.Vector3(-0.2, -0.62, -0.76).normalize(),
  );
  const v = new THREE.Vector3();
  let low = Infinity;
  for (const m of [capBack, capFront]) {
    const at = m.geometry.attributes.position;
    for (let i = 0; i < at.count; i++)
      low = Math.min(
        low,
        v.fromBufferAttribute(at, i).applyQuaternion(restQ).y,
      );
  }
  const restMid = CAP_MID.clone()
    .applyQuaternion(restQ)
    .add(new THREE.Vector3(-0.14, EGG_FLOOR - low + 0.003, 0.21));
  const pushQ = new THREE.Quaternion();
  const pushP = new THREE.Vector3();
  const mid = new THREE.Vector3();
  /** hatch 0 .. 0.35: pushed up from inside, round the hinge; then knocked off in an arc onto the straw */
  const poseCap = (hatch: number, t: number) => {
    const push = ramp(hatch, 0, 0.35);
    const a = 0.7 * push + 0.06 * Math.sin(t * 31) * push * (1 - push);
    pushQ.setFromAxisAngle(Z_AXIS, a).multiply(Q_LIE);
    pushP.copy(hinge).applyAxisAngle(Z_AXIS, a).negate().add(hinge);
    const s = ramp(hatch, 0.35, 1);
    if (s <= 0) {
      cap.quaternion.copy(pushQ);
      cap.position.copy(pushP);
      return;
    }
    mid.copy(CAP_MID).applyQuaternion(pushQ).add(pushP).lerp(restMid, s);
    mid.y += 0.07 * Math.sin(Math.PI * s);
    cap.quaternion.slerpQuaternions(pushQ, restQ, s);
    cap.position
      .copy(CAP_MID)
      .applyQuaternion(cap.quaternion)
      .negate()
      .add(mid);
  };

  // the crack: a dark line that runs both ways round the break from the first peck at the top
  const HALF = EGG_SEG / 2;
  const crackAt: number[] = [];
  const corner = (phi: number, side: number) => {
    eggAt(Math.asin(splitAt(phi)) + side * 0.012, phi, 1.004, v);
    crackAt.push(v.x, v.y, v.z);
  };
  for (let m = 0; m < HALF; m++)
    for (const dir of [1, -1]) {
      const a = PIP + dir * (m / HALF) * Math.PI;
      const b = PIP + dir * ((m + 1) / HALF) * Math.PI;
      corner(a, -1);
      corner(b, -1);
      corner(a, 1);
      corner(b, -1);
      corner(b, 1);
      corner(a, 1);
    }
  const crackGeo = new THREE.BufferGeometry();
  crackGeo.setAttribute(
    "position",
    new THREE.Float32BufferAttribute(crackAt, 3),
  );
  const crack = new THREE.Mesh(
    crackGeo,
    new THREE.MeshBasicMaterial({ color: "#4a2c15", side: THREE.DoubleSide }),
  );
  lie.add(crack);
  // and the little hole of the first peck
  const hole = new THREE.Shape();
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * TAU;
    const r = 0.008 * (0.55 + 0.6 * hash(i + 7));
    if (i) hole.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    else hole.moveTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  const pip = new THREE.Mesh(
    new THREE.ShapeGeometry(hole),
    new THREE.MeshBasicMaterial({ color: "#2b1a0d", side: THREE.DoubleSide }),
  );
  const pipN = new THREE.Vector3();
  eggAt(Math.asin(splitAt(PIP)), PIP, 1.006, pip.position, pipN);
  pip.quaternion.setFromUnitVectors(Z_AXIS, pipN);
  lie.add(pip);

  // chips of shell on the straw
  const chip = shellGeometry(
    () => 0.05,
    () => 0.3,
    0,
    0.32,
    "none",
    3,
  );
  chip.center();
  const chips = CHIPS.map((c) => {
    const m = new THREE.Mesh(chip, back);
    m.position.set(c.x, EGG_FLOOR + 0.004, c.z);
    m.rotation.set(c.tilt, c.yaw, 0, "YXZ");
    rock.add(m);
    return m;
  });

  // the cut face and the chick inside
  const outline = new THREE.Shape();
  const side: THREE.Vector2[] = [];
  for (let i = 0; i <= 40; i++) {
    const p = eggAt(lerp(-Math.PI / 2, Math.PI / 2, i / 40), 0, 0.975, v);
    side.push(new THREE.Vector2(Math.max(p.z, 1e-4), p.y));
  }
  side.forEach((p, i) =>
    i ? outline.lineTo(p.x, p.y) : outline.moveTo(p.x, p.y),
  );
  for (let i = side.length - 1; i >= 0; i--)
    outline.lineTo(-side[i].x, side[i].y);
  const slice = sliceMaterial(EGG_L);
  const face = new THREE.Mesh(new THREE.ShapeGeometry(outline, 4), slice);
  lie.add(face);
  const embryo = new THREE.Group();
  embryo.position.set(0, -0.012, 0.004);
  lie.add(embryo);
  const blob = ball(std("#d9534f", { roughness: 0.4 }), [1, 1, 1]);
  embryo.add(blob);
  const curl = new THREE.Group();
  curl.rotation.set(0.9, 0.3, 0);
  embryo.add(curl);
  const mini = makeBird();
  mini.group.position.set(0, -0.13, 0);
  curl.add(mini.group);

  return {
    group,
    set(o: {
      grow: number;
      cut: number;
      crack: number;
      hatch: number;
      wobble: number;
      t: number;
    }) {
      const { grow, cut, hatch, t } = o;
      slice.uniforms.uGrow.value = grow;
      for (const m of front) m.opacity = 1 - cut;
      for (const p of [cupFront, capFront]) {
        p.visible = cut < 0.98;
        p.position.z = 0.1 * cut;
      }
      const open = cut > 0.01;
      face.visible = open;
      embryo.visible = open;
      if (open) {
        const e = grow;
        size(
          blob,
          (0.008 + 0.026 * ramp(e, 0, 0.3)) * (1 - ramp(e, 0.3, 0.45)),
        );
        size(curl, ramp(e, 0.3, 0.45) * lerp(0.25, 0.55, ramp(e, 0.3, 1)));
        mini.set(0, t, { peck: 0, raw: 1 - ramp(e, 0.5, 0.85), wet: 1 });
      }
      const cracking = o.crack > 0.005 && hatch < 0.02;
      crack.visible = cracking;
      crackGeo.setDrawRange(0, 12 * Math.ceil(o.crack * HALF));
      size(pip, cracking ? ramp(o.crack, 0, 0.12) : 0);
      poseCap(hatch, t);
      const fall = ramp(hatch, 0.15, 0.45);
      chips.forEach((m, i) => size(m, CHIPS[i].s * fall));
      rock.rotation.x = o.wobble * Math.sin(t * 22) * 0.1;
    },
  };
}

export type Chicken = ReturnType<typeof makeChicken>;

/** The chicken's whole cycle: egg, a chick growing inside, hatching, chick, young chicken, hen, a new egg. */
export function makeChicken() {
  const group = new THREE.Group();
  const egg = makeEgg();
  egg.group.position.y = EGG_R * 0.97;
  group.add(egg.group);
  const bird = makeBird();
  group.add(bird.group);
  /** the bird's head, for the stage label */
  const anchor = new THREE.Vector3();
  const was = new THREE.Vector3();
  const stride = { step: 0, walk: 0 };

  return {
    group,
    anchor,
    set(gRaw: number, t: number, o: { cut?: number; flap?: number } = {}) {
      const g = wrap(gRaw);
      const early = g < 1.5;
      const eggShow = early ? 1 - ramp(g, 1.15, 1.4) : ramp(g, 3.7, 3.85);
      size(egg.group, eggShow);
      egg.set({
        grow: early ? clamp01(g / 0.84) : 0,
        cut: early ? (o.cut ?? 0) : 0,
        crack: early ? ramp(g, 0.8, 0.92) : 0,
        hatch: early ? ramp(g, 0.92, 1.1) : 0,
        wobble: early ? ramp(g, 0.8, 0.83) * (1 - ramp(g, 0.94, 0.97)) : 0,
        t,
      });

      const age =
        g < 1
          ? 0
          : g < 2
            ? 0.25 * (g - 1)
            : g < 3
              ? 0.25 + 0.45 * (g - 2)
              : 0.7 + 0.3 * (g - 3);
      const out = ramp(g, 0.95, 1.15);
      const birdShow =
        g < 0.93 ? 0 : lerp(0.55, 1, out) * (1 - ramp(g, 3.9, 3.995));
      size(bird.group, birdShow);
      if (birdShow > 0.003) {
        // out of the shell, out of the nest, then aside to make room for the new egg
        const walk = ramp(g, 1.3, 2.2);
        const aside = ramp(g, 3.55, 3.85);
        bird.group.position.set(
          lerp(0.03, 0.17, out) + 0.26 * walk + 0.2 * aside,
          lerp(0.015, 0, out),
          0.3 * walk + 0.06 * aside,
        );
        bird.group.rotation.y =
          0.55 - 0.25 * walk + Math.sin(t * 0.35) * 0.35 * walk;
        // whenever it moves (the story scrolling on, or round by itself), its legs walk it there
        const moved = bird.group.position.distanceTo(was);
        was.copy(bird.group.position);
        stride.step += Math.min(moved, 0.05) * 70;
        stride.walk += ((moved > 2e-4 ? 1 : 0) - stride.walk) * 0.15;
        bird.set(age, t, {
          peck: g > 1.3 ? 1 : 0,
          seed: 0.3,
          wet: 1 - ramp(g, 0.95, 1.15),
          walk: stride.walk,
          step: stride.step,
          flap: o.flap,
        });
      }
      // the label sits above whichever is showing
      const top =
        eggShow > 0.5 && g < 1 ? 0.3 : 0.08 + 0.5 * (0.38 + 0.62 * smooth(age));
      anchor.set(
        birdShow > 0.5 ? bird.group.position.x : 0,
        top,
        birdShow > 0.5 ? bird.group.position.z : 0,
      );
      group.localToWorld(anchor);
    },
  };
}

/* ------------------------------------------------------------------ the butterfly */

/**
 * A lime swallowtail on its lime leaf: the leaf and its twig, a tiny egg, the caterpillar (brown and white like a
 * bird dropping when small, green when big), the chrysalis on the twig, and the butterfly. Local +x runs from
 * the leaf's stalk to its tip; y is up from the leaf.
 */
export function makeButterfly(withLeaf = true) {
  const group = new THREE.Group();
  const anchor = new THREE.Vector3();

  if (withLeaf) {
    const leafShape = new THREE.Shape();
    leafShape.moveTo(0, 0);
    leafShape.bezierCurveTo(0.06, 0.075, 0.24, 0.085, 0.34, 0);
    leafShape.bezierCurveTo(0.24, -0.085, 0.06, -0.075, 0, 0);
    const leafGeo = new THREE.ShapeGeometry(leafShape, 10).rotateX(
      -Math.PI / 2,
    );
    const pos = leafGeo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const z = pos.getZ(i);
      pos.setY(i, -2.2 * z * z);
    }
    leafGeo.computeVertexNormals();
    const leafM = std("#3f8f35", { side: THREE.DoubleSide, roughness: 0.42 });
    group.add(new THREE.Mesh(leafGeo, leafM));
    group.add(stick(std("#8cc06a"), 0.004, [0.01, 0.002, 0], [0.32, 0.002, 0]));
    group.add(
      stick(
        std("#6b4a2c", { roughness: 0.9 }),
        0.009,
        [0.01, -0.003, 0],
        [-0.44, -0.15, 0.02],
      ),
    );
  }

  // the egg
  const eggM = std("#f3eba0", { roughness: 0.35 });
  // in its own group, so shrinking it to nothing and back never loses its own size
  const egg = new THREE.Group();
  egg.add(ball(eggM, [0.022, 0.024, 0.022], [0.17, 0.022, 0.012]));
  group.add(egg);
  const EGG_A = col("#f3eba0");
  const EGG_B = col("#8f8a62");

  // the caterpillar: a row of beads that ripple as it crawls
  const N = 11;
  const cat = new THREE.Group();
  cat.position.set(0.1, 0, -0.005);
  cat.rotation.y = 0.12;
  group.add(cat);
  const segs = Array.from({ length: N }, (_, i) => {
    const m = std("#6b5440", { roughness: 0.55 });
    const s = ball(m, [1, 1, 1]);
    cat.add(s);
    return { mesh: s, mat: m, i };
  });
  const headM = std("#3b3326", { roughness: 0.5 });
  const catHead = ball(headM, [1, 1, 1]);
  cat.add(catHead);
  const spots = [-1, 1].map((s) => {
    const spot = ball(
      new THREE.MeshBasicMaterial({ color: "#1a1a1a" }),
      [1, 1, 1],
      [0, 0, 0],
      SPHERE_LO,
    );
    spot.userData.side = s;
    cat.add(spot);
    return spot;
  });
  const YOUNG = [col("#5b4433"), col("#f1ede2")];
  const OLD = [col("#7cc24c"), col("#c9e79a")];

  // the chrysalis, standing up from the twig on a silk girdle
  const pupa = new THREE.Group();
  pupa.position.set(-0.24, -0.075, 0.01);
  pupa.rotation.set(0, 0, -0.55);
  group.add(pupa);
  const pupaM = std("#8cc25a", { roughness: 0.5, flatShading: true });
  const pupaPts = [
    [0.004, 0],
    [0.02, 0.02],
    [0.034, 0.055],
    [0.04, 0.09],
    [0.03, 0.125],
    [0.024, 0.15],
    [0.016, 0.168],
    [0.002, 0.175],
  ].map(([x, y]) => new THREE.Vector2(x, y));
  const pupaMesh = new THREE.Mesh(new THREE.LatheGeometry(pupaPts, 9), pupaM);
  pupaMesh.scale.set(1, 1, 0.82);
  pupa.add(pupaMesh);
  for (const s of [-1, 1])
    pupa.add(
      stick(pupaM, 0.004, [0.008 * s, 0.165, 0], [0.016 * s, 0.19, 0.004]),
    );
  const girdle = new THREE.Mesh(
    new THREE.TorusGeometry(0.043, 0.0018, 6, 24),
    std("#f4f1e6"),
  );
  girdle.rotation.x = Math.PI / 2;
  girdle.position.y = 0.07;
  pupa.add(girdle);
  const PUPA_A = col("#8cc25a");
  const PUPA_B = col("#3d3a2a");

  // the butterfly
  const fly = new THREE.Group();
  group.add(fly);
  const bodyM = std("#22201c", { roughness: 0.6 });
  const stripeM = std("#f0df8e", { roughness: 0.6 });
  fly.add(ball(bodyM, [0.02, 0.02, 0.038]));
  fly.add(ball(stripeM, [0.014, 0.014, 0.058], [0, -0.003, -0.07]));
  fly.add(ball(bodyM, [0.016, 0.016, 0.016], [0, 0.004, 0.045]));
  for (const s of [-1, 1]) {
    fly.add(
      stick(bodyM, 0.0018, [0.006 * s, 0.012, 0.052], [0.035 * s, 0.05, 0.12]),
    );
    fly.add(
      ball(bodyM, [0.005, 0.005, 0.007], [0.035 * s, 0.05, 0.12], SPHERE_LO),
    );
  }
  const wingGeo = new THREE.PlaneGeometry(0.26, 0.26)
    .translate(0.13, 0, 0)
    .rotateX(Math.PI / 2);
  const wingM = new THREE.MeshStandardMaterial({
    map: wingTexture(),
    alphaTest: 0.5,
    side: THREE.DoubleSide,
    roughness: 0.75,
  });
  const hinges = [-1, 1].map((s) => {
    const h = new THREE.Group();
    h.position.y = 0.008;
    const w = new THREE.Mesh(wingGeo, wingM);
    w.scale.x = s;
    w.position.z = -0.01;
    h.add(w);
    fly.add(h);
    return h;
  });
  const flyPos = new THREE.Vector3();
  const path = new THREE.Vector3();
  const prev = new THREE.Vector3();
  const PERCH = new THREE.Vector3(0.19, 0.012, 0.0);
  const PUPA_TOP = new THREE.Vector3(-0.14, 0.03, 0.05);

  return {
    group,
    anchor,
    /** fly: 0 rests on the leaf, 1 loops round `around` (a point in this group's space) */
    set(
      gRaw: number,
      t: number,
      o: { fly?: number; around?: THREE.Vector3 } = {},
    ) {
      const g = wrap(gRaw);

      size(egg, g < 1 ? 1 - ramp(g, 0.9, 1.0) : ramp(g, 3.86, 3.95));
      eggM.color.copy(EGG_A).lerp(EGG_B, g < 1 ? ramp(g, 0.55, 0.88) : 0);

      const catShow = ramp(g, 0.92, 1.0) * (1 - ramp(g, 1.93, 2.02));
      size(cat, catShow);
      if (catShow > 0.003) {
        const p = clamp01(g - 1);
        const old = ramp(p, 0.4, 0.7);
        const len = lerp(0.06, 0.3, p);
        const r = lerp(0.011, 0.033, p);
        const step = len / (N - 1);
        cat.position.x = 0.18 - len / 2;
        for (const s of segs) {
          const wave = Math.max(0, Math.sin(t * 4.2 - s.i * 0.75));
          const taper =
            1 - 0.35 * Math.pow(Math.abs((s.i - N * 0.55) / N) * 2, 2);
          s.mesh.position.set(
            s.i * step - 0.012 * wave,
            r + 0.28 * r * wave,
            0,
          );
          s.mesh.scale.set(step * 0.72, r * taper, r * taper * 1.05);
          // young: brown with a white saddle; grown: green with a pale band near the front
          const pale = s.i >= 4 && s.i <= 6 ? 1 : 0;
          const band = s.i === N - 3 ? 1 : 0;
          tmpC.copy(YOUNG[pale]).lerp(band ? OLD[1] : OLD[0], old);
          s.mat.color.copy(tmpC);
        }
        const hx = (N - 1) * step + step * 0.55;
        catHead.position.set(hx, r * 0.95, 0);
        catHead.scale.setScalar(r * 0.78);
        headM.color.copy(YOUNG[0]).lerp(col("#5e8a37"), old);
        for (const spot of spots) {
          spot.position.set(
            (N - 2.2) * step,
            r * 1.6,
            spot.userData.side * r * 0.62,
          );
          spot.scale.setScalar(r * 0.3 * old);
          spot.visible = old > 0.2;
        }
        // nibbling: the head dips now and then
        catHead.position.y -=
          0.3 * r * Math.max(0, Math.sin(t * 6)) * (p > 0.1 ? 1 : 0);
      }

      const pupaShow = ramp(g, 1.95, 2.05) * (1 - ramp(g, 3.25, 3.4));
      size(pupa, pupaShow);
      pupaM.color.copy(PUPA_A).lerp(PUPA_B, ramp(g, 2.55, 2.95));
      pupa.rotation.z =
        -0.55 +
        (g > 2 && g < 3
          ? 0.06 * Math.sin(t * 1.3) * Math.max(0, Math.sin(t * 0.4))
          : 0);

      const flyShow = ramp(g, 2.97, 3.05) * (1 - ramp(g, 3.95, 4.0));
      size(fly, flyShow);
      if (flyShow > 0.003) {
        const p = clamp01(g - 3);
        const dry = ramp(p, 0.06, 0.32);
        const hop = ramp(p, 0.32, 0.45);
        const away =
          (o.fly ?? 0) * ramp(p, 0.45, 0.6) * (1 - ramp(p, 0.84, 0.92));
        flyPos.copy(PUPA_TOP).lerp(PERCH, hop);
        if (away > 0 && o.around) {
          const a = t * 0.55;
          path.set(
            o.around.x + Math.cos(a) * 0.75,
            o.around.y + 0.45 + 0.18 * Math.sin(t * 1.7),
            o.around.z + Math.sin(a * 1.3) * 0.5,
          );
          flyPos.lerp(path, smooth(away));
        }
        prev.copy(fly.position);
        fly.position.copy(flyPos);
        const flying = away > 0.05;
        // hanging head-up while the wings dry, then sitting, or heading where it's going
        if (flying) {
          const dx = fly.position.x - prev.x;
          const dz = fly.position.z - prev.z;
          if (dx * dx + dz * dz > 1e-8)
            fly.rotation.set(0, Math.atan2(dx, dz), 0);
        } else fly.rotation.set(lerp(-1.35, 0, hop), lerp(0, 1.4, hop), 0);
        const flap = flying
          ? 0.25 + 0.95 * (0.5 + 0.5 * Math.sin(t * 15))
          : lerp(1.35, 0.35 + 0.45 * (0.5 + 0.5 * Math.sin(t * 1.8)), dry);
        hinges[0].rotation.z = -flap;
        hinges[1].rotation.z = flap;
        hinges.forEach((h) => h.scale.setScalar(lerp(0.35, 1, dry)));
      }

      // label above whatever is showing
      if (flyShow > 0.5) anchor.copy(fly.position).y += 0.14;
      else if (pupaShow > 0.5) anchor.set(-0.2, 0.18, 0.01);
      else anchor.set(0.17, 0.1, 0);
      group.localToWorld(anchor);
    },
  };
}

/* ------------------------------------------------------------------ the frog */

const FROG = {
  body0: col("#4a4530"),
  body1: col("#5aa33c"),
  belly0: col("#6d6449"),
  belly1: col("#efe7b4"),
};

/**
 * A frog's whole cycle round its lily pad: frogspawn in the water, a tadpole swimming circles, legs growing and
 * the tail shrinking, then a frog up on the pad. Water level is just under y = 0.
 */
export function makeFrog(withPad = true) {
  const group = new THREE.Group();
  const anchor = new THREE.Vector3();

  if (withPad) {
    const pad = new THREE.Mesh(
      new THREE.CircleGeometry(0.3, 36, 0.35, TAU - 0.5).rotateX(-Math.PI / 2),
      std("#4f9d3e", { side: THREE.DoubleSide, roughness: 0.4 }),
    );
    group.add(pad);
  }

  // frogspawn: eggs in clear jelly, bobbing at the surface
  const SPAWN = new THREE.Vector3(-0.42, -0.012, -0.1);
  const spawn = new THREE.Group();
  spawn.position.copy(SPAWN);
  group.add(spawn);
  const jelly = std("#e4f1e2", {
    transparent: true,
    opacity: 0.5,
    roughness: 0.1,
    depthWrite: false,
  });
  const dotM = new THREE.MeshBasicMaterial({ color: "#151510" });
  const dots: THREE.Mesh[] = [];
  let seed = 7;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 26; i++) {
    const a = rnd() * TAU;
    const r = Math.sqrt(rnd()) * 0.13;
    const p: V = [Math.cos(a) * r, (rnd() - 0.5) * 0.03, Math.sin(a) * r * 0.8];
    spawn.add(ball(jelly, [0.03, 0.03, 0.03], p, SPHERE_LO));
    const d = ball(dotM, [0.009, 0.009, 0.009], p, SPHERE_LO);
    d.rotation.y = rnd() * TAU;
    spawn.add(d);
    dots.push(d);
  }

  // one rig for tadpole, froglet and frog
  const amph = new THREE.Group();
  group.add(amph);
  const rig = new THREE.Group();
  amph.add(rig);
  const skin = std("#4a4530", { roughness: 0.45 });
  const bellyM = std("#6d6449", { roughness: 0.6 });
  const finM = std("#8d8a6a", {
    roughness: 0.5,
    transparent: true,
    opacity: 0.75,
  });
  const eyeM = std("#e9c34a", { roughness: 0.25 });
  const pupilM = new THREE.MeshBasicMaterial({ color: "#121212" });

  const body = ball(skin, [1, 1, 1]);
  const belly = ball(bellyM, [1, 1, 1]);
  const head = ball(skin, [1, 1, 1]);
  rig.add(body, belly, head);
  const eyes = [-1, 1].map((s) => {
    const e = new THREE.Group();
    e.add(ball(eyeM, [1, 1, 1], [0, 0, 0], SPHERE_LO));
    const pupil = ball(
      pupilM,
      [0.55, 0.35, 0.3],
      [0.2 * s, 0.05, 0.78],
      SPHERE_LO,
    );
    e.add(pupil);
    rig.add(e);
    return { e, s };
  });
  const throat = ball(bellyM, [1, 1, 1]);
  rig.add(throat);

  // the tail: a chain of flattened beads, each one swinging a little more than the last
  const tailRoot = new THREE.Group();
  rig.add(tailRoot);
  const tailSegs: THREE.Group[] = [];
  let parent: THREE.Object3D = tailRoot;
  [
    [0.026, 0.042, 0.05, skin],
    [0.018, 0.04, 0.05, finM],
    [0.012, 0.032, 0.045, finM],
    [0.008, 0.022, 0.04, finM],
  ].forEach(([x, y, z, m]) => {
    const seg = new THREE.Group();
    seg.position.z = tailSegs.length ? -0.075 : -0.04;
    seg.add(
      ball(
        m as THREE.Material,
        [x as number, y as number, z as number],
        [0, 0, -0.035],
      ),
    );
    parent.add(seg);
    tailSegs.push(seg);
    parent = seg;
  });

  // legs: back legs fold beside the body when sitting, trail behind when swimming
  const backLegs = [-1, 1].map((s) => {
    const hip = new THREE.Group();
    const thigh = ball(skin, [0.024, 0.022, 0.06], [0, 0, -0.05]);
    const knee = new THREE.Group();
    knee.position.z = -0.1;
    const shin = ball(skin, [0.018, 0.017, 0.055], [0, 0, -0.045]);
    const foot = ball(skin, [0.032, 0.006, 0.045], [0.01 * s, -0.012, -0.1]);
    knee.add(shin, foot);
    hip.add(thigh, knee);
    rig.add(hip);
    return { hip, knee, s };
  });
  const frontLegs = [-1, 1].map((s) => {
    const leg = new THREE.Group();
    leg.position.set(0.05 * s, -0.02, 0.06);
    leg.add(stick(skin, 0.011, [0, 0, 0], [0.03 * s, -0.045, 0.03]));
    leg.add(ball(skin, [0.018, 0.005, 0.016], [0.034 * s, -0.048, 0.04]));
    rig.add(leg);
    return leg;
  });

  const SWIM = new THREE.Vector3(-0.44, -0.075, -0.02);
  const SIT = new THREE.Vector3(0.02, 0.058, 0.0);
  const pos = new THREE.Vector3();
  const tmp = new THREE.Vector3();

  return {
    group,
    anchor,
    set(gRaw: number, t: number) {
      const g = wrap(gRaw);

      const spawnShow = g < 1 ? 1 - ramp(g, 0.9, 1.0) : ramp(g, 3.8, 3.9);
      size(spawn, spawnShow);
      if (spawnShow > 0.003) {
        const e = g < 1 ? ramp(g, 0.55, 0.88) : 0;
        dots.forEach((d, i) => {
          d.scale.set(0.009, 0.009, 0.009 * (1 + 1.6 * e));
          d.rotation.y += e * 0.02 * Math.sin(t * 3 + i);
        });
        spawn.position.y = SPAWN.y + 0.004 * Math.sin(t * 1.3);
      }

      const show = ramp(g, 0.88, 0.98) * (1 - ramp(g, 3.93, 4.0));
      size(amph, show);
      if (show < 0.003) {
        anchor.copy(SPAWN).y += 0.12;
        group.localToWorld(anchor);
        return;
      }

      // how frog-like it is, how much tail, how much leg, sitting or swimming, and how big
      let f: number,
        tail: number,
        back: number,
        front: number,
        sit: number,
        sz: number;
      if (g < 2) {
        const p = clamp01(g - 1);
        f = 0.05 * p;
        tail = 1;
        back = 0.6 * ramp(p, 0.55, 1);
        front = 0;
        sit = 0;
        sz = lerp(0.5, 0.85, p);
      } else if (g < 3) {
        const p = g - 2;
        f = 0.05 + 0.75 * smooth(p);
        tail = 1 - 0.85 * smooth(p);
        back = 0.6 + 0.4 * ramp(p, 0, 0.5);
        front = ramp(p, 0, 0.4);
        sit = ramp(p, 0.72, 0.95);
        sz = lerp(0.85, 0.92, p);
      } else {
        const p = g - 3;
        f = 0.8 + 0.2 * ramp(p, 0, 0.3);
        tail = 0.15 * (1 - ramp(p, 0, 0.3));
        back = 1;
        front = 1;
        sit = 1;
        sz = lerp(0.92, 1.05, p);
      }
      rig.scale.setScalar(sz);

      body.scale.set(
        lerp(0.055, 0.1, f),
        lerp(0.045, 0.058, f),
        lerp(0.065, 0.115, f),
      );
      body.position.set(0, 0, lerp(0, -0.02, f));
      belly.scale.set(
        lerp(0.045, 0.09, f),
        lerp(0.035, 0.045, f),
        lerp(0.05, 0.1, f),
      );
      belly.position.set(0, lerp(-0.012, -0.02, f), lerp(0.003, -0.01, f));
      size(head, f > 0.02 ? 1 : 0);
      head.scale.set(
        lerp(0.04, 0.085, f),
        lerp(0.032, 0.05, f),
        lerp(0.04, 0.07, f),
      );
      head.position.set(0, lerp(0.005, 0.018, f), lerp(0.04, 0.075, f));
      for (const { e, s } of eyes) {
        e.position.set(
          lerp(0.032, 0.055, f) * s,
          lerp(0.022, 0.062, f),
          lerp(0.048, 0.092, f),
        );
        e.scale.setScalar(lerp(0.009, 0.024, f));
      }
      skin.color.copy(FROG.body0).lerp(FROG.body1, f);
      bellyM.color.copy(FROG.belly0).lerp(FROG.belly1, f);
      eyeM.color.set(f > 0.4 ? "#e9c34a" : "#1b1a14");

      // the tail wiggles harder while swimming
      size(tailRoot, tail);
      tailRoot.position.z = lerp(-0.05, -0.11, f);
      tailSegs.forEach((s, i) => {
        s.rotation.y = Math.sin(t * 9 - i * 0.9) * (0.25 + i * 0.1) * (1 - sit);
      });

      for (const { hip, knee, s } of backLegs) {
        size(hip, back);
        hip.position.set(0.05 * s, -0.012, lerp(-0.05, -0.09, f));
        // swimming: legs trail straight back; sitting: thighs forward-out, shins folded back alongside
        hip.rotation.set(0, lerp(-0.15 * s, -2.3 * s, sit), 0);
        knee.rotation.set(0, lerp(0, 2.14 * s, sit), 0);
      }
      frontLegs.forEach((l) => size(l, front));

      const pulse = sit > 0.9 ? Math.pow(Math.max(0, Math.sin(t * 2.2)), 8) : 0;
      size(throat, f > 0.5 ? 1 : 0);
      throat.scale.set(
        0.045 + 0.03 * pulse,
        0.022 + 0.026 * pulse,
        0.04 + 0.02 * pulse,
      );
      throat.position.set(0, -0.02, 0.1);

      // where it is: by the eggs, swimming circles, climbing onto the pad, then hopping back to the water
      const a = t * 0.9;
      const rr = lerp(0.2, 0.12, ramp(g, 2.0, 2.7));
      tmp.set(
        SWIM.x + Math.cos(a) * rr,
        SWIM.y + 0.01 * Math.sin(t * 3),
        SWIM.z + Math.sin(a) * rr,
      );
      if (g < 1.1) tmp.lerp(SPAWN, 1 - ramp(g, 0.9, 1.1));
      pos.copy(tmp).lerp(SIT, ramp(g, 2.72, 2.97));
      if (g > 3.8) {
        const j = ramp(g, 3.8, 3.97);
        pos.lerp(SPAWN, j);
        pos.y += Math.sin(j * Math.PI) * 0.18;
      }
      amph.position.copy(pos);
      const heading = g < 2.85 ? Math.atan2(-Math.sin(a), Math.cos(a)) : 0.35;
      amph.rotation.y = lerp(heading, 0.35, ramp(g, 2.75, 2.97));

      anchor.copy(amph.position).y += lerp(0.12, 0.2, f);
      group.localToWorld(anchor);
    },
  };
}
