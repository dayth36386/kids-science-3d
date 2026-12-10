// The school field, built once when the stage starts: the grass and the running track, the school behind, and one
// station for each part of the lesson. Each station reads the shared state in world.ts every frame and moves its own
// pieces; a shared rhythm keeps every breath and heartbeat on the field in step.
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import * as sound from "@/breath/lib/audio";
import {
  BOARD,
  BOARD_H,
  BOARD_W,
  BOARD_Y,
  DIAPHRAGM_Y,
  FOOT_L,
  FOOT_R,
  HAND_L,
  HAND_R,
  HEAD,
  HEAD_R,
  HEART,
  HEART_IN,
  HEART_IN_R,
  LUNG_L,
  LUNG_R,
  LUNG_SIZE,
  NOSTRIL,
  PLINTH_H,
  PLOY,
  SAC,
  SPLIT,
  STAND_H,
  STATUE,
  THROAT,
  TRACK_Z,
  type V3,
} from "@/breath/lib/field";
import type { LabelId } from "@/breath/lib/keys";
import { cell, cellPart } from "./cell";
import {
  anchor,
  arrow,
  at,
  ball,
  box,
  discGeometry,
  Flow,
  glow,
  limb,
  mesh,
  path,
  pointAlong,
  rod,
  shadedTube,
  std,
  taperTube,
  tube,
  vec,
  type Frame,
  type Part,
} from "./parts";
import {
  BOARD_PX,
  canvas,
  diaphragmTexture,
  drawBoard,
  flagTexture,
  grassTexture,
  lungTexture,
  muscleTexture,
  schoolTexture,
  stoneTexture,
  texture,
  trackTexture,
} from "./textures";
import {
  clamp01,
  live,
  picks,
  rng,
  since,
  smooth,
  storyName,
  wobble,
} from "./world";

const tmp = {
  a: new THREE.Vector3(),
  b: new THREE.Vector3(),
  c: new THREE.Vector3(),
};

/** Marks a thing and everything on it as something a tap can land on. */
function pickable(o: THREE.Object3D, id: string) {
  o.traverse((m) => m instanceof THREE.Mesh && picks.set(m, id));
}

/** Colours of blood in the pictures: red full of oxygen, blue low on it. */
const RED = "#e0394a";
const BLUE = "#4a64d8";

/* ------------------------------------------------------------------ the rhythm */

/**
 * Every breath and every heartbeat on the field, kept in step: the statue, the models and Ploy all breathe and beat
 * together, as fast as the story's key says. `inhale` is how full the chest is (0 empty, 1 full) and `squeeze` how
 * hard the heart's lower rooms are squeezing (0 resting, 1 at the height of a beat).
 */
export const rhythm = {
  breath: 0.3,
  beat: 0,
  inhale: 0.5,
  /** how much the chest filled since the last frame: air moves in step with it */
  dInhale: 0,
  /** 1 while breathing in, -1 while breathing out, 0 in the pauses between */
  way: 0,
  squeeze: 0,
};

function chestAt(p: number) {
  if (p < 0.42) return smooth(p / 0.42);
  if (p < 0.5) return 1;
  if (p < 0.94) return 1 - smooth((p - 0.5) / 0.44);
  return 0;
}

function keepTime(f: Frame) {
  const key = live.key;
  const before = rhythm.inhale;
  if (f.still) {
    rhythm.breath = (rhythm.breath + (f.dt * key.breaths) / 60) % 1;
    rhythm.beat = (rhythm.beat + (f.dt * key.bpm) / 60) % 1;
  } else {
    // with less motion, everything holds still half way through a breath, between beats
    rhythm.breath = 0.2;
    rhythm.beat = 0.6;
  }
  const p = rhythm.breath;
  rhythm.inhale = chestAt(p);
  rhythm.dInhale = rhythm.inhale - before;
  rhythm.way = p < 0.42 ? 1 : p >= 0.5 && p < 0.94 ? -1 : 0;
  const q = rhythm.beat;
  rhythm.squeeze = q < 0.34 ? Math.sin((q / 0.34) * Math.PI) : 0;
}

/* ------------------------------------------------------------------ see-through skin */

const GHOST_VERT = /* glsl */ `
varying vec3 vNormal;
varying vec3 vView;
void main() {
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  vNormal = normalize(normalMatrix * normal);
  vView = -mv.xyz;
  gl_Position = projectionMatrix * mv;
}`;

const GHOST_FRAG = /* glsl */ `
uniform vec3 uColor;
uniform vec3 uRim;
uniform float uOpacity;
varying vec3 vNormal;
varying vec3 vView;
void main() {
  vec3 n = normalize(vNormal);
  float facing = abs(dot(n, normalize(vView)));
  float edge = pow(1.0 - facing, 2.4);
  float light = 0.72 + 0.38 * max(dot(n, normalize(vec3(0.35, 0.8, 0.5))), 0.0);
  vec3 col = uColor * light + uRim * edge * 0.55;
  gl_FragColor = vec4(col, (0.15 + 0.78 * edge) * uOpacity);
}`;

/** Skin like frosted glass: you see straight through the middle, and it thickens to a soft rim at the edges. */
function ghost(
  color: THREE.ColorRepresentation,
  rim: THREE.ColorRepresentation,
) {
  const m = new THREE.ShaderMaterial({
    vertexShader: GHOST_VERT,
    fragmentShader: GHOST_FRAG,
    uniforms: {
      uColor: { value: new THREE.Color(color) },
      uRim: { value: new THREE.Color(rim) },
      uOpacity: { value: 1 },
    },
    transparent: true,
    depthWrite: false,
  });
  return m;
}

/* ------------------------------------------------------------------ the field */

/** A rain tree: a short trunk and a wide, flat crown like an umbrella, the shade tree of Thai school fields. */
function rainTree(
  parent: THREE.Object3D,
  x: number,
  z: number,
  s: number,
  seed: number,
) {
  const r = rng(seed);
  const trunk = std("#6b4a32", { roughness: 0.9 });
  const leaf = std(r() > 0.5 ? "#4f9a3c" : "#5aa745", {
    roughness: 0.85,
    flatShading: true,
  });
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  g.scale.setScalar(s);
  parent.add(g);
  mesh(new THREE.CylinderGeometry(0.16, 0.24, 2.2, 8), trunk, g, 0, 1.1, 0);
  for (const sx of [-1, 1])
    rod([0, 1.8, 0], [sx * 0.9, 2.7, 0.2], 0.09, trunk, g, 6);
  const puffs: THREE.BufferGeometry[] = [];
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2 + r();
    const d = i === 0 ? 0 : 1.2 + r() * 0.5;
    const b = new THREE.IcosahedronGeometry(1.1 + r() * 0.4, 1);
    b.scale(1, 0.55, 1);
    b.translate(Math.cos(a) * d, 3.1 + r() * 0.3, Math.sin(a) * d);
    puffs.push(b);
  }
  mesh(mergeGeometries(puffs), leaf, g);
}

function fieldPart(): Part {
  const group = new THREE.Group();
  // the grass, mown in stripes
  const grass = mesh(
    new THREE.PlaneGeometry(160, 160),
    std("#ffffff", { map: grassTexture([40, 40]), roughness: 0.95 }),
    group,
  );
  grass.rotation.x = -Math.PI / 2;
  // the running track, four lanes, with a white kerb on the inside
  const [z0, z1] = TRACK_Z;
  const track = mesh(
    new THREE.PlaneGeometry(90, z1 - z0),
    std("#ffffff", { map: trackTexture(40, 4), roughness: 0.9 }),
    group,
    6,
    0.006,
    (z0 + z1) / 2,
  );
  track.rotation.x = -Math.PI / 2;
  const kerb = std("#f4f1ea", { roughness: 0.6 });
  mesh(box(90, 0.06, 0.12, 0.02), kerb, group, 6, 0.03, z0 - 0.06);

  // the school behind the field: a long two-storey block with an orange roof, and a shorter one beside it
  const roof = std("#d9673a", { roughness: 0.7 });
  for (const [x, w, bays] of [
    [-6, 40, 28],
    [27, 22, 15],
  ] as const) {
    const wall = std("#ffffff", { map: schoolTexture(bays), roughness: 0.85 });
    const plain = std("#f3e3b8", { roughness: 0.85 });
    mesh(
      box(w, 6, 5, 0.05),
      [plain, plain, plain, plain, wall, plain],
      group,
      x,
      3,
      -30,
    );
    const ridge = new THREE.Shape();
    ridge.moveTo(-3.2, 0);
    ridge.lineTo(3.2, 0);
    ridge.lineTo(0, 2);
    ridge.closePath();
    const geo = new THREE.ExtrudeGeometry(ridge, {
      depth: w + 1,
      bevelEnabled: false,
    });
    geo.rotateY(Math.PI / 2);
    geo.translate(-(w + 1) / 2, 0, 0);
    mesh(geo, roof, group, x, 6, -30);
  }
  // rain trees round the field
  const trees: [number, number, number][] = [
    [-16, -17, 0.95],
    [-8, -19, 0.85],
    [1, -18.5, 0.9],
    [9, -17.5, 0.95],
    [17, -19, 0.85],
    [25, -17, 0.9],
    [33, -13, 0.95],
    [-22, -9, 0.9],
  ];
  trees.forEach(([x, z, s], i) => rainTree(group, x, z, s, i + 1));

  // the flagpole by the field, with Thailand's flag
  const pole = std("#e9ecef", { metalness: 0.5, roughness: 0.35 });
  mesh(
    new THREE.CylinderGeometry(0.05, 0.06, 7.5, 10),
    pole,
    group,
    -7,
    3.75,
    -6.5,
  );
  mesh(box(1.2, 0.3, 1.2, 0.04), std("#d5cfc2"), group, -7, 0.15, -6.5);
  const flagMat = std("#ffffff", {
    map: flagTexture(),
    side: THREE.DoubleSide,
    roughness: 0.8,
  });
  const flagGeo = new THREE.PlaneGeometry(1.5, 1, 16, 4);
  const flag = mesh(flagGeo, flagMat, group, -7 + 0.78, 6.9, -6.5);
  flag.userData.noShadow = true;
  const flagBase = flagGeo.attributes.position.array.slice();

  // a football goal at the far end of the field
  const white = std("#ffffff", { roughness: 0.5 });
  const goal = new THREE.Group();
  goal.position.set(-12, 0, -3);
  goal.rotation.y = 0.5;
  group.add(goal);
  for (const s of [-1, 1])
    rod([s * 1.8, 0, 0], [s * 1.8, 1.8, 0], 0.05, white, goal, 8);
  rod([-1.8, 1.8, 0], [1.8, 1.8, 0], 0.05, white, goal, 8);

  return {
    group,
    update: ({ t, still }) => {
      // the flag ripples in the breeze
      const pos = flagGeo.attributes.position;
      for (let i = 0; i < pos.count; i++) {
        const x = flagBase[i * 3] + 0.75;
        pos.setZ(i, Math.sin(x * 3.2 - t * 4 * still) * 0.06 * x);
      }
      pos.needsUpdate = true;
    },
  };
}

/* ------------------------------------------------------------------ the statue */

/** A lung, built round its own middle: rounded, narrowing to a point at the top, flat on the side towards the heart and
 * hollowed underneath where it sits on the diaphragm. The left one has a notch for the heart. */
function lungGeometry(left: boolean) {
  const geo = new THREE.SphereGeometry(1, 48, 36);
  const pos = geo.attributes.position;
  const inner = left ? -1 : 1;
  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i);
    let y = pos.getY(i);
    let z = pos.getZ(i);
    if (y > 0) {
      const k = 1 - 0.5 * y * y;
      x *= k;
      z *= k;
    } else y += 0.4 * -y * Math.max(0, 1 - (x * x + z * z) * 1.6);
    if (x * inner > 0) x *= 0.5;
    if (left && z > 0.15 && y < 0.25 && x < 0) x *= 0.3;
    pos.setXYZ(i, x * LUNG_SIZE[0], y * LUNG_SIZE[1], z * LUNG_SIZE[2]);
  }
  geo.computeVertexNormals();
  return geo;
}

/**
 * The airways inside one lung: an upside-down tree that splits in two again and again, each branch thinner and
 * shorter than the last, staying inside the lung. Returns the branches and the tiny bunches of air sacs at the tips.
 */
function airTree(
  start: THREE.Vector3,
  dir: THREE.Vector3,
  centre: V3,
  seed: number,
) {
  const r = rng(seed);
  const branches: THREE.BufferGeometry[] = [];
  const tips: THREE.BufferGeometry[] = [];
  const inside = (p: THREE.Vector3) =>
    ((p.x - centre[0]) / LUNG_SIZE[0]) ** 2 +
      ((p.y - centre[1]) / LUNG_SIZE[1]) ** 2 +
      ((p.z - centre[2]) / LUNG_SIZE[2]) ** 2 <
    0.78;
  const grow = (
    from: THREE.Vector3,
    d: THREE.Vector3,
    len: number,
    rad: number,
    depth: number,
  ) => {
    let to = from.clone().addScaledVector(d, len);
    for (let i = 0; i < 4 && !inside(to); i++)
      to = from.clone().addScaledVector(d, (len *= 0.7));
    const mid = from
      .clone()
      .lerp(to, 0.5)
      .add(vec((r() - 0.5) * 0.01, 0, (r() - 0.5) * 0.01));
    branches.push(taperTube(path([from, mid, to]), rad, rad * 0.8, 6, 6));
    if (depth === 0) {
      for (let k = 0; k < 3; k++) {
        const b = new THREE.SphereGeometry(0.014 + r() * 0.006, 8, 6);
        b.translate(
          to.x + (r() - 0.5) * 0.03,
          to.y + (r() - 0.5) * 0.03,
          to.z + (r() - 0.5) * 0.03,
        );
        tips.push(b);
      }
      return;
    }
    for (const s of [-1, 1]) {
      // each branch turns away from its twin, a little downwards and outwards
      const axis = new THREE.Vector3(r() - 0.5, r() - 0.5, r() - 0.5)
        .cross(d)
        .normalize();
      const nd = d
        .clone()
        .applyAxisAngle(axis, s * (0.45 + r() * 0.3))
        .add(vec(0, -0.15, 0))
        .normalize();
      grow(to, nd, len * 0.74, rad * 0.7, depth - 1);
    }
  };
  grow(start, dir.clone().normalize(), 0.16, 0.028, 4);
  return { branches, tips };
}

/** A small heart for the statue: two round lobes on top and a point underneath. */
function heartShape(r: number) {
  const parts = [
    ball(r * 0.62, 20, 14).translate(-r * 0.38, r * 0.2, 0),
    ball(r * 0.62, 20, 14).translate(r * 0.38, r * 0.2, 0),
    new THREE.ConeGeometry(r * 0.95, r * 1.3, 20)
      .rotateZ(Math.PI)
      .translate(0, -r * 0.45, 0),
  ];
  const geo = mergeGeometries(parts.map((g) => g.toNonIndexed()));
  geo.computeVertexNormals();
  return geo;
}

/** The blood vessels drawn in the statue: loops out from the heart and back. */
type Loop = { curve: THREE.CatmullRomCurve3; flow: Flow };

function statuePart(): Part {
  const group = new THREE.Group();
  group.position.set(...STATUE);
  // everything that answers a tap on the statue
  const body = new THREE.Group();
  group.add(body);

  // the plinth
  const stone = std("#ffffff", { map: stoneTexture(), roughness: 0.75 });
  mesh(box(2.1, PLINTH_H, 1.5, 0.06), stone, group, 0, PLINTH_H / 2, 0.05);
  mesh(box(2.2, 0.06, 1.6, 0.03), stone, group, 0, PLINTH_H - 0.03, 0.05);

  // the skin: frosted glass, so everything inside shows
  const skin = ghost("#ffcdb6", "#fff4ee");
  const skinMeshes: THREE.Mesh[] = [];
  const addSkin = (m: THREE.Mesh) => {
    m.renderOrder = 4;
    skinMeshes.push(m);
    return m;
  };
  const torsoGeo = new THREE.LatheGeometry(
    [
      [0.5, 1.6],
      [0.53, 1.85],
      [0.5, 2.1],
      [0.54, 2.4],
      [0.59, 2.75],
      [0.61, 2.98],
      [0.58, 3.1],
      [0.45, 3.22],
      [0.26, 3.31],
      [0.17, 3.38],
    ].map(([r, y]) => new THREE.Vector2(r, y)),
    48,
  );
  torsoGeo.scale(1, 1, 0.64);
  addSkin(mesh(torsoGeo, skin, body));
  addSkin(
    mesh(
      new THREE.CylinderGeometry(0.17, 0.18, 0.32, 24, 1, true),
      skin,
      body,
      0,
      3.47,
      0,
    ),
  );
  addSkin(mesh(ball(HEAD_R, 40, 28), skin, body, ...HEAD));
  for (const s of [-1, 1]) {
    addSkin(
      mesh(ball(0.1, 16, 12), skin, body, s * 0.52, HEAD[1] - 0.03, -0.02),
    ).scale.z = 0.6;
    // arms hang a little out from the sides
    const hand = s > 0 ? HAND_L : HAND_R;
    const elbow: V3 = [s * 0.83, 2.45, 0.02];
    addSkin(limb([s * 0.6, 3.04, 0], elbow, 0.12, skin, body));
    addSkin(limb(elbow, [hand[0], hand[1] + 0.08, hand[2]], 0.105, skin, body));
    addSkin(mesh(ball(0.12, 20, 14), skin, body, ...hand));
    // legs
    const foot = s > 0 ? FOOT_L : FOOT_R;
    addSkin(
      limb(
        [s * 0.27, 1.62, 0],
        [foot[0], foot[1] + 0.12, 0.02],
        0.165,
        skin,
        body,
      ),
    );
  }
  // the nose: a little bump with two dark nostrils underneath
  const nose = addSkin(
    mesh(
      ball(0.085, 20, 14),
      skin,
      body,
      0,
      NOSTRIL[1] + 0.05,
      NOSTRIL[2] + 0.03,
    ),
  );
  nose.scale.set(1, 0.85, 1);

  // what isn't see-through: hair, eyes, a smile, sports shorts and trainers
  const hairMat = std("#2b1d16", { roughness: 0.55 });
  const hair = mesh(
    new THREE.SphereGeometry(HEAD_R * 1.06, 40, 20, 0, Math.PI * 2, 0, 1.5),
    hairMat,
    body,
    ...HEAD,
  );
  hair.rotation.x = -0.5;
  const ink = std("#26160f", { roughness: 0.3 });
  const white = std("#ffffff", { roughness: 0.3 });
  const cheekMat = std("#ff9aa8", { roughness: 0.6 });
  for (const s of [-1, 1]) {
    const eye = mesh(
      ball(0.06, 16, 12),
      ink,
      body,
      s * 0.17,
      HEAD[1] + 0.07,
      0.47,
    );
    eye.scale.set(0.85, 1.1, 0.45);
    mesh(ball(0.016, 8, 6), white, body, s * 0.155, HEAD[1] + 0.1, 0.5);
    mesh(
      ball(0.06, 12, 8),
      cheekMat,
      body,
      s * 0.3,
      HEAD[1] - 0.08,
      0.41,
    ).scale.set(1, 0.6, 0.3);
    mesh(
      ball(0.019, 8, 6),
      ink,
      body,
      s * 0.03,
      NOSTRIL[1] - 0.005,
      NOSTRIL[2] + 0.07,
    );
  }
  const smile = mesh(
    new THREE.TorusGeometry(0.085, 0.014, 8, 20, Math.PI),
    ink,
    body,
    0,
    HEAD[1] - 0.17,
    0.47,
  );
  smile.rotation.z = Math.PI;
  smile.rotation.x = -0.25;
  const shortsGeo = new THREE.LatheGeometry(
    [
      [0.5, 1.5],
      [0.53, 1.65],
      [0.54, 1.8],
      [0.52, 1.94],
    ].map(([r, y]) => new THREE.Vector2(r, y)),
    40,
  );
  shortsGeo.scale(1.02, 1, 0.68);
  const shorts = std("#2a4f9a", { roughness: 0.7 });
  mesh(shortsGeo, shorts, body);
  const shoeMat = std("#f6f6f4", { roughness: 0.5 });
  const stripe = std("#e0394a", { roughness: 0.5 });
  for (const foot of [FOOT_L, FOOT_R]) {
    mesh(
      box(0.3, 0.17, 0.46, 0.06),
      shoeMat,
      body,
      foot[0],
      PLINTH_H + 0.085,
      foot[2] + 0.02,
    );
    mesh(
      box(0.31, 0.05, 0.3, 0.02),
      stripe,
      body,
      foot[0],
      PLINTH_H + 0.11,
      foot[2] + 0.02,
    );
  }

  /* ---- the airway: nose, throat, windpipe ---- */
  const airway = std("#ee8796", { roughness: 0.45 });
  const cartilage = std("#f1e4d0", { roughness: 0.55 });
  const noseWay = path([
    vec(0, NOSTRIL[1] - 0.01, NOSTRIL[2] + 0.06),
    vec(0, NOSTRIL[1] + 0.04, 0.34),
    vec(0, NOSTRIL[1] + 0.02, 0.15),
    vec(0, 3.66, 0.05),
    vec(0, 3.52, 0.04),
    vec(...THROAT),
  ]);
  tube(noseWay, 0.045, airway, body, 40, 12);
  const pipe = path([vec(...THROAT), vec(...SPLIT)]);
  tube(pipe, 0.048, cartilage, body, 8, 14);
  for (let y = THROAT[1] - 0.02; y > SPLIT[1] + 0.04; y -= 0.048) {
    // C-shaped rings of cartilage, open at the back
    const ring = mesh(
      new THREE.TorusGeometry(0.054, 0.012, 6, 22, Math.PI * 1.55),
      cartilage,
      body,
      0,
      y,
      0.03,
    );
    ring.rotation.x = Math.PI / 2;
    ring.rotation.z = Math.PI / 2 + Math.PI * 0.225;
  }

  /* ---- the chest: lungs with their airways, the heart, the diaphragm and the ribs ---- */
  const chest = new THREE.Group();
  chest.position.set(...SPLIT);
  body.add(chest);
  const local = (p: V3) =>
    vec(p[0] - SPLIT[0], p[1] - SPLIT[1], p[2] - SPLIT[2]);

  const treeGeos: THREE.BufferGeometry[] = [];
  const tipGeos: THREE.BufferGeometry[] = [];
  const bronchusEnds: THREE.Vector3[] = [];
  for (const [lung, s] of [
    [LUNG_R, -1],
    [LUNG_L, 1],
  ] as const) {
    // the main airway into each lung, then its tree
    const end = local([s * 0.18, SPLIT[1] - 0.12, 0.0]);
    bronchusEnds.push(end);
    treeGeos.push(
      taperTube(
        path([vec(0, 0, 0), local([s * 0.08, SPLIT[1] - 0.04, 0.01]), end]),
        0.04,
        0.032,
        10,
        8,
      ),
    );
    const lc: V3 = [lung[0] - SPLIT[0], lung[1] - SPLIT[1], lung[2] - SPLIT[2]];
    for (const [dx, dy, seed] of [
      [s * 0.6, -0.8, s > 0 ? 3 : 7],
      [s * 0.4, 0.5, s > 0 ? 11 : 13],
      [s * 0.9, -0.2, s > 0 ? 17 : 19],
    ] as const) {
      const t = airTree(end, vec(dx, dy, (seed % 3) * 0.15 - 0.15), lc, seed);
      treeGeos.push(...t.branches);
      tipGeos.push(...t.tips);
    }
  }
  const tree = mesh(mergeGeometries(treeGeos), cartilage, chest);
  const tips = mesh(
    mergeGeometries(tipGeos),
    std("#f58a9b", { roughness: 0.5 }),
    chest,
  );
  tree.renderOrder = 1;
  tips.renderOrder = 1;

  const lungMat = new THREE.MeshStandardMaterial({
    map: lungTexture(),
    roughness: 0.78,
    transparent: true,
    opacity: 0.92,
  });
  const lungs = [LUNG_R, LUNG_L].map((p, i) => {
    const g = new THREE.Group();
    g.position.copy(local(p));
    chest.add(g);
    const m = mesh(lungGeometry(i === 1), lungMat, g);
    m.renderOrder = 2;
    return g;
  });

  const heartMat = new THREE.MeshStandardMaterial({
    map: muscleTexture("#c93444"),
    roughness: 0.45,
  });
  const heart = mesh(heartShape(HEART_IN_R), heartMat, body, ...HEART_IN);
  heart.rotation.z = 0.45;
  heart.rotation.x = 0.2;

  const diaphragm = mesh(
    new THREE.SphereGeometry(1, 40, 14, 0, Math.PI * 2, 0, Math.PI / 2.4),
    std("#ffffff", {
      map: diaphragmTexture(),
      side: THREE.DoubleSide,
      roughness: 0.6,
    }),
    body,
    0,
    DIAPHRAGM_Y - 0.3,
    0,
  );
  diaphragm.scale.set(0.57, 0.3, 0.37);

  // the ribs: a spine at the back, eight pairs of curved ribs and the breastbone at the front
  const ribs = new THREE.Group();
  ribs.position.set(0, 2.7, 0);
  body.add(ribs);
  const boneMat = std("#f4eddd", {
    roughness: 0.5,
    transparent: true,
    opacity: 0,
  });
  const ribGeos: THREE.BufferGeometry[] = [];
  for (let i = 0; i < 8; i++) {
    const y = 3.06 - i * 0.1 - 2.7;
    const rx = 0.42 + Math.sin((i / 7) * Math.PI * 0.85) * 0.14;
    const rz = rx * 0.6;
    for (const s of [-1, 1]) {
      const pts: THREE.Vector3[] = [];
      for (let k = 0; k <= 10; k++) {
        const phi = (k / 10) * Math.PI * 0.86;
        pts.push(
          vec(
            s * rx * Math.sin(phi),
            y - 0.14 * (phi / Math.PI),
            -rz * Math.cos(phi),
          ),
        );
      }
      ribGeos.push(new THREE.TubeGeometry(path(pts), 20, 0.017, 6));
    }
  }
  for (let y = 1.95; y < 3.35; y += 0.075)
    ribGeos.push(box(0.07, 0.055, 0.07, 0.015).translate(0, y - 2.7, -0.32));
  ribGeos.push(box(0.08, 0.6, 0.03, 0.015).translate(0, 2.72 - 2.7, 0.33));
  const ribMesh = mesh(
    mergeGeometries(ribGeos.map((g) => (g.index ? g.toNonIndexed() : g))),
    boneMat,
    ribs,
  );
  ribMesh.renderOrder = 3;

  // arrows for the muscles that do the breathing: down for the diaphragm, out for the ribs
  const arrowMat = new THREE.MeshBasicMaterial({
    color: "#ffc93c",
    transparent: true,
    opacity: 0,
    depthTest: false,
  });
  const downArrow = arrow(0.32, 0.03, arrowMat);
  downArrow.position.set(0, DIAPHRAGM_Y - 0.02, 0.44);
  body.add(downArrow);
  const sideArrows = [-1, 1].map((s) => {
    const a = arrow(0.24, 0.026, arrowMat);
    a.position.set(s * 0.66, 2.72, 0.18);
    body.add(a);
    return a;
  });
  for (const a of [downArrow, ...sideArrows])
    a.traverse((o) => ((o as THREE.Mesh).renderOrder = 6));

  /* ---- air flowing in and out ---- */
  const airMat = new THREE.MeshBasicMaterial({
    color: "#bfe9ff",
    transparent: true,
    opacity: 0,
  });
  const airGeo = ball(0.017, 8, 6);
  const airFlows = [-1, 1].map((s, i) => {
    const curve = path([
      vec(0, NOSTRIL[1] - 0.03, NOSTRIL[2] + 0.09),
      vec(0, NOSTRIL[1] + 0.04, 0.34),
      vec(0, NOSTRIL[1] + 0.02, 0.15),
      vec(0, 3.66, 0.05),
      vec(0, 3.5, 0.04),
      vec(...THROAT),
      vec(...SPLIT),
      bronchusEnds[i].clone().add(vec(...SPLIT)),
      vec(s * 0.27, 2.68, 0.03),
      vec(s * 0.3, 2.52, 0.02),
    ]);
    const f = new Flow(curve, airGeo, airMat, 34, body, null, 1, 0, 1, i * 3);
    f.mesh.renderOrder = 5;
    return f;
  });

  /* ---- the blood vessels: a small loop to each lung and back, and big loops out to the head, arms and legs ---- */
  const vesselMat = (opacity: number) =>
    new THREE.MeshStandardMaterial({
      vertexColors: true,
      roughness: 0.4,
      transparent: true,
      opacity,
    });
  const lungVessels = vesselMat(0);
  const bodyVessels = vesselMat(0);
  const lungCells = std("#ffffff", {
    roughness: 0.4,
    transparent: true,
    opacity: 0,
  });
  const bodyCells = std("#ffffff", {
    roughness: 0.4,
    transparent: true,
    opacity: 0,
  });
  const cellGeo = discGeometry(0.03, 12);
  const RIGHT_HEART = vec(
    HEART_IN[0] - 0.07,
    HEART_IN[1] + 0.06,
    HEART_IN[2] + 0.05,
  );
  const LEFT_HEART = vec(
    HEART_IN[0] + 0.06,
    HEART_IN[1] + 0.04,
    HEART_IN[2] - 0.02,
  );
  const lungStops: [number, string][] = [
    [0, BLUE],
    [0.44, BLUE],
    [0.56, RED],
    [1, RED],
  ];
  const bodyStops: [number, string][] = [
    [0, RED],
    [0.45, RED],
    [0.55, BLUE],
    [1, BLUE],
  ];
  const vesselGroup = new THREE.Group();
  body.add(vesselGroup);
  const loop = (
    pts: THREE.Vector3[],
    mat: THREE.Material,
    stops: [number, string][],
    r: number,
    count: number,
    seed: number,
  ): Loop => {
    const curve = path(pts);
    const m = mesh(shadedTube(curve, r, stops, 120, 8), mat, vesselGroup);
    m.renderOrder = 3;
    const cells = mat === lungVessels ? lungCells : bodyCells;
    const flow = new Flow(
      curve,
      cellGeo,
      cells,
      count,
      vesselGroup,
      stops,
      1,
      0,
      1,
      seed,
    );
    flow.mesh.renderOrder = 3;
    return { curve, flow };
  };
  const lungLoops = [-1, 1].map((s, i) =>
    loop(
      [
        RIGHT_HEART,
        vec(-0.02, 2.66, 0.2),
        vec(s * 0.12, 2.78, 0.16),
        vec(s * 0.26, 2.76, 0.12),
        vec(s * 0.34, 2.62, 0.08),
        vec(s * 0.24, 2.5, 0.12),
        vec(s * 0.1, 2.56, 0.13),
        LEFT_HEART,
      ],
      lungVessels,
      lungStops,
      0.022,
      14,
      i,
    ),
  );
  const ARCH = vec(0.05, 2.86, 0.02);
  const bodyLoops = [
    // the head
    loop(
      [
        LEFT_HEART,
        ARCH,
        vec(0.07, 3.4, 0.08),
        vec(0.13, 3.92, 0.14),
        vec(0, 4.18, 0.12),
        vec(-0.13, 3.92, 0.1),
        vec(-0.07, 3.4, 0.0),
        vec(-0.07, 2.8, 0.06),
        RIGHT_HEART,
      ],
      bodyVessels,
      bodyStops,
      0.02,
      18,
      5,
    ),
    // the arms
    ...[-1, 1].map((s, i) => {
      const hand = s > 0 ? HAND_L : HAND_R;
      return loop(
        [
          LEFT_HEART,
          ARCH,
          vec(s * 0.55, 3.0, 0.07),
          vec(s * 0.81, 2.45, 0.08),
          vec(hand[0], hand[1] + 0.02, hand[2] + 0.06),
          vec(hand[0] + s * 0.03, hand[1] - 0.07, hand[2]),
          vec(hand[0] - s * 0.03, hand[1] + 0.02, hand[2] - 0.05),
          vec(s * 0.79, 2.45, -0.03),
          vec(s * 0.52, 2.98, -0.04),
          vec(-0.06, 2.8, 0.02),
          RIGHT_HEART,
        ],
        bodyVessels,
        bodyStops,
        0.02,
        22,
        7 + i,
      );
    }),
    // the legs
    ...[-1, 1].map((s, i) => {
      const foot = s > 0 ? FOOT_L : FOOT_R;
      return loop(
        [
          LEFT_HEART,
          ARCH,
          vec(0.04, 2.3, -0.12),
          vec(s * 0.22, 1.72, -0.05),
          vec(s * 0.27, 1.1, 0.03),
          vec(foot[0], foot[1] + 0.08, foot[2]),
          vec(foot[0] + s * 0.04, foot[1], foot[2] - 0.05),
          vec(s * 0.31, 1.1, -0.07),
          vec(s * 0.26, 1.72, -0.12),
          vec(-0.05, 2.3, -0.09),
          RIGHT_HEART,
        ],
        bodyVessels,
        bodyStops,
        0.02,
        26,
        11 + i,
      );
    }),
  ];

  const arm = bodyLoops[2];
  pickable(body, "statue");
  for (const m of skinMeshes) m.userData.noShadow = true;

  let rideU = 0;
  return {
    group,
    update: ({ dt, still }) => {
      const key = live.key;
      const inhale = rhythm.inhale;

      // the chest fills: the lungs swell and grow down, the diaphragm flattens and the ribs lift and spread
      for (const [i, g] of lungs.entries()) {
        g.scale.set(1 + 0.07 * inhale, 1 + 0.1 * inhale, 1 + 0.06 * inhale);
        g.position.y = (i ? LUNG_L : LUNG_R)[1] - SPLIT[1] - 0.035 * inhale;
      }
      tree.scale.setScalar(1 + 0.05 * inhale);
      tips.scale.copy(tree.scale);
      diaphragm.scale.y = 0.3 * (1 - 0.5 * inhale);
      diaphragm.position.y = DIAPHRAGM_Y - 0.3 - 0.05 * inhale;
      ribs.scale.set(1 + 0.04 * inhale, 1, 1 + 0.05 * inhale);
      ribs.position.y = 2.7 + 0.02 * inhale;
      ribs.rotation.x = -0.04 * inhale;

      // the lungs fade to show the airways inside
      lungMat.opacity = 0.92 - 0.62 * key.tree;
      lungMat.depthWrite = key.tree < 0.1;
      boneMat.opacity = 0.85 * key.ribs;
      ribMesh.visible = key.ribs > 0.01;

      // arrows show which way the muscles are moving right now
      const moving = rhythm.way;
      arrowMat.opacity = key.arrows * Math.abs(moving) * 0.95;
      const showArrows = arrowMat.opacity > 0.01;
      downArrow.visible = showArrows;
      pointAlong(downArrow, tmp.a.set(0, moving >= 0 ? -1 : 1, 0));
      downArrow.position.y = DIAPHRAGM_Y + (moving >= 0 ? 0.06 : -0.26);
      for (const [i, a] of sideArrows.entries()) {
        const s = i ? 1 : -1;
        a.visible = showArrows;
        pointAlong(a, tmp.a.set(moving >= 0 ? s : -s, 0.15, 0));
        a.position.x = s * (moving >= 0 ? 0.64 : 0.88);
      }

      // air rushes in and out in step with the chest, pale blue going in and a little greyer coming out
      airMat.opacity = key.air * 0.9;
      airMat.color.set(rhythm.way < 0 ? "#d5c9ef" : "#bfe9ff");
      for (const f of airFlows) {
        f.mesh.visible = key.air > 0.01;
        if (f.mesh.visible) f.move(rhythm.dInhale * 0.85);
      }

      // the heart beats
      const beat = 1 + 0.1 * rhythm.squeeze;
      heart.scale.set(beat, beat, beat);

      // the blood vessels, picking out the loop the story is about
      const v = key.vessels;
      lungVessels.opacity =
        v * (0.3 + 0.7 * Math.max(key.lungLoop, 1 - key.bodyLoop));
      bodyVessels.opacity = v * (0.22 + 0.78 * key.bodyLoop);
      // the cells in a faded loop all but vanish, so the loop the story is about stands out
      lungCells.opacity =
        lungVessels.opacity > 0.5
          ? lungVessels.opacity
          : lungVessels.opacity * 0.3;
      bodyCells.opacity =
        bodyVessels.opacity > 0.5
          ? bodyVessels.opacity
          : bodyVessels.opacity * 0.3;
      vesselGroup.visible = v > 0.01;
      if (vesselGroup.visible) {
        const speed =
          ((dt * key.bpm) / 60) * 0.09 * (0.5 + rhythm.squeeze) * still;
        for (const l of lungLoops) l.flow.move(speed * 1.6);
        for (const l of bodyLoops) l.flow.move(speed);
      }

      // in the loops, Rosy rides round: filling up with oxygen at the lungs, handing it out in the arm
      const name = storyName();
      if (name === "lungLoop" || name === "bodyLoop") {
        const loopNow = name === "lungLoop" ? lungLoops[1] : arm;
        rideU = still
          ? (rideU + dt * (name === "lungLoop" ? 0.12 : 0.07)) % 1
          : 0.6;
        cell.goal = loopNow.curve
          .getPointAt(rideU, tmp.b)
          .clone()
          .add(tmp.c.set(0, 0, 0.05));
        const filled = smooth(clamp01((rideU - 0.4) / 0.2));
        cell.o2 =
          name === "lungLoop" ? 0.08 + 0.92 * filled : 1 - 0.88 * filled;
      } else rideU = 0;

      // a tap: the statue takes a big breath
      const tap = wobble("statue");
      body.rotation.z = tap * 0.02;

      // label points
      at("nose", [0, NOSTRIL[1], NOSTRIL[2] + 0.1], [0.12, 0.02, 0]);
      at("airIn", [0, 3.55, 0.05], [-0.22, 0.05, 0.1]);
      at("airOut", [0, 3.55, 0.05], [-0.22, 0.05, 0.1]);
      at("windpipe", [0, (THROAT[1] + SPLIT[1]) / 2, 0.06], [0.08, 0, 0]);
      at("bronchi", [-0.2, 2.85, 0.12], [0, 0, 0]);
      at("lungs", LUNG_R, [-0.2, 0.18, 0.1]);
      at("diaphragm", [0.3, DIAPHRAGM_Y - 0.08, 0.22], [0, 0, 0]);
      at("ribs", [-0.5, 2.98, 0.2], [0, 0, 0]);
      at("heart", HEART_IN, [0.08, -0.02, 0.1]);
      at("artery", arm.curve.getPointAt(0.3, tmp.a), [0.06, 0, 0.04]);
      at("vein", bodyLoops[3].curve.getPointAt(0.72, tmp.a), [-0.06, 0, 0.04]);
    },
  };
}

/* ------------------------------------------------------------------ the stands */

/** A round white stand with a coloured band, for a model to sit on. */
function stand(parent: THREE.Object3D, band: THREE.ColorRepresentation) {
  const stone = std("#ffffff", { map: stoneTexture(), roughness: 0.7 });
  mesh(
    new THREE.CylinderGeometry(0.46, 0.52, STAND_H, 36),
    stone,
    parent,
    0,
    STAND_H / 2,
    0,
  );
  mesh(
    new THREE.CylinderGeometry(0.53, 0.53, 0.08, 36),
    std(band, { roughness: 0.5 }),
    parent,
    0,
    STAND_H - 0.12,
    0,
  );
  mesh(
    new THREE.CylinderGeometry(0.5, 0.5, 0.04, 36),
    stone,
    parent,
    0,
    STAND_H + 0.02,
    0,
  );
}

/* ------------------------------------------------------------------ the air sacs */

function sacPart(): Part {
  const group = new THREE.Group();
  group.position.set(SAC[0], 0, SAC[2]);
  stand(group, "#3a8fd6");
  const m = new THREE.Group();
  m.position.y = SAC[1];
  group.add(m);

  const cartilage = std("#f1e4d0", { roughness: 0.55 });
  const TOP = vec(0, 0.74, -0.05);
  const FORK = vec(0, 0.3, 0);
  const C1 = vec(-0.4, 0.02, -0.02);
  const C2 = vec(0.08, -0.12, 0.08);
  const C3 = vec(0.42, 0.06, -0.06);
  m.add(
    new THREE.Mesh(
      taperTube(path([TOP, vec(0.02, 0.5, -0.02), FORK]), 0.075, 0.06, 12, 14),
      cartilage,
    ),
  );
  for (const c of [C1, C2, C3])
    m.add(
      new THREE.Mesh(
        taperTube(
          path([
            FORK,
            FORK.clone()
              .lerp(c, 0.5)
              .add(vec(0, 0.04, 0)),
            c,
          ]),
          0.055,
          0.042,
          12,
          12,
        ),
        cartilage,
      ),
    );

  // bunches of air sacs, like grapes; the big one in front is see-through, to watch the gases cross
  const sacMat = std("#ffc9d2", {
    roughness: 0.35,
    emissive: "#ff8ea2",
    emissiveIntensity: 0.12,
  });
  const r = rng(77);
  const grapes: THREE.BufferGeometry[] = [];
  const bunch = (c: THREE.Vector3, n: number, spread: number) => {
    for (let i = 0; i < n; i++) {
      const y = 1 - (i / (n - 1)) * 1.6;
      const a = i * Math.PI * (3 - Math.sqrt(5));
      const rad = Math.sqrt(Math.max(0, 1 - y * y));
      const g = ball(0.095 + r() * 0.035, 18, 12);
      g.translate(
        c.x + Math.cos(a) * rad * spread,
        c.y + y * spread * 0.8 - 0.05,
        c.z + Math.sin(a) * rad * spread,
      );
      grapes.push(g);
    }
  };
  bunch(C1, 11, 0.15);
  bunch(C3, 11, 0.15);
  bunch(C2.clone().add(vec(0, 0.02, -0.12)), 7, 0.13);
  mesh(mergeGeometries(grapes), sacMat, m);
  const HERO = C2.clone().add(vec(0, -0.13, 0.14));
  const heroMat = new THREE.MeshStandardMaterial({
    color: "#ffd5dc",
    roughness: 0.2,
    transparent: true,
    opacity: 0.42,
    depthWrite: false,
    emissive: "#ff9fb0",
    emissiveIntensity: 0.15,
  });
  const hero = mesh(ball(0.2, 32, 24), heroMat, m, HERO.x, HERO.y, HERO.z);
  hero.renderOrder = 3;

  // capillaries: the one across the big sac, arriving blue and leaving red, and more wrapped round the bunches
  const capStops: [number, string][] = [
    [0, BLUE],
    [0.4, BLUE],
    [0.6, RED],
    [1, RED],
  ];
  const capMat = new THREE.MeshStandardMaterial({
    vertexColors: true,
    roughness: 0.4,
  });
  const cap = path([
    vec(-0.66, -0.52, 0.16),
    vec(-0.32, -0.42, 0.33),
    vec(HERO.x - 0.08, HERO.y - 0.1, HERO.z + 0.19),
    vec(HERO.x + 0.12, HERO.y - 0.12, HERO.z + 0.18),
    vec(0.44, -0.42, 0.32),
    vec(0.72, -0.56, 0.12),
  ]);
  mesh(shadedTube(cap, 0.03, capStops, 96, 10), capMat, m);
  const wraps = [C1, C3].map((c, i) => {
    const pts: THREE.Vector3[] = [];
    for (let k = 0; k <= 12; k++) {
      const a = (k / 12) * Math.PI * 2.2 + i;
      pts.push(
        vec(
          c.x + Math.cos(a) * 0.2,
          c.y - 0.05 + Math.sin(a * 2) * 0.06,
          c.z + Math.sin(a) * 0.2,
        ),
      );
    }
    const curve = path(pts);
    mesh(shadedTube(curve, 0.02, capStops, 80, 8), capMat, m);
    return curve;
  });

  // red blood cells passing through
  const cellMat = std("#ffffff", { roughness: 0.4 });
  const capCells = new Flow(
    cap,
    discGeometry(0.038, 14),
    cellMat,
    9,
    m,
    capStops,
    1,
    0,
    1,
    2,
  );
  const wrapCells = wraps.map(
    (w, i) =>
      new Flow(
        w,
        discGeometry(0.026, 12),
        cellMat,
        6,
        m,
        capStops,
        1,
        0,
        1,
        4 + i,
      ),
  );

  // the gases: oxygen from the sac into the blood, carbon dioxide from the blood into the sac and away up the airway
  const O2 = 12;
  const CO2 = 9;
  const o2Mat = new THREE.MeshStandardMaterial({
    color: "#7fdcff",
    emissive: "#2fb6ff",
    emissiveIntensity: 0.9,
    roughness: 0.2,
  });
  const co2Mat = new THREE.MeshStandardMaterial({
    color: "#b9a6dc",
    emissive: "#6f58a8",
    emissiveIntensity: 0.4,
    roughness: 0.3,
  });
  const o2 = new THREE.InstancedMesh(ball(0.022, 10, 8), o2Mat, O2);
  const co2 = new THREE.InstancedMesh(ball(0.025, 10, 8), co2Mat, CO2);
  for (const g of [o2, co2]) {
    g.frustumCulled = false;
    g.renderOrder = 4;
    m.add(g);
  }
  const inSac = Array.from({ length: Math.max(O2, CO2) }, () => {
    const d = vec(r() - 0.5, r() - 0.5, r() - 0.5)
      .normalize()
      .multiplyScalar(0.06 + r() * 0.08);
    return HERO.clone().add(d);
  });
  const exhaust = path([HERO.clone(), C2.clone(), FORK.clone(), TOP.clone()]);
  const mtx = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const sc = new THREE.Vector3();
  const p = new THREE.Vector3();
  const place = (
    g: THREE.InstancedMesh,
    i: number,
    pos: THREE.Vector3,
    s: number,
  ) => {
    mtx.compose(pos, q, sc.setScalar(Math.max(s, 0.0001)));
    g.setMatrixAt(i, mtx);
  };
  let clock = 0;
  pickable(m, "sacs");

  return {
    group,
    update: ({ dt, still }) => {
      const key = live.key;
      const flowRate = ((dt * key.bpm) / 60) * 0.12 * still;
      capCells.move(flowRate);
      for (const w of wrapCells) w.move(flowRate * 1.3);
      clock += dt * still;
      const show = key.swap;
      o2.visible = co2.visible = show > 0.01;
      if (o2.visible) {
        for (let i = 0; i < O2; i++) {
          const f = (clock / 4.2 + i / O2) % 1;
          if (f < 0.55)
            p.copy(inSac[i]).lerp(
              cap.getPointAt(0.48 + (i % 3) * 0.03, tmp.a),
              smooth(f / 0.55),
            );
          else
            cap.getPointAt(
              Math.min(1, 0.48 + (i % 3) * 0.03 + ((f - 0.55) / 0.45) * 0.5),
              p,
            );
          const fade = Math.min(1, f * 8, (1 - f) * 8);
          place(o2, i, p, show * fade);
        }
        for (let i = 0; i < CO2; i++) {
          const f = (clock / 4.8 + i / CO2 + 0.37) % 1;
          if (f < 0.3) {
            // arriving in the blue blood
            cap.getPointAt(0.22 + (f / 0.3) * 0.24, p);
          } else if (f < 0.55) {
            // across the wall into the sac
            cap.getPointAt(0.46, tmp.a);
            p.copy(tmp.a).lerp(inSac[i], smooth((f - 0.3) / 0.25));
          } else {
            // and away up the airway
            const u = (f - 0.55) / 0.45;
            exhaust.getPointAt(u, tmp.b);
            p.copy(inSac[i]).lerp(tmp.b, smooth(Math.min(1, u * 3)));
          }
          const fade = Math.min(1, f * 8, (1 - f) * 8);
          place(co2, i, p, show * fade);
        }
        o2.instanceMatrix.needsUpdate = true;
        co2.instanceMatrix.needsUpdate = true;
      }
      // the sacs puff up a little with every breath
      const puff = 1 + 0.035 * rhythm.inhale + wobble("sacs") * 0.04;
      m.scale.setScalar(puff);

      at(
        "sacs",
        [SAC[0] + C1.x, SAC[1] + C1.y + 0.2, SAC[2] + C1.z + 0.08],
        [0, 0, 0],
      );
      at(
        "capillary",
        m.localToWorld(cap.getPointAt(0.8, tmp.a)),
        [0.02, -0.07, 0.04],
      );
      at(
        "oxygen",
        m.localToWorld(tmp.a.copy(HERO).add(vec(-0.12, 0.08, 0.16))),
        [0, 0, 0],
      );
      at(
        "co2",
        m.localToWorld(tmp.a.copy(FORK).lerp(C2, 0.4)),
        [0.1, 0.02, 0.08],
      );
    },
  };
}

/* ------------------------------------------------------------------ the heart */

/** The heart's outline seen from the front, about a metre tall, its point down and to the right. */
function heartOutline() {
  const s = new THREE.Shape();
  s.moveTo(-0.38, 0.46);
  s.bezierCurveTo(-0.2, 0.56, 0.2, 0.56, 0.36, 0.46);
  s.bezierCurveTo(0.52, 0.38, 0.58, 0.12, 0.5, -0.08);
  s.bezierCurveTo(0.42, -0.32, 0.3, -0.54, 0.16, -0.66);
  s.bezierCurveTo(0.08, -0.72, 0.0, -0.68, -0.06, -0.62);
  s.bezierCurveTo(-0.28, -0.44, -0.52, -0.22, -0.56, 0.02);
  s.bezierCurveTo(-0.6, 0.24, -0.54, 0.4, -0.38, 0.46);
  return s;
}

/** The four rooms: [middle x, middle y, half width, half height, tilt]. The right side of the heart is on the left. */
const ROOMS = {
  ra: [-0.3, 0.23, 0.17, 0.15, 0],
  la: [0.3, 0.25, 0.13, 0.12, 0],
  rv: [-0.24, -0.18, 0.19, 0.21, 0.5],
  lv: [0.15, -0.24, 0.11, 0.25, -0.35],
} as const;

function roomPath(k: keyof typeof ROOMS, shrink = 0) {
  const [x, y, rx, ry, tilt] = ROOMS[k];
  const p = new THREE.Path();
  p.absellipse(x, y, rx - shrink, ry - shrink, 0, Math.PI * 2, false, tilt);
  return p;
}

function heartPart(): Part {
  const group = new THREE.Group();
  group.position.set(HEART[0], 0, HEART[2]);
  stand(group, "#e0394a");
  const m = new THREE.Group();
  m.position.y = HEART[1];
  group.add(m);

  const outer = new THREE.MeshStandardMaterial({
    map: muscleTexture("#a92b38"),
    roughness: 0.5,
  });
  const cut = new THREE.MeshStandardMaterial({
    map: muscleTexture("#d8606c"),
    roughness: 0.65,
  });
  // the back half, whole
  const backGeo = new THREE.ExtrudeGeometry(heartOutline(), {
    depth: 0.3,
    bevelEnabled: true,
    bevelThickness: 0.07,
    bevelSize: 0.05,
    bevelSegments: 5,
    curveSegments: 40,
  });
  backGeo.translate(0, 0, -0.41);
  mesh(backGeo, outer, m);
  // the front half, cut open to show the rooms
  const front = heartOutline();
  front.holes.push(
    ...(Object.keys(ROOMS) as (keyof typeof ROOMS)[]).map((k) => roomPath(k)),
  );
  const frontGeo = new THREE.ExtrudeGeometry(front, {
    depth: 0.14,
    bevelEnabled: true,
    bevelThickness: 0.02,
    bevelSize: 0.02,
    bevelSegments: 3,
    curveSegments: 40,
  });
  frontGeo.translate(0, 0, -0.02);
  mesh(frontGeo, [cut, outer], m);

  // the blood in each room
  const blueBlood = std(BLUE, {
    roughness: 0.3,
    emissive: BLUE,
    emissiveIntensity: 0.18,
  });
  const redBlood = std(RED, {
    roughness: 0.3,
    emissive: RED,
    emissiveIntensity: 0.18,
  });
  for (const k of Object.keys(ROOMS) as (keyof typeof ROOMS)[]) {
    const sh = new THREE.Shape(roomPath(k, 0.005).getPoints(40));
    mesh(
      new THREE.ShapeGeometry(sh, 24),
      k[0] === "r" ? blueBlood : redBlood,
      m,
      0,
      0,
      -0.035,
    );
  }

  // the big vessels: veins bringing blood in at the top, arteries carrying it out
  const blueVessel = std(BLUE, { roughness: 0.45 });
  const redVessel = std(RED, { roughness: 0.45 });
  const svc = path([
    vec(-0.3, 1.0, -0.06),
    vec(-0.3, 0.62, -0.02),
    vec(-0.3, 0.36, 0.02),
  ]);
  tube(svc, 0.07, blueVessel, m, 20, 14);
  tube(
    path([
      vec(-0.46, -1.0, -0.22),
      vec(-0.5, -0.5, -0.24),
      vec(-0.42, 0.0, -0.22),
    ]),
    0.07,
    blueVessel,
    m,
    20,
    14,
  );
  const trunk = path([
    vec(-0.12, 0.0, 0.12),
    vec(-0.13, 0.42, 0.22),
    vec(-0.11, 0.7, 0.18),
  ]);
  tube(trunk, 0.072, blueVessel, m, 20, 14);
  const toRightLung = path([
    vec(-0.11, 0.7, 0.18),
    vec(-0.3, 0.82, 0.08),
    vec(-0.64, 0.8, -0.04),
  ]);
  const toLeftLung = path([
    vec(-0.11, 0.7, 0.18),
    vec(0.2, 0.86, 0.0),
    vec(0.62, 0.86, -0.12),
  ]);
  tube(toRightLung, 0.058, blueVessel, m, 20, 12);
  tube(toLeftLung, 0.058, blueVessel, m, 20, 12);
  const aorta = path([
    vec(0.1, 0.0, 0.08),
    vec(0.1, 0.48, 0.12),
    vec(0.16, 0.9, 0.08),
    vec(0.38, 1.02, -0.02),
    vec(0.54, 0.78, -0.2),
    vec(0.52, 0.1, -0.3),
  ]);
  tube(aorta, 0.08, redVessel, m, 40, 14);
  for (const [x0, x1] of [
    [0.2, 0.17],
    [0.3, 0.32],
    [0.4, 0.47],
  ])
    tube(
      path([vec(x0, 0.95, 0.06), vec(x1, 1.22, 0.04)]),
      0.03,
      redVessel,
      m,
      6,
      8,
    );
  const veins = [0.34, 0.14].map((y) =>
    path([
      vec(0.92, y + 0.04, -0.08),
      vec(0.62, y, 0.0),
      vec(0.4, y - 0.04, 0.04),
    ]),
  );
  for (const v of veins) tube(v, 0.05, redVessel, m, 16, 12);

  // valves: pairs of flaps between the rooms and at the ways out
  const valveMat = std("#fff1c4", {
    roughness: 0.4,
    emissive: "#ffd36a",
    emissiveIntensity: 0,
  });
  type Valve = { flaps: THREE.Group[]; out: boolean };
  const valve = (
    x: number,
    y: number,
    z: number,
    w: number,
    out: boolean,
    tilt = 0,
  ): Valve => {
    const flaps = [-1, 1].map((s) => {
      const hinge = new THREE.Group();
      hinge.position.set(x + s * w, y, z);
      hinge.rotation.z = tilt;
      hinge.userData.tilt = tilt;
      m.add(hinge);
      mesh(box(w, 0.022, 0.07, 0.01), valveMat, hinge, -s * w * 0.5, 0, 0);
      return hinge;
    });
    return { flaps, out };
  };
  const valves = [
    // between the upstairs and downstairs rooms: they open down into the lower rooms while those fill
    valve(-0.27, 0.06, 0.04, 0.085, false, 0.15),
    valve(0.24, 0.1, 0.04, 0.07, false, -0.1),
    // at the ways out: they open up into the arteries while the lower rooms squeeze
    valve(-0.12, 0.02, 0.12, 0.06, true),
    valve(0.1, 0.02, 0.09, 0.065, true),
  ];

  // blood flowing through: in from the body, through the right side and out to the lungs; in from the lungs,
  // through the left side and out to the body
  const blueRoute = path([
    vec(-0.3, 0.95, 0.03),
    vec(-0.3, 0.26, 0.03),
    vec(-0.27, 0.06, 0.03),
    vec(-0.27, -0.2, 0.03),
    vec(-0.16, -0.12, 0.04),
    vec(-0.12, 0.05, 0.12),
    vec(-0.13, 0.42, 0.22),
    vec(-0.2, 0.76, 0.14),
    vec(-0.6, 0.8, -0.03),
  ]);
  const redRoute = path([
    vec(0.85, 0.3, -0.05),
    vec(0.33, 0.25, 0.03),
    vec(0.24, 0.08, 0.03),
    vec(0.16, -0.26, 0.03),
    vec(0.12, -0.08, 0.04),
    vec(0.1, 0.1, 0.08),
    vec(0.1, 0.48, 0.12),
    vec(0.2, 0.92, 0.08),
    vec(0.4, 1.02, -0.02),
    vec(0.54, 0.78, -0.2),
  ]);
  const cellMat = std("#ffffff", {
    roughness: 0.35,
    transparent: true,
    opacity: 0,
  });
  const blueCells = new Flow(
    blueRoute,
    discGeometry(0.035, 14),
    cellMat,
    16,
    m,
    [
      [0, BLUE],
      [1, BLUE],
    ],
    1,
    0,
    1,
    1,
  );
  const redCells = new Flow(
    redRoute,
    discGeometry(0.035, 14),
    cellMat,
    18,
    m,
    [
      [0, RED],
      [1, RED],
    ],
    1,
    0,
    1,
    2,
  );
  for (const f of [blueCells, redCells]) f.mesh.renderOrder = 2;

  pickable(m, "heart");
  let lastBeat = 0;

  return {
    group,
    update: ({ dt, still }) => {
      const key = live.key;
      const sq = rhythm.squeeze;
      // the lower rooms squeeze: the whole heart tightens a little with each beat, and more after a tap
      const s = 1 - 0.045 * sq + wobble("heart") * 0.05;
      m.scale.set(s, s, s);

      // the valves: the ones into the lower rooms shut as they squeeze, the ones out open
      const openOut = sq;
      const openIn =
        rhythm.beat > 0.4 ? smooth(clamp01((rhythm.beat - 0.4) / 0.15)) : 0;
      for (const v of valves) {
        const open = v.out ? openOut : openIn;
        v.flaps.forEach((h, i) => {
          const sgn = i ? 1 : -1;
          // flaps swing from flat (shut) to hanging down (in) or standing up (out)
          h.rotation.z =
            (v.out ? -sgn : sgn) * open * 1.1 + (h.userData.tilt ?? 0);
        });
      }
      valveMat.emissiveIntensity = key.valves * 0.9;

      // blood moves on most while the heart squeezes
      cellMat.opacity = key.flow;
      blueCells.mesh.visible = redCells.mesh.visible = key.flow > 0.01;
      if (key.flow > 0.01) {
        const go = dt * (0.04 + 0.32 * sq) * (key.bpm / 60) * still;
        blueCells.move(go);
        redCells.move(go);
      }

      // the reader hears the beat only after tapping the heart, never on its own
      if (rhythm.beat < lastBeat && since("heart") < 6) sound.lubDub();
      lastBeat = rhythm.beat;

      const w = (x: number, y: number, z: number) =>
        m.localToWorld(tmp.a.set(x, y, z));
      at("upper", w(-0.48, 0.42, 0.18), [0, 0, 0]);
      at("lower", w(-0.42, -0.36, 0.18), [0, 0, 0]);
      at("thick", w(0.4, -0.3, 0.18), [0, 0, 0]);
      at("valve", w(0.24, 0.1, 0.16), [0, 0, 0]);
      at("fromBody", w(-0.3, 1.02, 0), [0, 0, 0]);
      at("toLungs", w(-0.6, 0.84, 0), [0, 0, 0]);
      at("fromLungs", w(0.9, 0.34, -0.05), [0, 0, 0]);
      at("toBody", w(0.4, 1.12, 0), [0, 0, 0]);
    },
  };
}

/* ------------------------------------------------------------------ Ploy and the scoreboard */

/** One joint: a group that turns, with a capsule hanging down from it `len` long. */
function joint(
  parent: THREE.Object3D,
  x: number,
  y: number,
  z: number,
  len: number,
  r: number,
  mat: THREE.Material,
) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  parent.add(g);
  const c = mesh(
    new THREE.CapsuleGeometry(r, len, 6, 14),
    mat,
    g,
    0,
    -len / 2,
    0,
  );
  c.castShadow = true;
  const end = new THREE.Group();
  end.position.y = -len;
  g.add(end);
  return { g, end };
}

function ployPart(): Part {
  const group = new THREE.Group();
  const kid = new THREE.Group();
  kid.position.set(...PLOY);
  kid.rotation.y = -0.25;
  group.add(kid);

  const skin = std("#f0c4a0", { roughness: 0.6 });
  const shirt = std("#3d9be0", { roughness: 0.7 });
  const collar = std("#ffffff", { roughness: 0.6 });
  const shorts = std("#22356b", { roughness: 0.7 });
  const shoe = std("#ffffff", { roughness: 0.5 });
  const hairMat = std("#1f1512", { roughness: 0.5 });
  const ink = std("#21130d", { roughness: 0.3 });
  const white = std("#ffffff", { roughness: 0.3 });

  // the hips sit at 0.62; everything above turns with the body
  const hips = new THREE.Group();
  hips.position.y = 0.62;
  kid.add(hips);
  mesh(
    new THREE.CylinderGeometry(0.15, 0.16, 0.16, 20),
    shorts,
    hips,
    0,
    0.02,
    0,
  );
  const torso = new THREE.Group();
  hips.add(torso);
  const chest = mesh(
    new THREE.CapsuleGeometry(0.145, 0.2, 8, 20),
    shirt,
    torso,
    0,
    0.2,
    0,
  );
  chest.scale.z = 0.78;
  mesh(
    new THREE.TorusGeometry(0.075, 0.018, 8, 20),
    collar,
    torso,
    0,
    0.39,
    0.01,
  ).rotation.x = Math.PI / 2;
  // the number on her shirt, for sports day
  const head = new THREE.Group();
  head.position.y = 0.6;
  torso.add(head);
  mesh(
    new THREE.CylinderGeometry(0.05, 0.055, 0.08, 12),
    skin,
    torso,
    0,
    0.44,
    0,
  );
  mesh(ball(0.19, 28, 20), skin, head);
  const hair = mesh(
    new THREE.SphereGeometry(0.205, 28, 16, 0, Math.PI * 2, 0, 1.45),
    hairMat,
    head,
    0,
    0.01,
    -0.01,
  );
  hair.rotation.x = -0.3;
  // a bob cut down to her chin at the sides and back, and a ponytail
  const bob = mesh(
    new THREE.SphereGeometry(
      0.205,
      28,
      14,
      Math.PI * 0.62,
      Math.PI * 1.76,
      0.9,
      1.1,
    ),
    hairMat,
    head,
    0,
    0.0,
    -0.005,
  );
  bob.rotation.y = 0;
  const tail = mesh(ball(0.07, 12, 10), hairMat, head, 0, 0.06, -0.21);
  tail.scale.set(0.9, 1.3, 0.9);
  for (const s of [-1, 1]) {
    const eye = mesh(ball(0.026, 12, 10), ink, head, s * 0.068, 0.02, 0.17);
    eye.scale.set(0.85, 1.15, 0.5);
    mesh(ball(0.008, 8, 6), white, head, s * 0.062, 0.032, 0.185);
    mesh(
      ball(0.024, 10, 8),
      std("#ff9aa8", { roughness: 0.6 }),
      head,
      s * 0.115,
      -0.04,
      0.14,
    ).scale.z = 0.35;
  }
  const mouth = mesh(
    new THREE.TorusGeometry(0.035, 0.007, 6, 14, Math.PI),
    ink,
    head,
    0,
    -0.065,
    0.175,
  );
  mouth.rotation.z = Math.PI;
  // a dust mask over her nose and mouth
  const maskGeo = new THREE.SphereGeometry(
    0.2,
    24,
    12,
    Math.PI * 0.7,
    Math.PI * 0.6,
    Math.PI * 0.55,
    Math.PI * 0.23,
  );
  const mask = mesh(
    maskGeo,
    std("#eef3f8", { roughness: 0.7, side: THREE.DoubleSide }),
    head,
    0,
    -0.005,
    0.01,
  );
  mask.rotation.y = Math.PI;
  mask.scale.set(1.04, 1.04, 1.04);

  // arms and legs, each in two pieces
  const arms = [-1, 1].map((s) => {
    const upper = joint(torso, s * 0.19, 0.36, 0, 0.17, 0.045, shirt);
    const fore = joint(upper.end, 0, 0, 0, 0.16, 0.04, skin);
    mesh(ball(0.048, 12, 10), skin, fore.end);
    return { upper: upper.g, fore: fore.g, hand: fore.end };
  });
  const legs = [-1, 1].map((s) => {
    const thigh = joint(hips, s * 0.08, -0.02, 0, 0.24, 0.058, skin);
    const shin = joint(thigh.end, 0, 0, 0, 0.22, 0.05, skin);
    mesh(box(0.11, 0.07, 0.2, 0.03), shoe, shin.end, 0, -0.03, 0.04);
    return { thigh: thigh.g, shin: shin.g };
  });

  // her heart, glowing with each beat, and the throb at her wrist
  const heartGlow = glow("#ff3048", 0.22);
  heartGlow.position.set(0.05, 0.25, 0.14);
  torso.add(heartGlow);
  const wristGlow = glow("#ff3048", 0.14);
  arms[1].fore.add(wristGlow);
  wristGlow.position.set(0, -0.13, 0.04);

  // the skipping rope, swung round her
  const ropeSpin = new THREE.Group();
  ropeSpin.position.set(0, 0.78, 0);
  kid.add(ropeSpin);
  const ropePts: THREE.Vector3[] = [];
  for (let i = 0; i <= 24; i++) {
    const u = i / 24;
    ropePts.push(vec(-0.34 + 0.68 * u, -Math.sin(Math.PI * u) * 0.86, 0));
  }
  tube(
    path(ropePts),
    0.009,
    std("#ff7a2e", { roughness: 0.6 }),
    ropeSpin,
    48,
    6,
  );

  pickable(kid, "ploy");

  /* ---- the scoreboard ---- */
  const board = new THREE.Group();
  board.position.set(BOARD[0], 0, BOARD[2]);
  board.rotation.y = -0.28;
  group.add(board);
  const post = std("#5b6675", { metalness: 0.5, roughness: 0.4 });
  for (const s of [-1, 1])
    mesh(
      new THREE.CylinderGeometry(0.05, 0.06, BOARD_Y, 10),
      post,
      board,
      s * (BOARD_W / 2 - 0.15),
      BOARD_Y / 2,
      -0.06,
    );
  mesh(
    box(BOARD_W + 0.12, BOARD_H + 0.12, 0.12, 0.03),
    std("#26324a", { roughness: 0.6 }),
    board,
    0,
    BOARD_Y,
    -0.04,
  );
  const [bc, bg] = canvas(...BOARD_PX);
  const screen = texture(bc);
  const screenMat = new THREE.MeshBasicMaterial({
    map: screen,
    color: "#000000",
  });
  mesh(
    new THREE.PlaneGeometry(BOARD_W, BOARD_H),
    screenMat,
    board,
    0,
    BOARD_Y,
    0.025,
  );
  pickable(board, "board");
  let drawn = "";

  /* ---- dust in the air on hazy days ---- */
  const DUST = 700;
  const dustGeo = new THREE.BufferGeometry();
  const dustPos = new Float32Array(DUST * 3);
  const dr = rng(91);
  for (let i = 0; i < DUST; i++) {
    dustPos[i * 3] = PLOY[0] - 8 + dr() * 16;
    dustPos[i * 3 + 1] = dr() * 4;
    dustPos[i * 3 + 2] = PLOY[2] - 6 + dr() * 9;
  }
  dustGeo.setAttribute("position", new THREE.BufferAttribute(dustPos, 3));
  const dustMat = new THREE.PointsMaterial({
    color: "#8a7f72",
    size: 0.045,
    transparent: true,
    opacity: 0,
    depthWrite: false,
  });
  const dust = new THREE.Points(dustGeo, dustMat);
  dust.frustumCulled = false;
  group.add(dust);

  let stride = 0;
  let hopClock = 0;

  return {
    group,
    update: ({ t, dt, still }) => {
      const key = live.key;
      const run = key.run;
      const wrist = key.wrist;
      const rope = key.rope;

      // running on the spot: the faster she runs, the quicker and longer her strides
      const pace = Math.min(run, 1) * 2.3 + Math.max(0, run - 1) * 1.4;
      stride += dt * pace * Math.PI * still;
      const swing = 0.45 * Math.min(1, run) + 0.3 * Math.max(0, run - 1);
      const sn = Math.sin(stride);
      hopClock += dt * 1.9 * still * (rope > 0.01 ? 1 : 0);
      const hop = rope * Math.abs(Math.sin(hopClock * Math.PI)) * 0.1;

      hips.position.y = 0.62 + Math.abs(sn) * 0.04 * Math.min(1, run) + hop;
      torso.rotation.x = 0.08 * run;
      // breathing: her chest rises and falls, deeper when she runs
      chest.scale.set(
        1 + 0.03 * rhythm.inhale,
        1,
        0.78 * (1 + 0.05 * rhythm.inhale),
      );

      legs.forEach((l, i) => {
        const s = i ? 1 : -1;
        const a = s * sn * swing;
        l.thigh.rotation.x = -a * (1 - rope);
        l.shin.rotation.x =
          (0.2 + Math.max(0, s * Math.cos(stride)) * 1.1) *
            Math.min(1, run) *
            (1 - rope) +
          rope * 0.35 * (1 - hop * 6);
      });
      arms.forEach((a, i) => {
        const s = i ? 1 : -1;
        // swinging while running, out to the sides holding the rope, or her right hand on her left wrist
        const runX = s * sn * swing * 1.1;
        let ux = runX * (1 - rope) - 0.15 * rope;
        let uz = s * 0.1 + s * 0.3 * rope;
        let fx = -(0.25 + 1.0 * Math.min(1, run)) * (1 - rope) - 0.6 * rope;
        if (wrist > 0.01) {
          const wx = i ? -1.1 : -0.95;
          const wz = i ? -0.35 : 0.45;
          const wf = i ? -1.4 : -1.55;
          ux += (wx - ux) * wrist;
          uz += (wz - uz) * wrist;
          fx += (wf - fx) * wrist;
        }
        a.upper.rotation.set(ux, 0, uz);
        a.fore.rotation.set(fx, 0, 0);
      });

      // the rope goes round once a hop, under her feet as she jumps
      ropeSpin.visible = rope > 0.02;
      ropeSpin.rotation.x = -hopClock * Math.PI * 2 * 0.5 - Math.PI * 0.5;
      ropeSpin.scale.setScalar(Math.max(rope, 0.001));

      mask.visible = key.mask > 0.02;
      mask.scale.setScalar(0.9 + 0.14 * key.mask);

      const glowBeat = 0.25 + 0.75 * rhythm.squeeze;
      heartGlow.material.opacity = 0.55 * glowBeat;
      wristGlow.material.opacity = wrist * glowBeat;
      wristGlow.scale.setScalar(0.1 + 0.1 * rhythm.squeeze);

      // a tap makes her jump for joy
      const tap = since("ploy");
      kid.position.y = tap < 0.6 ? Math.sin((tap / 0.6) * Math.PI) * 0.25 : 0;

      // the scoreboard: switched on when the story wants it, showing her pulse and breathing, or the dust reading
      const on = key.board;
      screenMat.color.setScalar(0.08 + 0.92 * on);
      const face = { aqi: key.aqi > 0.5, bpm: key.bpm, breaths: key.breaths };
      const sig = `${face.aqi}|${Math.round(face.bpm)}|${Math.round(face.breaths)}`;
      if (sig !== drawn && on > 0.01) {
        drawBoard(bg, face);
        screen.needsUpdate = true;
        drawn = sig;
      }

      // the haze: dust drifting slowly through the air
      dustMat.opacity = key.haze * 0.75;
      dust.visible = key.haze > 0.01;
      if (dust.visible && still) dust.position.x = Math.sin(t * 0.1) * 0.4;

      const p = kid.position;
      at("ploy", p, [0, 1.42, 0]);
      at("pulse", arms[1].hand.getWorldPosition(tmp.a), [0.1, -0.05, 0.05]);
      at("rope", p, [0.55, 0.35, 0.2]);
      at("mask", head.getWorldPosition(tmp.a), [0.25, -0.02, 0.1]);
      at(
        "rates",
        [BOARD[0], BOARD_Y + BOARD_H / 2 + 0.1, BOARD[2]],
        [0, 0.05, 0],
      );
      at("dust", [PLOY[0] - 1.1, 2.3, PLOY[2] - 0.5], [0, 0, 0]);
    },
  };
}

/* ------------------------------------------------------------------ all together */

export type Field = { root: THREE.Group; update: (f: Frame) => void };

export function buildField(): Field {
  const root = new THREE.Group();
  // the stations go before Rosy, since they may tell her where to go and how much oxygen she carries
  const parts: Part[] = [
    fieldPart(),
    statuePart(),
    sacPart(),
    heartPart(),
    ployPart(),
    cellPart(),
  ];
  for (const p of parts) root.add(p.group);
  // solid things cast shadows; skin, glows, flowing bits and the ground don't
  root.traverse((o) => {
    if (!(o instanceof THREE.Mesh || o instanceof THREE.InstancedMesh)) return;
    const m = (
      Array.isArray(o.material) ? o.material[0] : o.material
    ) as THREE.Material;
    const quiet =
      o.userData.noShadow === true ||
      m.transparent ||
      m instanceof THREE.ShaderMaterial;
    o.castShadow = !quiet && !(m instanceof THREE.MeshBasicMaterial);
    o.receiveShadow =
      !(m instanceof THREE.MeshBasicMaterial) &&
      !(m instanceof THREE.ShaderMaterial);
  });
  return {
    root,
    update: (f) => {
      keepTime(f);
      cell.goal = null;
      cell.o2 = null;
      for (const p of parts) p.update?.(f);
    },
  };
}

/** Where the label `id` points this frame. */
export const labelPoint = (id: LabelId) => anchor[id];

/** How things answer a tap with a sound: the reader's own tap, so the browser lets it play. */
export function sing(id: string) {
  if (id === "rosy") sound.boing();
  else if (id === "heart") sound.lubDub();
  else if (id === "statue") sound.breathe();
  else if (id === "ploy") sound.whistle();
  else if (id === "sacs") sound.pop();
  else sound.knock();
}
