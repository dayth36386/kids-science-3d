// The field, built once when the stage starts: the meadow and the hills behind it, and one station for each part of
// the lesson, from left to right: the food chain in the meadow, the eaters in the farmyard, the decomposers under the
// big tree, the food web in the rice paddy, and the animals at home by the pond. Each station reads the shared state
// in world.ts every frame and moves its own animals. The afternoon sun shines from the front left, so everything
// casts real shadows.
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import {
  BUFFALO,
  FROG,
  GRASS,
  HEN,
  HOPPER,
  LOG,
  PADDY,
  PADDY_D,
  PADDY_W,
  POND,
  POND_R,
  POST,
  POST_H,
  PUDDLE,
  ROCK,
  ROCK_H,
  SAPLING,
  SUN_AT,
  TREE,
  TRUNK,
  WEB_POST,
  type V3,
} from "@/food-chain/lib/field";
import { PICKS, type Counts } from "@/food-chain/lib/content";
import type { KeyName, LabelId } from "@/food-chain/lib/keys";
import { play } from "@/food-chain/lib/timeline";
import {
  buffalo,
  duck,
  fish,
  frog,
  grasshopper,
  hawk,
  hen,
  moth,
  mouse,
  mushroom,
  snake,
  Worm,
} from "./animals";
import { guidePart, zip } from "./guide";
import {
  addLeaf,
  anchor,
  at,
  ball,
  box,
  curve,
  Drops,
  glow,
  leafGeometry,
  leafMaterial,
  mesh,
  Ray,
  rayTime,
  rod,
  Stalk,
  std,
  taperTube,
  type Frame,
  type Part,
} from "./parts";
import {
  barkTexture,
  landscapeTexture,
  meadowTexture,
  mudTexture,
  ringsTexture,
  rippleTexture,
  soilTexture,
} from "./textures";
import {
  clamp01,
  ease,
  lerp,
  live,
  ORDER,
  picks,
  range,
  rng,
  since,
  smooth,
  stepClock,
  storyName,
  swing,
  wobble,
} from "./world";

/* ------------------------------------------------------------------ helpers */

const vec = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const v = (p: V3, dx = 0, dy = 0, dz = 0) =>
  vec(p[0] + dx, p[1] + dy, p[2] + dz);
const tmp = {
  a: new THREE.Vector3(),
  b: new THREE.Vector3(),
  c: new THREE.Vector3(),
  m: new THREE.Matrix4(),
  q: new THREE.Quaternion(),
  s: new THREE.Vector3(),
  e: new THREE.Euler(),
};

/** Marks a thing and everything on it as something a tap can land on. */
function pickable(o: THREE.Object3D, id: string) {
  o.traverse((m) => m instanceof THREE.Mesh && picks.set(m, id));
}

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

/** Sets a label's point only while the reader is at one of `names`, so stations that share a label don't fight. */
function mark(names: KeyName[], id: LabelId, p: THREE.Vector3, off: V3) {
  if (isAt(...names)) at(id, p, off);
}

/**
 * Bakes a small model into one geometry, each part coloured by its material, so many copies of it can be drawn at
 * once: the grasshoppers and frogs that come and go in the rice paddy.
 */
function bake(group: THREE.Object3D) {
  group.updateMatrixWorld(true);
  const inv = new THREE.Matrix4().copy(group.matrixWorld).invert();
  const geos: THREE.BufferGeometry[] = [];
  group.traverse((o) => {
    if (!(o instanceof THREE.Mesh)) return;
    const mat = (
      Array.isArray(o.material) ? o.material[0] : o.material
    ) as THREE.MeshStandardMaterial;
    const src = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry;
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", src.attributes.position.clone());
    g.setAttribute("normal", src.attributes.normal.clone());
    g.applyMatrix4(tmp.m.multiplyMatrices(inv, o.matrixWorld));
    const n = g.attributes.position.count;
    const col = new Float32Array(n * 3);
    const c = mat.color ?? new THREE.Color("#ffffff");
    for (let i = 0; i < n; i++) col.set([c.r, c.g, c.b], i * 3);
    g.setAttribute("color", new THREE.BufferAttribute(col, 3));
    geos.push(g);
  });
  return mergeGeometries(geos)!;
}

/** One blade of grass or rice: `h` tall and `w` wide at the base, tapering to a point and leaning out by `lean`. */
function blade(
  h: number,
  w: number,
  lean: number,
  yaw: number,
  base: THREE.Color,
  tip: THREE.Color,
) {
  const g = new THREE.PlaneGeometry(w, h, 1, 4);
  g.translate(0, h / 2, 0);
  const p = g.attributes.position;
  const col = new Float32Array(p.count * 3);
  const c = new THREE.Color();
  for (let i = 0; i < p.count; i++) {
    const t = p.getY(i) / h;
    p.setX(i, p.getX(i) * (1 - t * 0.9));
    p.setZ(i, lean * h * t * t);
    c.copy(base).lerp(tip, t);
    col.set([c.r, c.g, c.b], i * 3);
  }
  g.setAttribute("color", new THREE.BufferAttribute(col, 3));
  g.deleteAttribute("uv");
  g.rotateY(yaw);
  g.computeVertexNormals();
  return g;
}

/** A tuft of `n` blades about `h` tall, with its base at the origin. */
function tuft(
  n: number,
  h: number,
  seed: number,
  base = "#3f7f2a",
  tip = "#a6d65e",
) {
  const r = rng(seed);
  const b = new THREE.Color(base);
  const t = new THREE.Color(tip);
  const geos: THREE.BufferGeometry[] = [];
  for (let i = 0; i < n; i++) {
    const g = blade(
      h * (0.6 + r() * 0.5),
      h * 0.09,
      0.25 + r() * 0.45,
      (i / n) * Math.PI * 2 + r(),
      b,
      t,
    );
    g.translate((r() - 0.5) * h * 0.25, 0, (r() - 0.5) * h * 0.25);
    geos.push(g);
  }
  return mergeGeometries(geos)!;
}

const grassMat = () =>
  new THREE.MeshStandardMaterial({
    vertexColors: true,
    side: THREE.DoubleSide,
    roughness: 0.75,
  });

/** An arrow: a line with pulses running from `a` to `b`, and a cone on the end, for who eats whom. */
class Arrow {
  ray: Ray;
  head: THREE.Mesh;
  private d = new THREE.Vector3();
  constructor(
    parent: THREE.Object3D,
    color: THREE.ColorRepresentation,
    width: number,
  ) {
    this.ray = new Ray(parent, color, width);
    this.head = mesh(
      new THREE.ConeGeometry(width * 3.2, width * 8, 12),
      new THREE.MeshBasicMaterial({
        color,
        transparent: true,
        depthWrite: false,
        toneMapped: false,
      }),
      parent,
    );
    this.head.renderOrder = 3;
    this.head.userData.noShadow = true;
  }
  /** Draws the arrow `grow` of the way from a to b (0..1) at `strength`. */
  set(a: THREE.Vector3, b: THREE.Vector3, grow: number, strength: number) {
    this.ray.set(a, b, grow, strength);
    const show = grow > 0.02 && strength > 0.02;
    this.head.visible = show;
    if (!show) return;
    this.d.subVectors(b, a);
    this.head.position.copy(a).addScaledVector(this.d, Math.min(grow, 1));
    this.head.quaternion.setFromUnitVectors(
      THREE.Object3D.DEFAULT_UP,
      this.d.normalize(),
    );
    (this.head.material as THREE.MeshBasicMaterial).opacity = Math.min(
      1,
      strength * 1.4,
    );
  }
}

/** Shortens a line from a to b by `ra` at its start and `rb` at its end, so arrows stop short of the animals. */
function trim(
  a: THREE.Vector3,
  b: THREE.Vector3,
  ra: number,
  rb: number,
  outA: THREE.Vector3,
  outB: THREE.Vector3,
) {
  const d = tmp.c.subVectors(b, a);
  const len = d.length();
  d.divideScalar(len);
  outA.copy(a).addScaledVector(d, ra);
  outB.copy(b).addScaledVector(d, -rb);
}

/* ------------------------------------------------------------------ the land */

/** Places in the field where loose grass must not grow: water, the paddy, and the spots animals stand on. */
function clear(x: number, z: number) {
  if (Math.hypot(x - POND[0], z - POND[2]) < POND_R + 0.2) return false;
  if (
    Math.abs(x - PADDY[0]) < PADDY_W / 2 + 0.3 &&
    Math.abs(z - PADDY[2]) < PADDY_D / 2 + 0.3
  )
    return false;
  if (Math.abs(x - BUFFALO[0]) < 0.8 && Math.abs(z - BUFFALO[2]) < 0.45)
    return false;
  if (Math.hypot(x - PUDDLE[0] - 0.3, z - PUDDLE[2]) < 0.55) return false;
  if (Math.hypot(x - HEN[0] - 0.15, z - HEN[2]) < 0.45) return false;
  if (Math.abs(x - LOG[0]) < 0.8 && Math.abs(z - LOG[2]) < 0.45) return false;
  if (Math.hypot(x - ROCK[0], z - ROCK[2]) < 0.4) return false;
  if (
    Math.hypot(x - FROG[0], z - FROG[2]) < 0.2 ||
    Math.hypot(x - HOPPER[0], z - HOPPER[2]) < 0.2
  )
    return false;
  return true;
}

/** A round tree far back: a trunk and a crown of soft green balls. */
function farTree(
  parent: THREE.Object3D,
  x: number,
  z: number,
  s: number,
  seed: number,
) {
  const r = rng(seed);
  const trunk = std("#7a5e45", { roughness: 0.9 });
  const greens = ["#4f9a46", "#5fa84d", "#468c3e"].map((c) =>
    std(c, { roughness: 0.85 }),
  );
  rod(
    [x, 0, z],
    [x + (r() - 0.5) * 0.3, 1.6 * s, z],
    0.12 * s,
    trunk,
    parent,
    8,
  );
  for (let k = 0; k < 6; k++)
    mesh(
      new THREE.IcosahedronGeometry((0.55 + r() * 0.35) * s, 2),
      greens[k % 3],
      parent,
      x + (r() - 0.5) * 1.1 * s,
      (1.8 + r() * 0.7) * s,
      z + (r() - 0.5) * 0.7 * s,
    );
}

function landPart(mobile: boolean): Part {
  const group = new THREE.Group();

  // the ground, with a hole where the pond is dug
  const shape = new THREE.Shape();
  shape.moveTo(-24, 13);
  shape.lineTo(28, 13);
  shape.lineTo(28, -11.5);
  shape.lineTo(-24, -11.5);
  shape.closePath();
  const hole = new THREE.Path();
  hole.absarc(POND[0], -POND[2], POND_R, 0, Math.PI * 2, true);
  shape.holes.push(hole);
  const groundGeo = new THREE.ShapeGeometry(shape, 48);
  groundGeo.rotateX(-Math.PI / 2);
  const ground = mesh(
    groundGeo,
    std("#ffffff", { map: meadowTexture([0.55, 0.55]), roughness: 0.95 }),
    group,
  );
  ground.userData.noShadow = true;

  // the hills, palms and paddies far away, and a sky behind them
  const far = mesh(
    new THREE.PlaneGeometry(64, 16),
    new THREE.MeshBasicMaterial({ map: landscapeTexture(), toneMapped: false }),
    group,
    2,
    5.2,
    -11.6,
  );
  far.userData.noShadow = true;

  // trees along the back of the field
  const r = rng(77);
  for (let i = 0; i < 14; i++) {
    const x = -15 + i * 2.4 + (r() - 0.5);
    if (Math.abs(x - TREE[0]) < 1.6) continue;
    farTree(group, x, -5.5 - r() * 3.5, 0.9 + r() * 0.6, 100 + i);
  }

  // loose grass across the field, one instanced tuft
  const count = mobile ? 420 : 1100;
  const grass = new THREE.InstancedMesh(tuft(7, 0.16, 3), grassMat(), count);
  let n = 0;
  for (let tries = 0; n < count && tries < count * 4; tries++) {
    const x = -14 + r() * 30;
    const z = -3.5 + r() * 7.5;
    if (!clear(x, z)) continue;
    tmp.e.set(0, r() * 6.3, 0);
    tmp.q.setFromEuler(tmp.e);
    tmp.s.setScalar(0.5 + r() * 0.6);
    grass.setMatrixAt(n++, tmp.m.compose(vec(x, 0, z), tmp.q, tmp.s));
  }
  grass.count = n;
  grass.userData.noShadow = true;
  group.add(grass);

  // a few flat stones
  const stone = std("#a29e92", { roughness: 0.9, flatShading: true });
  for (let i = 0; i < 18; i++) {
    const x = -14 + r() * 30;
    const z = -2 + r() * 5;
    if (!clear(x, z)) continue;
    const s = mesh(
      new THREE.DodecahedronGeometry(0.06 + r() * 0.08, 0),
      stone,
      group,
      x,
      0.02,
      z,
    );
    s.scale.y = 0.5;
  }
  return { group };
}

/* ------------------------------------------------------------------ the food chain: the meadow */

function chainStation(): Part {
  const group = new THREE.Group();

  // the grass: a big tuft in the sun
  const grassTuft = mesh(tuft(16, 0.42, 11), grassMat(), group, ...GRASS);
  pickable(grassTuft, "grass");
  mesh(
    tuft(10, 0.3, 12),
    grassMat(),
    group,
    GRASS[0] + 0.22,
    0,
    GRASS[2] - 0.12,
  );

  // a grasshopper nibbling, facing the grass
  const hop = grasshopper();
  hop.group.position.set(...HOPPER);
  hop.group.rotation.y = Math.PI - 0.25;
  hop.group.scale.setScalar(1.25);
  group.add(hop.group);
  pickable(hop.group, "hopper");

  // a frog watching the grasshopper
  const fr = frog();
  fr.group.position.set(...FROG);
  fr.group.rotation.y = Math.PI - 0.2;
  fr.group.scale.setScalar(1.3);
  group.add(fr.group);
  pickable(fr.group, "frog");

  // a snake coiled on a warm rock, its head towards the frog
  const rockMat = std("#a7a397", { roughness: 0.85, flatShading: true });
  const rock = mesh(
    new THREE.DodecahedronGeometry(0.32, 1),
    rockMat,
    group,
    ROCK[0],
    ROCK_H * 0.35,
    ROCK[2],
  );
  rock.scale.set(1.25, 0.55, 1);
  const coil: THREE.Vector3[] = [];
  for (let i = 0; i <= 26; i++) {
    const k = i / 26;
    const a = Math.PI + k * Math.PI * 3.6;
    const rr = 0.24 - k * 0.15;
    coil.push(
      vec(
        ROCK[0] + Math.cos(a) * rr,
        ROCK_H + 0.03 + k * 0.05,
        ROCK[2] + Math.sin(a) * rr * 0.85,
      ),
    );
  }
  coil.unshift(vec(ROCK[0] - 0.36, ROCK_H + 0.06, ROCK[2] + 0.06));
  const sn = snake(coil, 0.028);
  group.add(sn.group);
  pickable(sn.group, "snake");

  // a hawk on a fence post, looking down at the snake
  const wood = std("#8a6a48", { roughness: 0.9 });
  mesh(
    new THREE.CylinderGeometry(0.06, 0.07, POST_H, 10),
    wood,
    group,
    POST[0],
    POST_H / 2,
    POST[2],
  );
  const hk = hawk();
  hk.group.position.set(POST[0], POST_H, POST[2]);
  hk.group.rotation.y = -0.6;
  hk.group.scale.setScalar(1.15);
  group.add(hk.group);
  pickable(hk.group, "hawk");

  // the sun, high on the left, and rays reaching the grass
  const sun = glow("#ffe28a", 1.6);
  sun.position.set(...SUN_AT);
  group.add(sun);
  const core = mesh(
    ball(0.2, 20, 14),
    new THREE.MeshBasicMaterial({ color: "#fff6c8", toneMapped: false }),
    group,
    ...SUN_AT,
  );
  core.userData.noShadow = true;
  const rays = Array.from(
    { length: 5 },
    () => new Ray(group, "#ffc93a", 0.012),
  );
  const rayEnds = Array.from({ length: 5 }, (_, i) =>
    v(GRASS, -0.12 + i * 0.06, 0.32 + (i % 2) * 0.06, 0.02 * i),
  );

  // arrows from each food to its eater
  const points = [
    v(GRASS, 0.05, 0.3, 0.02),
    v(HOPPER, 0, 0.1, 0),
    v(FROG, 0, 0.14, 0),
    v(ROCK, -0.3, ROCK_H + 0.1, 0.06),
    v(POST, 0, POST_H + 0.28, 0.06),
  ];
  const arrows = Array.from(
    { length: 4 },
    () => new Arrow(group, "#ff8a1f", 0.016),
  );
  const grown = [0, 0, 0, 0];
  let sunP = 0;
  let arrowsOn = 0;
  const A = new THREE.Vector3();
  const B = new THREE.Vector3();

  return {
    group,
    update: (f) => {
      const { t, dt, still } = f;
      // the grasshopper nibbles, the frog's throat puffs, the snake tastes the air, and the hawk looks round
      hop.head.rotation.z = -0.15 + Math.sin(t * 6) * 0.12 * still;
      const hopTap = since("hopper");
      hop.group.position.y =
        hopTap < 0.6 ? Math.sin((hopTap / 0.6) * Math.PI) * 0.18 : 0;
      fr.throat.scale.setScalar(
        1 + Math.max(0, Math.sin(t * 2.2)) * 0.35 * still,
      );
      const frogTap = since("frog");
      fr.group.position.y =
        frogTap < 0.7 ? Math.sin((frogTap / 0.7) * Math.PI) * 0.22 : 0;
      const flick = still ? Math.max(0, Math.sin(t * 2.6)) ** 6 : 0;
      sn.tongue.scale.x = flick;
      sn.head.rotation.z =
        Math.sin(t * 0.9) * 0.15 * still + wobble("snake") * 0.4;
      hk.head.rotation.y =
        lerp(-0.5, 0.7, swing(t, 9, 0.3)) * (still || 0.4) +
        wobble("hawk") * 0.3;

      // sunlight comes down onto the grass in the first step
      const ck = stepClock("grass");
      sunP = progress(sunP, "grass", range(ck, 0.3, 1.6), f);
      const sunOn = isAt("grass", "chain") ? 1 : 0;
      for (const [i, r] of rays.entries())
        r.set(v(SUN_AT), rayEnds[i], sunP, 0.85 * sunOn * sunP);

      // then the arrows join the chain one link at a time
      const cc = stepClock("chain");
      arrowsOn = ease(arrowsOn, isAt("chain") ? 1 : 0, 4, dt);
      for (let i = 0; i < 4; i++) {
        grown[i] = progress(
          grown[i],
          "chain",
          range(cc, 0.5 + i * 0.9, 1.3 + i * 0.9),
          f,
        );
        trim(points[i], points[i + 1], 0.07, 0.1, A, B);
        arrows[i].set(A, B, grown[i], arrowsOn);
      }

      const here: KeyName[] = ["hero", "grass", "chain", "finale"];
      mark(here, "sun", v(SUN_AT), [0.3, -0.35, 0]);
      mark(here, "grass", v(GRASS), [-0.2, 0.5, 0.12]);
      mark(here, "producer", v(GRASS), [0.12, 0.72, 0.1]);
      mark(here, "hopper", hop.group.position, [0.02, 0.24, 0.08]);
      mark(here, "frog", fr.group.position, [0.02, 0.36, 0.05]);
      mark(here, "snake", v(ROCK), [0.1, 0.5, 0.1]);
      mark(here, "hawk", v(POST), [0.34, POST_H + 0.42, 0]);
    },
  };
}

/* ------------------------------------------------------------------ who eats what: the farmyard */

function eatersStation(): Part {
  const group = new THREE.Group();

  // a water buffalo grazing a patch of long grass
  const bf = buffalo();
  bf.group.position.set(...BUFFALO);
  group.add(bf.group);
  pickable(bf.group, "buffalo");
  for (let i = 0; i < 6; i++)
    mesh(
      tuft(9, 0.26, 30 + i),
      grassMat(),
      group,
      BUFFALO[0] + 0.85 + (i % 3) * 0.16,
      0,
      BUFFALO[2] - 0.15 + Math.floor(i / 3) * 0.28,
    );

  // a frog on a stone by a puddle, and a fly buzzing over the water
  const stone = mesh(
    new THREE.DodecahedronGeometry(0.13, 1),
    std("#9a968a", { roughness: 0.85, flatShading: true }),
    group,
    PUDDLE[0],
    0.03,
    PUDDLE[2],
  );
  stone.scale.set(1.2, 0.5, 1);
  const water = new THREE.MeshStandardMaterial({
    color: "#6fb4c4",
    roughness: 0.08,
    metalness: 0.1,
    transparent: true,
    opacity: 0.75,
  });
  const puddle = mesh(
    new THREE.CircleGeometry(0.34, 32),
    water,
    group,
    PUDDLE[0] + 0.42,
    0.008,
    PUDDLE[2] - 0.02,
  );
  puddle.rotation.x = -Math.PI / 2;
  puddle.scale.y = 0.7;
  puddle.userData.noShadow = true;
  const fr = frog("#4f9c37");
  fr.group.position.set(PUDDLE[0], 0.07, PUDDLE[2]);
  fr.group.rotation.y = 0.1;
  fr.group.scale.setScalar(1.25);
  group.add(fr.group);
  pickable(fr.group, "frog2");
  const fly = new THREE.Group();
  group.add(fly);
  mesh(
    ball(0.011, 10, 8),
    std("#1d2430", { roughness: 0.3, metalness: 0.3 }),
    fly,
  ).scale.set(1.5, 1, 1);
  mesh(ball(0.006, 8, 6), std("#9a2a2a"), fly, 0.012, 0.002, 0);
  const flyWing = new THREE.MeshStandardMaterial({
    color: "#e8f4ff",
    transparent: true,
    opacity: 0.55,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const flyWings: THREE.Mesh[] = [];
  for (const s of [-1, 1]) {
    const w = mesh(
      new THREE.CircleGeometry(0.014, 12),
      flyWing,
      fly,
      -0.004,
      0.01,
      s * 0.01,
    );
    w.rotation.x = -Math.PI / 2;
    w.scale.set(1.6, 0.8, 1);
    flyWings.push(w);
  }
  fly.traverse((o) => (o.userData.noShadow = true));
  const flyHome = v(PUDDLE, 0.42, 0.24, 0.02);
  const flyPos = new THREE.Vector3();
  const mouth = new THREE.Vector3();
  const dir = new THREE.Vector3();

  // a hen pecking at rice grains and an earthworm in a patch of bare earth
  const earth = mesh(
    new THREE.CircleGeometry(0.42, 28),
    std("#ffffff", { map: soilTexture([1.5, 1.5]), roughness: 1 }),
    group,
    HEN[0] + 0.25,
    0.006,
    HEN[2] + 0.04,
  );
  earth.rotation.x = -Math.PI / 2;
  earth.userData.noShadow = true;
  const hn = hen();
  hn.group.position.set(...HEN);
  group.add(hn.group);
  pickable(hn.group, "hen");
  const grainMat = std("#e8c766", { roughness: 0.5 });
  const r = rng(51);
  for (let i = 0; i < 12; i++) {
    const g = mesh(
      ball(0.008, 8, 6),
      grainMat,
      group,
      HEN[0] + 0.24 + (r() - 0.5) * 0.18,
      0.006,
      HEN[2] - 0.1 + (r() - 0.5) * 0.14,
    );
    g.scale.set(1.7, 0.8, 1);
    g.rotation.y = r() * 3;
  }
  const worm = new Worm(14, 0.011);
  worm.group.position.set(HEN[0] + 0.42, 0, HEN[2] + 0.2);
  worm.group.rotation.y = 2.5;
  group.add(worm.group);
  const grainAt = v(HEN, 0.24, 0, -0.1);
  const wormAt = v(HEN, 0.38, 0, 0.18);

  return {
    group,
    update: (f) => {
      const { t, still } = f;
      // the buffalo lowers its head to graze, chews, and looks up again
      const graze = still ? swing(t, 8, 0.28) : 1;
      bf.neck.rotation.z = lerp(0.12, -0.95, graze) + wobble("buffalo") * 0.12;
      bf.head.rotation.z =
        lerp(0, -0.35, graze) + Math.sin(t * 8) * 0.04 * graze * still;

      // the fly loops over the puddle; in the meat-eaters step the frog's tongue snaps it up every few seconds
      const cycle = 5.5;
      const tap = since("frog2");
      const ck = stepClock("meat");
      let c = -1;
      if (ck >= 0 && still) c = ck % cycle;
      else if (tap < 2.4) c = 3.0 + tap;
      const loop = t * 2.3;
      flyPos.set(
        flyHome.x + Math.sin(loop) * 0.14,
        flyHome.y + Math.sin(loop * 2) * 0.05,
        flyHome.z + Math.sin(loop * 0.5) * 0.08,
      );
      let tongue = 0;
      let flyShow = 1;
      if (c >= 0) {
        if (c > 3.0 && c < 3.6) {
          // out and back in under half a second
          const k = (c - 3.0) / 0.6;
          tongue = k < 0.35 ? k / 0.35 : Math.max(0, 1 - (k - 0.35) / 0.65);
          if (k >= 0.35) flyShow = 1;
        } else if (c >= 3.6 && c < 4.4) flyShow = 0;
        else if (c >= 4.4) {
          // a new fly comes in from the right
          const k = smooth((c - 4.4) / 1.1);
          flyPos.lerp(tmp.a.copy(flyHome).add(vec(0.9, 0.35, 0)), 1 - k);
        }
      }
      fr.group.updateMatrixWorld();
      mouth.set(0.1, 0.066, 0).applyMatrix4(fr.group.matrixWorld);
      const reach = flyPos.distanceTo(mouth) / fr.group.scale.x;
      dir.copy(flyPos);
      fr.group
        .worldToLocal(dir)
        .sub(tmp.b.set(0.1, 0.066, 0))
        .normalize();
      fr.lick(tongue * reach, dir);
      if (c > 3.0 + 0.6 * 0.35 && c < 3.6) {
        // the fly rides back on the tongue's sticky tip
        const k = ((c - 3.0) / 0.6 - 0.35) / 0.65;
        flyPos.lerp(mouth, k);
      }
      fly.visible = flyShow > 0;
      fly.position.copy(flyPos);
      fly.rotation.y = -loop;
      const buzz = Math.sin(t * 80) * 0.6 * still;
      flyWings[0].rotation.x = -Math.PI / 2 + buzz;
      flyWings[1].rotation.x = -Math.PI / 2 - buzz;
      fr.throat.scale.setScalar(1 + Math.max(0, Math.sin(t * 2)) * 0.3 * still);

      // the hen turns from the grains to the worm and back, pecking at each
      const aim = still ? swing(t, 7, 0.3) : 0;
      const target = tmp.a.copy(grainAt).lerp(wormAt, aim);
      hn.group.rotation.y = -Math.atan2(target.z - HEN[2], target.x - HEN[0]);
      const peck = still ? Math.max(0, Math.sin(t * 4.2)) ** 3 : 0;
      hn.body.rotation.z = -0.55 * peck + wobble("hen") * 0.2;
      worm.update(t * still);

      mark(["herb"], "buffalo", v(BUFFALO), [-0.3, 1.28, 0.25]);
      mark(["herb"], "plantEater", v(BUFFALO), [0.75, 1.2, 0.3]);
      mark(["meat"], "frog", fr.group.position, [-0.14, 0.3, 0.06]);
      mark(["meat"], "fly", flyHome, [0.16, 0.12, 0]);
      mark(["meat"], "meatEater", v(PUDDLE), [0.1, 0.52, 0.12]);
      mark(["both"], "hen", v(HEN), [-0.18, 0.52, 0.06]);
      mark(["both"], "worm", wormAt, [0.12, 0.1, 0.08]);
      mark(["both"], "bothEater", v(HEN), [0.28, 0.7, 0.1]);
    },
  };
}

/* ------------------------------------------------------------------ decomposers: under the big tree */

function rotStation(): Part {
  const group = new THREE.Group();
  const bark = barkTexture([2, 3]);
  const barkMat = std("#ffffff", { map: bark, roughness: 0.95 });

  // the big tree: a trunk that leans a little, a few branches and a wide crown
  const trunkC = curve([
    v(TREE),
    v(TREE, 0.05, 1.0, 0),
    v(TREE, -0.08, 2.1, 0.05),
    v(TREE, 0.02, 2.8, 0),
  ]);
  mesh(taperTube(trunkC, 24, 0.26, 0.13, 12), barkMat, group);
  for (const [dx, dz] of [
    [0.3, 0.2],
    [-0.28, 0.15],
    [0.1, -0.3],
  ] as const) {
    const c = curve([
      v(TREE, 0, 0.25, 0),
      v(TREE, dx * 1.2, 0.04, dz * 1.2),
      v(TREE, dx * 2, 0, dz * 2),
    ]);
    mesh(taperTube(c, 10, 0.1, 0.03, 8), barkMat, group);
  }
  for (const [dx, dy, dz] of [
    [0.6, 2.4, 0.1],
    [-0.55, 2.6, 0],
    [0.2, 2.9, -0.2],
  ] as const)
    rod(
      [TREE[0], dy - 0.6, TREE[2]],
      [TREE[0] + dx, dy, TREE[2] + dz],
      0.06,
      barkMat,
      group,
      8,
    );
  const greens = ["#4a9440", "#5aa64b", "#3f8a3a", "#66b052"].map((c) =>
    std(c, { roughness: 0.85 }),
  );
  const cr = rng(91);
  for (let k = 0; k < 11; k++)
    mesh(
      new THREE.IcosahedronGeometry(0.6 + cr() * 0.45, 2),
      greens[k % 4],
      group,
      TREE[0] + (cr() - 0.5) * 2.6,
      2.9 + cr() * 0.9,
      TREE[2] + (cr() - 0.5) * 1.4,
    );

  // dark crumbly soil spreading under the log as it rots
  const soilMat = std("#ffffff", {
    map: soilTexture([2, 1.2]),
    roughness: 1,
    transparent: true,
    opacity: 0,
  });
  const soil = mesh(
    new THREE.CircleGeometry(1, 36),
    soilMat,
    group,
    LOG[0] + 0.1,
    0.005,
    LOG[2] + 0.05,
  );
  soil.rotation.x = -Math.PI / 2;
  soil.scale.set(1.1, 0.6, 1);
  soil.userData.noShadow = true;

  // the fallen log, its cut ends showing rings
  const logMat = std("#ffffff", { map: barkTexture([3, 1]), roughness: 0.95 });
  const ends = std("#ffffff", { map: ringsTexture(), roughness: 0.9 });
  const log = mesh(
    new THREE.CylinderGeometry(0.17, 0.19, 1.15, 16),
    [logMat, ends, ends],
    group,
    LOG[0],
    0.16,
    LOG[2],
  );
  log.rotation.set(0, 0.22, Math.PI / 2);

  // mushrooms on the log, small until the decomposers get to work
  const caps = ["#9c5b35", "#b9773f", "#8a4e2e"];
  const mush = [
    [-0.3, 0.33, 0.04, 0.1, 0.07],
    [-0.15, 0.33, 0.08, 0.07, 0.05],
    [0.05, 0.34, -0.02, 0.12, 0.08],
    [0.25, 0.32, 0.07, 0.08, 0.055],
    [0.35, 0.3, -0.05, 0.06, 0.045],
    [-0.42, 0.02, 0.24, 0.09, 0.06],
    [0.48, 0.02, 0.22, 0.07, 0.05],
  ].map(([dx, dy, dz, h, rr], i) => {
    const m = mushroom(h, rr, caps[i % 3]);
    const rot = 0.22;
    m.group.position.set(
      LOG[0] + dx * Math.cos(rot) + dz * Math.sin(rot),
      dy,
      LOG[2] - dx * Math.sin(rot) + dz * Math.cos(rot),
    );
    m.group.rotation.set((dz > 0.1 ? 0 : (i % 2) - 0.5) * 0.3, i, 0);
    group.add(m.group);
    return m.group;
  });
  for (const m of mush) pickable(m, "mushroom");

  // fallen leaves round the log, brown, orange and yellow, that shrink and darken as they rot
  const leafCount = 70;
  const leafMat = leafMaterial("#ffffff");
  const leaves = new THREE.InstancedMesh(
    leafGeometry(0.13, 0.08, 0.05, 0.1),
    leafMat,
    leafCount,
  );
  const leafSpots: {
    p: THREE.Vector3;
    yaw: number;
    tilt: number;
    col: THREE.Color;
  }[] = [];
  const lr = rng(12);
  const tints = ["#b5672b", "#d48a2c", "#c9a03a", "#8c5a2a", "#a87a3c"];
  for (let i = 0; i < leafCount; i++) {
    const a = lr() * Math.PI * 2;
    const d = 0.25 + lr() * 1.0;
    const p = vec(
      LOG[0] + 0.2 + Math.cos(a) * d * 1.3,
      0.012 + lr() * 0.01,
      LOG[2] + 0.05 + Math.sin(a) * d * 0.55,
    );
    leafSpots.push({
      p,
      yaw: lr() * 6.3,
      tilt: (lr() - 0.5) * 0.3,
      col: new THREE.Color(tints[i % tints.length]),
    });
    leaves.setColorAt(i, leafSpots[i].col);
  }
  leaves.userData.noShadow = true;
  group.add(leaves);
  // white mould on some of them
  const mould = new THREE.InstancedMesh(
    ball(1, 8, 6),
    std("#f4f1ea", { roughness: 1 }),
    36,
  );
  mould.userData.noShadow = true;
  group.add(mould);

  // a young tree growing where the rotted leaves feed the soil
  const sapStem = std("#6a7f3a", { roughness: 0.7 });
  const sap = new Stalk(group, 0.62, 0.022, 0.008, sapStem, 8);
  sap.group.position.set(...SAPLING);
  const sapLeaf = leafMaterial("#4f9a3a");
  for (const [i, k] of [0.3, 0.45, 0.6, 0.75, 0.88, 1].entries())
    addLeaf(
      sap.node(k),
      0.13 + k * 0.05,
      0.08 + k * 0.03,
      sapLeaf,
      i * 2.4,
      0.5,
      0.25,
    );
  const sapSoil = mesh(
    new THREE.CircleGeometry(0.2, 20),
    std("#ffffff", { map: soilTexture([0.6, 0.6]), roughness: 1 }),
    group,
    SAPLING[0],
    0.006,
    SAPLING[2],
  );
  sapSoil.rotation.x = -Math.PI / 2;
  pickable(sap.group, "sapling");

  // nutrients: dots that travel from the rotting log and leaves through the soil to the young tree, and up it
  const paths = [
    [v(LOG, -0.3, 0.02, 0.25), v(LOG, 0.3, 0.02, 0.28)],
    [v(LOG, 0.2, 0.02, 0.3), v(LOG, 0.6, 0.02, 0.32)],
    [v(LOG, 0.55, 0.02, -0.1), v(LOG, 0.8, 0.02, 0.05)],
    [v(LOG, 0.0, 0.02, 0.38), v(LOG, 0.5, 0.02, 0.4)],
  ].map(([a, b]) =>
    curve([
      a,
      b,
      v(SAPLING, -0.12, 0.02, 0.02),
      v(SAPLING, 0, 0.03, 0),
      v(SAPLING, 0, 0.3, 0),
    ]),
  );
  const nutrients = new Drops(group, paths, 22, "#b874d9", 0.016, 0.32);

  let rotP = 0;
  let loopP = 0;
  let flow = 0;
  const brown = new THREE.Color("#4a3523");
  const c = new THREE.Color();
  return {
    group,
    update: (f) => {
      const { t, dt } = f;
      rotP = progress(rotP, "rot", range(stepClock("rot"), 0.4, 5), f);
      loopP = progress(loopP, "loop", range(stepClock("loop"), 0.6, 6), f);

      // mushrooms come up, the leaves shrink and darken, mould grows, the soil spreads
      for (const [i, m] of mush.entries()) {
        const g = clamp01(rotP * 1.6 - i * 0.08);
        m.scale.setScalar(
          Math.max(0.2, smooth(g)) *
            (1 + (i === 2 ? wobble("mushroom") * 0.15 : 0)),
        );
      }
      for (const [i, s] of leafSpots.entries()) {
        const k = clamp01(rotP * 1.3 - (i % 7) * 0.04);
        tmp.e.set(-Math.PI / 2 + s.tilt, s.yaw, 0, "YXZ");
        tmp.q.setFromEuler(tmp.e);
        tmp.s.setScalar(lerp(1, 0.35, k));
        leaves.setMatrixAt(i, tmp.m.compose(s.p, tmp.q, tmp.s));
        leaves.setColorAt(i, c.copy(s.col).lerp(brown, k * 0.8));
        if (i < 36) {
          tmp.s
            .set(0.022, 0.012, 0.022)
            .multiplyScalar(
              smooth(clamp01(rotP * 1.5 - 0.3 - (i % 5) * 0.08)) + 1e-4,
            );
          mould.setMatrixAt(
            i,
            tmp.m.compose(
              tmp.b.copy(s.p).add(vec(0.01, 0.008, 0)),
              tmp.q.identity(),
              tmp.s,
            ),
          );
        }
      }
      leaves.instanceMatrix.needsUpdate = true;
      if (leaves.instanceColor) leaves.instanceColor.needsUpdate = true;
      mould.instanceMatrix.needsUpdate = true;
      soilMat.opacity = 0.95 * rotP;
      soil.scale.set(lerp(0.5, 1.1, rotP), lerp(0.3, 0.6, rotP), 1);
      (log.material as THREE.MeshStandardMaterial[])[0].color.setScalar(
        lerp(1, 0.7, rotP),
      );

      // the young tree grows as the nutrients reach it
      sap.grow(lerp(0.55, 1, loopP));
      sap.bend(0, Math.sin(t * 0.9) * 0.05 * f.still);
      flow = ease(flow, isAt("loop") ? 1 : 0, 3, dt);
      nutrients.update(t, flow);

      mark(["rot", "loop"], "mushroom", mush[2].position, [
        0.05,
        0.2 * mush[2].scale.y + 0.05,
        0.08,
      ]);
      mark(["rot"], "decomposer", v(LOG), [-0.45, 0.62, 0.12]);
      mark(["loop"], "nutrients", v(LOG, 0.55, 0, 0.35), [0, 0.12, 0.06]);
      mark(["loop"], "sapling", v(SAPLING), [
        0.2,
        0.62 * lerp(0.55, 1, loopP) + 0.1,
        0,
      ]);
    },
  };
}

/* ------------------------------------------------------------------ the food web, and the playground: the rice paddy */

/** A clump of rice: long narrow leaves, and drooping heads of grain that ripen gold. */
function riceClump() {
  const r = rng(5);
  const geos: THREE.BufferGeometry[] = [];
  for (let i = 0; i < 11; i++)
    geos.push(
      blade(
        0.42 + r() * 0.22,
        0.03,
        0.35 + r() * 0.4,
        (i / 11) * Math.PI * 2 + r(),
        new THREE.Color("#3f8a2f"),
        new THREE.Color("#9fd468"),
      ),
    );
  const leaves = mergeGeometries(geos)!;
  const grains: THREE.BufferGeometry[] = [];
  for (let k = 0; k < 3; k++) {
    const yaw = k * 2.1 + 0.3;
    for (let j = 0; j < 7; j++) {
      const u = j / 6;
      const g = new THREE.SphereGeometry(0.011, 6, 4);
      g.scale(1, 1.7, 1);
      const x = Math.sin(u * 1.4) * 0.13;
      const y = 0.55 - (1 - Math.cos(u * 1.4)) * 0.16;
      g.translate(Math.cos(yaw) * x, y, Math.sin(yaw) * x);
      grains.push(g);
    }
  }
  return { leaves, grains: mergeGeometries(grains)! };
}

function webStation(): Part {
  const group = new THREE.Group();
  const [px, , pz] = PADDY;
  const W = PADDY_W;
  const D = PADDY_D;

  // the bank of earth round the paddy, the mud and the water inside
  const bankMat = std("#ffffff", { map: soilTexture([3, 0.4]), roughness: 1 });
  const bankH = 0.12;
  for (const [x, z, w, d] of [
    [px, pz - D / 2, W + 0.36, 0.18],
    [px, pz + D / 2, W + 0.36, 0.18],
    [px - W / 2, pz, 0.18, D],
    [px + W / 2, pz, 0.18, D],
  ] as const)
    mesh(box(w, bankH, d, 0.05), bankMat, group, x, bankH / 2, z);
  const mud = mesh(
    new THREE.PlaneGeometry(W, D),
    std("#ffffff", { map: mudTexture([2, 1.2]), roughness: 0.9 }),
    group,
    px,
    0.012,
    pz,
  );
  mud.rotation.x = -Math.PI / 2;
  mud.userData.noShadow = true;
  const waterMat = new THREE.MeshStandardMaterial({
    color: "#8cc3c6",
    roughness: 0.06,
    metalness: 0.15,
    transparent: true,
    opacity: 0.55,
    depthWrite: false,
  });
  const water = mesh(
    new THREE.PlaneGeometry(W, D),
    waterMat,
    group,
    px,
    0.055,
    pz,
  );
  water.rotation.x = -Math.PI / 2;
  water.userData.noShadow = true;

  // rice in rows
  const rice = riceClump();
  const leafMat = new THREE.MeshStandardMaterial({
    vertexColors: true,
    side: THREE.DoubleSide,
    roughness: 0.7,
  });
  const grainMat = std("#e3c15a", { roughness: 0.6 });
  const cols = 8;
  const rows = 4;
  const n = cols * rows;
  const riceLeaves = new THREE.InstancedMesh(rice.leaves, leafMat, n);
  const riceGrain = new THREE.InstancedMesh(rice.grains, grainMat, n);
  const spots: { p: THREE.Vector3; yaw: number }[] = [];
  const rr = rng(8);
  for (let i = 0; i < n; i++) {
    const cx = (i % cols) / (cols - 1) - 0.5;
    const cz = Math.floor(i / cols) / (rows - 1) - 0.5;
    spots.push({
      p: vec(px + cx * (W - 0.45), 0.04, pz + cz * (D - 0.4)),
      yaw: rr() * 6.3,
    });
  }
  riceLeaves.userData.noShadow = false;
  group.add(riceLeaves, riceGrain);

  // the grasshoppers, frogs and the snake, each drawn as many copies of one model
  const hopModel = grasshopper();
  const hopGeo = bake(hopModel.group);
  const frogGeo = bake(frog().group);
  const bodyMat = std("#ffffff", { vertexColors: true, roughness: 0.45 });
  const HOP_MAX = 16;
  const FROG_MAX = 7;
  const hops = new THREE.InstancedMesh(hopGeo, bodyMat, HOP_MAX);
  const frogs = new THREE.InstancedMesh(frogGeo, bodyMat, FROG_MAX);
  hops.frustumCulled = frogs.frustumCulled = false;
  group.add(hops, frogs);
  const hopAt = Array.from({ length: HOP_MAX }, (_, i) => {
    const s = spots[(i * 7 + 3) % n].p;
    return {
      p: vec(
        s.x + (rr() - 0.5) * 0.12,
        0.3 + rr() * 0.12,
        s.z + 0.05 + rr() * 0.06,
      ),
      yaw: rr() * 6.3,
      show: 0,
    };
  });
  const frogAt = [
    [-0.85, 0.5],
    [-0.25, 0.52],
    [0.45, 0.5],
    [1.0, 0.48],
    [-1.4, 0.1],
    [1.4, -0.2],
    [0.1, -0.86],
  ].map(([dx, dz], i) => ({
    p: vec(px + dx * (W / 2.9), bankH, pz + dz * D * 1.0 + (dz > 0 ? 0.02 : 0)),
    yaw: -Math.PI / 2 + ((i % 3) - 1) * 0.4 + (dz < 0 ? Math.PI : 0),
    show: 0,
  }));
  // the frogs on the front bank face the reader a little, the ones at the sides face into the paddy
  frogAt[4].yaw = 0;
  frogAt[5].yaw = Math.PI;

  // a snake along the back bank, a mouse on the left bank nibbling rice, and the hawk on a post in the corner
  const snakePts: THREE.Vector3[] = [];
  for (let i = 0; i <= 14; i++) {
    const k = i / 14;
    snakePts.push(
      vec(
        px - 0.35 + k * 1.1,
        bankH + 0.03,
        pz - D / 2 + Math.sin(k * 9) * 0.05,
      ),
    );
  }
  const sn = snake(snakePts, 0.026);
  group.add(sn.group);
  const ms = mouse();
  ms.group.position.set(px - W / 2 + 0.45, bankH, pz + D / 2);
  ms.group.rotation.y = 0.5;
  ms.group.scale.setScalar(1.3);
  group.add(ms.group);
  pickable(ms.group, "mouse");
  const wood = std("#8a6a48", { roughness: 0.9 });
  const postH = 0.95;
  mesh(
    new THREE.CylinderGeometry(0.055, 0.065, postH, 10),
    wood,
    group,
    WEB_POST[0],
    postH / 2,
    WEB_POST[2],
  );
  const hk = hawk();
  hk.group.position.set(WEB_POST[0], postH, WEB_POST[2]);
  hk.group.rotation.y = -1.0;
  group.add(hk.group);
  pickable(hk.group, "hawk2");

  // the web: arrows from each food to each of its eaters
  const riceTop = v(PADDY, -0.75, 0.55, -0.1);
  const pairs: [() => THREE.Vector3, () => THREE.Vector3][] = [];
  const hopP = () => hopAt[0].p;
  const frogP = () => tmp.b.copy(frogAt[1].p).add(vec(0, 0.12, 0));
  const snakeP = () => tmp.c.copy(snakePts[0]).add(vec(0, 0.05, 0));
  const mouseP = () =>
    vec(ms.group.position.x, ms.group.position.y + 0.08, ms.group.position.z);
  const hawkP = () => vec(WEB_POST[0], postH + 0.25, WEB_POST[2]);
  pairs.push(
    [() => riceTop, hopP],
    [() => riceTop, mouseP],
    [hopP, frogP],
    [frogP, snakeP],
    [mouseP, snakeP],
    [snakeP, hawkP],
    [mouseP, hawkP],
  );
  const arrows = pairs.map(() => new Arrow(group, "#ff8a1f", 0.011));
  const grown = pairs.map(() => 0);
  let webOn = 0;
  const A = new THREE.Vector3();
  const B = new THREE.Vector3();
  const a0 = new THREE.Vector3();
  const b0 = new THREE.Vector3();

  let health = 1;
  let snakeShow = 1;
  const yellow = new THREE.Color("#c9b25a");
  const green = new THREE.Color("#ffffff");
  return {
    group,
    update: (f) => {
      const { t, dt, still } = f;
      // how many of each live here now: the balanced paddy, the paddy without frogs, or the reader's pick
      const counts: Counts = isAt("balance")
        ? PICKS.frogs.counts
        : isAt("play")
          ? PICKS[play.gone].counts
          : PICKS.none.counts;
      const rate = still ? 2.2 : 50;
      for (const [i, h] of hopAt.entries()) {
        h.show = ease(
          h.show,
          i < counts.hoppers ? 1 : 0,
          rate * (0.5 + (i % 5) * 0.15),
          dt,
        );
        const hop =
          since("hoppers") < 0.6
            ? Math.sin((since("hoppers") / 0.6) * Math.PI) * 0.06
            : 0;
        tmp.e.set(0, h.yaw + Math.sin(t * 0.7 + i) * 0.2 * still, 0);
        tmp.q.setFromEuler(tmp.e);
        tmp.s.setScalar(1.05 * smooth(h.show) + 1e-4);
        hops.setMatrixAt(
          i,
          tmp.m.compose(tmp.a.copy(h.p).add(vec(0, hop, 0)), tmp.q, tmp.s),
        );
      }
      for (const [i, fr] of frogAt.entries()) {
        fr.show = ease(
          fr.show,
          i < counts.frogs ? 1 : 0,
          rate * (0.5 + (i % 3) * 0.2),
          dt,
        );
        tmp.e.set(0, fr.yaw, 0);
        tmp.q.setFromEuler(tmp.e);
        const puff = 1 + Math.max(0, Math.sin(t * 2 + i)) * 0.04 * still;
        tmp.s.setScalar(1.15 * smooth(fr.show) * puff + 1e-4);
        frogs.setMatrixAt(i, tmp.m.compose(fr.p, tmp.q, tmp.s));
      }
      hops.instanceMatrix.needsUpdate = true;
      frogs.instanceMatrix.needsUpdate = true;
      snakeShow = ease(snakeShow, counts.snakes > 0 ? 1 : 0, rate, dt);
      sn.group.visible = snakeShow > 0.02;
      sn.group.scale.setScalar(Math.max(smooth(snakeShow), 1e-3));
      sn.group.position.set(
        snakePts[0].x * (1 - sn.group.scale.x),
        snakePts[0].y * (1 - sn.group.scale.x),
        snakePts[0].z * (1 - sn.group.scale.x),
      );
      sn.tongue.scale.x = still ? Math.max(0, Math.sin(t * 2.3)) ** 6 : 0;

      // the rice: shorter and yellower the more it is eaten
      health = ease(health, counts.rice, still ? 1.2 : 50, dt);
      const tall = lerp(0.55, 1, clamp01(health)) * (health > 1 ? 1.04 : 1);
      for (const [i, s] of spots.entries()) {
        tmp.e.set(0, s.yaw, Math.sin(t * 1.1 + i * 0.7) * 0.03 * still);
        tmp.q.setFromEuler(tmp.e);
        tmp.s.set(1, tall * (0.92 + (i % 3) * 0.05), 1);
        tmp.m.compose(s.p, tmp.q, tmp.s);
        riceLeaves.setMatrixAt(i, tmp.m);
        tmp.s.multiplyScalar(smooth(clamp01((health - 0.45) / 0.5)) + 1e-4);
        riceGrain.setMatrixAt(i, tmp.m.compose(s.p, tmp.q, tmp.s));
      }
      riceLeaves.instanceMatrix.needsUpdate = true;
      riceGrain.instanceMatrix.needsUpdate = true;
      leafMat.color.copy(green).lerp(yellow, clamp01(1 - health) * 1.2);

      ms.head.rotation.z = Math.sin(t * 7) * 0.08 * still;
      hk.head.rotation.y =
        lerp(-0.6, 0.6, swing(t, 10, 0.3)) * (still || 0.4) +
        wobble("hawk2") * 0.3;

      // the web's arrows draw in one after another; in the balance step those through the missing frogs fade
      const wc = stepClock("web");
      webOn = ease(webOn, isAt("web", "balance") ? 1 : 0, 4, dt);
      for (const [i, [fa, fb]] of pairs.entries()) {
        grown[i] = progress(
          grown[i],
          "web",
          range(wc, 0.4 + i * 0.55, 1.1 + i * 0.55),
          f,
        );
        a0.copy(fa());
        b0.copy(fb());
        trim(a0, b0, 0.08, 0.1, A, B);
        const viaFrog = i === 2 || i === 3;
        const fade = viaFrog ? smooth(frogAt[1].show) : 1;
        arrows[i].set(A, B, grown[i], webOn * (0.3 + 0.7 * fade));
      }

      const here: KeyName[] = ["web", "balance"];
      mark(here, "rice", riceTop, [0.1, 0.18, 0.1]);
      mark(here, "mouse", ms.group.position, [-0.1, 0.18, 0.1]);
      const hl = hopAt.find((h) => h.show > 0.5) ?? hopAt[0];
      mark(here, "hopper", hl.p, [0.05, 0.14, 0.05]);
      mark(here, "frog", frogAt[1].p, [0, 0.24, 0.04]);
      mark(here, "snake", snakePts[0], [-0.05, 0.16, 0]);
      mark(here, "hawk", v(WEB_POST), [0.3, postH + 0.45, 0]);
    },
  };
}

/* ------------------------------------------------------------------ homes: the pond */

function pondStation(): Part {
  const group = new THREE.Group();
  const [cx, , cz] = POND;

  // a bowl of mud under clear water, with a ring of earth round the edge
  const bowlGeo = new THREE.SphereGeometry(
    POND_R,
    40,
    12,
    0,
    Math.PI * 2,
    Math.PI / 2,
    Math.PI / 2,
  );
  const bowl = mesh(
    bowlGeo,
    std("#ffffff", {
      map: mudTexture([2, 2]),
      roughness: 0.9,
      side: THREE.BackSide,
    }),
    group,
    cx,
    0,
    cz,
  );
  bowl.scale.y = 0.4;
  bowl.userData.noShadow = true;
  const rim = mesh(
    new THREE.TorusGeometry(POND_R, 0.05, 8, 48),
    std("#7d6a4f", { roughness: 1 }),
    group,
    cx,
    0.005,
    cz,
  );
  rim.rotation.x = -Math.PI / 2;
  rim.scale.z = 0.4;
  const WATER_Y = -0.05;
  const waterMat = new THREE.MeshStandardMaterial({
    color: "#58aec2",
    roughness: 0.05,
    metalness: 0.1,
    transparent: true,
    opacity: 0.42,
    depthWrite: false,
  });
  const water = mesh(
    new THREE.CircleGeometry(POND_R - 0.01, 48),
    waterMat,
    group,
    cx,
    WATER_Y,
    cz,
  );
  water.rotation.x = -Math.PI / 2;
  water.renderOrder = 2;
  water.userData.noShadow = true;

  // lily pads and reeds
  const pad = std("#4f9a3c", { roughness: 0.6, side: THREE.DoubleSide });
  for (const [dx, dz, s] of [
    [-0.55, -0.35, 1],
    [0.6, -0.4, 0.8],
    [0.25, -0.62, 0.7],
  ] as const) {
    const p = mesh(
      new THREE.CircleGeometry(0.11 * s, 20, 0.3, Math.PI * 2 - 0.4),
      pad,
      group,
      cx + dx,
      WATER_Y + 0.004,
      cz + dz,
    );
    p.rotation.x = -Math.PI / 2;
  }
  const reed = std("#5f8f3a", { roughness: 0.7 });
  const cattail = std("#6b4a2e", { roughness: 0.8 });
  const rr = rng(4);
  for (let i = 0; i < 16; i++) {
    const a = Math.PI * (1.05 + rr() * 0.9);
    const x = cx + Math.cos(a) * (POND_R + 0.08);
    const z = cz + Math.sin(a) * (POND_R + 0.08);
    const h = 0.6 + rr() * 0.4;
    rod([x, 0, z], [x + (rr() - 0.5) * 0.08, h, z], 0.008, reed, group, 5);
    if (i % 3 === 0)
      mesh(
        new THREE.CapsuleGeometry(0.018, 0.1, 4, 8),
        cattail,
        group,
        x,
        h,
        z,
      );
  }

  // a fish swimming round under the water, and a duck paddling on top
  const fi = fish();
  fi.group.scale.setScalar(1.2);
  group.add(fi.group);
  pickable(fi.group, "fish");
  const dk = duck();
  dk.group.scale.setScalar(1.15);
  group.add(dk.group);
  pickable(dk.group, "duck");
  const ripple = mesh(
    new THREE.PlaneGeometry(1, 1),
    new THREE.MeshBasicMaterial({
      map: rippleTexture(),
      transparent: true,
      depthWrite: false,
      opacity: 0.6,
    }),
    group,
  );
  ripple.rotation.x = -Math.PI / 2;
  ripple.userData.noShadow = true;
  ripple.renderOrder = 3;

  const head = new THREE.Vector3();
  const foot = new THREE.Vector3();
  return {
    group,
    update: (f) => {
      const { t, still } = f;
      // the fish goes round an oval, its tail swishing
      const a = t * 0.45 * (still || 0.0) + 0.6;
      fi.group.position.set(
        cx + Math.cos(a) * 0.45,
        WATER_Y - 0.16 + Math.sin(t * 1.3) * 0.02 * still,
        cz + Math.sin(a) * 0.28,
      );
      fi.group.rotation.y = -a - Math.PI / 2 + wobble("fish") * 0.5;
      fi.tail.rotation.y = Math.sin(t * 9) * 0.45 * (still || 0.2);
      // the duck drifts slowly the other way, paddling
      const b = -t * 0.18 * still + 2.6;
      dk.group.position.set(
        cx + Math.cos(b) * 0.38,
        WATER_Y + 0.02 + Math.sin(t * 1.6) * 0.008 * still,
        cz + Math.sin(b) * 0.22,
      );
      dk.group.rotation.y = -b + Math.PI + wobble("duck") * 0.3;
      for (const [i, leg] of dk.legs.entries())
        leg.rotation.z = Math.sin(t * 5 + i * Math.PI) * 0.6 * (still || 0.4);
      const rk = (t * 0.6) % 1;
      ripple.position.set(
        dk.group.position.x,
        WATER_Y + 0.003,
        dk.group.position.z,
      );
      ripple.scale.setScalar(0.25 + rk * 0.5);
      (ripple.material as THREE.MeshBasicMaterial).opacity =
        0.6 * (1 - rk) * (still || 0.5);

      fi.group.updateMatrixWorld();
      head.set(0.06, 0, 0.03).applyMatrix4(fi.group.matrixWorld);
      dk.legs[1].updateMatrixWorld();
      foot.set(0.03, -0.085, 0).applyMatrix4(dk.legs[1].matrixWorld);
      mark(["pond"], "fish", fi.group.position, [-0.05, 0.2, 0.05]);
      mark(["pond"], "gills", head, [0.1, -0.06, 0.12]);
      mark(["pond"], "duck", dk.group.position, [0.02, 0.36, 0]);
      mark(["pond"], "feet", foot, [0.12, -0.08, 0.1]);
    },
  };
}

/* ------------------------------------------------------------------ homes: hiding on bark and grass */

function hideStation(bark: THREE.Texture): Part {
  const group = new THREE.Group();
  const [tx, , tz] = TRUNK;
  const barkMat = std("#ffffff", { map: bark, roughness: 0.95 });
  const R = 0.26;
  mesh(
    new THREE.CylinderGeometry(R * 0.92, R * 1.05, 4.6, 20),
    barkMat,
    group,
    tx,
    2.3,
    tz,
  );
  for (const a of [0.3, 1.9, 3.4, 4.8]) {
    const c = curve([
      vec(tx, 0.35, tz),
      vec(tx + Math.cos(a) * 0.3, 0.06, tz + Math.sin(a) * 0.3),
      vec(tx + Math.cos(a) * 0.5, 0, tz + Math.sin(a) * 0.5),
    ]);
    mesh(taperTube(c, 10, 0.12, 0.03, 8), barkMat, group);
  }
  const crown = ["#4a9440", "#5aa64b", "#3f8a3a"].map((c) =>
    std(c, { roughness: 0.85 }),
  );
  for (let k = 0; k < 6; k++)
    mesh(
      new THREE.IcosahedronGeometry(0.9, 2),
      crown[k % 3],
      group,
      tx + (k - 2.5) * 0.6,
      4.6 + (k % 2) * 0.5,
      tz - 0.2,
    );

  // a moth flat on the bark, its wings the colours of the bark
  const mt = moth(bark);
  mt.group.position.set(tx - 0.04, 0.78, tz + R * 0.97);
  mt.group.rotation.z = 0.15;
  mt.group.scale.setScalar(1.4);
  group.add(mt.group);
  pickable(mt.group, "moth");

  // long grass by the trunk, and a green grasshopper sitting along one blade
  for (let i = 0; i < 4; i++)
    mesh(
      tuft(12, 0.45, 60 + i),
      grassMat(),
      group,
      tx - 0.95 + i * 0.18,
      0,
      tz + 0.3 + (i % 2) * 0.12,
    );
  const bladeMat = leafMaterial("#7cc145");
  const big = mesh(
    leafGeometry(0.62, 0.07, 0.4, 0.15),
    bladeMat,
    group,
    tx - 0.62,
    0,
    tz + 0.48,
  );
  big.rotation.set(-0.35, 0.5, 0);
  const gh = grasshopper("#7cc145");
  gh.group.position.set(tx - 0.62, 0.26, tz + 0.56);
  gh.group.rotation.set(0, -0.9, 0.55);
  gh.group.scale.setScalar(1.15);
  group.add(gh.group);
  pickable(gh.group, "hopper3");

  return {
    group,
    update: (f) => {
      gh.head.rotation.z =
        Math.sin(f.t * 3) * 0.05 * f.still + wobble("hopper3") * 0.3;
      mt.group.rotation.z = 0.15 + wobble("moth") * 0.2;
      mark(["hide"], "hopper", gh.group.position, [-0.05, 0.16, 0.06]);
      mark(["hide"], "moth", mt.group.position, [0.18, 0.12, 0.02]);
    },
  };
}

/* ------------------------------------------------------------------ all together */

export type Field = { root: THREE.Group; update: (f: Frame) => void };

export function buildField(mobile: boolean): Field {
  const root = new THREE.Group();
  const bark = barkTexture([1.5, 4]);
  // the stations go before Zip, since they may tell Zip where to fly and what to look at
  const parts: Part[] = [
    landPart(mobile),
    chainStation(),
    eatersStation(),
    rotStation(),
    webStation(),
    pondStation(),
    hideStation(bark),
    guidePart(),
  ];
  for (const p of parts) root.add(p.group);
  // solid things cast shadows; water, lines, the ground and the hills far away don't
  root.traverse((o) => {
    if (!(o instanceof THREE.Mesh || o instanceof THREE.InstancedMesh)) return;
    const m = (
      Array.isArray(o.material) ? o.material[0] : o.material
    ) as THREE.Material;
    const quiet = o.userData.noShadow === true || m.transparent;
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
      zip.face = null;
      zip.goal = null;
      for (const p of parts) p.update?.(f);
    },
  };
}

/** Where the label `id` points this frame. */
export const labelPoint = (id: LabelId) => anchor[id];
