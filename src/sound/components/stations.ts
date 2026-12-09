// The music room, built once when the stage starts: the floor, the walls and the chalkboard, and one station for each
// part of the lesson, from left to right: things that shake (the desk and the drum), sound on its way (the air and
// the string telephone), high and low (the ranat and the bottles), loud and soft (two drums, and friends near and
// far), the playground's one-string box, and hearing (the ear model, the loudspeaker and the far wall). Each station
// reads the shared state in world.ts every frame and moves its own things.
import * as THREE from "three";
import { LENGTH, PLUCK } from "@/sound/lib/content";
import * as sound from "@/sound/lib/audio";
import type { KeyName, LabelId } from "@/sound/lib/keys";
import {
  AIR_FROM,
  AIR_TO,
  AIR_Y,
  BOTTLES,
  CUP_A,
  CUP_B,
  DESK,
  DESK_H,
  DRUM,
  DRUM_H,
  DRUM_R,
  EAR,
  EAR_Y,
  ECHO_FROM,
  FAR,
  HARD,
  MONO,
  MONO_H,
  NEAR,
  RANAT,
  SCOPE,
  SOFT,
  SPEAKER,
  TABLE_H,
  WALL_X,
  type V3,
} from "@/sound/lib/room";
import { play } from "@/sound/lib/timeline";
import { chirp, cricketModel, guidePart } from "./guide";
import {
  bottle,
  desk,
  drum,
  earModel,
  loudspeaker,
  monochord,
  paperCup,
  ranat,
  scope,
  spoon,
  stick,
  stool,
  table,
  tuningFork,
} from "./instruments";
import {
  anchor,
  at,
  ball,
  box,
  Drops,
  mesh,
  std,
  Waves,
  type Frame,
  type Part,
} from "./parts";
import {
  boardTexture,
  floorTexture,
  landscapeTexture,
  wallTexture,
} from "./textures";
import {
  ease,
  lerp,
  live,
  picks,
  rng,
  since,
  storyName,
  wobble,
} from "./world";

/* ------------------------------------------------------------------ helpers */

const vec = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const v = (p: V3, dx = 0, dy = 0, dz = 0) =>
  vec(p[0] + dx, p[1] + dy, p[2] + dz);

/** Marks a thing and everything on it as something a tap can land on. */
function pickable(o: THREE.Object3D, id: string) {
  o.traverse((m) => m instanceof THREE.Mesh && picks.set(m, id));
}

const isAt = (...names: KeyName[]) => names.includes(storyName());

/** Sets a label's point only while the reader is at one of `names`, so stations that share a label don't fight. */
function mark(names: KeyName[], id: LabelId, p: THREE.Vector3, off: V3) {
  if (isAt(...names)) at(id, p, off);
}

/** The violet of sound on its way, used for every ring and dot that shows sound travelling. */
const WAVE = "#8f5cf5";
const ZERO = new THREE.Vector3();

/**
 * The clock a station plays to. With less motion it stands still at `frozen`, a moment chosen to show the thing
 * mid-shake, so the picture still tells the story.
 */
const clock = (f: Frame, frozen: number) => (f.still ? f.t : frozen);

/**
 * When the thing was last struck before time `x`: on the beat every `period` seconds (offset by `offset`), or when the
 * reader last tapped it, whichever came later.
 */
function struckAt(x: number, period: number, offset: number, tap: string) {
  const beat = Math.floor((x - offset) / period) * period + offset;
  const tapped = live.now - since(tap);
  return tapped <= x && tapped > beat ? tapped : beat;
}

/** How high a grain of rice is `age` seconds after the skin under it kicks it up at `speed` metres a second. */
function hop(age: number, speed: number) {
  let a = age;
  let s = speed;
  for (let b = 0; b < 3; b++) {
    const flight = (2 * s) / 9.8;
    if (a < flight) return s * a - 4.9 * a * a;
    a -= flight;
    s *= 0.4;
  }
  return 0;
}

/** A thin string from x0 to x1 (along x) whose points can be moved up and down every frame. */
function stringMesh(
  x0: number,
  x1: number,
  r: number,
  mat: THREE.Material,
  parent: THREE.Object3D,
) {
  const len = x1 - x0;
  const geo = new THREE.CylinderGeometry(r, r, len, 5, 80, true);
  geo.rotateZ(-Math.PI / 2);
  geo.translate((x0 + x1) / 2, 0, 0);
  const m = mesh(geo, mat, parent);
  m.userData.noShadow = true;
  const rest = Float32Array.from(geo.attributes.position.array as Float32Array);
  return {
    mesh: m,
    /** Lifts each point of the string by f(x), x in world-along-the-string metres. */
    bend(f: (x: number) => number) {
      const p = geo.attributes.position;
      for (let i = 0; i < p.count; i++)
        p.setY(i, rest[i * 3 + 1] + f(rest[i * 3]));
      p.needsUpdate = true;
    },
  };
}

/* ------------------------------------------------------------------ the room */

const BACK_Z = -2.6;
const ROOM_H = 6;
const LEFT_X = -13.5;

/** An upright piano against the back wall, its lid shut, its keys in a row. */
function piano(parent: THREE.Object3D, x: number) {
  const g = new THREE.Group();
  g.position.set(x, 0, BACK_Z + 0.35);
  parent.add(g);
  const wood = new THREE.MeshPhysicalMaterial({
    color: "#3a2116",
    roughness: 0.3,
    clearcoat: 0.8,
  });
  mesh(box(1.5, 1.25, 0.55, 0.03), wood, g, 0, 0.67, -0.05);
  mesh(box(1.5, 0.08, 0.3, 0.02), wood, g, 0, 0.72, 0.3);
  const white = std("#f7f3ea", { roughness: 0.35 });
  const black = std("#16120f", { roughness: 0.3 });
  for (let i = 0; i < 36; i++)
    mesh(
      box(0.036, 0.02, 0.15, 0.004),
      white,
      g,
      -0.65 + i * 0.0375,
      0.77,
      0.34,
    );
  // black keys sit between the white ones in groups of two and three
  for (let i = 0; i < 35; i++) {
    if (![0, 1, 3, 4, 5].includes(i % 7)) continue;
    mesh(
      box(0.022, 0.025, 0.09, 0.004),
      black,
      g,
      -0.65 + (i + 0.5) * 0.0375,
      0.79,
      0.31,
    );
  }
  for (const s of [-1, 1])
    mesh(box(0.08, 0.72, 0.4, 0.02), wood, g, s * 0.7, 0.36, 0.18);
}

/** A bookcase of songbooks and a couple of small drums, at the far left of the room. */
function shelf(parent: THREE.Object3D, x: number) {
  const g = new THREE.Group();
  g.position.set(x, 0, BACK_Z + 0.25);
  parent.add(g);
  const wood = std("#8a5a32", { roughness: 0.6 });
  mesh(box(1.4, 1.9, 0.04, 0.01), wood, g, 0, 0.95, -0.18);
  for (const s of [-1, 1])
    mesh(box(0.04, 1.9, 0.4, 0.01), wood, g, s * 0.68, 0.95, 0);
  const r = rng(40);
  const spines = [
    "#c0392b",
    "#2e6da4",
    "#e0a526",
    "#3f8a4a",
    "#7b4bd1",
    "#d0643a",
  ];
  for (let k = 0; k < 4; k++) {
    const y = 0.05 + k * 0.47;
    mesh(box(1.32, 0.03, 0.38, 0.005), wood, g, 0, y, 0);
    if (k === 3) continue;
    let bx = -0.6;
    while (bx < 0.55) {
      const w = 0.03 + r() * 0.04;
      const h = 0.25 + r() * 0.12;
      mesh(
        box(w, h, 0.26, 0.004),
        std(spines[Math.floor(r() * spines.length)], { roughness: 0.7 }),
        g,
        bx + w / 2,
        y + 0.015 + h / 2,
        0.02,
      );
      bx += w + 0.004;
    }
  }
}

function roomPart(): Part {
  const group = new THREE.Group();

  const floor = mesh(
    new THREE.PlaneGeometry(LEFT_X * -1 + WALL_X + 1, 9),
    std("#ffffff", { map: floorTexture([10, 3]), roughness: 0.6 }),
    group,
    (LEFT_X + WALL_X) / 2,
    0,
    BACK_Z + 4.5,
  );
  floor.rotation.x = -Math.PI / 2;
  floor.userData.noShadow = true;

  // the back wall, with four windows cut in it and the countryside beyond them
  const W = WALL_X - LEFT_X;
  const shape = new THREE.Shape();
  shape.moveTo(0, 0);
  shape.lineTo(W, 0);
  shape.lineTo(W, ROOM_H);
  shape.lineTo(0, ROOM_H);
  shape.closePath();
  const windows = [-11.4, -5.2, 4.4, 10.6];
  for (const wx of windows) {
    const h = new THREE.Path();
    const x0 = wx - LEFT_X - 0.8;
    h.moveTo(x0, 1.1);
    h.lineTo(x0 + 1.6, 1.1);
    h.lineTo(x0 + 1.6, 2.75);
    h.lineTo(x0, 2.75);
    h.closePath();
    shape.holes.push(h);
  }
  const wallMat = std("#ffffff", { map: wallTexture([6, 1]), roughness: 0.9 });
  const back = mesh(
    new THREE.ShapeGeometry(shape),
    wallMat,
    group,
    LEFT_X,
    0,
    BACK_Z,
  );
  back.userData.noShadow = false;
  // a wooden rail along the foot of the wall
  const rail = std("#8a5a32", { roughness: 0.6 });
  mesh(
    box(W, 0.14, 0.03, 0.005),
    rail,
    group,
    (LEFT_X + WALL_X) / 2,
    0.07,
    BACK_Z + 0.015,
  );
  const frame = std("#f7f2e8", { roughness: 0.5 });
  for (const wx of windows) {
    for (const [dx, dy, w, h] of [
      [0, 1.1, 1.72, 0.06],
      [0, 2.75, 1.72, 0.06],
      [-0.83, 1.925, 0.06, 1.71],
      [0.83, 1.925, 0.06, 1.71],
      [0, 1.925, 0.04, 1.65],
      [0, 1.925, 1.6, 0.04],
    ] as const)
      mesh(box(w, h, 0.08, 0.005), frame, group, wx + dx, dy, BACK_Z);
    mesh(box(1.8, 0.05, 0.16, 0.01), frame, group, wx, 1.06, BACK_Z + 0.06);
  }
  const outside = mesh(
    new THREE.PlaneGeometry(64, 14),
    new THREE.MeshBasicMaterial({ map: landscapeTexture(), toneMapped: false }),
    group,
    1.5,
    3.4,
    BACK_Z - 3.5,
  );
  outside.userData.noShadow = true;

  // the side wall at the right end, where sound bounces back
  const side = mesh(
    new THREE.PlaneGeometry(9, ROOM_H),
    wallMat,
    group,
    WALL_X,
    ROOM_H / 2,
    BACK_Z + 4.5,
  );
  side.rotation.y = -Math.PI / 2;
  pickable(side, "wall");
  mesh(
    box(0.03, 0.14, 9, 0.005),
    rail,
    group,
    WALL_X - 0.015,
    0.07,
    BACK_Z + 4.5,
  );

  // the chalkboard
  const board = mesh(
    box(2.8, 1.4, 0.05, 0.01),
    [
      std("#6b4224"),
      std("#6b4224"),
      std("#6b4224"),
      std("#6b4224"),
      std("#ffffff", { map: boardTexture(), roughness: 0.9 }),
      std("#6b4224"),
    ],
    group,
    1.6,
    1.85,
    BACK_Z + 0.03,
  );
  board.userData.noShadow = true;
  mesh(
    box(2.8, 0.04, 0.1, 0.01),
    std("#6b4224"),
    group,
    1.6,
    1.13,
    BACK_Z + 0.07,
  );

  piano(group, -2.0);
  shelf(group, -12.6);
  return { group };
}

/* ------------------------------------------------------------------ where sounds come from: the drum and the desk */

/** The big drum: struck every few seconds, its skin bouncing and the rice on it jumping, rings of sound spreading. */
const DRUM_BEAT = 2.4;

function shakeStation(): Part {
  const group = new THREE.Group();

  // the drum, and a stick that swings down to hit it
  const dr = drum(DRUM_R, DRUM_H, 70, 3);
  dr.group.position.set(...DRUM);
  group.add(dr.group);
  pickable(dr.group, "drum");
  const st = stick(0.42, 0.035);
  st.position.set(DRUM[0] + DRUM_R + 0.32, dr.top + 0.12, DRUM[2] + 0.05);
  st.rotation.y = Math.PI;
  group.add(st);
  const rings = new Waves(group, WAVE, 8, 0.03);
  const top = v(DRUM, 0, dr.top + 0.05, 0);

  // the desk, a ruler held down by a book with its end over the edge, and a tuning fork over a bowl of water
  const dk = desk(1.5, 0.7, DESK_H);
  dk.position.set(...DESK);
  group.add(dk);
  const edge = DESK[0] + 0.75;
  const rulerMat = std("#f2d36b", { roughness: 0.4 });
  mesh(
    box(0.18, 0.004, 0.035, 0.001),
    rulerMat,
    group,
    edge - 0.09,
    DESK_H + 0.002,
    DESK[2] + 0.12,
  );
  const over = new THREE.Group();
  over.position.set(edge, DESK_H + 0.002, DESK[2] + 0.12);
  group.add(over);
  mesh(box(0.16, 0.004, 0.035, 0.001), rulerMat, over, 0.08, 0, 0);
  // inch marks along the ruler
  const tick = std("#3a2a10");
  for (let i = 0; i < 12; i++)
    mesh(
      new THREE.BoxGeometry(0.002, 0.001, i % 4 ? 0.008 : 0.014),
      tick,
      over,
      0.01 + i * 0.013,
      0.0025,
      -0.01,
    );
  const book = mesh(
    box(0.2, 0.05, 0.15, 0.01),
    std("#2e6da4", { roughness: 0.7 }),
    group,
    edge - 0.13,
    DESK_H + 0.025,
    DESK[2] + 0.12,
  );
  book.rotation.y = 0.1;
  pickable(over, "ruler");
  const rulerRings = new Waves(group, WAVE, 6, 0.04);

  const bowlAt = v(DESK, -0.35, DESK_H, 0.05);
  const bowl = mesh(
    new THREE.CylinderGeometry(0.11, 0.08, 0.07, 32, 1, true),
    new THREE.MeshPhysicalMaterial({
      color: "#e8f3f4",
      roughness: 0.05,
      transmission: 0.85,
      thickness: 0.01,
      transparent: true,
      opacity: 0.5,
      side: THREE.DoubleSide,
      depthWrite: false,
    }),
    group,
    bowlAt.x,
    bowlAt.y + 0.035,
    bowlAt.z,
  );
  bowl.renderOrder = 2;
  const waterY = bowlAt.y + 0.055;
  const water = mesh(
    new THREE.CircleGeometry(0.105, 32),
    new THREE.MeshStandardMaterial({
      color: "#7cc4d8",
      roughness: 0.05,
      transparent: true,
      opacity: 0.8,
    }),
    group,
    bowlAt.x,
    waterY,
    bowlAt.z,
  );
  water.rotation.x = -Math.PI / 2;
  water.userData.noShadow = true;
  // a little clamp stand holding the fork over the water
  const steel = std("#9aa3ad", { metalness: 0.7, roughness: 0.35 });
  mesh(
    box(0.12, 0.015, 0.1, 0.005),
    steel,
    group,
    bowlAt.x - 0.2,
    DESK_H + 0.008,
    bowlAt.z,
  );
  mesh(
    new THREE.CylinderGeometry(0.008, 0.008, 0.4, 8),
    steel,
    group,
    bowlAt.x - 0.22,
    DESK_H + 0.2,
    bowlAt.z,
  );
  mesh(
    new THREE.BoxGeometry(0.22, 0.012, 0.012),
    steel,
    group,
    bowlAt.x - 0.11,
    DESK_H + 0.36,
    bowlAt.z,
  );
  const fk = tuningFork(0.16);
  fk.group.position.set(bowlAt.x, waterY + 0.155, bowlAt.z);
  group.add(fk.group);
  pickable(fk.group, "fork");
  // water flicked up by the prongs, and ripples
  const flat = new THREE.Group();
  flat.position.set(bowlAt.x, waterY + 0.002, bowlAt.z);
  flat.rotation.x = -Math.PI / 2;
  group.add(flat);
  const ripples = new Waves(flat, "#ffffff", 5, 0.1);
  const dropN = 14;
  const drops = new THREE.InstancedMesh(
    ball(0.004, 8, 6),
    new THREE.MeshStandardMaterial({
      color: "#bfe8f4",
      roughness: 0.05,
      transparent: true,
      opacity: 0.9,
    }),
    dropN,
  );
  drops.userData.noShadow = true;
  drops.frustumCulled = false;
  group.add(drops);
  const dr2 = rng(9);
  const flick = Array.from({ length: dropN }, () => ({
    a: dr2() * 6.28,
    s: 0.25 + dr2() * 0.35,
    o: dr2(),
    side: dr2() < 0.5 ? -1 : 1,
  }));
  const m4 = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const one = new THREE.Vector3(1, 1, 1);
  const p = new THREE.Vector3();
  const tip = new THREE.Vector3();

  return {
    group,
    update: (f) => {
      const t = clock(f, 40.12);
      // the drum: struck on the beat or when tapped; the skin bounces and dies away, the rice jumps
      const hit = struckAt(t, DRUM_BEAT, 0.6, "drum");
      const age = t - hit;
      dr.shake(0.014 * Math.exp(-age * 3.5), t, 7);
      dr.rice(hop(age, 0.95));
      // the stick: lifts, swings down onto the skin at the hit, and bounces back up
      const next = hit + DRUM_BEAT - t;
      const down =
        age < 0.18 ? 1 - age / 0.18 : next < 0.22 ? 1 - next / 0.22 : 0;
      st.rotation.z = lerp(0.65, -0.2, down * down);
      const on = isAt("hero", "drum", "air", "finale") ? 1 : 0.0;
      rings.set(
        top,
        t,
        2.2,
        0.75,
        1.5,
        (x) => Math.exp(-(x - struckAt(x, DRUM_BEAT, 0.6, "drum")) * 2.2),
        on,
      );

      // the ruler: flicked every few seconds, its end shaking up and down and dying away
      const flickAt = struckAt(t, 3.2, 0.2, "ruler");
      const ra = t - flickAt;
      over.rotation.z =
        -0.22 * Math.exp(-ra * 2.4) * Math.cos(ra * Math.PI * 2 * 6.5);
      rulerRings.set(
        tip.set(edge + 0.16, DESK_H, DESK[2] + 0.12),
        t,
        3,
        0.5,
        0.55,
        (x) => Math.exp(-(x - struckAt(x, 3.2, 0.2, "ruler")) * 2.4),
        isAt("ruler") ? 1 : 0,
      );

      // the fork: struck every few seconds, its prongs shaking, flicking up water and sending out ripples
      const forkAt = struckAt(t, 4.5, 1.1, "fork");
      const fa = t - forkAt;
      const shake = Math.exp(-fa * 0.7) * Math.sin(t * 2 * Math.PI * 11);
      for (const [i, pr] of fk.prongs.entries())
        pr.rotation.z = (i ? 1 : -1) * 0.035 * shake;
      const splash = Math.exp(-fa * 0.7);
      for (const [i, d] of flick.entries()) {
        const life = 0.45;
        const k = ((((t + d.o * life) / life) % 1) + 1) % 1;
        const age2 = k * life;
        const up = d.s * age2 - 4.9 * age2 * age2;
        const show =
          up > -0.002 && splash > 0.15 && isAt("fork", "ruler", "drum", "hero");
        p.set(
          bowlAt.x + d.side * 0.008 + Math.cos(d.a) * age2 * 0.12,
          waterY + Math.max(up, 0),
          bowlAt.z + Math.sin(d.a) * age2 * 0.12,
        );
        m4.compose(p, q, one.setScalar(show ? 1 : 0.0001));
        drops.setMatrixAt(i, m4);
      }
      drops.instanceMatrix.needsUpdate = true;
      ripples.set(ZERO, t, 5, 0.18, 0.1, () => splash, 1);

      mark(["drum"], "drum", v(DRUM), [-DRUM_R - 0.05, dr.top * 0.55, 0.3]);
      mark(["drum"], "rice", top, [-0.12, 0.1, 0.05]);
      mark(["drum"], "skin", top, [0.22, 0.02, 0.2]);
      mark(
        ["ruler"],
        "ruler",
        v(DESK, 0.55, DESK_H, 0.12),
        [-0.05, 0.08, 0.05],
      );
      mark(["ruler"], "shaking", tip, [0.04, -0.06, 0.05]);
      mark(["fork"], "fork", fk.group.position, [-0.08, 0.12, 0.02]);
      mark(
        ["fork"],
        "splash",
        v([bowlAt.x, waterY, bowlAt.z]),
        [0.12, 0.02, 0.1],
      );
    },
  };
}

/* ------------------------------------------------------------------ how sound travels: the air and the string */

function travelStation(): Part {
  const group = new THREE.Group();

  // rows of air, drawn as little balls, between the drum and the string telephone
  const cols = 34;
  const rows = 5;
  const n = cols * rows;
  const air = new THREE.InstancedMesh(
    ball(0.018, 10, 8),
    new THREE.MeshStandardMaterial({
      color: "#9ccbe8",
      roughness: 0.35,
      transparent: true,
      opacity: 0.9,
    }),
    n,
  );
  air.userData.noShadow = true;
  air.frustumCulled = false;
  group.add(air);
  const r = rng(17);
  const home = Array.from({ length: n }, (_, i) => {
    const c = i % cols;
    const row = Math.floor(i / cols);
    return vec(
      AIR_FROM + (c / (cols - 1)) * (AIR_TO - AIR_FROM) + (r() - 0.5) * 0.02,
      AIR_Y - 0.2 + row * 0.1 + (r() - 0.5) * 0.02,
      DRUM[2] + (r() - 0.5) * 0.25,
    );
  });
  const airColor = new THREE.Color();
  const calm = new THREE.Color("#9ccbe8");
  const squeezed = new THREE.Color(WAVE);
  const m4 = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const s = new THREE.Vector3(1, 1, 1);
  const p = new THREE.Vector3();
  let airOn = 0;

  // the string telephone: a cup on each stool, mouths facing out, a tight string between their bottoms
  for (const c of [CUP_A, CUP_B]) {
    const sl = stool(c[1] - 0.05);
    sl.position.set(c[0], 0, c[2]);
    group.add(sl);
  }
  const cupA = paperCup();
  cupA.group.position.set(CUP_A[0], CUP_A[1], CUP_A[2]);
  cupA.group.rotation.y = Math.PI;
  group.add(cupA.group);
  pickable(cupA.group, "cupA");
  const cupB = paperCup();
  cupB.group.position.set(CUP_B[0], CUP_B[1], CUP_B[2]);
  group.add(cupB.group);
  pickable(cupB.group, "cupB");
  const sx0 = CUP_A[0] + 0.05;
  const sx1 = CUP_B[0] - 0.05;
  const str = stringMesh(
    sx0,
    sx1,
    0.0025,
    std("#e6dcc4", { roughness: 0.8 }),
    group,
  );
  str.mesh.position.set(0, CUP_A[1], CUP_A[2]);
  const pulses = new Drops(
    group,
    [new THREE.LineCurve3(v(CUP_A, 0.05), v(CUP_B, -0.05))],
    5,
    WAVE,
    0.012,
    0.9,
  );
  const into = new Waves(group, WAVE, 5, 0.06, Math.PI * 0.5, 0);
  const out = new Waves(group, WAVE, 5, 0.06, Math.PI * 0.5, 0);
  let phoneOn = 0;

  return {
    group,
    update: (f) => {
      const t = clock(f, 40.3);
      // each ball of air is nudged to and fro as the drum's push passes it, then settles back
      airOn = ease(airOn, isAt("air", "drum", "hero") ? 1 : 0, 3, f.dt);
      for (const [i, h] of home.entries()) {
        const d = h.x - AIR_FROM;
        const when = t - d / 0.75;
        const hit = struckAt(when, DRUM_BEAT, 0.6, "drum");
        const amp = Math.exp(-(when - hit) * 2.2) * airOn;
        const swing = Math.sin((when - hit) * Math.PI * 2 * 2.2);
        p.copy(h);
        p.x += swing * amp * 0.05;
        m4.compose(p, q, s);
        air.setMatrixAt(i, m4);
        air.setColorAt(
          i,
          airColor
            .copy(calm)
            .lerp(
              squeezed,
              Math.max(0, -Math.cos((when - hit) * Math.PI * 2 * 2.2)) * amp,
            ),
        );
      }
      air.instanceMatrix.needsUpdate = true;
      if (air.instanceColor) air.instanceColor.needsUpdate = true;

      // someone talks into the first cup; its bottom shakes the string, and the sound comes out of the other cup
      phoneOn = ease(phoneOn, isAt("phone") ? 1 : 0, 3, f.dt);
      const talk = (x: number) => {
        const word = struckAt(x, 2.6, 0, "cupA");
        const a = x - word;
        return a < 0.9 ? Math.sin((a / 0.9) * Math.PI) : 0;
      };
      into.set(v(CUP_A, -0.4), t, 3, 0.5, 0.4, talk, phoneOn);
      const along = (x: number) => {
        const k = (x - sx0) / (sx1 - sx0);
        const when = t - k * 0.6;
        return (
          0.006 *
          talk(when) *
          Math.sin(when * Math.PI * 2 * 3 - k * 20) *
          Math.sin(k * Math.PI) *
          phoneOn
        );
      };
      str.bend(along);
      pulses.update(t, phoneOn * talk(t - 0.3));
      out.set(v(CUP_B, 0.06), t, 3, 0.5, 0.45, (x) => talk(x - 0.6), phoneOn);
      cupA.bottom.position.x =
        -0.05 + 0.004 * talk(t) * Math.sin(t * 40) * f.still;
      cupB.bottom.position.x =
        -0.05 + 0.004 * talk(t - 0.6) * Math.sin(t * 40) * f.still;

      mark(["air"], "air", home[cols * 4 + 4], [0, 0.12, 0.05]);
      mark(["air"], "wave", home[cols * 2 + 22], [0, 0.32, 0.1]);
      mark(["phone"], "cup", v(CUP_A), [-0.05, 0.12, 0.05]);
      mark(
        ["phone"],
        "string",
        v([(sx0 + sx1) / 2, CUP_A[1], CUP_A[2]]),
        [0, 0.08, 0.02],
      );
    },
  };
}

/* ------------------------------------------------------------------ high and low: the ranat and the bottles */

/** The notes of the ranat's bars, low to high, in hertz: a five-note scale like the one Thai music is built on. */
const RANAT_HZ = [262, 294, 330, 392, 440, 523, 587, 659, 784, 880, 1047, 1175];
const BOTTLE_FILL = [0.9, 0.7, 0.5, 0.3, 0.12];
const BOTTLE_HZ = [523, 587, 659, 784, 880];
const BOTTLE_TINT = ["#e8475b", "#f29a38", "#f2cf4a", "#5bbf6a", "#4a8fe0"];
let ranatNext = 0;

function pitchStation(): Part {
  const group = new THREE.Group();
  const rn = ranat(RANAT_HZ.length);
  rn.group.position.set(...RANAT);
  group.add(rn.group);
  pickable(rn.group, "ranat");
  const barTop = 0.36;
  // the mallet: a long stick with a padded head
  const mallet = stick(0.36, 0.028);
  group.add(mallet);
  const ranatRings = new Waves(group, WAVE, 10, 0.03);
  const barAt = (i: number) =>
    vec(RANAT[0] + rn.bars[i].position.x, barTop + 0.01, RANAT[2]);

  // the bottles on a low table, and a spoon that taps them in turn
  const tb = table(1.1, 0.45, TABLE_H);
  tb.position.set(...BOTTLES);
  group.add(tb);
  const bots = BOTTLE_FILL.map((fill, i) => {
    const b = bottle(fill, BOTTLE_TINT[i]);
    b.group.position.set(BOTTLES[0] - 0.4 + i * 0.2, TABLE_H, BOTTLES[2]);
    group.add(b.group);
    pickable(b.group, `bottle${i}`);
    return b;
  });
  const sp = spoon();
  group.add(sp);
  const bottleRings = new Waves(group, WAVE, 8, 0.035);
  const barGlow = rn.bars.map(() => 0);
  const notes = RANAT_HZ.length;
  const BEAT = 0.42;
  const RUN = notes * BEAT + 1.6;
  const BOTTLE_BEAT = 0.7;
  const BOTTLE_RUN = BOTTLE_FILL.length * BOTTLE_BEAT + 1.4;

  return {
    group,
    update: (f) => {
      const t = clock(f, 43.6);
      // the mallet runs up the bars, long to short, then rests and starts again
      const k = (((t % RUN) + RUN) % RUN) / BEAT;
      const i = Math.min(notes - 1, Math.floor(k));
      const u = k - i;
      const running = k < notes;
      const tapped = since("ranat");
      const tapBar = ranatNext;
      const useTap = tapped < 0.8;
      const bi = useTap ? (tapBar + notes - 1) % notes : i;
      const bu = useTap ? tapped / BEAT : u;
      const at = barAt(bi);
      // over the bar, lifted between hits, down at the start of each beat
      const lift = running || useTap ? Math.min(1, bu * 3) : 1;
      mallet.position.set(at.x + 0.32, at.y + 0.046, at.z + 0.18);
      mallet.rotation.set(0, Math.PI - 0.5, -0.05 + 0.45 * lift);
      for (const [j, b] of rn.bars.entries()) {
        barGlow[j] =
          j === bi && bu < 0.5 && (running || useTap)
            ? 1 - bu * 2
            : barGlow[j] * 0.9;
        b.position.y = 0.345 - 0.004 * barGlow[j] * f.still;
      }
      // each bar's rings come closer together the higher its note
      const hz = 1.4 + (bi / (notes - 1)) * 3.2;
      ranatRings.set(
        at,
        t,
        hz,
        0.55,
        0.75,
        (x) => {
          const kk = (((x % RUN) + RUN) % RUN) / BEAT;
          const back = useTap ? tapped - (t - x) : kk - Math.floor(kk);
          return (running || useTap) && back >= 0 ? Math.exp(-back * 2.5) : 0;
        },
        isAt("ranat") ? 1 : 0,
      );

      // the spoon taps the bottles in turn, full to nearly empty
      const bk = (((t % BOTTLE_RUN) + BOTTLE_RUN) % BOTTLE_RUN) / BOTTLE_BEAT;
      const j = Math.min(BOTTLE_FILL.length - 1, Math.floor(bk));
      const ju = bk - j;
      const bon = bk < BOTTLE_FILL.length;
      const b = bots[j].group.position;
      sp.position.set(b.x + 0.2, TABLE_H + 0.17, b.z + 0.04);
      sp.rotation.set(0, Math.PI, bon && ju < 0.12 ? -0.05 : 0.25);
      for (const [n2, bb] of bots.entries())
        bb.group.rotation.z =
          n2 === j && bon
            ? Math.sin(ju * 60) * 0.02 * Math.exp(-ju * 6) * f.still
            : 0;
      bottleRings.set(
        v([b.x, TABLE_H + 0.2, b.z]),
        t,
        1.6 + j * 0.8,
        0.5,
        0.6,
        (x) => {
          const kk =
            (((x % BOTTLE_RUN) + BOTTLE_RUN) % BOTTLE_RUN) / BOTTLE_BEAT;
          return kk < BOTTLE_FILL.length
            ? Math.exp(-(kk - Math.floor(kk)) * 3)
            : 0;
        },
        isAt("bottles") ? 1 : 0,
      );

      mark(["ranat"], "longBar", barAt(0), [-0.05, 0.1, 0.18]);
      mark(["ranat"], "shortBar", barAt(notes - 1), [0.05, 0.1, 0.14]);
      mark(
        ["bottles"],
        "fullBottle",
        bots[0].group.position,
        [-0.02, 0.33, 0.05],
      );
      mark(
        ["bottles"],
        "emptyBottle",
        bots[4].group.position,
        [0.02, 0.33, 0.05],
      );
    },
  };
}

/* ------------------------------------------------------------------ loud and soft: two drums, and friends near and far */

const LOUD_BEAT = 2.8;

function loudStation(): Part {
  const group = new THREE.Group();
  const set = [
    {
      at: SOFT,
      id: "soft",
      amp: 0.0035,
      jump: 0.32,
      strength: 0.32,
      reach: 0.9,
    },
    { at: HARD, id: "hard", amp: 0.016, jump: 1.05, strength: 1, reach: 1.9 },
  ].map((d, i) => {
    const dm = drum(0.3, 0.42, 45, 11 + i);
    dm.group.position.set(...d.at);
    group.add(dm.group);
    pickable(dm.group, d.id);
    const st = stick(0.34, 0.03);
    st.position.set(d.at[0] + 0.28, dm.top + 0.1, d.at[2] + 0.12);
    st.rotation.y = Math.PI - 0.3;
    group.add(st);
    const rings = new Waves(group, WAVE, 8, 0.03);
    return { ...d, dm, st, rings, top: v(d.at, 0, dm.top + 0.04, 0) };
  });
  const farRings = new Waves(group, WAVE, 10, 0.025, Math.PI * 0.7, 0);

  // two cricket friends listening, one close to the loud drum and one far away
  const friends = [NEAR, FAR].map((at, i) => {
    const c = cricketModel();
    c.muffs.visible = false;
    c.group.scale.setScalar(2.1);
    c.group.position.set(at[0], 0.12, at[2]);
    c.body.rotation.y = -Math.PI / 2 - 0.3;
    group.add(c.group);
    pickable(c.group, i ? "farFriend" : "nearFriend");
    return c;
  });

  return {
    group,
    update: (f) => {
      const t = clock(f, 41.25);
      const loudOn = isAt("hit") ? 1 : 0;
      for (const d of set) {
        const hit = struckAt(t, LOUD_BEAT, 0.5, d.id);
        const age = t - hit;
        d.dm.shake(d.amp * Math.exp(-age * 3.5), t, 7);
        d.dm.rice(hop(age, d.jump));
        const next = hit + LOUD_BEAT - t;
        const down =
          age < 0.18 ? 1 - age / 0.18 : next < 0.22 ? 1 - next / 0.22 : 0;
        // a soft tap barely lifts the stick; a hard hit swings it high
        const high = d.id === "hard" ? 0.9 : 0.25;
        d.st.rotation.z = lerp(high, -0.17, down * down);
        d.rings.set(
          d.top,
          t,
          2.2,
          0.7,
          d.reach,
          (x) =>
            Math.exp(-(x - struckAt(x, LOUD_BEAT, 0.5, d.id)) * 2.2) *
            d.strength,
          loudOn,
        );
      }
      // from far off, only the hard drum: its rings spread out to the right and fade on the way
      const far = set[1];
      farRings.set(
        far.top,
        t,
        1.8,
        1.0,
        FAR[0] - HARD[0] + 0.6,
        (x) => Math.exp(-(x - struckAt(x, LOUD_BEAT, 0.5, "hard")) * 1.8),
        isAt("far") ? 1 : 0,
      );
      // each friend's feelers twitch when the sound reaches it, the near one far more
      for (const [i, c] of friends.entries()) {
        const d = (i ? FAR[0] : NEAR[0]) - HARD[0];
        const when = t - d / 1.0;
        const a = when - struckAt(when, LOUD_BEAT, 0.5, "hard");
        const jolt = Math.exp(-a * 4) * (i ? 0.25 : 1) * f.still;
        c.group.position.y = 0.12 + Math.max(0, Math.sin(a * 14)) * 0.03 * jolt;
        for (const [j, fe] of c.feelers.entries())
          fe.rotation.z =
            (j ? 1 : -1) * 0.3 * jolt +
            wobble(i ? "farFriend" : "nearFriend") * 0.3;
      }

      mark(["hit"], "soft", set[0].top, [-0.05, 0.3, 0.1]);
      mark(["hit"], "hard", set[1].top, [0.05, 0.42, 0.1]);
      mark(["far"], "near", friends[0].group.position, [0, 0.32, 0.05]);
      mark(["far"], "far", friends[1].group.position, [0, 0.32, 0.05]);
    },
  };
}

/* ------------------------------------------------------------------ hearing: the ear, the far wall and the loudspeaker */

function hearingStation(): Part {
  const group = new THREE.Group();

  // the ear model on a pedestal
  const wood = std("#6b4224", { roughness: 0.6 });
  mesh(
    new THREE.CylinderGeometry(0.22, 0.26, 0.06, 24),
    wood,
    group,
    EAR[0],
    0.03,
    EAR[2],
  );
  mesh(
    new THREE.CylinderGeometry(0.03, 0.03, EAR_Y - 0.36, 10),
    wood,
    group,
    EAR[0],
    (EAR_Y - 0.36) / 2 + 0.05,
    EAR[2] - 0.1,
  );
  const ear = earModel();
  ear.group.position.set(EAR[0], EAR_Y, EAR[2]);
  ear.group.scale.setScalar(1.1);
  group.add(ear.group);
  pickable(ear.group, "ear");
  ear.group.updateMatrixWorld(true);
  const toWorld = (c: THREE.Curve<THREE.Vector3>) => {
    const pts = c
      .getPoints(24)
      .map((p) => p.clone().applyMatrix4(ear.group.matrixWorld));
    return new THREE.CatmullRomCurve3(pts);
  };
  const inward = new Drops(
    group,
    [toWorld(ear.canalPath)],
    6,
    WAVE,
    0.011,
    0.35,
  );
  const signal = new Drops(
    group,
    [toWorld(ear.nerveC)],
    6,
    "#ffd84a",
    0.011,
    0.35,
  );
  const toEar = new Waves(group, WAVE, 6, 0.04, Math.PI * 0.45, 0);
  const cochMat = ear.cochlea.material as THREE.MeshStandardMaterial;
  cochMat.emissive = new THREE.Color("#c98ad6");
  const nerveMat = ear.nerve.material as THREE.MeshStandardMaterial;
  nerveMat.emissive = new THREE.Color("#ffd84a");
  const drumRest = ear.drum.position.x;
  const boneRest = ear.bones.map((b) => b.rotation.z);
  let earOn = 0;

  // the far wall: a clap goes out, hits the wall and comes back
  const out = new Waves(group, WAVE, 12, 0.045);
  const back = new Waves(group, "#f2a33a", 14, 0.045);
  const mirror = vec(2 * WALL_X - ECHO_FROM[0], ECHO_FROM[1], ECHO_FROM[2]);
  const ECHO_BEAT = 3.6;

  // the loudspeaker, pumping out music
  const sp = loudspeaker();
  sp.group.position.set(...SPEAKER);
  sp.group.rotation.y = -0.35;
  group.add(sp.group);
  pickable(sp.group, "speaker");
  const blast = new Waves(
    group,
    "#e8475b",
    10,
    0.03,
    Math.PI * 0.6,
    Math.PI + 0.35,
  );
  const cone = v(SPEAKER, -0.25, 0.4, 0.1);

  return {
    group,
    update: (f) => {
      const t = clock(f, 42.2);
      // Chirp chirps at the ear; the sound goes in, the eardrum shakes, the bones rock and the inner ear lights up
      earOn = ease(earOn, isAt("ear") ? 1 : 0, 3, f.dt);
      const song = (x: number) => {
        const a = x - struckAt(x, 2.2, 0, "ear");
        return a < 1.0 ? Math.sin((a / 1.0) * Math.PI) : 0;
      };
      toEar.set(
        v([EAR[0] - 0.75, EAR_Y, EAR[2] + 0.1]),
        t,
        4,
        0.45,
        0.42,
        song,
        earOn,
      );
      const s1 = song(t - 0.9) * earOn;
      ear.drum.position.x = drumRest + Math.sin(t * 50) * 0.004 * s1 * f.still;
      for (const [i, b] of ear.bones.entries())
        b.rotation.z =
          boneRest[i] +
          Math.sin(t * 50 - i * 0.8) *
            0.12 *
            song(t - 1.0 - i * 0.05) *
            earOn *
            f.still;
      cochMat.emissiveIntensity = 0.6 * song(t - 1.2) * earOn;
      nerveMat.emissiveIntensity = 0.8 * song(t - 1.4) * earOn;
      inward.update(t, earOn * song(t - 0.6));
      signal.update(t, earOn * song(t - 1.4));

      // the echo: one clap's ring going out, and the same ring coming back from the wall a moment later
      const echoOn = isAt("echo") ? 1 : 0;
      const clap = (x: number) => {
        const a = x - struckAt(x, ECHO_BEAT, 0.3, "wall");
        return a < 0.6 ? 1 - a / 0.6 : 0;
      };
      out.set(v(ECHO_FROM), t, 3, 1.0, 3.0, clap, echoOn);
      back.set(mirror, t, 3, 1.0, 4.6, clap, echoOn);

      // the loudspeaker: its cones pump and wide red rings pour out
      const noiseOn = isAt("noise") ? 1 : 0;
      for (const [i, c] of sp.cones.entries())
        c.position.x =
          -0.215 - Math.max(0, Math.sin(t * (i ? 30 : 9))) * 0.012 * f.still;
      blast.set(cone, t, 3.2, 0.9, 2.2, () => 1, noiseOn);

      mark(["ear"], "pinna", ear.group.position, [-0.42, 0.28, 0.08]);
      mark(["ear"], "eardrum", ear.group.position, [0.05, -0.12, 0.1]);
      mark(["ear"], "bones", ear.group.position, [0.13, 0.2, 0.1]);
      mark(["ear"], "cochlea", ear.group.position, [0.33, -0.16, 0.1]);
      mark(["echo"], "wall", v([WALL_X, 1.7, 0.9]), [-0.05, 0, 0]);
      mark(["echo"], "echo", v([WALL_X - 0.55, 1.35, 1.2]), [0, 0, 0]);
      mark(["noise"], "speaker", v(SPEAKER), [0, 1.02, 0.1]);
      mark(["noise"], "muffs", chirp.pos, [0, 0.2, 0]);
    },
  };
}

/* ------------------------------------------------------------------ the playground: one string to pluck */

function playStation(): Part {
  const group = new THREE.Group();
  const tb = table(1.3, 0.5, MONO_H);
  tb.position.set(MONO[0], 0, MONO[2]);
  group.add(tb);
  const L = 0.95;
  const mc = monochord(L);
  mc.group.position.set(MONO[0], MONO_H, MONO[2]);
  group.add(mc.group);
  pickable(mc.group, "mono");
  const y = MONO_H + mc.y;
  const x0 = MONO[0] - L / 2;
  const str = stringMesh(
    x0,
    MONO[0] + L / 2 + 0.04,
    0.0022,
    std("#dfe3e8", { metalness: 0.8, roughness: 0.25 }),
    group,
  );
  str.mesh.position.set(0, y, MONO[2]);

  // the screen beside it, drawing the note's wave
  const sc = scope(0.5, 0.3);
  sc.group.position.set(SCOPE[0], 1.05, SCOPE[2]);
  sc.group.rotation.y = -0.35;
  group.add(sc.group);
  const legMat = std("#3b3f4a", { roughness: 0.5 });
  mesh(
    new THREE.CylinderGeometry(0.02, 0.02, 0.85, 8),
    legMat,
    group,
    SCOPE[0],
    0.45,
    SCOPE[2] - 0.02,
  );
  mesh(
    new THREE.CylinderGeometry(0.16, 0.18, 0.03, 20),
    legMat,
    group,
    SCOPE[0],
    0.015,
    SCOPE[2] - 0.02,
  );
  const rings = new Waves(group, WAVE, 8, 0.03);

  let part = LENGTH[play.length].part;
  let seenPlucks = -1;
  let pluckedAt = -99;
  return {
    group,
    update: (f) => {
      const t = clock(f, 50.4);
      // a new pick plucks the string again; while the reader just watches, it is plucked every few seconds
      if (play.plucks !== seenPlucks) {
        seenPlucks = play.plucks;
        pluckedAt = t;
      }
      if (t - pluckedAt > 3.4 || since("mono") < f.dt * 1.5) pluckedAt = t;
      if (!f.still) pluckedAt = t - 0.15;
      const len = LENGTH[play.length];
      const swing = PLUCK[play.pluck].swing;
      part = f.still ? ease(part, len.part, 6, f.dt) : len.part;
      mc.bridge.position.x = -L / 2 + part * L;
      const age = t - pluckedAt;
      const fade = Math.exp(-age * 0.9);
      // the free part of the string bows up and down, faster the shorter it is
      const speed = len.hz / 45;
      const free = part * L;
      str.bend((x) => {
        const u = (x - x0) / free;
        return u > 0 && u < 1
          ? 0.012 *
              swing *
              fade *
              Math.sin(u * Math.PI) *
              Math.cos(t * speed * Math.PI * 2)
          : 0;
      });
      // the screen: more waves across it for a higher note, taller waves for a harder pluck
      const cycles = (len.hz / 196) * 3;
      sc.draw((u) => swing * fade * Math.sin(u * cycles * Math.PI * 2 - t * 3));
      rings.set(
        v(MONO, 0.06, MONO_H + 0.12, 0),
        t,
        1 + len.high * 3.5,
        0.5,
        0.9,
        (x) => Math.exp(-(x - pluckedAt) * 0.9) * (x >= pluckedAt ? 1 : 0),
        (isAt("play") ? 1 : 0) * (0.35 + 0.65 * swing),
      );
    },
  };
}

/* ------------------------------------------------------------------ all together */

export type Room = { root: THREE.Group; update: (f: Frame) => void };

export function buildRoom(): Room {
  const root = new THREE.Group();
  // the stations go before Chirp, since they may tell Chirp where to fly and what to look at
  const parts: Part[] = [
    roomPart(),
    shakeStation(),
    travelStation(),
    pitchStation(),
    loudStation(),
    playStation(),
    hearingStation(),
    guidePart(),
  ];
  for (const p of parts) root.add(p.group);
  // solid things cast shadows; glass, water, lines, the floor and the view outside don't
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
      chirp.face = null;
      chirp.goal = null;
      for (const p of parts) p.update?.(f);
    },
  };
}

/** Where the label `id` points this frame. */
export const labelPoint = (id: LabelId) => anchor[id];

/** Plays the sound of the thing the reader tapped. Only ever called from a tap, so the browser lets it play. */
export function sing(id: string) {
  if (id === "drum" || id === "hard") sound.drum(1);
  else if (id === "soft") sound.drum(0.25);
  else if (id === "ruler") sound.twang();
  else if (id === "fork") sound.fork();
  else if (id === "cupA" || id === "cupB") sound.hello();
  else if (id === "ranat") {
    sound.bar(RANAT_HZ[ranatNext]);
    ranatNext = (ranatNext + 1) % RANAT_HZ.length;
  } else if (id.startsWith("bottle"))
    sound.glass(BOTTLE_HZ[Number(id.slice(6))]);
  else if (id === "mono")
    sound.pluck(LENGTH[play.length].hz, PLUCK[play.pluck].swing);
  else if (id === "speaker") sound.beat();
  else if (id === "wall") sound.echo();
  else sound.chirp();
}
