// The stations on and in the block, built once when the stage starts, each where room.ts puts it: the village and
// its house on stilts; the school with its open front, its desks and its stairs; the field with its meeting-point
// sign, the power line and the lone tall tree; the emergency bag; the floodwater; the slope that slides; the rings
// of shaking from the fault; the sea, the tsunami, the warning tower, the escape sign and the shelter on the
// headland. A few hazards are told by the clock: once the reader reaches one, it plays, and plays again.
import * as THREE from "three";
import * as sound from "@/hazards/lib/audio";
import { DRILL, HAZARDS, type Hazard } from "@/hazards/lib/content";
import {
  INDOORS,
  SAFE,
  UNDER_DESK,
  UPSTAIRS,
  type KeyName,
  type LabelId,
} from "@/hazards/lib/keys";
import {
  BAG,
  FAULT_BOTTOM,
  FAULT_TOP,
  FIELD,
  FOCUS,
  groundY,
  HIGH,
  HOUSES,
  LONE_TREE,
  plateY,
  PLATE_BOTTOM,
  PLATE_TOP,
  scar,
  SCHOOL,
  SEA,
  SEA_FOCUS,
  shore,
  SIGN,
  SLIDE_FOOT,
  SLIDE_TOP,
  SLIDE_W,
  STILTS,
  TOWER,
  X0,
  X1,
  Z0,
  Z1,
  type V3,
} from "@/hazards/lib/room";
import { play } from "@/hazards/lib/timeline";
import { guidePart, tao } from "./guide";
import { landPart, refreshWall, tree, wall } from "./land";
import {
  anchor,
  at,
  ball,
  box,
  curve,
  Drops,
  Flow,
  glow,
  mesh,
  std,
  taperTube,
  type Frame,
  type Part,
} from "./parts";
import {
  crossTexture,
  escapeSignTexture,
  faultX,
  flagTexture,
  floodTexture,
  meetSignTexture,
} from "./textures";
import {
  ease,
  live,
  picks,
  rng,
  seen,
  since,
  storyName,
  weather,
} from "./world";

/* ------------------------------------------------------------------ helpers */

const vec = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const smoothstep = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

/** Marks a thing and everything on it as something a tap can land on. */
function pickable(o: THREE.Object3D, id: string) {
  o.traverse((m) => m instanceof THREE.Mesh && picks.set(m, id));
}

const isAt = (...names: KeyName[]) => names.includes(storyName());

/** Sets a label's point only while the reader is at one of `names`, so stations that share a label don't fight. */
function mark(names: KeyName[], id: LabelId, p: THREE.Vector3 | V3, off: V3) {
  if (isAt(...names)) at(id, p, off);
}

/** Eases towards 1 while `on`, towards 0 otherwise. */
function fader(rate = 2.5) {
  let v = 0;
  return (on: boolean, dt: number) =>
    (v = live.started ? ease(v, on ? 1 : 0, rate, dt) : on ? 1 : 0);
}

/* ------------------------------------------------------------------ what's happening: the hazards' clocks */

/** The hazard the safety drill is playing, faded in and out. */
const drillFade = Object.fromEntries(
  HAZARDS.map((h) => [h, fader(2)]),
) as Record<Hazard, ReturnType<typeof fader>>;
const drill = Object.fromEntries(HAZARDS.map((h) => [h, 0])) as Record<
  Hazard,
  number
>;

/** When each hazard last started, on the render clock, and whether it's going now. */
const clock = {
  slide: { on: false, at: 0 },
  quake: { on: false, at: 0 },
  tsunami: { on: false, at: 0 },
  storm: { on: false, at: 0 },
};
let lastPicks = -1;
function tick(c: { on: boolean; at: number }, on: boolean, now: number) {
  if (on && !c.on) c.at = now;
  c.on = on;
  return on ? now - c.at : -1;
}

/** How far the slope has slid (0..1), how hard the ground shakes, the tsunami's clock, and the lightning's. */
export const hz = { slide: 0, quakeT: -1, seaT: -1, stormT: -1, ring: -1 };

const floodLevel = fader(1.6);
function hazardsPart(): Part {
  return {
    group: new THREE.Group(),
    update: ({ dt, still }) => {
      const now = live.now;
      const inPlay = storyName() === "play";
      for (const h of HAZARDS)
        drill[h] = drillFade[h](inPlay && play.hazard === h, dt);
      // a new pick in the drill starts its hazard over
      if (play.picks !== lastPicks) {
        lastPicks = play.picks;
        for (const c of Object.values(clock)) c.on = false;
      }
      const k = live.key;
      weather.rain = Math.max(
        k.rain,
        drill.flood * 0.8,
        drill.landslide * 0.9,
        drill.storm,
      );
      weather.dark = Math.max(
        k.dark,
        drill.flood * 0.3,
        drill.landslide * 0.35,
        drill.storm * 0.95,
      );
      weather.wind = Math.max(k.wind, drill.storm * 0.6);
      weather.flood = Math.max(k.flood, floodLevel(drill.flood > 0.5, dt));

      // the slope slides once, a moment after the reader arrives, and settles back when they leave
      const ts = tick(clock.slide, isAt("slide") || drill.landslide > 0.5, now);
      const want = ts < 0 ? 0 : smoothstep(0.8, 3.6, ts);
      hz.slide = ts < 0 ? ease(hz.slide, 0, 1.2, dt) : Math.max(hz.slide, want);
      if (still === 0 && ts >= 0) hz.slide = 1;

      // the ground shakes for three seconds in every seven
      const tq = tick(
        clock.quake,
        isAt("plates", "drop") || drill.quake > 0.5,
        now,
      );
      hz.quakeT = tq < 0 ? -1 : tq % 7;
      const shakeQ =
        tq < 0
          ? 0
          : smoothstep(0.4, 0.8, hz.quakeT) * smoothstep(3.8, 3, hz.quakeT);

      // the tsunami: the sea floor jumps, the sea pulls back, the wave comes in and runs up the beach, every 13 s
      const tt = tick(
        clock.tsunami,
        isAt("seaQuake", "wave") || drill.tsunami > 0.5,
        now,
      );
      hz.seaT = tt < 0 ? -1 : tt % 13;
      const shakeT =
        tt < 0
          ? 0
          : 0.6 * smoothstep(0, 0.2, hz.seaT) * smoothstep(1.6, 0.8, hz.seaT);
      weather.shake = Math.max(shakeQ, shakeT) * (still ? 1 : 0.35);

      // lightning, every four seconds
      const tl = tick(clock.storm, isAt("lightning") || drill.storm > 0.5, now);
      hz.stormT = tl < 0 ? -1 : tl % 4;
      const f =
        hz.stormT < 0
          ? 0
          : Math.max(
              smoothstep(0.25, 0.05, hz.stormT) * (hz.stormT > 0.02 ? 1 : 0),
              smoothstep(0.45, 0.35, hz.stormT) *
                smoothstep(0.3, 0.35, hz.stormT) *
                0.7,
            );
      // a tap on the tall tree makes it flash too
      const tap = since("tree");
      weather.flash = Math.max(
        f * (still ? 1 : 0.4),
        tap < 0.3 ? 1 - tap / 0.3 : 0,
      );
    },
  };
}

/* ------------------------------------------------------------------ rings of shaking */

/** The ground's height along the cut face, for clipping the rings drawn on it to the rock. */
function profileMap() {
  const n = 512;
  const data = new Float32Array(n);
  for (let i = 0; i < n; i++)
    data[i] = groundY(X0 + ((X1 - X0) * i) / (n - 1), Z1);
  const t = new THREE.DataTexture(data, n, 1, THREE.RedFormat, THREE.FloatType);
  t.magFilter = t.minFilter = THREE.LinearFilter;
  t.needsUpdate = true;
  return t;
}
let profileTex: THREE.DataTexture | null = null;

/**
 * Rings spreading out from a point: on the cut face (`flat` false: rings round the point in the face, clipped to the
 * rock) or on the ground (`flat` true: rings round the point across the ground).
 */
function ringMaterial(color: string, flat: boolean) {
  profileTex ??= profileMap();
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: {
      centre: { value: new THREE.Vector2() },
      radius: { value: 0 },
      strength: { value: 0 },
      color: { value: new THREE.Color(color) },
      profile: { value: profileTex },
      x0: { value: X0 },
      x1: { value: X1 },
    },
    vertexShader: /* glsl */ `
      varying vec3 vWorld;
      void main() {
        vec4 w = modelMatrix * vec4(position, 1.0);
        vWorld = w.xyz;
        gl_Position = projectionMatrix * viewMatrix * w;
      }`,
    fragmentShader: /* glsl */ `
      uniform vec2 centre;
      uniform float radius;
      uniform float strength;
      uniform vec3 color;
      uniform sampler2D profile;
      uniform float x0;
      uniform float x1;
      varying vec3 vWorld;
      void main() {
        ${
          flat
            ? "vec2 p = vWorld.xz;"
            : `vec2 p = vWorld.xy;
        float top = texture2D(profile, vec2((vWorld.x - x0) / (x1 - x0), 0.5)).r;
        if (vWorld.y > top - 0.03 || vWorld.x < x0 || vWorld.x > x1) discard;`
        }
        float d = distance(p, centre);
        float a = 0.0;
        for (int i = 0; i < 3; i++) {
          float r = radius - float(i) * 1.3;
          if (r > 0.0) a += exp(-pow((d - r) / 0.16, 2.0)) * (1.0 - float(i) * 0.25);
        }
        a *= strength * (1.0 - smoothstep(4.0, 8.0, d));
        if (a < 0.01) discard;
        gl_FragColor = vec4(color, min(1.0, a) * 0.85);
      }`,
  });
}

/* ------------------------------------------------------------------ buildings */

const WALLS = ["#f3dfc0", "#d9e6ef", "#f1d0c4", "#e3ecd3"];
const ROOF = std("#b6503a", { roughness: 0.7 });
const WOOD = std("#8a5f3e", { roughness: 0.75 });
const DARK = std("#3b3532", { roughness: 0.6 });

/** A gable roof: two boards leaning together over a ridge running along x. */
function roof(
  parent: THREE.Object3D,
  w: number,
  d: number,
  y: number,
  mat = ROOF,
) {
  const pitch = 0.6;
  const half = d / 2 / Math.cos(pitch) + 0.06;
  for (const s of [-1, 1]) {
    const b = mesh(box(w + 0.16, 0.05, half, 0.01), mat, parent);
    b.position.set(
      0,
      y + Math.sin(pitch) * half * 0.5,
      (s * Math.cos(pitch) * half) / 2,
    );
    b.rotation.x = s * pitch;
  }
  // the gable ends
  const tri = new THREE.Shape();
  const h = Math.tan(pitch) * (d / 2);
  tri.moveTo(-d / 2, 0);
  tri.lineTo(d / 2, 0);
  tri.lineTo(0, h);
  tri.closePath();
  for (const s of [-1, 1]) {
    const g = mesh(
      new THREE.ShapeGeometry(tri),
      std(WALLS[0], { side: THREE.DoubleSide }),
      parent,
      (s * w) / 2,
      y,
      0,
    );
    g.rotation.y = Math.PI / 2;
  }
}

/** A small house: walls, a door, two windows and a gable roof. */
function house(
  parent: THREE.Object3D,
  x: number,
  z: number,
  turn: number,
  i: number,
) {
  const g = new THREE.Group();
  g.position.set(x, groundY(x, z) - 0.02, z);
  g.rotation.y = turn;
  parent.add(g);
  const w = 0.95;
  const d = 0.75;
  const h = 0.55;
  mesh(box(w, h, d, 0.02), std(WALLS[i % WALLS.length]), g, 0, h / 2, 0);
  mesh(box(0.2, 0.32, 0.02, 0.005), WOOD, g, -0.18, 0.16, d / 2 + 0.005);
  for (const wx of [0.12, 0.32])
    mesh(box(0.13, 0.13, 0.02, 0.005), DARK, g, wx, 0.33, d / 2 + 0.005);
  roof(g, w, d, h);
  pickable(g, "house");
  return g;
}

/** A Thai house on tall posts: the floodwater can run underneath. */
function stiltHouse(parent: THREE.Object3D) {
  const g = new THREE.Group();
  g.position.set(...STILTS);
  g.rotation.y = -0.2;
  parent.add(g);
  const up = 0.78;
  for (const [x, z] of [
    [-0.42, -0.32],
    [0.42, -0.32],
    [-0.42, 0.32],
    [0.42, 0.32],
    [0, -0.32],
    [0, 0.32],
  ])
    mesh(new THREE.CylinderGeometry(0.035, 0.04, up, 8), WOOD, g, x, up / 2, z);
  mesh(box(1.05, 0.05, 0.8, 0.01), WOOD, g, 0, up, 0);
  mesh(
    box(0.95, 0.46, 0.7, 0.02),
    std("#c98d58", { roughness: 0.8 }),
    g,
    0,
    up + 0.25,
    0,
  );
  mesh(box(0.13, 0.13, 0.02, 0.005), DARK, g, 0.2, up + 0.3, 0.355);
  // a ladder up to the door
  const ladder = new THREE.Group();
  ladder.position.set(-0.2, 0, 0.55);
  ladder.rotation.x = -0.35;
  g.add(ladder);
  for (const s of [-1, 1])
    mesh(
      box(0.025, up + 0.1, 0.025, 0.005),
      WOOD,
      ladder,
      s * 0.1,
      (up + 0.1) / 2,
      0,
    );
  for (let i = 1; i < 5; i++)
    mesh(box(0.2, 0.02, 0.02, 0.005), WOOD, ladder, 0, i * 0.17, 0);
  roof(g, 1.05, 0.8, up + 0.48, std("#7a4a2e", { roughness: 0.8 }));
  pickable(g, "house");
  return g;
}

function villagePart(): Part {
  const group = new THREE.Group();
  const houses = HOUSES.map(([x, z, turn], i) => house(group, x, z, turn, i));
  houses.push(stiltHouse(group));
  const rest = houses.map((h) => h.position.clone());
  return {
    group,
    update: ({ t }) => {
      const s = weather.shake;
      houses.forEach((h, i) => {
        h.position.x = rest[i].x + Math.sin(t * 41 + i) * 0.03 * s;
        h.rotation.z = Math.sin(t * 37 + i * 2) * 0.03 * s;
      });
      mark(["flood"], "stilts", STILTS, [0, 1.6, 0]);
      seen.stilts = 1;
    },
  };
}

/* ------------------------------------------------------------------ the school */

/** A school desk: a top on four legs. */
function desk(
  parent: THREE.Object3D,
  x: number,
  y: number,
  z: number,
  w = 0.34,
) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  parent.add(g);
  const top = std("#c79a62", { roughness: 0.6 });
  const leg = std("#5f6a73", { metalness: 0.4, roughness: 0.5 });
  mesh(box(w, 0.025, 0.24, 0.006), top, g, 0, 0.26, 0);
  for (const [lx, lz] of [
    [-1, -1],
    [1, -1],
    [-1, 1],
    [1, 1],
  ])
    mesh(
      new THREE.CylinderGeometry(0.01, 0.01, 0.26, 6),
      leg,
      g,
      lx * (w / 2 - 0.03),
      0.13,
      lz * 0.09,
    );
  return g;
}

/** The darker edge of each row of tiles, one material for each roof colour. */
const TILE_EDGE = new Map<THREE.Material, THREE.Material>();
function tileEdge(tile: THREE.Material) {
  const base =
    (tile as THREE.MeshStandardMaterial).color ?? new THREE.Color("#b6503a");
  const m = std(base.clone().multiplyScalar(0.78), { roughness: 0.75 });
  TILE_EDGE.set(tile, m);
  return m;
}

/**
 * A gable roof along x: two tiled slopes meeting at a ridge, overhanging the walls on every side, with the
 * triangles at the ends filled in and boards along the eaves. Its base sits at y = 0 of the group it returns.
 */
function gableRoof(
  w: number,
  d: number,
  pitch: number,
  o: {
    overhang?: number;
    thick?: number;
    tile?: THREE.Material;
    fill?: THREE.Material;
    trim?: THREE.Material;
  } = {},
) {
  const { overhang = 0.25, thick = 0.06, tile = ROOF, fill, trim } = o;
  const g = new THREE.Group();
  const a = Math.atan2(pitch, d / 2);
  const run = d / 2 + overhang;
  const len = run / Math.cos(a);
  const drop = overhang * Math.tan(a);
  for (const side of [-1, 1]) {
    const slope = mesh(
      box(w + overhang * 2, thick, len, 0.008),
      tile,
      g,
      0,
      pitch - (len / 2) * Math.sin(a) + thick / 2,
      side * (len / 2) * Math.cos(a),
    );
    slope.rotation.x = side * a;
    // rows of tiles: a slightly darker ridge every hand's width down the slope
    const course = TILE_EDGE.get(tile) ?? tileEdge(tile);
    const rows = Math.max(2, Math.round(len / 0.11));
    for (let i = 1; i < rows; i++)
      mesh(
        box(w + overhang * 2 - 0.02, 0.018, 0.022, 0.004),
        course,
        slope,
        0,
        thick / 2 + 0.004,
        side * (-len / 2 + (i * len) / rows),
      );
    if (trim) {
      // the board along the eave
      mesh(
        box(w + overhang * 2 + 0.02, 0.07, 0.03, 0.004),
        trim,
        g,
        0,
        -drop + 0.01,
        side * run,
      );
    }
  }
  // the ridge cap
  const cap = mesh(
    new THREE.CylinderGeometry(thick * 0.75, thick * 0.75, w + overhang * 2, 8),
    trim ?? tile,
    g,
    0,
    pitch + thick * 0.9,
    0,
  );
  cap.rotation.z = Math.PI / 2;
  if (fill) {
    // the triangles under the roof at each end
    const tri = new THREE.Shape();
    tri.moveTo(-d / 2, 0);
    tri.lineTo(d / 2, 0);
    tri.lineTo(0, pitch);
    tri.closePath();
    const geo = new THREE.ExtrudeGeometry(tri, {
      depth: w,
      bevelEnabled: false,
    });
    geo.rotateY(Math.PI / 2);
    geo.translate(-w / 2, 0, 0);
    mesh(geo, fill, g);
  }
  // boards up the slopes at both ends
  if (trim)
    for (const end of [-1, 1])
      for (const side of [-1, 1]) {
        const b = mesh(
          box(0.03, 0.07, len + 0.02, 0.004),
          trim,
          g,
          end * (w / 2 + overhang + 0.005),
          pitch - (len / 2) * Math.sin(a) + 0.02,
          side * (len / 2) * Math.cos(a),
        );
        b.rotation.x = side * a;
      }
  return g;
}

/** A window: glass through the wall, a frame and a sill on both faces. */
function windowIn(
  parent: THREE.Object3D,
  x: number,
  y: number,
  z: number,
  wall: number,
  glass: THREE.Material,
  frame: THREE.Material,
  w = 0.36,
  h = 0.32,
) {
  mesh(box(w, h, wall + 0.02, 0.004), glass, parent, x, y, z);
  for (const f of [-1, 1]) {
    const fz = z + f * (wall / 2 + 0.008);
    mesh(
      box(w + 0.06, 0.035, 0.02, 0.004),
      frame,
      parent,
      x,
      y + h / 2 + 0.015,
      fz,
    );
    mesh(
      box(w + 0.1, 0.03, 0.05, 0.004),
      frame,
      parent,
      x,
      y - h / 2 - 0.02,
      fz + f * 0.012,
    );
    for (const sx of [-1, 1])
      mesh(
        box(0.035, h, 0.02, 0.004),
        frame,
        parent,
        x + sx * (w / 2 + 0.012),
        y,
        fz,
      );
    mesh(box(0.02, h, 0.015, 0.003), frame, parent, x, y, fz);
  }
}

function schoolPart(): Part {
  const group = new THREE.Group();
  const school = new THREE.Group();
  school.position.set(...SCHOOL);
  group.add(school);
  const W = 3.2;
  const D = 1.4;
  const H = 0.85;
  // a Thai school: pale yellow walls, white bands and columns, a red-tiled roof
  const wallMat = std("#f4e2ad", { roughness: 0.8 });
  const white = std("#fbf8ef", { roughness: 0.6 });
  const floor = std("#d9c6a3", { roughness: 0.7 });
  const concrete = std("#a9a49a", { roughness: 0.9 });
  const glass = std("#8fbfd6", { roughness: 0.12, metalness: 0.2 });
  const blue = std("#2f6fb3", { roughness: 0.55 });
  // the concrete base it stands on, its top the ground-floor floor
  mesh(box(W + 0.3, 0.14, D + 0.34, 0.02), concrete, school, 0, -0.01, 0.02);
  mesh(box(W + 0.02, 0.02, D, 0.005), floor, school, 0, 0.065, 0);
  // the upstairs floor and the ceiling, each with a white band round its edge
  for (const y of [H, H * 2]) {
    mesh(box(W, 0.06, D, 0.01), y < H * 1.5 ? floor : white, school, 0, y, 0);
    mesh(box(W + 0.1, 0.1, D + 0.1, 0.012), white, school, 0, y + 0.01, 0);
  }
  // the back wall and the end walls
  mesh(box(W, H * 2, 0.07, 0.01), wallMat, school, 0, H, -D / 2 + 0.035);
  for (const s of [-1, 1])
    mesh(box(0.07, H * 2, D, 0.01), wallMat, school, (s * W) / 2, H, 0);
  // square white columns along the open front, each on a little base
  for (let i = 0; i <= 4; i++) {
    const x = -W / 2 + (i * W) / 4;
    mesh(box(0.1, H * 2, 0.1, 0.012), white, school, x, H, D / 2 - 0.05);
    mesh(box(0.14, 0.08, 0.14, 0.01), white, school, x, 0.1, D / 2 - 0.05);
  }
  // framed windows in the back wall, upstairs and down
  for (const y of [H * 0.52, H * 1.52])
    for (let i = 0; i < 5; i++) {
      const x = -W / 2 + 0.36 + i * 0.62;
      // leave the blackboard clear downstairs
      if (y < H && Math.abs(x + 0.6) < 0.5) continue;
      windowIn(school, x, y, -D / 2 + 0.035, 0.07, glass, white);
    }
  // windows and a blue door in the end walls
  for (const s of [-1, 1]) {
    const g = new THREE.Group();
    g.position.set((s * W) / 2, 0, 0);
    g.rotation.y = Math.PI / 2;
    school.add(g);
    windowIn(g, 0.25, H * 1.52, 0, 0.07, glass, white);
    windowIn(g, -0.25, H * 1.52, 0, 0.07, glass, white);
    if (s < 0) mesh(box(0.34, 0.6, 0.09, 0.006), blue, g, 0, 0.37, 0);
    else windowIn(g, 0, H * 0.52, 0, 0.07, glass, white);
  }
  // the upstairs balcony: a low wall and a rail on posts
  mesh(box(W, 0.16, 0.05, 0.008), wallMat, school, 0, H + 0.1, D / 2 - 0.05);
  mesh(
    box(W + 0.02, 0.025, 0.07, 0.006),
    white,
    school,
    0,
    H + 0.19,
    D / 2 - 0.05,
  );
  const rail = std("#4f7fa8", { metalness: 0.3, roughness: 0.45 });
  mesh(box(W, 0.03, 0.03, 0.005), rail, school, 0, H + 0.34, D / 2 - 0.05);
  for (let i = 0; i < 16; i++)
    mesh(
      box(0.015, 0.15, 0.015, 0.003),
      rail,
      school,
      -W / 2 + 0.1 + i * 0.2,
      H + 0.27,
      D / 2 - 0.05,
    );
  // the roof: red tiles, white boards, the ends filled in yellow
  const roof = gableRoof(W + 0.1, D + 0.1, 0.62, {
    overhang: 0.26,
    thick: 0.07,
    tile: ROOF,
    fill: wallMat,
    trim: white,
  });
  roof.position.y = H * 2 + 0.06;
  school.add(roof);
  // the school's name board under the front eave
  mesh(
    box(1.1, 0.17, 0.035, 0.006),
    blue,
    school,
    0,
    H * 2 - 0.13,
    D / 2 + 0.02,
  );
  mesh(
    box(0.9, 0.035, 0.04, 0.004),
    white,
    school,
    0,
    H * 2 - 0.13,
    D / 2 + 0.025,
  );
  // stairs at the right-hand end, inside
  for (let i = 0; i < 8; i++)
    mesh(
      box(0.34, 0.06, 0.12, 0.005),
      floor,
      school,
      W / 2 - 0.25,
      0.1 + i * 0.1,
      -0.05 - i * 0.07,
    );
  // desks: the one Tao hides under, and a few more, upstairs and down
  desk(
    school,
    UNDER_DESK[0] - SCHOOL[0],
    0.07,
    UNDER_DESK[2] - SCHOOL[2],
    0.44,
  );
  for (const [x, z] of [
    [-1.25, -0.25],
    [-0.62, -0.38],
    [0.05, -0.3],
    [-1.25, 0.3],
  ])
    desk(school, x, 0.07, z);
  for (const [x, z] of [
    [-1.2, -0.2],
    [-0.5, -0.2],
    [-1.2, 0.3],
  ])
    desk(school, x, H + 0.03, z);
  // a blackboard on the back wall downstairs, in a wooden frame
  mesh(
    box(0.88, 0.44, 0.02, 0.004),
    WOOD,
    school,
    -0.6,
    H * 0.55,
    -D / 2 + 0.075,
  );
  mesh(
    box(0.8, 0.36, 0.02, 0.004),
    std("#2f5a45", { roughness: 0.9 }),
    school,
    -0.6,
    H * 0.55,
    -D / 2 + 0.085,
  );
  pickable(school, "school");

  // the flagpole in the yard, with the Thai flag
  const pole = new THREE.Group();
  const px = SCHOOL[0] - 2.1;
  const pz = SCHOOL[2] + 0.9;
  pole.position.set(px, groundY(px, pz), pz);
  group.add(pole);
  mesh(new THREE.CylinderGeometry(0.02, 0.025, 2.2, 8), rail, pole, 0, 1.1, 0);
  const flagGeo = new THREE.PlaneGeometry(0.5, 0.33, 12, 4);
  flagGeo.translate(0.25, 0, 0);
  const flag = mesh(
    flagGeo,
    new THREE.MeshStandardMaterial({
      map: flagTexture(),
      side: THREE.DoubleSide,
      roughness: 0.8,
    }),
    pole,
    0.02,
    1.98,
    0,
  );
  const flagRest = Float32Array.from(flagGeo.attributes.position.array);

  const rest = school.position.clone();
  return {
    group,
    update: ({ t, still }) => {
      const s = weather.shake;
      school.position.x = rest.x + Math.sin(t * 43) * 0.035 * s;
      school.rotation.z = Math.sin(t * 39) * 0.02 * s;
      // the flag ripples, harder in a strong wind
      const p = flagGeo.attributes.position;
      const wave = 0.03 + 0.08 * weather.wind;
      for (let i = 0; i < p.count; i++) {
        const x = flagRest[i * 3];
        p.setZ(
          i,
          Math.sin(x * 9 - t * (4 + 8 * weather.wind) * (still || 0.2)) *
            wave *
            (x / 0.5),
        );
      }
      p.needsUpdate = true;
      flag.rotation.y = -0.4 + 0.3 * weather.wind;

      mark(["floodSafe"], "upstairs", UPSTAIRS, [0, 0.45, 0]);
      mark(["drop"], "desk", UNDER_DESK, [0, 0.5, 0]);
      mark(["lightning", "gale"], "indoors", INDOORS, [0, 0.55, 0]);
      mark(["hazards"], "quake", SCHOOL, [0, 2.3, 0]);
    },
  };
}

/* ------------------------------------------------------------------ the field, the power line and the tall tree */

/** A sign on a post, facing the reader. */
function sign(parent: THREE.Object3D, p: V3, map: THREE.Texture, turn = 0) {
  const g = new THREE.Group();
  g.position.set(...p);
  g.rotation.y = turn;
  parent.add(g);
  mesh(
    new THREE.CylinderGeometry(0.025, 0.025, 0.95, 8),
    std("#8f9aa3", { metalness: 0.5, roughness: 0.4 }),
    g,
    0,
    0.47,
    0,
  );
  mesh(box(0.5, 0.5, 0.03, 0.01), std("#e8e8e8"), g, 0, 0.98, -0.005);
  mesh(
    new THREE.PlaneGeometry(0.46, 0.46),
    new THREE.MeshStandardMaterial({ map, roughness: 0.5 }),
    g,
    0,
    0.98,
    0.012,
  );
  return g;
}

/** A wire hanging between two points, sagging in the middle. */
function wireGeo(a: THREE.Vector3, b: THREE.Vector3, sag: number) {
  const pts = [];
  for (let i = 0; i <= 16; i++) {
    const t = i / 16;
    const p = a.clone().lerp(b, t);
    p.y -= Math.sin(t * Math.PI) * sag;
    pts.push(p);
  }
  return new THREE.TubeGeometry(curve(pts), 32, 0.012, 5, false);
}

function fieldPart(): Part {
  const group = new THREE.Group();
  // the meeting point on the field
  const meet = sign(
    group,
    [FIELD[0] - 1.3, groundY(FIELD[0] - 1.3, FIELD[2] - 0.7), FIELD[2] - 0.7],
    meetSignTexture(),
    0.25,
  );
  pickable(meet, "sign");

  // the power line along the field's edge: three poles; in a gale the front one leans and its wire snaps
  const poleMat = std("#9c9a94", { roughness: 0.6 });
  const POLES: [number, number][] = [
    [2.8, 2.7],
    [2.85, -1.4],
    [3.0, -5.6],
  ];
  const H = 1.5;
  const poles = POLES.map(([x, z]) => {
    const g = new THREE.Group();
    g.position.set(x, groundY(x, z), z);
    group.add(g);
    mesh(
      new THREE.CylinderGeometry(0.03, 0.045, H, 8),
      poleMat,
      g,
      0,
      H / 2,
      0,
    );
    mesh(box(0.36, 0.03, 0.03, 0.005), poleMat, g, 0, H - 0.1, 0);
    return g;
  });
  const top = (g: THREE.Object3D) => g.localToWorld(vec(0, H - 0.08, 0));
  group.updateMatrixWorld(true);
  const wireMat = std("#2a2a2a", { roughness: 0.5 });
  mesh(wireGeo(top(poles[1]), top(poles[2]), 0.12), wireMat, group);
  const loose = mesh(
    wireGeo(top(poles[0]), top(poles[1]), 0.12),
    wireMat,
    group,
  );
  const spark = glow("#9fd3ff", 0.5);
  group.add(spark);
  const fallen = fader(1.5);

  // the lone tall tree, and the lightning that strikes it
  const r = rng(5);
  const tall = tree(group, LONE_TREE[0], LONE_TREE[2], 1.9, r);
  pickable(tall, "tree");
  const tipY = LONE_TREE[1] + 1.9 * 0.95;
  const boltMat = new THREE.MeshBasicMaterial({
    color: "#e8f2ff",
    toneMapped: false,
    transparent: true,
  });
  let bolt: THREE.Mesh | null = null;
  const flash = glow("#cfe2ff", 3);
  flash.position.set(LONE_TREE[0], tipY, LONE_TREE[2]);
  group.add(flash);
  let lastStrike = -1;
  const strike = () => {
    if (bolt) {
      group.remove(bolt);
      bolt.geometry.dispose();
    }
    const pts = [vec(LONE_TREE[0] - 1.2, 10, LONE_TREE[2] - 1.5)];
    const k = rng(Math.floor(live.now * 10));
    for (let i = 1; i < 10; i++) {
      const t = i / 10;
      const p = pts[0].clone().lerp(vec(LONE_TREE[0], tipY, LONE_TREE[2]), t);
      p.x += (k() - 0.5) * 0.7;
      p.z += (k() - 0.5) * 0.5;
      pts.push(p);
    }
    pts.push(vec(LONE_TREE[0], tipY, LONE_TREE[2]));
    bolt = new THREE.Mesh(
      new THREE.TubeGeometry(
        new THREE.CatmullRomCurve3(pts, false, "catmullrom", 0),
        60,
        0.05,
        5,
        false,
      ),
      boltMat,
    );
    bolt.userData.noShadow = true;
    group.add(bolt);
  };

  return {
    group,
    update: ({ t, dt }) => {
      // the gale: the front pole leans over and its wire drops to the ground, sparking
      const k = fallen(
        isAt("gale") || (weather.wind > 0.55 && storyName() === "play"),
        dt,
      );
      poles[0].rotation.z = -0.45 * k;
      poles[0].rotation.x = 0.15 * k;
      poles[0].updateMatrixWorld(true);
      const a = top(poles[0]);
      const b = top(poles[1]);
      if (k > 0.01) {
        loose.geometry.dispose();
        const end = vec(2.95, groundY(2.95, 1.4) + 0.03, 1.0);
        const mid = b.clone().lerp(end, 0.5);
        mid.y -= 0.3 * k;
        loose.geometry = new THREE.TubeGeometry(
          curve([
            b,
            mid.lerp(a.clone().lerp(b, 0.5), 1 - k),
            end.lerp(a, 1 - k),
          ]),
          24,
          0.012,
          5,
          false,
        );
        spark.position.copy(end);
      } else if (loose.userData.k !== 0) {
        loose.geometry.dispose();
        loose.geometry = wireGeo(a, b, 0.12);
      }
      loose.userData.k = k > 0.01 ? k : 0;
      const fl = Math.abs(Math.sin(t * 23) * Math.sin(t * 7));
      spark.visible = k > 0.6;
      spark.scale.setScalar(0.25 + 0.4 * fl);
      mark(["gale"], "wires", spark.position, [0, 0.25, 0]);

      // lightning: a fresh bolt for every flash
      const strikeOn = weather.flash > 0.05;
      if (strikeOn && (lastStrike < 0 || live.now - lastStrike > 0.6)) {
        strike();
        lastStrike = live.now;
      }
      if (bolt) {
        bolt.visible = strikeOn;
        boltMat.opacity = Math.min(1, weather.flash * 1.5);
      }
      flash.visible = strikeOn;
      flash.scale.setScalar(2 + 3 * weather.flash);
      tall.rotation.z = Math.sin(t * 2.1) * 0.05 * weather.wind;
      mark(
        ["lightning"],
        "bolt",
        [LONE_TREE[0] - 0.7, 6, LONE_TREE[2] - 0.9],
        [0, 0, 0],
      );
      mark(["lightning"], "tallTree", LONE_TREE, [0, 1.2, 0]);
      mark(
        ["lightning"],
        "cloud",
        [LONE_TREE[0] - 2.5, 8.6, LONE_TREE[2] - 4],
        [0, 0, 0],
      );
      mark(["hazards"], "storm", LONE_TREE, [0, 2.4, 0]);
      mark(["drop"], "meet", meet.position, [0, 1.45, 0]);
      mark(["finale"], "meet", meet.position, [0, 1.45, 0]);
    },
  };
}

/* ------------------------------------------------------------------ the emergency bag */

function bagPart(): Part {
  const group = new THREE.Group();
  group.position.set(...BAG);
  group.rotation.y = -0.15;
  // a woven mat by the door
  mesh(
    box(1.15, 0.02, 0.72, 0.01),
    std("#d8b878", { roughness: 0.95 }),
    group,
    0,
    0.01,
    0,
  );
  // the backpack, with its front pocket and straps
  const orange = std("#e5662a", { roughness: 0.75 });
  const pack = new THREE.Group();
  pack.position.set(-0.05, 0.02, -0.18);
  group.add(pack);
  mesh(box(0.34, 0.42, 0.2, 0.07), orange, pack, 0, 0.21, 0);
  mesh(box(0.26, 0.18, 0.06, 0.04), std("#c9521f"), pack, 0, 0.13, 0.11);
  mesh(
    new THREE.TorusGeometry(0.08, 0.015, 6, 16, Math.PI),
    std("#4a4a4a"),
    pack,
    0,
    0.42,
    0,
  ).rotation.x = 0;
  pickable(pack, "bag");

  // what's in it, laid out in front
  const things: [LabelId, THREE.Object3D][] = [];
  const bottle = new THREE.Group();
  bottle.position.set(-0.42, 0.02, 0.08);
  group.add(bottle);
  mesh(
    new THREE.CylinderGeometry(0.045, 0.045, 0.2, 16),
    std("#6fb6e0", { roughness: 0.1, transparent: true, opacity: 0.85 }),
    bottle,
    0,
    0.1,
    0,
  );
  mesh(
    new THREE.CylinderGeometry(0.022, 0.022, 0.04, 12),
    std("#2f6db3"),
    bottle,
    0,
    0.22,
    0,
  );
  things.push(["water", bottle]);

  const torch = new THREE.Group();
  torch.position.set(-0.22, 0.05, 0.22);
  torch.rotation.set(0, 0.5, Math.PI / 2);
  group.add(torch);
  mesh(
    new THREE.CylinderGeometry(0.03, 0.03, 0.16, 12),
    std("#f3c22b", { roughness: 0.4 }),
    torch,
    0,
    0,
    0,
  );
  mesh(
    new THREE.CylinderGeometry(0.042, 0.032, 0.05, 12),
    std("#3a3a3a"),
    torch,
    0,
    0.1,
    0,
  );
  mesh(
    new THREE.CircleGeometry(0.036, 16),
    new THREE.MeshBasicMaterial({ color: "#fff8d8" }),
    torch,
    0,
    0.126,
    0,
  ).rotation.x = -Math.PI / 2;
  things.push(["torch", torch]);

  const whistle = new THREE.Group();
  whistle.position.set(0.02, 0.03, 0.25);
  whistle.rotation.y = 0.4;
  group.add(whistle);
  mesh(
    box(0.08, 0.035, 0.04, 0.012),
    std("#ff7a1a", { roughness: 0.35 }),
    whistle,
    0,
    0,
    0,
  );
  mesh(
    new THREE.CylinderGeometry(0.025, 0.025, 0.04, 14),
    std("#ff7a1a", { roughness: 0.35 }),
    whistle,
    0.04,
    0.005,
    0,
  ).rotation.x = Math.PI / 2;
  mesh(
    new THREE.TorusGeometry(0.018, 0.004, 6, 16),
    std("#888", { metalness: 0.7 }),
    whistle,
    -0.055,
    0,
    0,
  );
  pickable(whistle, "whistle");
  things.push(["whistle", whistle]);

  const radio = new THREE.Group();
  radio.position.set(0.24, 0.02, 0.12);
  radio.rotation.y = -0.3;
  group.add(radio);
  mesh(
    box(0.2, 0.12, 0.07, 0.015),
    std("#3c4650", { roughness: 0.5 }),
    radio,
    0,
    0.06,
    0,
  );
  mesh(
    new THREE.CircleGeometry(0.035, 16),
    std("#22282e"),
    radio,
    -0.05,
    0.06,
    0.036,
  );
  mesh(
    box(0.06, 0.03, 0.01, 0.003),
    std("#c8d36b", { emissive: "#c8d36b", emissiveIntensity: 0.4 }),
    radio,
    0.05,
    0.08,
    0.036,
  );
  const ant = mesh(
    new THREE.CylinderGeometry(0.004, 0.004, 0.2, 6),
    std("#aaa", { metalness: 0.8 }),
    radio,
    0.08,
    0.2,
    -0.02,
  );
  ant.rotation.z = -0.35;
  things.push(["radio", radio]);

  const kit = new THREE.Group();
  kit.position.set(0.44, 0.02, -0.08);
  kit.rotation.y = 0.2;
  group.add(kit);
  const white = std("#f4f4f2", { roughness: 0.5 });
  mesh(
    box(0.18, 0.09, 0.13, 0.015),
    [
      white,
      white,
      new THREE.MeshStandardMaterial({ map: crossTexture(), roughness: 0.5 }),
      white,
      white,
      white,
    ] as unknown as THREE.Material,
    kit,
    0,
    0.045,
    0,
  );
  things.push(["medkit", kit]);
  for (const [, o] of things) if (o !== whistle) pickable(o, "bag");

  const p = new THREE.Vector3();
  return {
    group,
    update: () => {
      for (const [id, o] of things)
        mark(["bag"], id, o.getWorldPosition(p), [0, 0.2, 0]);
      const tap = since("whistle");
      whistle.position.y =
        0.03 + (tap < 0.4 ? Math.sin((tap / 0.4) * Math.PI) * 0.05 : 0);
    },
  };
}

/* ------------------------------------------------------------------ floods */

const FLOOD_X0 = -4.9;
const FLOOD_X1 = 6.7;
const floodY = () => -0.3 + weather.flood * 0.52;

function floodPart(): Part {
  const group = new THREE.Group();
  const map = floodTexture();
  const mat = new THREE.MeshStandardMaterial({
    color: "#ffffff",
    map,
    transparent: true,
    opacity: 0.86,
    roughness: 0.25,
  });
  const surface = mesh(
    new THREE.PlaneGeometry(FLOOD_X1 - FLOOD_X0, Z1 - Z0),
    mat,
    group,
    (FLOOD_X0 + FLOOD_X1) / 2,
    0,
    (Z0 + Z1) / 2,
  );
  surface.rotation.x = -Math.PI / 2;
  surface.userData.noShadow = true;
  pickable(surface, "flood");
  const sideMat = new THREE.MeshStandardMaterial({
    color: "#8c7556",
    transparent: true,
    opacity: 0.8,
    roughness: 0.4,
  });
  const top = () => floodY();
  const below = (x: number, z: number) => Math.min(groundY(x, z), floodY());
  const noUv = (): [number, number] => [0, 0];
  const sides = [
    wall([FLOOD_X0, Z1], [FLOOD_X1, Z1], vec(0, 0, 1), noUv, top, below, 160),
    wall([FLOOD_X1, Z0], [FLOOD_X1, Z1], vec(1, 0, 0), noUv, top, below, 80),
    wall([FLOOD_X0, Z1], [FLOOD_X0, Z0], vec(-1, 0, 0), noUv, top, below, 80),
    wall([FLOOD_X0, Z0], [FLOOD_X1, Z0], vec(0, 0, -1), noUv, top, below, 160),
  ].map((g) => {
    const m = mesh(g, sideMat, group);
    m.userData.noShadow = true;
    return m;
  });
  let level = -1;
  return {
    group,
    update: ({ dt, still }) => {
      const on = weather.flood > 0.01;
      group.visible = on;
      if (!on) return;
      const y = floodY();
      surface.position.y = y;
      map.offset.x += dt * 0.05 * still;
      map.offset.y += dt * 0.03 * still;
      if (Math.abs(y - level) > 0.002) {
        level = y;
        for (const s of sides) refreshWall(s.geometry, top, below);
      }
      mark(["flood"], "riverRise", [1.6, y, -2.4], [0, 0.35, 0]);
      mark(["floodSafe"], "floodwater", [3.2, y, -0.4], [0, 0.3, 0]);
      mark(["hazards"], "flood", [1.4, 0, -6.2], [0, 0.6, 0]);
    },
  };
}

/* ------------------------------------------------------------------ landslides */

function slidePart(): Part {
  const group = new THREE.Group();
  const [ax, az] = SLIDE_TOP;
  const dx = SLIDE_FOOT[0] - ax;
  const dz = SLIDE_FOOT[1] - az;
  const len = Math.hypot(dx, dz);
  const px = -dz / len;
  const pz = dx / len;
  const NU = 30;
  const NV = 12;
  const geo = new THREE.PlaneGeometry(1, 1, NU, NV);
  const p = geo.attributes.position;
  const farm = new THREE.Color("#a8b862");
  const mud = new THREE.Color("#7a5535");
  const mat = std("#a8b862", { roughness: 0.95 });
  const slab = mesh(geo, mat, group);
  slab.userData.noShadow = true;
  pickable(slab, "hill");
  /** Where a point of the slab is, `u` along the slope and `v` across it, once the slope has slid `k` of the way. */
  const place = (u: number, v: number, k: number, out: THREE.Vector3) => {
    const s = u + k * (0.75 - 0.3 * u);
    const w = SLIDE_W * v * (1 + 0.7 * k * smoothstep(0.7, 1.4, s));
    const x = ax + dx * s + px * w;
    const z = az + dz * s + pz * w;
    const rest = scar(x, z) * (1 - k);
    const pile =
      k * 0.32 * (1 - v * v) * (0.25 + 0.75 * smoothstep(0.7, 1.35, s));
    return out.set(x, groundY(x, z) + rest + pile + 0.025, z);
  };
  const q = new THREE.Vector3();
  const lay = (k: number) => {
    for (let i = 0; i < p.count; i++) {
      const u = p.getX(i) + 0.5;
      const v = p.getY(i) * 2;
      place(u * 1.04, v, k, q);
      p.setXYZ(i, q.x, q.y, q.z);
    }
    p.needsUpdate = true;
    geo.computeVertexNormals();
  };
  // PlaneGeometry faces +z; after laying it out its winding faces down, so show both sides
  mat.side = THREE.DoubleSide;
  lay(0);

  // rows of young corn on the cleared slope, and two small trees, riding the slab down
  const r = rng(77);
  const crops: [number, number, number, THREE.Object3D][] = [];
  const cornMat = std("#7fae3f", { roughness: 0.8, flatShading: true });
  for (let i = 0; i < 46; i++) {
    const u = 0.06 + (Math.floor(i / 6) / 8) * 0.88;
    const v = ((i % 6) / 5 - 0.5) * 1.4;
    const c = mesh(new THREE.ConeGeometry(0.05, 0.22, 5), cornMat, group);
    crops.push([u, v, 0.11, c]);
  }
  for (const [u, v] of [
    [0.35, 0.5],
    [0.75, -0.4],
  ]) {
    const t = tree(group, 0, 0, 0.55, r);
    crops.push([u, v, -0.02, t]);
  }

  // rainwater soaking into the hill's soil, seen in the cut
  const seeps: THREE.Curve<THREE.Vector3>[] = [];
  for (let x = -10.6; x <= -5.6; x += 0.45) {
    const y = groundY(x, Z1);
    seeps.push(
      new THREE.LineCurve3(
        vec(x, y - 0.05, Z1 + 0.04),
        vec(x + 0.05, y - 0.8, Z1 + 0.04),
      ),
    );
  }
  const drops = new Drops(group, seeps, 44, "#6fb4e6", 0.045, 0.35);
  const soak = fader(2);

  let shown = -1;
  const w = new THREE.Vector3();
  return {
    group,
    update: ({ t, dt, still }) => {
      const k = hz.slide;
      if (Math.abs(k - shown) > 0.001) {
        shown = k;
        lay(k);
        mat.color.copy(farm).lerp(mud, Math.min(1, k * 1.6));
        for (const [u, v, lift, o] of crops) {
          place(u * 1.04, v, k, w);
          o.position.set(w.x, w.y + lift, w.z);
          o.rotation.set(0.9 * k * (0.5 + u), 0, -1.1 * k * (v + 0.3));
          o.visible = k < 0.98 || o instanceof THREE.Group;
        }
      }
      drops.update(t * (still || 0.2), soak(isAt("slope"), dt));
      place(0.55, 0, k, w);
      mark(["slope"], "bare", w, [0, 0.45, 0]);
      mark(["slide"], "slide", place(1, 0, k, w), [0, 0.45, 0]);
      mark(["hazards"], "landslide", place(0.5, 0, 0, w), [0, 0.6, 0]);
      mark(["slope"], "soil", [-8.3, groundY(-8.3, Z1) - 0.4, Z1], [0, 0, 0.1]);
      mark(["slope"], "rock", [-9.6, groundY(-9.6, Z1) - 2.2, Z1], [0, 0, 0.1]);
      mark(
        ["slope"],
        "forest",
        [-10.8, groundY(-10.8, -1.6), -1.6],
        [0, 1.1, 0],
      );
      mark(["slide"], "safeSide", tao.pos, [0, 0.5, 0]);
    },
  };
}

/* ------------------------------------------------------------------ earthquakes */

function quakePart(): Part {
  const group = new THREE.Group();
  // rings on the cut face, round the point where the rock slips
  const faceMat = ringMaterial("#ff5a36", false);
  const facePlane = mesh(
    new THREE.PlaneGeometry(18, 11),
    faceMat,
    group,
    FOCUS[0],
    -3.5,
    Z1 + 0.03,
  );
  facePlane.renderOrder = 4;
  faceMat.uniforms.centre.value.set(FOCUS[0], FOCUS[1]);
  // and on the ground above it
  const gx0 = FOCUS[0] - 8;
  const gx1 = FOCUS[0] + 8;
  const gz0 = Z1 - 8;
  const grid = new THREE.PlaneGeometry(gx1 - gx0, Z1 - gz0, 96, 48);
  grid.rotateX(-Math.PI / 2);
  grid.translate((gx0 + gx1) / 2, 0, (gz0 + Z1) / 2);
  const gp = grid.attributes.position;
  for (let i = 0; i < gp.count; i++)
    gp.setY(i, groundY(gp.getX(i), gp.getZ(i)) + 0.05);
  const groundMat = ringMaterial("#ff7a45", true);
  groundMat.uniforms.centre.value.set(FOCUS[0], Z1);
  const groundRings = mesh(grid, groundMat, group);
  groundRings.renderOrder = 4;

  // the point that slips, glowing
  const spot = glow("#ff6a3a", 1.4);
  spot.position.set(FOCUS[0], FOCUS[1], Z1 + 0.08);
  group.add(spot);
  // arrows either side of the fault: the far side drops, the near side rises
  const along = (side: number) => {
    const pts: THREE.Vector3[] = [];
    for (let y = -1; y >= -8; y -= 0.5)
      pts.push(vec(faultX(y) + side * 0.45, y, Z1 + 0.05));
    return curve(side > 0 ? pts : pts.reverse());
  };
  const red = new THREE.Color("#c8321e");
  const slipDown = new Flow(group, along(1), 5, 0.32, (_u, c) => c.copy(red));
  const slipUp = new Flow(group, along(-1), 5, 0.32, (_u, c) => c.copy(red));
  const show = fader(2);
  const glowOn = fader(3);
  const faultPick = mesh(
    new THREE.PlaneGeometry(2.2, 9),
    new THREE.MeshBasicMaterial({ visible: false }),
    group,
    (FAULT_TOP[0] + FAULT_BOTTOM[0]) / 2,
    -4.5,
    Z1 + 0.05,
  );
  faultPick.rotation.z = Math.atan2(
    FAULT_BOTTOM[0] - FAULT_TOP[0],
    FAULT_TOP[1] - FAULT_BOTTOM[1],
  );
  picks.set(faultPick, "fault");

  return {
    group,
    update: ({ dt }) => {
      const at = isAt("plates", "drop") || storyName() === "play";
      const k = show(at && hz.quakeT >= 0, dt);
      const T = hz.quakeT;
      const r = T < 0 ? 0 : Math.max(0, (T - 0.5) * 3.2);
      const fade =
        k * (T < 0 ? 0 : smoothstep(0.4, 0.7, T) * smoothstep(5.5, 3.5, T));
      faceMat.uniforms.radius.value = r;
      faceMat.uniforms.strength.value = fade * (isAt("drop") ? 0.3 : 1);
      groundMat.uniforms.radius.value = Math.max(0, r - 5.2);
      groundMat.uniforms.strength.value = fade;
      facePlane.visible = groundRings.visible = fade > 0.01;
      const g = glowOn(isAt("plates") && weather.shake > 0.1, dt);
      spot.visible = g > 0.02;
      spot.scale.setScalar(0.8 + 1.4 * g);
      const slip = isAt("plates") ? k : 0;
      slipDown.update(dt, 0.6 * weather.shake + 0.05, slip);
      slipUp.update(dt, 0.6 * weather.shake + 0.05, slip);
      mark(["plates"], "fault", [faultX(-1.6), -1.6, Z1], [-0.6, 0, 0.1]);
      mark(["plates"], "focus", FOCUS, [0, 0.55, 0.1]);
      mark(
        ["plates"],
        "seismic",
        [FOCUS[0] + 2.6, FOCUS[1] + 2.4, Z1],
        [0, 0, 0.1],
      );
    },
  };
}

/* ------------------------------------------------------------------ the sea and tsunamis */

const SEA_X0 = 5.4;
const gauss = (x: number, s: number) => Math.exp(-(x * x) / (s * s));

/** The tsunami at time `T` of its cycle (or -1 for none): where its crest is, how tall, and the sea's height at x. */
function tsunami(T: number) {
  if (T < 0) return { crest: 99, amp: 0, lift: 0, fade: 0 };
  const lift = 0.35 * smoothstep(0, 0.8, T) * smoothstep(2.2, 1.2, T);
  const c = Math.max(6.0, SEA_FOCUS[0] - Math.max(0, T - 1) * 1.15);
  const amp = (0.35 + 0.95 * smoothstep(11.8, 8.4, c)) * smoothstep(1, 1.6, T);
  const fade = 1 - smoothstep(7.4, 11, T);
  return { crest: c, amp, lift, fade };
}
const seaY = (
  x: number,
  z: number,
  t: number,
  w: ReturnType<typeof tsunami>,
) => {
  const ripple =
    0.025 * Math.sin(x * 2.1 + t * 1.3) * Math.sin(z * 1.7 + t * 0.9);
  const crest =
    w.amp * gauss(x - w.crest, 0.9 + 0.3 * (x - w.crest > 0 ? 1 : 0));
  const trough = -0.85 * w.amp * gauss(x - (w.crest - 2.1), 1.4);
  const jump = w.lift * gauss(x - SEA_FOCUS[0], 1.6);
  return SEA + ripple + (crest + trough) * w.fade + jump;
};

/** A palm tree: a leaning, tapering trunk and a crown of fronds that bend in the wind. */
function palm(parent: THREE.Object3D, x: number, z: number, lean: number) {
  const g = new THREE.Group();
  g.position.set(x, groundY(x, z) - 0.03, z);
  g.rotation.y = lean;
  parent.add(g);
  const trunk = curve([vec(0, 0, 0), vec(0.12, 0.7, 0), vec(0.32, 1.35, 0)]);
  mesh(taperTube(trunk, 16, 0.07, 0.04), std("#8a6a48", { roughness: 0.9 }), g);
  const crown = new THREE.Group();
  crown.position.set(0.32, 1.35, 0);
  g.add(crown);
  const leaf = std("#4f9a3c", {
    roughness: 0.8,
    side: THREE.DoubleSide,
    flatShading: true,
  });
  for (let i = 0; i < 7; i++) {
    const f = new THREE.Group();
    f.rotation.y = (i / 7) * Math.PI * 2;
    crown.add(f);
    const frond = mesh(
      new THREE.ConeGeometry(0.09, 0.75, 3, 1),
      leaf,
      f,
      0.33,
      -0.08,
      0,
    );
    frond.rotation.z = -Math.PI / 2 - 0.35;
    frond.scale.set(1, 1, 0.25);
  }
  pickable(g, "palm");
  return crown;
}

function seaPart(): Part {
  const group = new THREE.Group();
  const NX = 84;
  const NZ = 60;
  const geo = new THREE.PlaneGeometry(X1 - SEA_X0, Z1 - Z0, NX, NZ);
  geo.rotateX(-Math.PI / 2);
  geo.translate((SEA_X0 + X1) / 2, 0, (Z0 + Z1) / 2);
  const colors = new Float32Array(geo.attributes.position.count * 3);
  geo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
  const mat = new THREE.MeshStandardMaterial({
    vertexColors: true,
    transparent: true,
    opacity: 0.82,
    roughness: 0.12,
    metalness: 0.05,
  });
  const surface = mesh(geo, mat, group);
  surface.userData.noShadow = true;
  pickable(surface, "sea");
  const blue = new THREE.Color("#3f93b8");
  const deep = new THREE.Color("#2a6f99");
  const foam = new THREE.Color("#f2f8fb");
  const c = new THREE.Color();

  // the sea seen in the cut and on the right-hand side and the back
  const wallMat = new THREE.MeshStandardMaterial({
    color: "#3a86b0",
    transparent: true,
    opacity: 0.6,
    roughness: 0.2,
  });
  let wave = tsunami(-1);
  let now = 0;
  const top = (x: number, z: number) => seaY(x, z, now, wave);
  const below = (x: number, z: number) => Math.min(groundY(x, z), top(x, z));
  const noUv = (): [number, number] => [0, 0];
  const walls = [
    wall([SEA_X0, Z1], [X1, Z1], vec(0, 0, 1), noUv, top, below, 140),
    wall([X1, Z0], [X1, Z1], vec(1, 0, 0), noUv, top, below, 60),
    wall([SEA_X0, Z0], [X1, Z0], vec(0, 0, -1), noUv, top, below, 140),
  ].map((g) => {
    const m = mesh(g, wallMat, group);
    m.userData.noShadow = true;
    return m;
  });

  // rings round the point under the sea where the plates slip
  const ringMat = ringMaterial("#ff5a36", false);
  ringMat.uniforms.centre.value.set(SEA_FOCUS[0], SEA_FOCUS[1]);
  const rings = mesh(
    new THREE.PlaneGeometry(14, 9),
    ringMat,
    group,
    SEA_FOCUS[0],
    -4,
    Z1 + 0.03,
  );
  rings.renderOrder = 4;
  const spot = glow("#ff6a3a", 1.3);
  spot.position.set(SEA_FOCUS[0], SEA_FOCUS[1], Z1 + 0.08);
  group.add(spot);
  // arrows: the sea's plate sliding down under the land
  const under = curve(
    [0, 0.25, 0.5, 0.75, 1].map((t) => {
      const x = PLATE_TOP[0] - 0.5 + (PLATE_BOTTOM[0] + 2.5 - PLATE_TOP[0]) * t;
      return vec(x, plateY(x) - 0.55, Z1 + 0.05);
    }),
  );
  const slate = new THREE.Color("#2b3140");
  const sink = new Flow(group, under, 6, 0.34, (_u, col) => col.copy(slate));
  const show = fader(2);

  // the warning tower, its light, the escape sign, and the shelter on the headland
  const tower = new THREE.Group();
  tower.position.set(...TOWER);
  group.add(tower);
  const metal = std("#a7b0b7", { metalness: 0.5, roughness: 0.4 });
  for (const [x, z] of [
    [-0.12, -0.12],
    [0.12, -0.12],
    [-0.12, 0.12],
    [0.12, 0.12],
  ]) {
    const leg = mesh(
      new THREE.CylinderGeometry(0.02, 0.03, 2.3, 6),
      metal,
      tower,
      x * 0.6,
      1.15,
      z * 0.6,
    );
    leg.rotation.set(z * 0.18, 0, -x * 0.18);
  }
  mesh(box(0.34, 0.08, 0.34, 0.01), metal, tower, 0, 2.3, 0);
  const hornMat = std("#e9e9e9", { roughness: 0.4 });
  for (let i = 0; i < 3; i++) {
    const h = mesh(
      new THREE.ConeGeometry(0.08, 0.22, 12, 1, true),
      hornMat,
      tower,
      0,
      2.48,
      0,
    );
    h.rotation.set(Math.PI / 2, 0, 0);
    h.rotateOnWorldAxis(
      new THREE.Vector3(0, 1, 0),
      (i / 3) * Math.PI * 2 + 0.6,
    );
    h.position.add(
      new THREE.Vector3(0, 0, -0.12).applyAxisAngle(
        new THREE.Vector3(0, 1, 0),
        (i / 3) * Math.PI * 2 + 0.6,
      ),
    );
  }
  const lampMat = new THREE.MeshStandardMaterial({
    color: "#ff3b2f",
    emissive: "#ff3b2f",
    emissiveIntensity: 0.2,
  });
  mesh(ball(0.06, 14, 10), lampMat, tower, 0, 2.66, 0);
  pickable(tower, "tower");
  const escape = sign(group, SIGN, escapeSignTexture(), 0.15);
  pickable(escape, "sign");
  // the sala on the headland: a raised wooden deck, red posts, benches, and a two-tiered Thai roof
  const shelter = new THREE.Group();
  shelter.position.set(
    HIGH[0] + 0.3,
    groundY(HIGH[0] + 0.3, HIGH[2] - 0.2),
    HIGH[2] - 0.2,
  );
  shelter.rotation.y = -0.35;
  group.add(shelter);
  const deck = std("#b0814f", { roughness: 0.7 });
  const post = std("#8c2f22", { roughness: 0.6 });
  const green = std("#2f7a4a", { roughness: 0.6 });
  const gold = std("#e2b23c", { roughness: 0.35, metalness: 0.5 });
  const SW = 1.3;
  const SD = 1.0;
  for (const [x, z] of [
    [-1, -1],
    [1, -1],
    [-1, 1],
    [1, 1],
  ])
    mesh(
      box(0.08, 0.2, 0.08, 0.01),
      WOOD,
      shelter,
      (x * SW) / 2.3,
      0.06,
      (z * SD) / 2.3,
    );
  mesh(box(SW + 0.1, 0.07, SD + 0.1, 0.01), deck, shelter, 0, 0.18, 0);
  // planks
  for (let i = 0; i < 9; i++)
    mesh(
      box(0.01, 0.005, SD + 0.08, 0.002),
      WOOD,
      shelter,
      -SW / 2 + 0.07 + i * 0.145,
      0.218,
      0,
    );
  mesh(box(0.42, 0.05, 0.2, 0.008), deck, shelter, 0, 0.08, SD / 2 + 0.16);
  const PH = 0.78;
  for (const [x, z] of [
    [-1, -1],
    [1, -1],
    [-1, 1],
    [1, 1],
  ]) {
    mesh(
      box(0.08, PH, 0.08, 0.012),
      post,
      shelter,
      (x * SW) / 2.15,
      0.21 + PH / 2,
      (z * SD) / 2.15,
    );
    mesh(
      box(0.12, 0.05, 0.12, 0.01),
      gold,
      shelter,
      (x * SW) / 2.15,
      0.21 + PH - 0.03,
      (z * SD) / 2.15,
    );
  }
  // benches along the back and the ends
  mesh(
    box(SW * 0.86, 0.04, 0.16, 0.006),
    deck,
    shelter,
    0,
    0.42,
    -SD / 2 + 0.12,
  );
  for (const x of [-1, 1])
    mesh(
      box(0.16, 0.04, SD * 0.6, 0.006),
      deck,
      shelter,
      (x * SW) / 2 - x * 0.12,
      0.42,
      -0.05,
    );
  // the roof in two tiers, red with green boards, gold horns at the ridge ends
  const lower = gableRoof(SW, SD, 0.36, {
    overhang: 0.24,
    thick: 0.05,
    tile: ROOF,
    trim: green,
  });
  lower.position.y = 0.21 + PH;
  shelter.add(lower);
  const upper = gableRoof(SW * 0.62, SD * 0.56, 0.4, {
    overhang: 0.12,
    thick: 0.05,
    tile: ROOF,
    fill: green,
    trim: green,
  });
  upper.position.y = 0.21 + PH + 0.22;
  shelter.add(upper);
  for (const end of [-1, 1]) {
    const horn = mesh(
      new THREE.ConeGeometry(0.035, 0.2, 8),
      gold,
      shelter,
      end * (SW * 0.31 + 0.13),
      0.21 + PH + 0.22 + 0.4 + 0.12,
      0,
    );
    horn.rotation.z = -end * 0.55;
  }
  pickable(shelter, "shelter");

  // palm trees along the beach
  const crowns = [
    palm(group, 7.6, -8.6, 0.3),
    palm(group, 7.9, -3.3, -0.4),
    palm(group, 7.7, 2.9, 0.2),
  ];

  const pos = geo.attributes.position;
  return {
    group,
    update: ({ t, dt, still }) => {
      now = t * (still || 0.2);
      wave = tsunami(hz.seaT);
      for (let i = 0; i < pos.count; i++) {
        const x = pos.getX(i);
        const z = pos.getZ(i);
        const y = seaY(x, z, now, wave);
        pos.setY(i, y);
        const h = y - SEA;
        c.copy(blue)
          .lerp(deep, smoothstep(9, 15, x))
          .lerp(foam, smoothstep(0.25, 0.6, h));
        colors.set([c.r, c.g, c.b], i * 3);
      }
      pos.needsUpdate = true;
      geo.attributes.color.needsUpdate = true;
      geo.computeVertexNormals();
      for (const w of walls) refreshWall(w.geometry, top, below);

      const T = hz.seaT;
      const k = show(T >= 0 && isAt("seaQuake", "play"), dt);
      ringMat.uniforms.radius.value = T < 0 ? 0 : T * 3;
      ringMat.uniforms.strength.value =
        k * (T < 0 ? 0 : smoothstep(2.6, 1.2, T));
      rings.visible = ringMat.uniforms.strength.value > 0.01;
      spot.visible = rings.visible;
      spot.scale.setScalar(0.8 + 1.2 * ringMat.uniforms.strength.value);
      sink.update(
        dt,
        0.25 + (T >= 0 && T < 1.6 ? 1.2 : 0),
        isAt("seaQuake") ? 1 : 0,
      );
      // the tower's light flashes while a tsunami is on its way, or when it's tapped
      const alarm = (T >= 0 && T < 9) || since("tower") < 2;
      lampMat.emissiveIntensity = alarm
        ? Math.sin(t * 12) > 0
          ? 3
          : 0.3
        : 0.2;
      for (const [i, cr] of crowns.entries())
        cr.rotation.z =
          -0.15 * weather.wind - Math.sin(t * 3 + i) * 0.12 * weather.wind;

      const crestY = seaY(wave.crest, -3, now, wave);
      mark(
        ["seaQuake"],
        "wave",
        [Math.min(11.5, wave.crest), crestY, -1],
        [0, 0.4, 0],
      );
      mark(["seaQuake"], "seaFocus", SEA_FOCUS, [0, 0.6, 0.1]);
      mark(["seaQuake"], "plate", [14, plateY(14) - 1.2, Z1], [0, 0, 0.1]);
      mark(
        ["wave"],
        "pullback",
        [shore(-6) + 0.9, SEA - 0.2, -6],
        [0, 0.35, 0],
      );
      mark(["wave"], "tower", TOWER, [0, 2.95, 0]);
      mark(["wave"], "highGround", shelter.position, [0.95, 0.85, 0]);
      mark(["hazards"], "tsunami", [10.2, SEA, -2.5], [0, 0.6, 0]);
    },
  };
}

/* ------------------------------------------------------------------ the safety drill */

function drillPart(): Part {
  const goal = new THREE.Vector3();
  return {
    group: new THREE.Group(),
    update: () => {
      const inPlay = storyName() === "play";
      const choice = DRILL[play.hazard].choices[play.choice];
      const ok = inPlay && choice?.ok === true;
      tao.goal = ok ? goal.set(...SAFE[play.hazard]) : null;
      seen.safe = ok ? 1 : 0;
      if (inPlay) at("safe", tao.pos, [0, 0.55 * live.key.guideSize + 0.25, 0]);
    },
  };
}

/* ------------------------------------------------------------------ the whole block */

export type Room = { root: THREE.Group; update: (f: Frame) => void };

export function buildRoom(): Room {
  const root = new THREE.Group();
  const parts: Part[] = [hazardsPart(), landPart()];
  parts.push(
    villagePart(),
    schoolPart(),
    fieldPart(),
    bagPart(),
    floodPart(),
    slidePart(),
    quakePart(),
    seaPart(),
    drillPart(),
  );
  const guide = guidePart();
  pickable(guide.group, "tao");
  parts.push(guide);
  for (const p of parts) root.add(p.group);
  // solid things cast shadows; glass, water, glows and the sky don't
  root.traverse((o) => {
    if (!(o instanceof THREE.Mesh || o instanceof THREE.InstancedMesh)) return;
    const m = (
      Array.isArray(o.material) ? o.material[0] : o.material
    ) as THREE.Material;
    const quiet = o.userData.noShadow === true || m.transparent;
    const flat =
      m instanceof THREE.MeshBasicMaterial || m instanceof THREE.ShaderMaterial;
    o.castShadow = !quiet && !flat;
    o.receiveShadow = !flat;
  });
  return {
    root,
    update: (f) => {
      for (const p of parts) p.update?.(f);
    },
  };
}

/** Where the label `id` points this frame. */
export const labelPoint = (id: LabelId) => anchor[id];

/** Makes the sound of the thing the reader tapped. Only ever called from a tap, so the browser lets it play. */
export function sing(id: string) {
  if (id === "tao") sound.hop();
  else if (id === "river" || id === "flood") sound.stream();
  else if (id === "hill") sound.slide();
  else if (id === "school" || id === "fault" || id === "cut") sound.quake();
  else if (id === "sea") sound.wave();
  else if (id === "tower") sound.siren();
  else if (id === "whistle") sound.whistle();
  else if (id === "tree") sound.thunder();
  else if (id === "palm") sound.gust();
  else sound.knock();
}
