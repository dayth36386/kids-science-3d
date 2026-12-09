// The glasshouse, built once when the stage starts: the glass wall with the garden outside, the brick floor, the
// potting benches, and one station for each part of the lesson. Each station reads the shared state in world.ts every
// frame and moves its own pieces. The sun shines in from the front, so everything casts real shadows.
import * as THREE from "three";
import {
  BASE_H,
  BENCH_A,
  BENCH_B,
  BENCH_C,
  BENCH_TOP,
  BENCH_Z0,
  BENCH_Z1,
  CAN,
  CRATE_H,
  CUPBOARD,
  FAN,
  GLASS_H,
  HALF,
  HEAD_R,
  JAR_BLUE,
  JAR_H,
  JAR_RED,
  LEAF,
  LEAF_LEN,
  PLANTER,
  PLANTER_D,
  PLANTER_FRONT,
  PLANTER_W,
  PLAY_POT,
  REACH_POT,
  SOIL_TOP,
  SPROUT,
  STEM_BASE,
  STEM_H,
  SUN_POT,
  TOMATO_A,
  TOMATO_B,
  TOMATO_C,
  WALL_X0,
  WALL_X1,
  type V3,
} from "@/plant/lib/house";
import { KEYS, type KeyName, type LabelId } from "@/plant/lib/keys";
import { play } from "@/plant/lib/timeline";
import { bee, beePart } from "./bee";
import {
  addLeaf,
  anchor,
  at,
  ball,
  box,
  daisy,
  Drops,
  glass,
  jar,
  leafGeometry,
  leafMaterial,
  mesh,
  pot,
  Ray,
  rayTime,
  rod,
  Stalk,
  std,
  tomatoFlower,
  UP,
  type Frame,
  type Part,
} from "./parts";
import {
  brickTexture,
  cardboardTexture,
  gardenTexture,
  netTexture,
  pavingTexture,
  slatTexture,
  soilTexture,
  sunflowerTexture,
  tomatoCutTexture,
  wetTexture,
} from "./textures";
import {
  clamp01,
  ease,
  live,
  ORDER,
  picks,
  range,
  rng,
  seen,
  since,
  smooth,
  stepClock,
  storyName,
  swing,
  wobble,
} from "./world";

/* ------------------------------------------------------------------ helpers */

const GOLDEN = Math.PI * (3 - Math.sqrt(5));
const vec = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const path = (points: THREE.Vector3[]) =>
  new THREE.CatmullRomCurve3(points, false, "centripetal");
const tmp = {
  a: new THREE.Vector3(),
  b: new THREE.Vector3(),
  c: new THREE.Vector3(),
  d: new THREE.Vector3(),
};

/** Marks a thing and everything on it as something a tap can land on. */
function pickable(o: THREE.Object3D, id: string) {
  o.traverse((m) => m instanceof THREE.Mesh && picks.set(m, id));
}

/** Where the story stands against one step: its place in the order of the keys. */
const placeOf = (name: KeyName) => ORDER.indexOf(name);
const isAt = (...names: KeyName[]) => names.includes(storyName());

/**
 * How far something that happens during a step has got: `during` while the reader is on the step (never going back
 * down, so returning to the step doesn't undo it), all done once the reader is past it, and not begun before it.
 */
function progress(prev: number, name: KeyName, during: number, f: Frame) {
  const i = placeOf(name);
  if (live.story === i) return Math.max(prev, f.still ? during : 1);
  const to = live.story > i ? 1 : 0;
  return f.still ? ease(prev, to, 2.5, f.dt) : to;
}

/** A tube that tapers from `r0` at its start to `r1` at its end: a root, or a stem that curves. */
function taperTube(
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
  return g;
}

/** Points along a curve from `u0` to `u1`, moved by `off`. */
function sample(
  c: THREE.Curve<THREE.Vector3>,
  u0: number,
  u1: number,
  n: number,
  off = new THREE.Vector3(),
) {
  const out: THREE.Vector3[] = [];
  for (let i = 0; i <= n; i++)
    out.push(c.getPointAt(u0 + (u1 - u0) * (i / n)).add(off));
  return out;
}

/** Shows the first `u` (0..1) of a tube, for a root or a shoot that grows. */
function growTube(m: THREE.Mesh, segs: number, radial: number, u: number) {
  m.visible = u > 0.01;
  m.geometry.setDrawRange(0, Math.round(segs * clamp01(u)) * radial * 6);
}

/**
 * Little balls that float from one point to another and fade at each end: carbon dioxide drifting into a leaf, oxygen
 * floating out of it.
 */
class Floaters {
  private items: {
    m: THREE.Mesh;
    a: THREE.Vector3;
    b: THREE.Vector3;
    ph: number;
  }[] = [];

  constructor(
    parent: THREE.Object3D,
    ends: [THREE.Vector3, THREE.Vector3][],
    color: THREE.ColorRepresentation,
    private size: number,
    private period: number,
  ) {
    const mat = new THREE.MeshStandardMaterial({
      color,
      emissive: color,
      emissiveIntensity: 0.2,
      roughness: 0.12,
      transparent: true,
      opacity: 0.88,
    });
    const geo = ball(1, 16, 12);
    ends.forEach(([a, b], i) => {
      const m = mesh(geo, mat, parent);
      m.userData.noShadow = true;
      this.items.push({ m, a, b, ph: i / ends.length });
    });
  }

  update(t: number, strength: number) {
    for (const it of this.items) {
      it.m.visible = strength > 0.01;
      if (!it.m.visible) continue;
      const u = (t / this.period + it.ph) % 1;
      it.m.position.lerpVectors(it.a, it.b, smooth(u));
      it.m.position.y += Math.sin(t * 2.2 + it.ph * 9) * 0.012;
      it.m.scale.setScalar(
        this.size * strength * Math.min(1, u / 0.15, (1 - u) / 0.15),
      );
    }
  }
}

/* ------------------------------------------------------------------ the glasshouse */

/** A potting bench of slatted wood from x0 to x1 along the glass, with a shelf underneath. */
function bench(parent: THREE.Object3D, x0: number, x1: number, tone = 0) {
  const w = x1 - x0;
  const d = BENCH_Z1 - BENCH_Z0;
  const cx = (x0 + x1) / 2;
  const cz = (BENCH_Z0 + BENCH_Z1) / 2;
  mesh(
    box(w, 0.05, d, 0.01),
    std("#ffffff", { map: slatTexture([w / 1.2, 1], tone), roughness: 0.8 }),
    parent,
    cx,
    BENCH_TOP - 0.025,
    cz,
  );
  const frame = std("#8a6648", { roughness: 0.75 });
  for (const x of [x0 + 0.06, x1 - 0.06])
    for (const z of [BENCH_Z0 + 0.06, BENCH_Z1 - 0.06])
      mesh(
        box(0.05, BENCH_TOP - 0.05, 0.05),
        frame,
        parent,
        x,
        (BENCH_TOP - 0.05) / 2,
        z,
      );
  mesh(
    box(w - 0.08, 0.03, d - 0.1, 0.008),
    std("#ffffff", {
      map: slatTexture([w / 1.2, 1], tone + 1),
      roughness: 0.8,
    }),
    parent,
    cx,
    0.2,
    cz,
  );
}

/** A little potted plant for the benches: a leafy bush, a fern, or a round cactus with a flower. */
function pottedPlant(
  parent: THREE.Object3D,
  x: number,
  y: number,
  z: number,
  seed: number,
) {
  const r = rng(seed);
  const size = 0.07 + r() * 0.04;
  const p = pot(parent, size, size * 1.15, r() > 0.5 ? "#c8724a" : "#b9623f");
  p.group.position.set(x, y, z);
  const kind = Math.floor(r() * 3);
  if (kind === 2) {
    const c = mesh(
      ball(size * 0.8, 16, 12),
      std("#5f9a5a", { roughness: 0.7 }),
      p.group,
      0,
      p.top + size * 0.6,
      0,
    );
    c.scale.y = 1.25;
    mesh(
      ball(size * 0.22, 10, 8),
      std("#ff7fa8"),
      p.group,
      0,
      p.top + size * 1.6,
      0,
    );
    return;
  }
  const mat = leafMaterial(kind === 0 ? "#5aa548" : "#78b85a");
  const n = kind === 0 ? 9 : 12;
  for (let i = 0; i < n; i++) {
    const g = new THREE.Group();
    g.position.y = p.top;
    p.group.add(g);
    addLeaf(
      g,
      size * (kind === 0 ? 1.4 : 2.1),
      size * (kind === 0 ? 1.1 : 0.55),
      mat,
      i * GOLDEN,
      0.5 + r() * 0.7,
      0.3,
    );
  }
}

function housePart(mobile: boolean): Part {
  const group = new THREE.Group();
  const span = WALL_X1 - WALL_X0;
  const cx = (WALL_X0 + WALL_X1) / 2;

  // the brick floor, and the low wall the glass stands on
  const floor = mesh(
    new THREE.PlaneGeometry(span, 14),
    std("#ffffff", {
      map: pavingTexture([span / 1.6, 14 / 1.6]),
      roughness: 0.9,
    }),
    group,
    cx,
    0,
    7,
  );
  floor.rotation.x = -Math.PI / 2;
  floor.userData.noShadow = true;
  const base = mesh(
    new THREE.BoxGeometry(span, BASE_H, 0.24),
    std("#ffffff", { map: brickTexture([span / 1.4, 1]), roughness: 0.9 }),
    group,
    cx,
    BASE_H / 2,
    -0.12,
  );
  base.userData.noShadow = true;

  // the glass, in white frames, with a sill along the top of the bricks
  // the big panes are kept very faint, so the garden outside stays bright and clear
  const wallGlass = new THREE.MeshStandardMaterial({
    color: "#f2fbff",
    transparent: true,
    opacity: 0.07,
    roughness: 0.05,
    metalness: 0.1,
    envMapIntensity: 0.5,
    depthWrite: false,
  });
  const pane = mesh(
    new THREE.PlaneGeometry(span, GLASS_H - BASE_H),
    wallGlass,
    group,
    cx,
    (BASE_H + GLASS_H) / 2,
    -0.04,
  );
  pane.userData.noShadow = true;
  const paint = std("#f6f7f2", { roughness: 0.45 });
  const frames = new THREE.Group();
  group.add(frames);
  for (let x = WALL_X0; x <= WALL_X1 + 0.01; x += 1.1)
    mesh(
      new THREE.BoxGeometry(0.05, GLASS_H - BASE_H, 0.06),
      paint,
      frames,
      x,
      (BASE_H + GLASS_H) / 2,
      -0.04,
    );
  mesh(
    new THREE.BoxGeometry(span, 0.05, 0.3),
    paint,
    frames,
    cx,
    BASE_H + 0.02,
    -0.03,
  );
  for (const y of [1.85, GLASS_H])
    mesh(new THREE.BoxGeometry(span, 0.05, 0.07), paint, frames, cx, y, -0.04);
  // the roof rafters, climbing from the top of the glass to the ridge; they cast no shadow on the lesson
  for (let x = WALL_X0; x <= WALL_X1 + 0.01; x += 1.1)
    rod([x, GLASS_H, -0.04], [x, 4.4, 3.4], 0.022, paint, frames, 6);
  mesh(new THREE.BoxGeometry(span, 0.06, 0.06), paint, frames, cx, 4.4, 3.4);
  frames.traverse((o) => (o.userData.noShadow = true));

  // the garden outside, painted on one big card that the sun doesn't touch
  const garden = mesh(
    new THREE.PlaneGeometry(44, 11),
    new THREE.MeshBasicMaterial({ map: gardenTexture(), toneMapped: false }),
    group,
    cx,
    3.4,
    -5,
  );
  garden.userData.noShadow = true;

  // benches along the glass, and pots on the ones without a station
  bench(group, BENCH_A[0], BENCH_A[1]);
  bench(group, BENCH_B[0], BENCH_B[1], 1);
  bench(group, BENCH_C[0], BENCH_C[1], 2);
  bench(group, -12.6, -10.2, 1);
  bench(group, 11.9, 13.3);
  const spots: [number, number][] = [
    [-12.3, 0.45],
    [-11.85, 0.68],
    [-11.35, 0.42],
    [-10.8, 0.62],
    [-10.45, 0.4],
    [-5.0, 0.4],
    [-3.06, 0.42],
    [1.34, 0.4],
    [3.08, 0.45],
    [12.2, 0.48],
    [12.7, 0.66],
    [13.1, 0.42],
  ];
  for (const [i, [x, z]] of spots.entries())
    pottedPlant(group, x, BENCH_TOP, z, 100 + i * 7);
  // and on the shelves underneath, where a phone has less to draw
  if (!mobile)
    for (const [i, x] of [
      -12.1, -11.2, -4.7, -3.4, 1.6, 2.7, 9.9, 10.9, 12.5,
    ].entries())
      pottedPlant(group, x, 0.215, 0.5 + (i % 2) * 0.12, 300 + i * 11);
  return { group };
}

/* ------------------------------------------------------------------ the team and the roots: the sunflower */

/** A sunflower petal: narrow at the base, widest a third of the way out, pointed, and curving gently back. */
function petalGeometry(len: number, w: number) {
  const g = new THREE.PlaneGeometry(w, len, 2, 8);
  g.translate(0, len / 2, 0);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const t = p.getY(i) / len;
    p.setX(i, p.getX(i) * Math.sin(Math.PI * (0.14 + 0.86 * t)));
    p.setZ(i, -0.12 * len * t * t);
  }
  g.computeVertexNormals();
  return g;
}

function planterStation(): Part {
  const group = new THREE.Group();
  const [px, , pz] = PLANTER;
  const hw = PLANTER_W / 2;
  const back = pz - PLANTER_D / 2;
  const front = PLANTER_FRONT;
  const rim = SOIL_TOP + 0.06;
  const r = rng(31);

  /* the box: boards on three sides, and glass at the front so the roots show */
  const wood = std("#b47d4e", { roughness: 0.8 });
  const trim = std("#8d5d37", { roughness: 0.75 });
  for (let i = 0; i < 3; i++) {
    const y = 0.14 + i * 0.28;
    for (const s of [-1, 1])
      mesh(
        box(0.05, 0.265, PLANTER_D + 0.04),
        wood,
        group,
        px + s * (hw + 0.025),
        y,
        pz,
      );
    mesh(box(PLANTER_W + 0.1, 0.265, 0.05), wood, group, px, y, back - 0.025);
  }
  for (const s of [-1, 1])
    mesh(
      box(0.06, rim, 0.06),
      trim,
      group,
      px + s * (hw + 0.03),
      rim / 2,
      front,
    );
  mesh(box(PLANTER_W + 0.12, 0.05, 0.07), trim, group, px, rim - 0.025, front);
  mesh(box(PLANTER_W + 0.12, 0.06, 0.07), trim, group, px, 0.03, front);
  const pane = mesh(
    new THREE.PlaneGeometry(PLANTER_W, rim - 0.11),
    glass(),
    group,
    px,
    (rim + 0.01) / 2,
    front + 0.004,
  );
  pane.userData.noShadow = true;

  /* soil, and the dark patch the watering can leaves on top and soaking down the front */
  const soilFront = front - 0.03;
  mesh(
    new THREE.BoxGeometry(PLANTER_W, SOIL_TOP - 0.04, soilFront - back),
    std("#ffffff", { map: soilTexture([2.4, 1.6]), roughness: 1 }),
    group,
    px,
    (SOIL_TOP + 0.04) / 2,
    (soilFront + back) / 2,
  );
  const wetMat = new THREE.MeshStandardMaterial({
    color: "#1a0f08",
    map: wetTexture(false),
    transparent: true,
    opacity: 0,
    depthWrite: false,
    roughness: 0.5,
  });
  const wetTop = mesh(
    new THREE.PlaneGeometry(0.8, 0.54),
    wetMat,
    group,
    px + 0.2,
    SOIL_TOP + 0.002,
    pz + 0.02,
  );
  wetTop.rotation.x = -Math.PI / 2;
  const wetSideMat = wetMat.clone();
  wetSideMat.map = wetTexture(true);
  const wetSide = mesh(
    new THREE.PlaneGeometry(0.8, 0.62).translate(0, -0.31, 0),
    wetSideMat,
    group,
    px + 0.15,
    SOIL_TOP,
    soilFront + 0.002,
  );
  for (const m of [wetTop, wetSide]) m.userData.noShadow = true;

  /* roots, pressed against the glass: a main root, side roots off it, and fine root hairs near the tips */
  const RZ = front - 0.02;
  const rootMat = std("#efdcb4", {
    roughness: 0.7,
    emissive: "#ffc65a",
    emissiveIntensity: 0,
  });
  const mainPts = [vec(px, SOIL_TOP - 0.02, RZ)];
  for (let i = 1; i <= 6; i++)
    mainPts.push(
      vec(px + (r() - 0.5) * 0.06, SOIL_TOP - 0.02 - i * 0.1, RZ - r() * 0.003),
    );
  const main = path(mainPts);
  mesh(taperTube(main, 48, 0.017, 0.004), rootMat, group);
  const hairPts: number[] = [];
  const hairs = (c: THREE.Curve<THREE.Vector3>, u0: number, n: number) => {
    for (let i = 0; i < n; i++) {
      const p = c.getPointAt(u0 + (1 - u0) * (i / n));
      const a = r() * Math.PI * 2;
      const l = 0.01 + r() * 0.012;
      hairPts.push(
        p.x,
        p.y,
        p.z + 0.003,
        p.x + Math.cos(a) * l,
        p.y + Math.sin(a) * l,
        p.z + 0.003,
      );
    }
  };
  hairs(main, 0.55, 26);
  const sides: {
    c: THREE.CatmullRomCurve3;
    from: number;
    tip: THREE.Vector3;
  }[] = [];
  for (let i = 0; i < 8; i++) {
    const s = i % 2 ? 1 : -1;
    const from = 0.05 + i * 0.105;
    const start = main.getPointAt(from);
    const len = 0.44 - i * 0.035 + r() * 0.05;
    const drop = Math.min(0.08 + r() * 0.08 + i * 0.02, start.y - 0.1);
    const pts = [start];
    for (let k = 1; k <= 4; k++) {
      const u = k / 4;
      pts.push(
        vec(
          start.x + s * len * u,
          start.y - drop * u * u - 0.02 * u + (r() - 0.5) * 0.02,
          RZ - r() * 0.003,
        ),
      );
    }
    const c = path(pts);
    sides.push({ c, from, tip: pts[4] });
    mesh(taperTube(c, 28, 0.0085, 0.0025), rootMat, group);
    hairs(c, 0.4, 22);
    for (let j = 0; j < 2; j++) {
      const a = c.getPointAt(0.3 + j * 0.32);
      const b = vec(a.x + s * (0.03 + r() * 0.05), a.y - 0.05 - r() * 0.06, RZ);
      const sub = path([
        a,
        vec((a.x + b.x) / 2 + s * 0.012, (a.y + b.y) / 2, RZ),
        b,
      ]);
      mesh(taperTube(sub, 10, 0.0045, 0.0015, 5), rootMat, group);
      hairs(sub, 0.2, 8);
    }
  }
  const hairGeo = new THREE.BufferGeometry();
  hairGeo.setAttribute(
    "position",
    new THREE.Float32BufferAttribute(hairPts, 3),
  );
  group.add(
    new THREE.LineSegments(
      hairGeo,
      new THREE.LineBasicMaterial({
        color: "#fff4de",
        transparent: true,
        opacity: 0.85,
      }),
    ),
  );

  /* the sunflower: a stem that bends, big leaves in turn up it, and the flower head on top */
  const stemMat = std("#5d9a3a", { roughness: 0.6 });
  const stalk = new Stalk(group, STEM_H, 0.03, 0.016, stemMat, 12);
  stalk.group.position.fromArray(STEM_BASE);
  const stemSpot = stalk.node(0.42);
  const leafMat = leafMaterial("#4c9836");
  const CURL = 0.3;
  const LEAVES = [
    [0.13, 0.36, 0.3, -1],
    [0.24, 0.35, 0.29, 1],
    [0.36, 0.33, 0.27, -1],
    [0.48, 0.31, 0.25, 1],
    [0.6, 0.27, 0.22, -1],
    [0.71, 0.23, 0.19, 1],
    [0.81, 0.19, 0.15, -1],
  ] as const;
  const leaves = LEAVES.map(([f, len, w, s], i) => {
    const yaw = s * (Math.PI / 2 - 0.38) + ((i % 3) - 1) * 0.12;
    const tilt = 0.52 - i * 0.035;
    return {
      ...addLeaf(stalk.node(f), len, w, leafMat, yaw, tilt, CURL),
      f,
      len,
      tilt,
    };
  });

  const head = new THREE.Group();
  head.position.set(0, 0.02, 0.035);
  head.rotation.x = 0.16;
  stalk.tip.add(head);
  const cupGeo = new THREE.SphereGeometry(
    HEAD_R * 0.62,
    28,
    10,
    0,
    Math.PI * 2,
    0,
    Math.PI / 2,
  );
  cupGeo.rotateX(-Math.PI / 2);
  mesh(cupGeo, std("#4d8c33", { roughness: 0.7 }), head, 0, 0, -0.005).scale.z =
    0.5;
  const bractMat = leafMaterial("#5b9d3b");
  const bractGeo = leafGeometry(HEAD_R * 0.5, HEAD_R * 0.28, 0.12, 0.1);
  for (let i = 0; i < 16; i++) {
    const g = new THREE.Group();
    g.rotation.z = (i / 16) * Math.PI * 2;
    head.add(g);
    mesh(bractGeo, bractMat, g, 0, HEAD_R * 0.42, -0.03).rotation.x = -0.6;
  }
  const petals = [
    {
      geo: petalGeometry(0.14, 0.052),
      mat: std("#f8b417", { roughness: 0.5, side: THREE.DoubleSide }),
      z: 0.002,
      tip: -0.08,
    },
    {
      geo: petalGeometry(0.13, 0.05),
      mat: std("#ec9d0f", { roughness: 0.55, side: THREE.DoubleSide }),
      z: -0.014,
      tip: -0.28,
    },
  ];
  for (const [k, ring] of petals.entries())
    for (let i = 0; i < 21; i++) {
      const g = new THREE.Group();
      g.rotation.z = ((i + k * 0.5) / 21) * Math.PI * 2;
      head.add(g);
      mesh(ring.geo, ring.mat, g, 0, HEAD_R * 0.5, ring.z).rotation.x =
        ring.tip;
    }
  mesh(
    new THREE.CircleGeometry(HEAD_R * 0.58, 48),
    std("#ffffff", { map: sunflowerTexture(), roughness: 0.9 }),
    head,
    0,
    0,
    0.012,
  );
  pickable(head, "sunflower");

  /* the fan that blows on it */
  const fan = new THREE.Group();
  fan.position.fromArray(FAN);
  group.add(fan);
  const fanBody = std("#86cbbd", { roughness: 0.45 });
  const chrome = std("#eef2f3", { roughness: 0.3, metalness: 0.4 });
  mesh(
    new THREE.CylinderGeometry(0.19, 0.22, 0.05, 32),
    fanBody,
    fan,
    0,
    0.025,
    0,
  );
  rod([0, 0.05, 0], [0, 1.26, 0], 0.02, chrome, fan, 12);
  const fanHead = new THREE.Group();
  fanHead.position.y = 1.32;
  fanHead.rotation.y = Math.PI / 2;
  fan.add(fanHead);
  mesh(ball(0.075, 20, 14), fanBody, fanHead).scale.z = 1.35;
  for (const z of [0.06, 0.17])
    mesh(new THREE.TorusGeometry(0.22, 0.005, 6, 48), chrome, fanHead, 0, 0, z);
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    const x = Math.cos(a) * 0.22;
    const y = Math.sin(a) * 0.22;
    rod([0, 0, 0.19], [x, y, 0.17], 0.0022, chrome, fanHead, 4);
    rod([x, y, 0.06], [x, y, 0.17], 0.0022, chrome, fanHead, 4);
  }
  mesh(
    new THREE.CylinderGeometry(0.035, 0.035, 0.012, 20).rotateX(Math.PI / 2),
    fanBody,
    fanHead,
    0,
    0,
    0.195,
  );
  const rotor = new THREE.Group();
  rotor.position.z = 0.115;
  fanHead.add(rotor);
  const bladeMat = std("#bfe7de", { roughness: 0.4 });
  for (let i = 0; i < 3; i++) {
    const h = new THREE.Group();
    h.rotation.z = (i / 3) * Math.PI * 2;
    rotor.add(h);
    const b = mesh(ball(1, 16, 10), bladeMat, h, 0, 0.1, 0);
    b.scale.set(0.065, 0.1, 0.01);
    b.rotation.y = 0.45;
  }
  mesh(ball(0.03, 14, 10), fanBody, rotor);
  pickable(fan, "fan");
  // puffs of wind, stretched along the way they blow
  const windPaths: THREE.Curve<THREE.Vector3>[] = [];
  for (let i = 0; i < 9; i++) {
    const y = 1.05 + (i / 8) * 0.6 + (r() - 0.5) * 0.05;
    const z = pz + (r() - 0.3) * 0.5;
    const x0 = FAN[0] + 0.25;
    const x1 = px + 0.55;
    windPaths.push(
      path([
        vec(x0, y, z),
        vec((x0 + x1) / 2, y + 0.04 * Math.sin(i), z),
        vec(x1, y - 0.02, z),
      ]),
    );
  }
  const wind = new Drops(group, windPaths, 27, "#8fd0f5", 0.012, 1.9);
  wind.mesh.geometry.dispose();
  wind.mesh.geometry = ball(1, 10, 6).scale(4.5, 0.55, 0.55);

  /* the watering can: it waits on the floor, and flies up to water the soil */
  const can = new THREE.Group();
  group.add(can);
  const canMat = std("#3aa57a", { roughness: 0.35, metalness: 0.35 });
  mesh(
    new THREE.CylinderGeometry(0.075, 0.085, 0.2, 28),
    canMat,
    can,
    0,
    0.1,
    0,
  ).scale.z = 0.82;
  mesh(
    new THREE.TorusGeometry(0.075, 0.006, 6, 28).rotateX(Math.PI / 2),
    canMat,
    can,
    0,
    0.2,
    0,
  ).scale.z = 0.82;
  mesh(
    new THREE.TorusGeometry(0.075, 0.01, 8, 24, Math.PI),
    canMat,
    can,
    0.015,
    0.2,
    0,
  );
  rod([-0.065, 0.05, 0], [-0.25, 0.24, 0], 0.012, canMat, can, 10);
  mesh(
    new THREE.CylinderGeometry(0.03, 0.014, 0.035, 18),
    canMat,
    can,
    -0.262,
    0.252,
    0,
  ).rotation.z = 0.77;
  const spout = new THREE.Object3D();
  spout.position.set(-0.274, 0.264, 0);
  can.add(spout);
  pickable(can, "can");
  const REST = vec(-7.08, 0, 0.98);
  const POUR = vec(...CAN);
  can.position.copy(POUR);
  can.rotation.z = 0.62;
  group.updateMatrixWorld(true);
  const rose = spout.getWorldPosition(new THREE.Vector3());
  can.position.copy(REST);
  can.rotation.z = 0;
  const pourPaths: THREE.Curve<THREE.Vector3>[] = [];
  for (let i = 0; i < 6; i++) {
    const a = rose
      .clone()
      .add(vec((r() - 0.5) * 0.02, -0.01, (r() - 0.5) * 0.03));
    const e = vec(
      rose.x - 0.04 + (r() - 0.5) * 0.08,
      SOIL_TOP + 0.004,
      pz + 0.12 + (r() - 0.5) * 0.14,
    );
    pourPaths.push(
      path([
        a,
        vec((a.x + e.x) / 2 - 0.03, a.y - (a.y - e.y) * 0.3, (a.z + e.z) / 2),
        e,
      ]),
    );
  }
  const pour = new Drops(group, pourPaths, 30, "#6db6f2", 0.011, 1.5);

  /* what travels through the plant: water up from the roots, food down from the leaves */
  const stemR = (y: number) => 0.03 - 0.014 * clamp01((y - SOIL_TOP) / STEM_H);
  const stemFront = (y: number, dx: number) =>
    vec(px + dx, y, pz + stemR(y) + 0.012);
  const lift = vec(0, 0, 0.006);
  /** From the tip of side root k, back along it and up the main root to the top of the soil. */
  const rootUp = (k: number) => [
    ...sample(sides[k].c, 1, 0, 8, lift),
    ...sample(main, sides[k].from, 0, 3, lift).slice(1),
  ];
  /** Up the front of the stem from the soil to height y. */
  const stemUp = (y: number, dx: number) =>
    Array.from({ length: 5 }, (_, i) =>
      stemFront(SOIL_TOP + 0.01 + (y - SOIL_TOP - 0.01) * (i / 4), dx),
    );
  /** Along the top of leaf i, from its stalk out towards its tip. */
  const along = (i: number) => {
    const l = leaves[i];
    return Array.from({ length: 6 }, (_, k) => {
      const t = 0.06 + 0.74 * (k / 5);
      return l.leaf.localToWorld(
        vec(0, l.len * t, CURL * l.len * t * t - 0.014),
      );
    });
  };
  const nodeY = (i: number) => SOIL_TOP + leaves[i].f * STEM_H;
  const upPaths = [
    [1, 0],
    [2, 1],
    [4, 2],
    [5, 3],
  ].map(([leaf, root]) =>
    path([...rootUp(root), ...stemUp(nodeY(leaf), -0.009), ...along(leaf)]),
  );
  const downPaths = [
    [0, 4],
    [3, 5],
    [5, 6],
    [6, 7],
  ].map(([leaf, root]) =>
    path(
      [
        ...rootUp(root),
        ...stemUp(nodeY(leaf), 0.009),
        ...along(leaf),
      ].reverse(),
    ),
  );
  const up = new Drops(group, upPaths, 36, "#3d8fe6", 0.015, 0.26);
  const down = new Drops(group, downPaths, 36, "#f2b01e", 0.015, 0.26);
  // the water the can pours soaks down to the root tips, and the roots drink it up the stem
  const drinkPaths = [0, 1, 2, 3, 5].map((k) => {
    const tip = sides[k].tip;
    return path([
      vec(tip.x + 0.02, SOIL_TOP - 0.015, RZ + 0.006),
      vec(tip.x + 0.012, (SOIL_TOP + tip.y) / 2, RZ + 0.006),
      ...rootUp(k),
      ...stemUp(SOIL_TOP + 0.55, 0),
    ]);
  });
  const drink = new Drops(group, drinkPaths, 30, "#3d8fe6", 0.013, 0.2);

  let gustS = 0;
  let fanSpeed = 0;
  let wet = 0;
  let flowS = 0;
  let seepS = 0;
  let glowS = 0;
  return {
    group,
    update: ({ t, dt, still }) => {
      const tt = t * still;
      // the fan blows on the sunflower in the step about holding on, and when tapped
      const ch = stepClock("hold");
      const gust =
        ch < 0
          ? 0
          : range(ch, 0.2, 0.9) * (still ? swing(ch - 0.5, 3.6, 0.16) : 0.6);
      gustS = ease(gustS, gust, 5, dt);
      const kick = Math.max(0, 1 - since("fan") / 2.5);
      fanSpeed = ease(fanSpeed, ch < 0 ? 0 : 26, 1.6, dt);
      rotor.rotation.z -= (fanSpeed + kick * 22) * dt * still;
      const push = Math.max(gustS, kick * 0.5);
      wind.update(tt, push);
      // it leans away from the wind and springs back, while its roots hold on
      const flutter = Math.sin(t * 11) * 0.05 * push * still;
      const sway = Math.sin(t * 0.7) * 0.02 * still;
      stalk.bend(
        0,
        -0.55 * push + flutter + sway + wobble("sunflower") * 0.12,
        -0.35,
      );
      head.rotation.y = wobble("sunflower") * 0.25;
      for (const [i, l] of leaves.entries())
        l.leaf.rotation.x =
          Math.PI / 2 -
          l.tilt +
          Math.sin(t * 13 + i * 1.7) * 0.2 * push * still;

      // the watering can flies up and pours, over and over while the reader is on the step about drinking
      const cd = stepClock("drink");
      const lp = cd < 0 ? -1 : still ? cd % 9 : 3;
      const tc = since("can");
      const tapPose =
        tc < 2.6 ? range(tc, 0, 0.5) * (1 - range(tc, 2, 2.6)) : 0;
      const tapPour =
        tc < 2.6 ? range(tc, 0.5, 0.7) * (1 - range(tc, 1.6, 1.9)) : 0;
      const pose = Math.max(
        lp < 0 ? 0 : range(lp, 0.2, 1.2) * (1 - range(lp, 5.2, 6.2)),
        tapPose,
      );
      const pouring = Math.max(
        lp < 0 ? 0 : range(lp, 1.2, 1.5) * (1 - range(lp, 4.4, 4.8)),
        tapPour,
      );
      can.position.lerpVectors(REST, POUR, pose);
      can.position.y += Math.sin(pose * Math.PI) * 0.18;
      can.rotation.z = 0.62 * range(pose, 0.55, 1);
      pour.update(tt, pouring);
      if (!still) wet = cd >= 0 ? 1 : 0;
      else if (pouring > 0.3) wet = Math.min(1, wet + dt * 0.5);
      else if (cd < 0) wet = Math.max(0, wet - dt * 0.12);
      wetMat.opacity = wetSideMat.opacity = 0.6 * smooth(wet);
      wetTop.scale.set(0.5 + 0.5 * wet, 0.5 + 0.5 * wet, 1);
      wetSide.scale.y = Math.max(wet, 0.001);
      seepS = ease(seepS, cd >= 0 ? range(cd, 1.8, 2.6) : 0, 4, dt);
      drink.update(tt, seepS);

      // water up and food down, in the step about passing things along
      const ct = stepClock("together");
      flowS = ease(flowS, ct >= 0 ? range(ct, 0.2, 0.9) : 0, 4, dt);
      up.update(tt, flowS);
      down.update(tt, flowS);
      glowS = ease(glowS, Math.max(gustS * 0.8, seepS * 0.5), 4, dt);
      rootMat.emissiveIntensity = 0.45 * glowS;

      // labels
      at("roots", [px - 0.3, 0.33, RZ + 0.03], [0, 0, 0]);
      at("wind", FAN, [0.55, 1.75, 0]);
      if (live.story <= placeOf("drink")) {
        at("stem", stemSpot.getWorldPosition(tmp.a), [0.13, 0, 0.05]);
        const l = leaves[2];
        at(
          "leaves",
          l.leaf.localToWorld(tmp.b.set(0, l.len * 0.9, 0)),
          [-0.05, 0.08, 0],
        );
        at("flower", head.getWorldPosition(tmp.c), [0, 0.37, 0]);
        if (isAt("drink")) at("water", [-7.56, 0.98, 1.32], [0, 0, 0]);
        else at("water", stemFront(1.0, -0.15), [0, 0, 0]);
        at("food", stemFront(1.45, 0.15), [0, 0, 0]);
      }
    },
  };
}

/* ------------------------------------------------------------------ the stem: dyed flowers, and a bean that leans */

function stemStation(env: THREE.Texture): Part {
  const group = new THREE.Group();
  const r = rng(41);
  const stemMat = std("#6aa84f", { roughness: 0.6 });
  const cutLeaf = leafMaterial("#5ea548");
  const white = new THREE.Color("#ffffff");

  /* white flowers standing in blue water and red water */
  const cuts: {
    petals: THREE.MeshStandardMaterial;
    tint: THREE.Color;
    drops: Drops;
  }[] = [];
  let stemSpot = new THREE.Vector3();
  const JARS = [
    {
      at: JAR_BLUE,
      water: "#2c6ee0",
      tint: "#7ea6ff",
      stems: [
        [-0.03, -0.12, 1.27],
        [0.025, 0.07, 1.15],
      ],
    },
    {
      at: JAR_RED,
      water: "#e02c3c",
      tint: "#ff7f9e",
      stems: [
        [-0.02, -0.05, 1.18],
        [0.03, 0.13, 1.29],
      ],
    },
  ] as const;
  for (const [j, J] of JARS.entries()) {
    jar(group, 0.07, JAR_H, J.water, 0.62, env).group.position.fromArray(J.at);
    const [x, , z] = J.at;
    for (const [k, [x0, x1, top]] of J.stems.entries()) {
      const end = vec(x + x1, top, z + 0.07);
      const c = path([
        vec(x + x0, BENCH_TOP + 0.02, z - 0.01),
        vec(x + x0 + (x1 - x0) * 0.3, BENCH_TOP + JAR_H + 0.03, z + 0.015),
        vec(x + x1 * 0.92, top - 0.06, z + 0.06),
        end,
      ]);
      mesh(new THREE.TubeGeometry(c, 28, 0.0045, 6), stemMat, group);
      const d = daisy(group, 0.056);
      d.group.position.copy(end);
      d.group.lookAt(end.x + x1 * 3, end.y + 0.9, end.z + 2.6);
      const node = new THREE.Group();
      node.position.copy(c.getPointAt(0.55));
      group.add(node);
      addLeaf(node, 0.075, 0.03, cutLeaf, (k ? 1 : -1) * 1.2, 0.7, 0.2);
      cuts.push({
        petals: d.petals,
        tint: new THREE.Color(J.tint),
        drops: new Drops(group, [c], 4, J.water, 0.009, 0.09),
      });
      if (j === 1 && k === 1) stemSpot = c.getPointAt(0.62);
    }
  }

  /* a bean in a pot with a star on it, so you can see when the pot is turned */
  const turn = new THREE.Group();
  turn.position.fromArray(REACH_POT);
  group.add(turn);
  const rp = pot(turn, 0.075, 0.1, "#d4774a");
  mesh(
    new THREE.CircleGeometry(0.02, 5),
    std("#ffd447", { roughness: 0.5 }),
    rp.group,
    0,
    0.05,
    0.066,
  ).rotation.x = 0.19;
  const beanLeaf = leafMaterial("#4f9d36");
  const bean = new Stalk(
    turn,
    0.36,
    0.0075,
    0.005,
    std("#5aa23c", { roughness: 0.6 }),
    10,
  );
  bean.group.position.y = rp.top;
  for (const s of [0, Math.PI])
    addLeaf(bean.node(0.5), 0.075, 0.062, beanLeaf, s + 0.3, 0.35, 0.25);
  for (const s of [-1, 1])
    addLeaf(bean.tip, 0.1, 0.082, beanLeaf, (s * Math.PI) / 2, 0.45, 0.25);
  const beanSpot = bean.node(0.55);
  // sunlight comes from the upper left
  const sun = vec(REACH_POT[0] - 0.8, REACH_POT[1] + 0.72, REACH_POT[2] + 0.42);
  const rays = Array.from({ length: 4 }, () => ({
    ray: new Ray(group, "#ffc93a", 0.011),
    a: sun
      .clone()
      .add(vec((r() - 0.5) * 0.12, (r() - 0.5) * 0.12, (r() - 0.5) * 0.1)),
    b: vec(
      REACH_POT[0] - 0.1 + (r() - 0.5) * 0.12,
      REACH_POT[1] + 0.26 + r() * 0.16,
      REACH_POT[2] + 0.02 + (r() - 0.5) * 0.1,
    ),
  }));

  let dyed = 0;
  let dropS = 0;
  let sunS = 0;
  let rot = 0;
  let lean = 0.85;
  let rot0 = 0;
  let wasIn = false;
  return {
    group,
    update: (f) => {
      const { t, dt, still } = f;
      // the coloured water climbs the stems, and the petals slowly take its colour
      const cp = stepClock("pipe");
      dyed = progress(dyed, "pipe", range(cp, 2.5, 7.5), f);
      dropS = ease(dropS, cp >= 0 ? range(cp, 0.3, 1) : 0, 4, dt);
      for (const c of cuts) {
        c.petals.color.copy(white).lerp(c.tint, dyed);
        c.drops.update(t * still, dropS);
      }

      // the bean leans to the light; the pot is turned round, and the stem bends back to the light again
      const cr = stepClock("reach");
      const on = cr >= 0 && still > 0;
      const TURN = Math.PI * 2;
      if (on && !wasIn) rot0 = Math.round(rot / TURN) * TURN;
      wasIn = on;
      if (on) {
        const k = Math.floor(cr / 10);
        const local = cr - k * 10;
        rot = rot0 + (k + range(local, 1.4, 2.6)) * Math.PI;
        lean = 0.85 * (k % 2 ? -1 : 1) * (1 - 2 * range(local, 3.2, 7.4));
      } else {
        const home = Math.round(rot / TURN) * TURN;
        rot = still ? ease(rot, home, 3, dt) : home;
        lean = still ? ease(lean, 0.85, 3, dt) : 0.85;
      }
      turn.rotation.y = rot;
      bean.bend(0, lean, 0.7);
      sunS = ease(sunS, cr >= 0 ? range(cr, 0.2, 0.8) : 0, 4, dt);
      for (const s of rays) s.ray.set(s.a, s.b, 1, sunS);

      // labels: the stem label glides from the flower's stem to the bean's as the view moves between them
      at(
        "dye",
        [JAR_BLUE[0] - 0.13, BENCH_TOP + 0.09, JAR_BLUE[2] + 0.1],
        [0, 0, 0],
      );
      at("light", sun, [0, 0.07, 0]);
      if (isAt("pipe", "reach")) {
        const k = clamp01(
          (live.key.look[0] - KEYS.pipe.look[0]) /
            (KEYS.reach.look[0] - KEYS.pipe.look[0]),
        );
        const a = tmp.a.copy(stemSpot).add(tmp.c.set(0.08, 0, 0.03));
        const b = beanSpot
          .getWorldPosition(tmp.b)
          .add(tmp.c.set(0.09, -0.02, 0.04));
        at("stem", a.lerp(b, smooth(k)), [0, 0, 0]);
      }
    },
  };
}

/* ------------------------------------------------------------------ the leaves: a leaf's kitchen, and no light */

function leafStation(): Part {
  const group = new THREE.Group();
  const r = rng(53);

  /* one big leaf growing out of a big pot, turned to the reader */
  const bigPot = pot(group, 0.22, 0.34, "#c46d45");
  bigPot.group.position.set(LEAF[0] - 0.28, 0, LEAF[2]);
  const TILT = -0.42;
  const W = 0.74;
  const L = LEAF_LEN;
  const CURL = 0.1;
  const FOLD = 0.1;
  const rig = new THREE.Group();
  rig.position.set(
    LEAF[0] - Math.sin(-TILT) * (L / 2),
    LEAF[1] - Math.cos(TILT) * (L / 2),
    LEAF[2],
  );
  rig.rotation.z = TILT;
  group.add(rig);
  mesh(leafGeometry(L, W, CURL, FOLD), leafMaterial("#57ab3c"), rig);
  group.updateMatrixWorld(true);
  const soil = rig.worldToLocal(vec(LEAF[0] - 0.26, bigPot.top, LEAF[2]));
  const stalk = path([
    soil,
    soil
      .clone()
      .multiplyScalar(0.5)
      .add(vec(-0.025, 0, 0.015)),
    vec(0, -0.004, 0),
  ]);
  mesh(
    taperTube(stalk, 20, 0.024, 0.014, 10),
    std("#4f9638", { roughness: 0.6 }),
    rig,
  );

  /** A point on the leaf's face (in the leaf's own frame), lifted towards the reader. */
  const onLeaf = (x: number, y: number, lift = 0.016) =>
    vec(x, y, CURL * L * (y / L) ** 2 - FOLD * Math.abs(x) + lift);
  /** The leaf's picture is drawn on a 256 by 512 canvas; this finds a canvas point on the leaf. */
  const px = (cx: number, cy: number) =>
    new THREE.Vector2(((cx - 128) / 256) * W, ((512 - cy) / 512) * L);
  /** Along side vein k on side s, from the midrib out to `upto` of the way to its end. */
  const vein = (k: number, s: number, upto = 0.85) => {
    const y0 = 430 - k * 56;
    const q = new THREE.QuadraticBezierCurve(
      px(128, y0),
      px(128 + s * 50, y0 - 30),
      px(128 + s * (100 - k * 8), y0 - 70),
    );
    return Array.from({ length: 6 }, (_, i) => {
      const p = q.getPoint((i / 5) * upto);
      return onLeaf(p.x, p.y);
    });
  };
  const veinStart = (k: number) => px(128, 430 - k * 56).y;
  const midrib = (y0: number, y1: number, dx: number) =>
    Array.from({ length: 4 }, (_, i) => onLeaf(dx, y0 + (y1 - y0) * (i / 3)));
  const stalkPts = (dx: number) => sample(stalk, 0, 0.96, 6, vec(dx, 0, 0.02));
  const veins: [number, number][] = [];
  for (let k = 0; k < 5; k++) for (const s of [-1, 1]) veins.push([k, s]);
  // water comes up the stalk and spreads out along the veins; sugar is gathered and carried back down
  const waterPaths = veins.map(([k, s]) =>
    path([
      ...stalkPts(-0.009),
      ...midrib(0.02, veinStart(k), -0.009),
      ...vein(k, s).slice(1),
    ]),
  );
  const foodPaths = veins.map(([k, s]) =>
    path([
      ...vein(k, s, 0.8).reverse(),
      ...midrib(veinStart(k) - 0.02, 0.02, 0.009),
      ...stalkPts(0.009).reverse(),
      soil.clone().add(vec(0.009, -0.05, 0)),
    ]),
  );
  const water = new Drops(rig, waterPaths, 40, "#3a8fe8", 0.019, 0.2);
  const food = new Drops(rig, foodPaths, 40, "#f2b21c", 0.019, 0.2);
  const toWorld = (p: THREE.Vector3) => rig.localToWorld(p.clone());

  // sunlight, from the upper left
  const sun = vec(LEAF[0] - 1.0, 1.95, LEAF[2] + 0.6);
  const rays = [
    [-0.12, 0.35],
    [0.1, 0.5],
    [-0.08, 0.7],
    [0.14, 0.82],
    [0.02, 0.6],
    [0.18, 0.3],
  ].map(([x, y]) => ({
    ray: new Ray(group, "#ffc93a", 0.014),
    a: sun
      .clone()
      .add(vec((r() - 0.5) * 0.16, (r() - 0.5) * 0.16, (r() - 0.5) * 0.1)),
    b: toWorld(onLeaf(x, y * L, 0)),
  }));
  // carbon dioxide drifts in from the air on the right; oxygen floats out at the top
  const air = new Floaters(
    group,
    Array.from({ length: 10 }, () => [
      vec(
        LEAF[0] + 0.95 + r() * 0.3,
        0.95 + r() * 0.55,
        LEAF[2] + 0.15 + r() * 0.2,
      ),
      toWorld(onLeaf(0.05 + r() * 0.15, (0.25 + r() * 0.45) * L, 0)),
    ]),
    "#98a2b6",
    0.028,
    4.5,
  );
  const oxygen = new Floaters(
    group,
    Array.from({ length: 10 }, () => [
      toWorld(onLeaf(r() * 0.2, (0.6 + r() * 0.35) * L, 0.01)),
      vec(
        LEAF[0] + 0.5 + r() * 0.4,
        1.85 + r() * 0.2,
        LEAF[2] + 0.1 + r() * 0.2,
      ),
    ]),
    "#5cc6f2",
    0.026,
    4,
  );

  /* two beans sown on the same day: one grown in the sun, one in a cupboard */
  const sunPot = pot(group, 0.075, 0.1, "#cf7449");
  sunPot.group.position.fromArray(SUN_POT);
  const greenLeaf = leafMaterial("#3d8c2c");
  const sunBean = new Stalk(
    sunPot.group,
    0.3,
    0.009,
    0.006,
    std("#4f9a35", { roughness: 0.6 }),
    8,
  );
  sunBean.group.position.y = sunPot.top;
  for (const s of [0, Math.PI])
    addLeaf(sunBean.node(0.35), 0.08, 0.066, greenLeaf, s + 0.2, 0.3, 0.25);
  for (const s of [-1, 1])
    addLeaf(
      sunBean.node(0.7),
      0.1,
      0.082,
      greenLeaf,
      (s * Math.PI) / 2,
      0.35,
      0.25,
    );
  for (const s of [0, Math.PI])
    addLeaf(sunBean.tip, 0.11, 0.09, greenLeaf, s - 0.3, 0.5, 0.25);
  sunBean.bend(0.04, -0.05, 0);

  const cb = new THREE.Group();
  cb.position.fromArray(CUPBOARD);
  group.add(cb);
  const CW = 0.5;
  const CH = 0.6;
  const CD = 0.4;
  const paint = std("#ece4cf", { roughness: 0.6 });
  const inside = std("#3a2f27", { roughness: 0.95 });
  /** A board painted outside and dark on its face `dark` (+x, -x, +y, -y, +z, -z), the side that faces in. */
  const board = (
    w: number,
    h: number,
    d: number,
    x: number,
    y: number,
    z: number,
    dark: number,
  ) => {
    const mats: THREE.Material[] = Array.from({ length: 6 }, (_, i) =>
      i === dark ? inside : paint,
    );
    return mesh(new THREE.BoxGeometry(w, h, d), mats, cb, x, y, z);
  };
  board(CW, CH, 0.02, 0, CH / 2, -CD / 2 + 0.01, 4);
  board(0.02, CH, CD, -CW / 2 + 0.01, CH / 2, 0, 0);
  board(0.02, CH, CD, CW / 2 - 0.01, CH / 2, 0, 1);
  board(CW, 0.02, CD, 0, CH - 0.01, 0, 3);
  board(CW, 0.02, CD, 0, 0.01, 0, 2);
  const hinge = new THREE.Group();
  hinge.position.set(CW / 2, 0, CD / 2);
  cb.add(hinge);
  mesh(box(CW, CH, 0.02, 0.006), paint, hinge, -CW / 2, CH / 2, 0.01);
  mesh(
    box(CW - 0.1, CH - 0.1, 0.012, 0.004),
    std("#f6f0de", { roughness: 0.55 }),
    hinge,
    -CW / 2,
    CH / 2,
    0.024,
  );
  mesh(
    ball(0.016, 14, 10),
    std("#c9a05a", { roughness: 0.35, metalness: 0.6 }),
    hinge,
    -CW + 0.05,
    CH / 2,
    0.04,
  );
  const palePot = pot(cb, 0.055, 0.08, "#cf7449");
  palePot.group.position.set(0, 0.02, -0.02);
  const paleBean = new Stalk(
    palePot.group,
    0.44,
    0.0042,
    0.003,
    std("#e6dd96", { roughness: 0.7 }),
    10,
  );
  paleBean.group.position.y = palePot.top;
  const paleLeaf = leafMaterial("#ece39a");
  for (const s of [-1, 1])
    addLeaf(paleBean.tip, 0.036, 0.028, paleLeaf, (s * Math.PI) / 2, -0.2, 0.4);
  paleBean.bend(0.35, 0.12, 1);
  const paleSpot = paleBean.node(0.55);
  const sunTop = sunBean.tip;

  let sunS = 0;
  let waterS = 0;
  let airS = 0;
  let foodS = 0;
  let oxyS = 0;
  let door = 0;
  return {
    group,
    update: ({ t, dt, still }) => {
      const tt = t * still;
      rig.rotation.z = TILT + Math.sin(t * 0.8) * 0.012 * still;
      // sunlight first, then water and carbon dioxide going in, then food and oxygen coming out
      const ck = stepClock("kitchen");
      const step = (a: number, b: number) => (ck < 0 ? 0 : range(ck, a, b));
      sunS = ease(sunS, step(0.2, 0.8), 4, dt);
      waterS = ease(waterS, step(0.6, 1.4), 4, dt);
      airS = ease(airS, step(1, 1.8), 4, dt);
      foodS = ease(foodS, step(2.2, 3), 4, dt);
      oxyS = ease(oxyS, step(2.4, 3.2), 4, dt);
      for (const s of rays) s.ray.set(s.a, s.b, 1, sunS);
      water.update(tt, waterS);
      air.update(tt, airS);
      food.update(tt, foodS);
      oxygen.update(tt, oxyS);

      // the cupboard door opens on the pale bean
      const cd = stepClock("dark");
      door = ease(door, cd < 0 ? 0 : still ? range(cd, 0.5, 1.6) : 1, 4, dt);
      hinge.rotation.y = 1.9 * door;

      at("sunlight", sun, [0, 0.08, 0]);
      at("air", [LEAF[0] + 1.1, 1.18, LEAF[2] + 0.25], [0, 0, 0]);
      at("oxygen", [LEAF[0] + 0.78, 2.0, LEAF[2] + 0.2], [0, 0, 0]);
      at("sunny", sunTop.getWorldPosition(tmp.a), [-0.08, 0.12, 0.08]);
      at("dark", paleSpot.getWorldPosition(tmp.b), [0, -0.02, 0.32]);
      seen.sunlight = sunS;
      seen.air = airS;
      seen.oxygen = oxyS;
      seen.dark = door;
      if (isAt("kitchen")) {
        at("water", toWorld(stalk.getPointAt(0.35)), [-0.13, 0, 0.03]);
        at("food", toWorld(onLeaf(0.17, 0.12)), [0, 0, 0]);
        seen.water = waterS;
        seen.food = foodS;
      } else seen.water = seen.food = 1;
    },
  };
}

/* ------------------------------------------------------------------ flowers, fruit and seeds */

type Mats = {
  stem: THREE.Material;
  leaf: THREE.Material;
  cane: THREE.Material;
};

/** A tomato leaf: a stalk with leaflets in pairs along it and one at the end. */
function compoundLeaf(
  node: THREE.Object3D,
  yaw: number,
  len: number,
  mats: Mats,
  leaflet: THREE.BufferGeometry,
) {
  const hinge = new THREE.Group();
  hinge.rotation.y = yaw;
  node.add(hinge);
  const arm = new THREE.Group();
  arm.rotation.x = Math.PI / 2 - 0.35;
  hinge.add(arm);
  mesh(
    new THREE.CylinderGeometry(0.0035, 0.005, len, 6),
    mats.stem,
    arm,
    0,
    len / 2,
    0,
  );
  for (const [k, d] of [0.3, 0.55, 0.8].entries())
    for (const s of [-1, 1]) {
      const l = mesh(leaflet, mats.leaf, arm, 0, len * d, 0);
      l.rotation.z = s * (Math.PI / 2 - 0.55);
      l.scale.setScalar(1 - k * 0.1);
    }
  mesh(leaflet, mats.leaf, arm, 0, len, 0);
}

/** A tomato plant in a big pot, tied to a cane, with a bunch of three flowers held out to the front. */
function tomatoPlant(
  parent: THREE.Object3D,
  base: V3,
  seed: number,
  trussAt: number,
  mats: Mats,
) {
  const r = rng(seed);
  const g = new THREE.Group();
  g.position.fromArray(base);
  parent.add(g);
  const tp = pot(g, 0.19, 0.32, "#c66e46");
  rod([0.06, tp.top, -0.07], [0.06, 1.3, -0.07], 0.007, mats.cane, g, 6);
  const stalk = new Stalk(g, 0.95, 0.015, 0.008, mats.stem, 10);
  stalk.group.position.y = tp.top;
  const leaflet = leafGeometry(0.085, 0.048, 0.25, 0.2);
  for (let i = 0; i < 6; i++)
    compoundLeaf(
      stalk.node(0.12 + i * 0.14),
      (i % 2 ? 1 : -1) * (Math.PI / 2 - 0.45) + (r() - 0.5) * 0.4,
      0.3 - i * 0.025,
      mats,
      leaflet,
    );
  const truss = new THREE.Group();
  stalk.node(trussAt).add(truss);
  rod([0, 0, 0], [0.01, -0.01, 0.1], 0.004, mats.stem, truss, 6);
  const SPOTS: V3[] = [
    [0, -0.035, 0.16],
    [-0.065, -0.06, 0.13],
    [0.07, -0.07, 0.12],
  ];
  const blooms = SPOTS.map((p) => {
    rod([0.01, -0.01, 0.1], p, 0.0028, mats.stem, truss, 5);
    const b = tomatoFlower(truss, 0.048);
    b.group.position.fromArray(p);
    b.group.rotation.x = 0.35;
    return b;
  });
  return { group: g, blooms };
}

function flowerStation(env: THREE.Texture): Part {
  const group = new THREE.Group();
  const r = rng(61);
  const mats: Mats = {
    stem: std("#5f9a3c", { roughness: 0.6 }),
    leaf: leafMaterial("#4a8f34"),
    cane: std("#d6bd84", { roughness: 0.7 }),
  };

  /* two tomatoes for Bumble to visit, and the pollen she carries from one to the other */
  const A = tomatoPlant(group, TOMATO_A, 51, 0.78, mats);
  const B = tomatoPlant(group, TOMATO_B, 57, 0.74, mats);
  group.updateMatrixWorld(true);
  const flowerA = A.blooms[0].group.getWorldPosition(new THREE.Vector3());
  const flowerB = B.blooms[0].group.getWorldPosition(new THREE.Vector3());
  const toward = vec(0, 0.035, 0.13);
  const visitA = flowerA.clone().add(toward);
  const visitB = flowerB.clone().add(toward);
  const grainMat = std("#ffc21f", {
    emissive: "#ffb000",
    emissiveIntensity: 0.5,
    roughness: 0.6,
  });
  const grainGeo = ball(1, 8, 6);
  const grains = Array.from({ length: 18 }, (_, i) => {
    const m = mesh(grainGeo, grainMat, group);
    m.userData.noShadow = true;
    m.visible = false;
    return {
      m,
      j: vec((r() - 0.5) * 0.05, (r() - 0.5) * 0.04, (r() - 0.5) * 0.04),
      ph: i / 18,
    };
  });
  /** Grains of pollen moving from `a` to `b` over a visit that runs from `t0` to `t1` seconds into the loop. */
  const carry = (
    ph: number,
    t0: number,
    t1: number,
    a: THREE.Vector3,
    b: THREE.Vector3,
  ) => {
    const on = ph > t0 && ph < t1;
    const fade = range(ph, t0, t0 + 0.3) * (1 - range(ph, t1 - 0.3, t1));
    for (const g of grains) {
      g.m.visible = on;
      if (!on) continue;
      const u = ((ph - t0) / 0.9 + g.ph) % 1;
      g.m.position.lerpVectors(a, b, u).addScaledVector(g.j, 1 - u * 0.5);
      g.m.position.y += Math.sin(u * Math.PI) * 0.03;
      g.m.scale.setScalar(
        0.0065 * fade * Math.min(1, u / 0.15, (1 - u) / 0.15),
      );
    }
  };

  /* the third tomato, whose flowers turn into fruit */
  const C = tomatoPlant(group, TOMATO_C, 63, 0.6, mats);
  const GREEN = new THREE.Color("#7cb342");
  const ORANGE = new THREE.Color("#f08a24");
  const RED = new THREE.Color("#e03a2a");
  const fruits = C.blooms.map((b) => {
    const m = std("#7cb342", { roughness: 0.32 });
    const fruit = mesh(ball(0.046, 26, 18), m, b.group, 0, -0.004, -0.012);
    fruit.visible = false;
    return { b, m, fruit };
  });

  /* a tomato cut in half on a board, full of seeds, on a crate with the sprouting jar */
  mesh(
    box(1.2, CRATE_H, 0.55, 0.01),
    std("#ffffff", { map: slatTexture([1, 1], 1), roughness: 0.8 }),
    group,
    7.35,
    CRATE_H / 2,
    1.32,
  );
  mesh(
    box(0.34, 0.022, 0.2, 0.006),
    std("#d9b27c", { roughness: 0.7 }),
    group,
    HALF[0],
    CRATE_H + 0.011,
    HALF[2],
  );
  const skin = std("#e0392b", { roughness: 0.3 });
  const domeGeo = new THREE.SphereGeometry(
    0.068,
    28,
    14,
    0,
    Math.PI * 2,
    0,
    Math.PI / 2,
  );
  const half = new THREE.Group();
  half.position.set(HALF[0] - 0.05, CRATE_H + 0.022 + 0.047, HALF[2]);
  half.rotation.x = -0.75;
  group.add(half);
  mesh(domeGeo.clone().rotateX(-Math.PI / 2), skin, half).scale.z = 0.9;
  mesh(
    new THREE.CircleGeometry(0.068, 36),
    std("#ffffff", { map: tomatoCutTexture(), roughness: 0.45 }),
    half,
    0,
    0,
    0.001,
  );
  const other = mesh(
    domeGeo,
    skin,
    group,
    HALF[0] + 0.1,
    CRATE_H + 0.022,
    HALF[2] - 0.03,
  );
  other.scale.y = 0.9;
  const calyx = std("#4e9a3a", { roughness: 0.6, side: THREE.DoubleSide });
  for (let i = 0; i < 5; i++) {
    const g = new THREE.Group();
    g.position.set(HALF[0] + 0.1, CRATE_H + 0.022 + 0.061, HALF[2] - 0.03);
    g.rotation.y = (i / 5) * Math.PI * 2;
    group.add(g);
    mesh(leafGeometry(0.035, 0.012, 0.15, 0), calyx, g).rotation.x =
      Math.PI / 2 - 0.25;
  }

  /* a mung bean between damp paper and the glass of a jar, where you can watch it sprout */
  const sj = new THREE.Group();
  sj.position.fromArray(SPROUT);
  group.add(sj);
  const JR = 0.075;
  jar(sj, JR, 0.2, "#9fd3f0", 0.12, env);
  mesh(
    new THREE.CylinderGeometry(0.058, 0.058, 0.17, 24, 1, true),
    std("#f3efe6", { roughness: 0.95, side: THREE.DoubleSide }),
    sj,
    0,
    0.095,
    0,
  );
  const seed = mesh(
    ball(1, 18, 12),
    std("#5d8c33", { roughness: 0.45 }),
    sj,
    0,
    0.13,
    0.064,
  );
  seed.scale.set(0.017, 0.012, 0.011);
  mesh(ball(1, 10, 8), std("#f1ead2"), sj, 0.004, 0.13, 0.0745).scale.set(
    0.006,
    0.0025,
    0.002,
  );
  const rootCurve = path([
    vec(0, 0.118, 0.066),
    vec(0.004, 0.09, 0.067),
    vec(-0.006, 0.06, 0.068),
    vec(0.002, 0.032, 0.068),
    vec(0.012, 0.012, 0.066),
  ]);
  const shootCurve = path([
    vec(0, 0.142, 0.066),
    vec(0.003, 0.17, 0.067),
    vec(-0.004, 0.2, 0.066),
    vec(0, 0.25, 0.06),
    vec(0.006, 0.3, 0.05),
    vec(0.004, 0.34, 0.045),
  ]);
  const root = mesh(
    new THREE.TubeGeometry(rootCurve, 40, 0.0035, 6),
    std("#f4ecd8", { roughness: 0.6 }),
    sj,
  );
  const shoot = mesh(
    new THREE.TubeGeometry(shootCurve, 50, 0.004, 6),
    std("#a5cf6a", { roughness: 0.55 }),
    sj,
  );
  const fuzz: number[] = [];
  for (let i = 0; i < 26; i++) {
    const p = rootCurve.getPointAt(0.35 + (i / 26) * 0.55);
    const a = r() * Math.PI * 2;
    fuzz.push(
      p.x,
      p.y,
      p.z + 0.002,
      p.x + Math.cos(a) * 0.008,
      p.y + Math.sin(a) * 0.008,
      p.z + 0.002,
    );
  }
  const fuzzGeo = new THREE.BufferGeometry();
  fuzzGeo.setAttribute("position", new THREE.Float32BufferAttribute(fuzz, 3));
  const fuzzMat = new THREE.LineBasicMaterial({
    color: "#fffaf0",
    transparent: true,
    opacity: 0,
  });
  sj.add(new THREE.LineSegments(fuzzGeo, fuzzMat));
  const sprouts = new THREE.Group();
  sprouts.position.copy(shootCurve.getPointAt(1));
  sj.add(sprouts);
  const firstLeaf = leafMaterial("#7cc04f");
  for (const s of [-1, 1])
    addLeaf(sprouts, 0.045, 0.04, firstLeaf, (s * Math.PI) / 2, 0.4, 0.2);

  let fruitP = 0;
  let sproutP = 0;
  let pollen = 0;
  return {
    group,
    update: (f) => {
      const { dt, still } = f;
      // Bumble visits a flower on the first tomato, then one on the second, and back again
      const cp = stepClock("pollen");
      let load = 0;
      if (cp >= 0) {
        const ph = still ? cp % 8 : 2;
        const onB = ph >= 3.1 && ph < 6.8;
        bee.goal = onB ? visitB : visitA;
        bee.face = onB ? flowerB : flowerA;
        load = range(ph, 1.1, 2.7) * (1 - 0.6 * range(ph, 4.3, 6.3));
        const body = tmp.a.copy(bee.pos).add(tmp.b.set(0, -0.03, 0));
        if (ph < 3.1) carry(ph, 1, 2.8, flowerA, body);
        else carry(ph, 4.3, 6.4, body, flowerB);
      } else for (const g of grains) g.m.visible = false;
      pollen = ease(pollen, load, 3, dt);
      bee.pollen = pollen;

      // the flowers drop their petals and swell into green tomatoes that ripen to red
      const cf = stepClock("fruit");
      fruitP = progress(fruitP, "fruit", clamp01((cf - 0.3) / 7), f);
      for (const [i, s] of fruits.entries()) {
        const q = clamp01((fruitP - i * 0.08) / 0.84);
        const petals = 1 - range(q, 0, 0.18);
        for (const p of s.b.petals) p.scale.setScalar(Math.max(petals, 1e-3));
        s.b.cone.scale.setScalar(Math.max(1 - range(q, 0.1, 0.25), 1e-3));
        const grow = 0.12 + 0.88 * range(q, 0.12, 0.65);
        s.fruit.visible = q > 0.1;
        s.fruit.scale.set(grow, grow * 0.88, grow);
        const ripe = range(q, 0.6, 1);
        s.m.color
          .copy(GREEN)
          .lerp(ORANGE, clamp01(ripe * 2))
          .lerp(RED, clamp01(ripe * 2 - 1));
      }

      // the seed sprouts: first a root grows down, then a shoot climbs up and opens two leaves
      const cs = stepClock("sprout");
      sproutP = progress(sproutP, "sprout", clamp01((cs - 0.4) / 7), f);
      const rootU = range(sproutP, 0.08, 0.45);
      const shootU = range(sproutP, 0.42, 0.85);
      const leafU = range(sproutP, 0.8, 1);
      growTube(root, 40, 6, rootU);
      growTube(shoot, 50, 6, shootU);
      fuzzMat.opacity = 0.9 * range(rootU, 0.6, 1);
      sprouts.visible = leafU > 0.01;
      sprouts.scale.setScalar(Math.max(leafU, 1e-3));
      seed.scale
        .set(0.017, 0.012, 0.011)
        .multiplyScalar(1 + 0.15 * range(sproutP, 0, 0.1));

      // labels
      at("pollen", bee.pos, [0.15, -0.1, 0.03]);
      at("fruit", fruits[0].fruit.getWorldPosition(tmp.c), [0.02, -0.14, 0.05]);
      at("seeds", HALF, [-0.03, 0.17, 0.05]);
      at(
        "root",
        rootCurve.getPointAt(Math.max(rootU, 0.05), tmp.d).add(sj.position),
        [0.075, 0, 0.02],
      );
      at(
        "shoot",
        shootCurve.getPointAt(Math.max(shootU, 0.05), tmp.d).add(sj.position),
        [0.075, 0.02, 0],
      );
      seen.fruit = fruitP > 0.2 ? 1 : 0;
      seen.root = rootU > 0.25 ? 1 : 0;
      seen.shoot = shootU > 0.25 ? 1 : 0;
      if (isAt("pollen", "fruit", "sprout"))
        at("flower", flowerA, [-0.15, 0.12, 0]);
    },
  };
}

/* ------------------------------------------------------------------ the playground: grow a bean your way */

function playStation(): Part {
  const group = new THREE.Group();
  const base = new THREE.Group();
  base.position.fromArray(PLAY_POT);
  group.add(base);

  /* a bean in a pot on a saucer */
  mesh(
    new THREE.CylinderGeometry(0.108, 0.092, 0.018, 30),
    std("#c06c45", { roughness: 0.8 }),
    base,
    0,
    0.009,
    0,
  );
  const pp = pot(base, 0.085, 0.12, "#d4784b");
  pp.group.position.y = 0.018;
  const soilY = 0.018 + pp.top;
  const puddleMat = new THREE.MeshStandardMaterial({
    color: "#6f8796",
    roughness: 0.04,
    metalness: 0.25,
    transparent: true,
    opacity: 0,
    depthWrite: false,
  });
  const puddle = mesh(
    new THREE.CircleGeometry(0.074, 30),
    puddleMat,
    base,
    0,
    soilY + 0.002,
    0,
  );
  const spill = mesh(
    new THREE.RingGeometry(0.075, 0.104, 30),
    puddleMat,
    base,
    0,
    0.0185,
    0,
  );
  for (const m of [puddle, spill]) {
    m.rotation.x = -Math.PI / 2;
    m.userData.noShadow = true;
  }
  const stemMat = std("#3f8f2f", { roughness: 0.6 });
  const leafMat = leafMaterial("#3f8f2f");
  const plant = new Stalk(base, 0.28, 0.009, 0.006, stemMat, 10);
  plant.group.position.y = soilY;
  const leaves: { hinge: THREE.Group; leaf: THREE.Mesh; tilt: number }[] = [];
  const grow = (node: THREE.Object3D, len: number, yaw: number, tilt: number) =>
    leaves.push({
      ...addLeaf(node, len, len * 0.82, leafMat, yaw, tilt, 0.25),
      tilt,
    });
  for (const y of [0, Math.PI]) grow(plant.node(0.38), 0.075, y + 0.2, 0.3);
  for (const y of [-1, 1]) grow(plant.node(0.7), 0.09, (y * Math.PI) / 2, 0.35);
  for (const y of [0, Math.PI]) grow(plant.tip, 0.1, y - 0.3, 0.5);
  for (const y of [-1, 1]) grow(plant.tip, 0.065, (y * Math.PI) / 2, 0.7);

  /* shade: a little parasol of green shade cloth, leaning out over the pot towards the sun */
  const foot = vec(-0.3, 0, 0.2);
  const top = vec(-0.23, 0.78, 0.35);
  const poleMat = std("#e8e2d0", { roughness: 0.5 });
  mesh(
    new THREE.CylinderGeometry(0.05, 0.06, 0.02, 20),
    std("#5d6b5f", { roughness: 0.6 }),
    base,
    foot.x,
    0.01,
    foot.z,
  );
  rod([foot.x, 0.02, foot.z], [top.x, top.y, top.z], 0.006, poleMat, base, 8);
  const canopy = new THREE.Group();
  canopy.position.copy(top);
  canopy.quaternion.setFromUnitVectors(UP, top.clone().sub(foot).normalize());
  base.add(canopy);
  const cloth = mesh(
    new THREE.ConeGeometry(0.36, 0.11, 8, 1, true),
    new THREE.MeshStandardMaterial({
      color: "#2f7a45",
      map: netTexture([8, 3]),
      alphaTest: 0.5,
      side: THREE.DoubleSide,
      roughness: 0.85,
    }),
    canopy,
    0,
    -0.055,
    0,
  );
  cloth.userData.alwaysShadow = true;
  for (let i = 0; i < 8; i++) {
    const a = ((i + 0.5) / 8) * Math.PI * 2;
    rod(
      [0, 0, 0],
      [Math.cos(a) * 0.35, -0.108, Math.sin(a) * 0.35],
      0.0025,
      poleMat,
      canopy,
      4,
    );
  }
  mesh(ball(0.012, 10, 8), poleMat, canopy, 0, 0.004, 0);

  /* dark: an upside-down cardboard box that goes over the pot, its front cut away so you can peek in */
  const boxG = new THREE.Group();
  base.add(boxG);
  const BW = 0.34;
  const BH = 0.56;
  const BD = 0.32;
  const card = std("#ffffff", { map: cardboardTexture(), roughness: 0.9 });
  const cardIn = std("#4a3523", { roughness: 1 });
  const panel = (
    w: number,
    h: number,
    d: number,
    x: number,
    y: number,
    z: number,
    dark: number,
  ) =>
    mesh(
      new THREE.BoxGeometry(w, h, d),
      Array.from({ length: 6 }, (_, i) => (i === dark ? cardIn : card)),
      boxG,
      x,
      y,
      z,
    );
  panel(BW, BH, 0.012, 0, BH / 2, -BD / 2, 4);
  panel(0.012, BH, BD, -BW / 2, BH / 2, 0, 0);
  panel(0.012, BH, BD, BW / 2, BH / 2, 0, 1);
  panel(BW, 0.012, BD, 0, BH - 0.006, 0, 3);
  const edge = std("#e2c28f", { roughness: 0.9 });
  for (const s of [-1, 1])
    mesh(
      new THREE.BoxGeometry(0.014, BH, 0.006),
      edge,
      boxG,
      (s * BW) / 2,
      BH / 2,
      BD / 2,
    );
  mesh(
    new THREE.BoxGeometry(BW, 0.014, 0.006),
    edge,
    boxG,
    0,
    BH - 0.006,
    BD / 2,
  );
  // a dim pane where the front was: you can see in, but it keeps the sunlight out
  const dim = mesh(
    new THREE.PlaneGeometry(BW, BH),
    new THREE.MeshBasicMaterial({
      color: "#20150c",
      transparent: true,
      opacity: 0.42,
      depthWrite: false,
    }),
    boxG,
    0,
    BH / 2,
    BD / 2,
  );
  dim.userData.alwaysShadow = true;

  const LIGHT = {
    sun: { color: "#3f8f2f", height: 1, thin: 1, leaf: 1 },
    shade: { color: "#58a23e", height: 0.8, thin: 0.92, leaf: 1.05 },
    dark: { color: "#e3d98a", height: 1.3, thin: 0.62, leaf: 0.5 },
  };
  const SOIL = { dry: "#b4936d", right: "#4b3020", soggy: "#24170d" };
  const YELLOW = new THREE.Color("#d8c048");
  const DUSTY = new THREE.Color("#9a8f4c");
  const want = new THREE.Color();
  let last = `${play.light}/${play.water}`;
  let regrowAt = -99;
  let shadeS = 0;
  let darkS = 0;
  let h = 1;
  let thin = 1;
  let leafS = 1;
  let droop = 0;
  let soggy = 0;
  return {
    group,
    update: ({ t, dt, still }) => {
      // every new choice grows the bean again from small
      const now = `${play.light}/${play.water}`;
      if (now !== last) {
        last = now;
        regrowAt = t;
      }
      const size = still ? 0.3 + 0.7 * range(t - regrowAt, 0.15, 1.6) : 1;
      const L = LIGHT[play.light];
      const k = still ? 1 - Math.exp(-3 * dt) : 1;
      shadeS = ease(shadeS, play.light === "shade" ? 1 : 0, still ? 3 : 99, dt);
      darkS = ease(darkS, play.light === "dark" ? 1 : 0, still ? 2.2 : 99, dt);
      h += (L.height - h) * k;
      thin += (L.thin - thin) * k;
      leafS += (L.leaf - leafS) * k;
      droop += ((play.water === "dry" ? 1 : 0) - droop) * k;
      soggy += ((play.water === "soggy" ? 1 : 0) - soggy) * k;

      // the parasol opens for shade; the box arcs over from beside the pot for dark
      const open = smooth(shadeS);
      canopy.scale.set(0.1 + 0.9 * open, 3 - 2 * open, 0.1 + 0.9 * open);
      boxG.position.set(0.58 * (1 - darkS), Math.sin(darkS * Math.PI) * 0.5, 0);

      // the bean: tall and pale in the dark, wilted when dry, yellow when its roots sit in water
      plant.group.scale.set(thin, h * size, thin);
      plant.bend(0.85 * droop, 0.2 * droop, 0.8);
      const ls = leafS * (0.4 + 0.6 * size);
      for (const l of leaves) {
        l.hinge.scale.set(ls / thin, ls / (h * size), ls / thin);
        l.leaf.rotation.x = Math.PI / 2 - l.tilt + droop;
      }
      want
        .set(L.color)
        .lerp(YELLOW, 0.6 * soggy)
        .lerp(DUSTY, 0.35 * droop);
      leafMat.color.lerp(want, k);
      stemMat.color.lerp(want, k);
      pp.soilMat.color.lerp(want.set(SOIL[play.water]), k);
      puddleMat.opacity = 0.8 * soggy;
    },
  };
}

/* ------------------------------------------------------------------ all together */

export type Garden = { root: THREE.Group; update: (f: Frame) => void };

export function buildGarden(mobile: boolean, env: THREE.Texture): Garden {
  const root = new THREE.Group();
  // the stations go before Bumble, since they may tell her where to fly and what to look at
  const parts: Part[] = [
    housePart(mobile),
    planterStation(),
    stemStation(env),
    leafStation(),
    flowerStation(env),
    playStation(),
    beePart(),
  ];
  for (const p of parts) root.add(p.group);
  // solid things cast shadows; glass, the dim pane, drops, rays, the floor and the garden outside don't
  root.traverse((o) => {
    if (!(o instanceof THREE.Mesh || o instanceof THREE.InstancedMesh)) return;
    const m = (
      Array.isArray(o.material) ? o.material[0] : o.material
    ) as THREE.Material;
    const quiet = o.userData.noShadow === true;
    o.castShadow =
      o.userData.alwaysShadow === true ||
      (!quiet && !(m instanceof THREE.MeshBasicMaterial));
    o.receiveShadow =
      !(m instanceof THREE.MeshBasicMaterial) &&
      !(m instanceof THREE.ShaderMaterial);
  });
  return {
    root,
    update: (f) => {
      rayTime.value = f.t;
      bee.face = null;
      bee.goal = null;
      for (const p of parts) p.update?.(f);
    },
  };
}

/** Where the label `id` points this frame. */
export const labelPoint = (id: LabelId) => anchor[id];
