// The workshop, built once when the stage starts: the floor, the walls and the long workbench, and one station for
// each part of the lesson, from left to right: the big battery, the first loop (with a wire that comes off), the big
// bulb, the loop with a switch, the tester and its tray of things to try, the cut-open cable, one battery beside two,
// bulbs in series and in parallel, then the wall socket and the worn cable on the floor, and the playground's board
// on its own table. Each station reads the shared state in world.ts every frame and moves its own things.
import * as THREE from "three";
import { brightness, ITEMS, type ItemId } from "@/circuit/lib/content";
import * as sound from "@/circuit/lib/audio";
import type { KeyName, LabelId } from "@/circuit/lib/keys";
import {
  BENCH_D,
  BENCH_FROM,
  BENCH_H,
  BENCH_TO,
  BENCH_Z,
  BULB,
  CELL,
  CELLS,
  CORD,
  FRAYED,
  LOOP,
  PARALLEL,
  PLAY,
  PLAY_H,
  SERIES,
  SOCKET,
  SWITCH,
  TEST,
  WALL_X,
  type V3,
} from "@/circuit/lib/room";
import { play } from "@/circuit/lib/timeline";
import { glim, guidePart } from "./guide";
import {
  bigBulb,
  bigCable,
  bulb,
  cell,
  holder,
  lamp,
  leverSwitch,
  pegboard,
  powerStrip,
  probe,
  route,
  socketPlate,
  table,
  testItem,
  warningSign,
  Wire,
  workbench,
} from "./models";
import {
  anchor,
  at,
  ball,
  box,
  curve,
  Drops,
  glow,
  mesh,
  std,
  type Frame,
  type Part,
} from "./parts";
import {
  blueprintTexture,
  floorTexture,
  landscapeTexture,
  wallTexture,
} from "./textures";
import { ease, picks, rng, since, smooth, storyName } from "./world";

/* ------------------------------------------------------------------ helpers */

const vec = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

/** Marks a thing and everything on it as something a tap can land on. */
function pickable(o: THREE.Object3D, id: string) {
  o.traverse((m) => m instanceof THREE.Mesh && picks.set(m, id));
}

const isAt = (...names: KeyName[]) => names.includes(storyName());

/** Sets a label's point only while the reader is at one of `names`, so stations that share a label don't fight. */
function mark(names: KeyName[], id: LabelId, p: THREE.Vector3, off: V3) {
  if (isAt(...names)) at(id, p, off);
}

/** The amber of electricity on its way, for every dot that runs along a wire. */
const AMBER = "#ffb627";
const RED = "#d23a2c";
const BLACK = "#24262b";

/**
 * The clock a station plays to. With less motion it stands still at `frozen`, a moment chosen to show what the step
 * is about, so the picture still tells the story.
 */
const clock = (f: Frame, frozen: number) => (f.still ? f.t : frozen);

/** Dots of electricity running along the wires of a loop, from the + end round to the − end. */
function flow(parent: THREE.Object3D, wires: Wire[], perWire = 7) {
  return new Drops(
    parent,
    wires.map((w) => w.path),
    wires.length * perWire,
    AMBER,
    0.0065,
    0.14,
  );
}

/** A station's things, set at `origin` on the bench, with a helper for turning its own points into room points. */
function station(origin: V3) {
  const group = new THREE.Group();
  group.position.set(...origin);
  const o = new THREE.Vector3(...origin);
  const tmp = new THREE.Vector3();
  return { group, world: (p: THREE.Vector3) => tmp.copy(p).add(o) };
}

/* ------------------------------------------------------------------ the room */

const BACK_Z = -2.6;
const ROOM_H = 6;
const LEFT_X = -13.5;

/** A bookcase of manuals, jars of screws and a toolbox, at the far left of the room. */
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
    "#5a6270",
    "#d0643a",
  ];
  const jar = std("#dfe9ee", {
    roughness: 0.1,
    transparent: true,
    opacity: 0.55,
  });
  for (let k = 0; k < 4; k++) {
    const y = 0.05 + k * 0.47;
    mesh(box(1.32, 0.03, 0.38, 0.005), wood, g, 0, y, 0);
    if (k === 3) continue;
    if (k === 1) {
      // jars of screws and nuts
      for (let j = 0; j < 5; j++) {
        mesh(
          new THREE.CylinderGeometry(0.07, 0.07, 0.18, 18),
          jar,
          g,
          -0.5 + j * 0.25,
          y + 0.105,
          0.02,
        );
        mesh(
          new THREE.CylinderGeometry(0.072, 0.072, 0.025, 18),
          std(spines[j], { roughness: 0.5 }),
          g,
          -0.5 + j * 0.25,
          y + 0.2,
          0.02,
        );
        mesh(
          new THREE.CylinderGeometry(0.06, 0.06, 0.07, 14),
          std(j % 2 ? "#b8bec6" : "#c79a4a", {
            metalness: 0.6,
            roughness: 0.5,
          }),
          g,
          -0.5 + j * 0.25,
          y + 0.05,
          0.02,
        );
      }
      continue;
    }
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

/** A red metal toolbox with a handle. */
function toolbox(parent: THREE.Object3D, x: number, y: number, z: number) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  parent.add(g);
  const red = std("#c8372b", { roughness: 0.35, metalness: 0.3 });
  mesh(box(0.42, 0.18, 0.2, 0.01), red, g, 0, 0.09, 0);
  mesh(
    box(0.43, 0.02, 0.21, 0.005),
    std("#2b2f36", { roughness: 0.4 }),
    g,
    0,
    0.17,
    0,
  );
  const handle = mesh(
    new THREE.TorusGeometry(0.07, 0.01, 8, 20, Math.PI),
    std("#2b2f36", { roughness: 0.4 }),
    g,
    0,
    0.18,
    0,
  );
  handle.rotation.y = 0;
  return g;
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

  // the back wall, with four windows cut in it and the sunset beyond them
  const W = WALL_X - LEFT_X;
  const shape = new THREE.Shape();
  shape.moveTo(0, 0);
  shape.lineTo(W, 0);
  shape.lineTo(W, ROOM_H);
  shape.lineTo(0, ROOM_H);
  shape.closePath();
  const windows = [-9.2, -3.0, 3.4, 9.6];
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
  mesh(new THREE.ShapeGeometry(shape), wallMat, group, LEFT_X, 0, BACK_Z);
  const rail = std("#5a3d26", { roughness: 0.6 });
  mesh(
    box(W, 0.14, 0.03, 0.005),
    rail,
    group,
    (LEFT_X + WALL_X) / 2,
    0.07,
    BACK_Z + 0.015,
  );
  const frame = std("#f4f1ea", { roughness: 0.5 });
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

  // the side wall at the right end
  const side = mesh(
    new THREE.PlaneGeometry(9, ROOM_H),
    wallMat,
    group,
    WALL_X,
    ROOM_H / 2,
    BACK_Z + 4.5,
  );
  side.rotation.y = -Math.PI / 2;
  mesh(
    box(0.03, 0.14, 9, 0.005),
    rail,
    group,
    WALL_X - 0.015,
    0.07,
    BACK_Z + 4.5,
  );

  // the bench, the pegboards of tools over it, and the blueprint of a circuit pinned up between them
  group.add(workbench(BENCH_FROM, BENCH_TO, BENCH_Z, BENCH_D, BENCH_H));
  for (const x of [-6.1, 6.5]) {
    const p = pegboard(2.6, 1.2);
    p.position.set(x, 1.85, BACK_Z + 0.03);
    group.add(p);
  }
  const print = mesh(
    new THREE.PlaneGeometry(1.5, 1.0),
    std("#ffffff", { map: blueprintTexture(), roughness: 0.8 }),
    group,
    0.2,
    1.9,
    BACK_Z + 0.02,
  );
  print.userData.noShadow = true;
  for (const [dx, dy] of [
    [-0.7, 0.45],
    [0.7, 0.45],
  ])
    mesh(
      ball(0.015, 10, 8),
      std(RED, { roughness: 0.4 }),
      group,
      0.2 + dx,
      1.9 + dy,
      BACK_Z + 0.03,
    );
  shelf(group, -12.4);
  toolbox(group, -11.95, 0.18, BENCH_Z);
  // a stool or two in front of the bench
  const stoolMat = std("#2f6fd0", { roughness: 0.45 });
  for (const x of [-7.9, 2.9]) {
    mesh(
      new THREE.CylinderGeometry(0.18, 0.18, 0.04, 24),
      stoolMat,
      group,
      x,
      0.62,
      1.15,
    );
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * Math.PI * 2;
      const leg = mesh(
        new THREE.CylinderGeometry(0.015, 0.015, 0.62, 8),
        std("#c9ced6", { metalness: 0.7, roughness: 0.35 }),
        group,
        x + Math.cos(a) * 0.12,
        0.3,
        1.15 + Math.sin(a) * 0.12,
      );
      leg.rotation.set(Math.sin(a) * 0.12, 0, -Math.cos(a) * 0.12);
    }
  }
  return { group };
}

/* ------------------------------------------------------------------ a battery, and the first loop */

/** The big model battery on two wooden cradles, with two ordinary ones beside it for size. */
function cellStation(): Part {
  const { group, world } = station(CELL);
  const big = cell(0.5, 0.1);
  big.group.position.set(0, 0.125, 0);
  group.add(big.group);
  pickable(big.group, "battery");
  const wood = std("#9a6a3c", { roughness: 0.6 });
  for (const x of [-0.15, 0.15]) {
    mesh(box(0.06, 0.04, 0.16, 0.006), wood, group, x, 0.02, 0);
  }
  for (const [x, z, ry] of [
    [-0.12, 0.25, 0.2],
    [0.08, 0.27, -0.15],
  ] as const) {
    const c = cell();
    c.group.position.set(x, 0.032, z);
    c.group.rotation.y = ry;
    group.add(c.group);
    pickable(c.group, "battery");
  }
  const top = vec(0, 0.23, 0);
  const plus = vec(0.27, 0.125, 0);
  const minus = vec(-0.25, 0.125, 0);
  return {
    group,
    update: () => {
      mark(["cell"], "battery", world(top), [-0.05, 0.04, 0]);
      mark(["cell"], "plus", world(plus), [0.03, 0.07, 0]);
      mark(["cell"], "minus", world(minus), [-0.03, 0.07, 0]);
    },
  };
}

/** The black wire's way back to the − post: joined, or pulled off and lying loose to the front. */
function backWire(
  from: THREE.Vector3,
  to: THREE.Vector3,
  loose: THREE.Vector3,
  conn: number,
) {
  const end = loose.clone().lerp(to, smooth(conn));
  const lift = 0.006 + (1 - conn) * 0.02;
  return [
    from,
    vec(from.x + 0.04, lift, from.z + 0.08),
    vec((from.x + end.x) / 2, lift, Math.max(from.z, end.z) + 0.13),
    vec(end.x - 0.01, lift + (end.y - lift) * 0.4, end.z + 0.08),
    end,
  ];
}

/** A battery, two wires and a bulb. The black wire comes off for the gap, and goes back on to light the bulb. */
function loopStation(): Part {
  const { group, world } = station(LOOP);
  const h = holder(1);
  h.group.position.set(-0.17, 0, 0.02);
  group.add(h.group);
  pickable(h.group, "battery");
  const b = bulb();
  b.group.position.set(0.2, 0, -0.04);
  group.add(b.group);
  pickable(b.group, "bulb");
  const plus = h.plus.clone().add(h.group.position);
  const minus = h.minus.clone().add(h.group.position);
  const left = b.left.clone().add(b.group.position);
  const right = b.right.clone().add(b.group.position);
  const loose = vec(minus.x + 0.07, 0.045, minus.z + 0.17);
  const red = new Wire(group, RED, route(plus, left, 0.04, -0.07));
  const black = new Wire(group, BLACK, backWire(right, minus, loose, 1));
  // the bare copper tip at the black wire's end, which shows when it is pulled off
  const tip = mesh(
    new THREE.SphereGeometry(0.0055, 10, 8),
    std("#d9804a", { metalness: 0.8, roughness: 0.3 }),
    group,
  );
  const dots = flow(group, [red, black]);
  let conn = 1;
  let shown = 1;
  let light = 1;
  const top = b.top.clone().add(b.group.position);
  const wireMid = vec(0.02, 0.05, -0.06);
  const flowAt = vec(0.0, 0.01, 0.15);
  return {
    group,
    update: (f) => {
      const t = clock(f, 4.2);
      conn = ease(conn, isAt("gap") ? 0 : 1, 4, f.dt);
      if (!f.still) conn = isAt("gap") ? 0 : 1;
      if (
        Math.abs(conn - shown) > 0.002 ||
        (conn !== shown && (conn === 0 || conn === 1))
      ) {
        shown = conn;
        black.set(backWire(right, minus, loose, conn));
      }
      const end = black.path.points[black.path.points.length - 1];
      tip.position.copy(end);
      tip.visible = conn < 0.97;
      light = ease(light, conn > 0.97 ? 1 : 0, 12, f.dt);
      if (!f.still) light = conn > 0.97 ? 1 : 0;
      b.lit(light);
      dots.update(t, light);
      mark(["gap"], "wire", world(wireMid), [0, 0.03, 0]);
      mark(["gap", "loop", "hero"], "bulb", world(top), [0.02, 0.02, 0]);
      mark(["gap"], "gap", world(end), [-0.02, 0.05, 0.02]);
      mark(["loop"], "flow", world(flowAt), [0, 0.03, 0.02]);
    },
  };
}

/** The big bulb on its stand, wired to two batteries and glowing, so you can see the filament inside. */
function bulbStation(): Part {
  const { group, world } = station(BULB);
  const bb = bigBulb();
  group.add(bb.group);
  pickable(bb.group, "bigBulb");
  const h = holder(2);
  h.group.position.set(-0.4, 0, 0.2);
  group.add(h.group);
  const plus = h.plus.clone().add(h.group.position);
  const minus = h.minus.clone().add(h.group.position);
  const red = new Wire(group, RED, [
    plus,
    vec(plus.x + 0.08, 0.006, plus.z + 0.02),
    vec(-0.1, 0.006, 0.12),
    vec(-0.11, 0.02, 0.05),
  ]);
  const black = new Wire(group, BLACK, [
    vec(0.1, 0.02, 0.06),
    vec(0.16, 0.006, 0.22),
    vec(-0.3, 0.006, 0.34),
    vec(minus.x - 0.06, 0.006, minus.z + 0.08),
    minus,
  ]);
  const dots = flow(group, [red, black], 6);
  return {
    group,
    update: (f) => {
      const t = clock(f, 2);
      const level = 0.92 + 0.08 * Math.sin(t * 1.3) * f.still;
      bb.lit(level);
      dots.update(t, 1);
      mark(["bulb"], "filament", world(bb.filament), [0, 0.05, 0.02]);
      mark(["bulb"], "glass", world(bb.glass), [0.04, 0.02, 0]);
    },
  };
}

/* ------------------------------------------------------------------ switches */

/** A battery, a switch and a bulb in a loop. The switch is up (off) at the first step and down (on) at the second. */
function switchStation(): Part {
  const { group, world } = station(SWITCH);
  const h = holder(1);
  h.group.position.set(-0.22, 0, 0.02);
  group.add(h.group);
  pickable(h.group, "battery");
  const sw = leverSwitch();
  sw.group.position.set(0.0, 0, 0.12);
  group.add(sw.group);
  pickable(sw.group, "switch");
  const b = bulb();
  b.group.position.set(0.22, 0, -0.04);
  group.add(b.group);
  pickable(b.group, "bulb");
  const at0 = (p: THREE.Vector3, o: THREE.Object3D) =>
    p.clone().add(o.position);
  const plus = at0(h.plus, h.group);
  const minus = at0(h.minus, h.group);
  const left = at0(b.left, b.group);
  const right = at0(b.right, b.group);
  const sa = at0(sw.a, sw.group);
  const sb = at0(sw.b, sw.group);
  const red = new Wire(group, RED, route(plus, left, 0.04, -0.07));
  const black1 = new Wire(group, BLACK, [
    right,
    vec(right.x + 0.04, 0.006, right.z + 0.08),
    vec(sb.x + 0.08, 0.006, sb.z + 0.04),
    sb,
  ]);
  const black2 = new Wire(group, BLACK, [
    sa,
    vec(sa.x - 0.07, 0.006, sa.z + 0.03),
    vec(minus.x + 0.02, 0.006, minus.z + 0.1),
    vec(minus.x - 0.04, 0.01, minus.z + 0.05),
    minus,
  ]);
  const dots = flow(group, [red, black1, black2], 5);
  let angle = 0;
  let light = 1;
  let flip = false;
  let lastStory = "";
  const swAt = vec(0.0, 0.03, 0.12);
  const gapAt = vec(0.04, 0.05, 0.12);
  const flowAt = vec(-0.17, 0.01, 0.15);
  return {
    group,
    update: (f) => {
      const t = clock(f, 3);
      // a tap flips the switch; moving to another step puts it back the way the story has it
      if (storyName() !== lastStory) {
        lastStory = storyName();
        flip = false;
      }
      if (since("switch") < f.dt * 1.5) flip = !flip;
      const closed = isAt("off") !== flip;
      angle = ease(angle, closed ? 0 : 0.9, 9, f.dt);
      if (!f.still) angle = closed ? 0 : 0.9;
      sw.lever.rotation.z = angle;
      light = ease(light, angle < 0.04 ? 1 : 0, 14, f.dt);
      if (!f.still) light = angle < 0.04 ? 1 : 0;
      b.lit(light);
      dots.update(t, light);
      mark(["off", "on"], "switch", world(swAt), [-0.03, 0.05, 0]);
      mark(["off"], "gap", world(gapAt), [0.02, 0.05, 0]);
      mark(["on"], "flow", world(flowAt), [0, 0.03, 0.02]);
    },
  };
}

/* ------------------------------------------------------------------ conductors and insulators */

const ITEM_KINDS = [
  "spoon",
  "key",
  "clip",
  "eraser",
  "wood",
  "plastic",
] as const;
const CONDUCTS = [true, true, true, false, false, false];
const TEST_BEAT = 2.6;

/**
 * The tester: a battery and a bulb, with the circuit broken between two probes. One at a time, each thing on the tray
 * slides across the gap: the metal ones light the bulb and the others don't. A tap sends that thing across next.
 */
function testStation(): Part {
  const { group, world } = station(TEST);
  const h = holder(1);
  h.group.position.set(-0.34, 0, -0.06);
  group.add(h.group);
  pickable(h.group, "battery");
  const b = bulb();
  b.group.position.set(0.02, 0, -0.14);
  group.add(b.group);
  pickable(b.group, "bulb");
  const plus = h.plus.clone().add(h.group.position);
  const minus = h.minus.clone().add(h.group.position);
  const left = b.left.clone().add(b.group.position);
  const right = b.right.clone().add(b.group.position);
  const G = vec(-0.04, 0.012, 0.12);
  const pl = vec(G.x - 0.067, G.y, G.z);
  const pr = vec(G.x + 0.067, G.y, G.z);
  probe(group, pl, 1, BLACK);
  probe(group, pr, -1, RED);
  const backL = vec(pl.x - 0.035, G.y, G.z);
  const backR = vec(pr.x + 0.035, G.y, G.z);
  const red = new Wire(group, RED, route(plus, left, 0.035, -0.05));
  const toProbe = new Wire(group, RED, [
    right,
    vec(right.x + 0.07, 0.006, right.z + 0.06),
    vec(backR.x + 0.06, 0.006, backR.z - 0.02),
    backR,
  ]);
  const fromProbe = new Wire(group, BLACK, [
    backL,
    vec(backL.x - 0.06, 0.006, backL.z),
    vec(minus.x + 0.02, 0.006, minus.z + 0.1),
    vec(minus.x - 0.04, 0.01, minus.z + 0.05),
    minus,
  ]);
  const dots = flow(group, [red, toProbe, fromProbe], 5);

  // the tray, and the six things on it
  mesh(
    box(0.98, 0.006, 0.13, 0.003),
    std("#e9e6df", { roughness: 0.6 }),
    group,
    0.02,
    0.003,
    0.33,
  );
  const rest = ITEM_KINDS.map((_, i) => vec(-0.37 + i * 0.155, 0.006, 0.33));
  const items = ITEM_KINDS.map((k, i) => {
    const it = testItem(k);
    it.position.copy(rest[i]);
    group.add(it);
    pickable(it, `item:${k}`);
    return it;
  });
  let start = 0;
  let from = 0;
  let light = 0;
  const conductors = vec(-0.22, 0.04, 0.33);
  const insulators = vec(0.245, 0.04, 0.33);
  return {
    group,
    update: (f) => {
      const t = clock(f, 1.4);
      // a tap on a thing sends it across next
      for (const [i, k] of ITEM_KINDS.entries())
        if (since(`item:${k}`) < f.dt * 1.5) {
          start = t;
          from = i;
        }
      const n = Math.floor((t - start) / TEST_BEAT);
      const active = (((from + n) % 6) + 6) % 6;
      const u = (t - start - n * TEST_BEAT) / TEST_BEAT;
      // out to the gap, sit there, and back to the tray
      const go =
        u < 0.2
          ? smooth(u / 0.2)
          : u < 0.74
            ? 1
            : u < 0.94
              ? 1 - smooth((u - 0.74) / 0.2)
              : 0;
      for (const [i, it] of items.entries()) {
        if (i !== active) {
          it.position.copy(rest[i]);
          continue;
        }
        it.position.lerpVectors(rest[i], vec(G.x, 0.008, G.z), go);
        it.position.y += Math.sin(go * Math.PI) * 0.05;
      }
      const sits = go > 0.98;
      light = ease(light, sits && CONDUCTS[active] ? 1 : 0, 14, f.dt);
      if (!f.still) light = sits && CONDUCTS[active] ? 1 : 0;
      b.lit(light);
      dots.update(t, light);
      mark(["test"], "conductor", world(conductors), [0, 0.04, 0]);
      mark(["test"], "insulator", world(insulators), [0, 0.04, 0]);
    },
  };
}

/** The big cut-open cable on two cradles, with electricity running along its copper. */
function cordStation(): Part {
  const { group, world } = station(CORD);
  const c = bigCable();
  c.group.position.set(0, 0.056, 0);
  group.add(c.group);
  pickable(c.group, "cable");
  const wood = std("#9a6a3c", { roughness: 0.6 });
  for (const x of [-0.24, 0.0])
    mesh(box(0.05, 0.03, 0.12, 0.006), wood, group, x, 0.015, 0);
  const dots = new Drops(group, [c.path], 9, AMBER, 0.008, 0.12);
  dots.mesh.position.copy(c.group.position);
  return {
    group,
    update: (f) => {
      dots.update(clock(f, 1.5), 1);
      mark(
        ["cord"],
        "copper",
        world(c.copperAt.clone().add(c.group.position)),
        [0.02, 0.05, 0],
      );
      mark(
        ["cord"],
        "plastic",
        world(c.plasticAt.clone().add(c.group.position)),
        [0, 0.04, 0],
      );
    },
  };
}

/* ------------------------------------------------------------------ more batteries, more bulbs */

/** A holder of `n` batteries joined to one bulb, the plain way: + to the bulb at the back, back to − at the front. */
function simpleLoop(parent: THREE.Group, n: number, hx: number, bx: number) {
  const h = holder(n);
  h.group.position.set(hx, 0, 0.08);
  parent.add(h.group);
  pickable(h.group, "battery");
  const b = bulb();
  b.group.position.set(bx, 0, -0.08);
  parent.add(b.group);
  pickable(b.group, "bulb");
  const plus = h.plus.clone().add(h.group.position);
  const minus = h.minus.clone().add(h.group.position);
  const left = b.left.clone().add(b.group.position);
  const right = b.right.clone().add(b.group.position);
  const red = new Wire(parent, RED, route(plus, left, 0.03, -0.05));
  const black = new Wire(parent, BLACK, [
    right,
    vec(right.x + 0.04, 0.006, right.z + 0.1),
    vec((right.x + minus.x) / 2, 0.006, 0.22),
    vec(minus.x - 0.04, 0.006, minus.z + 0.07),
    minus,
  ]);
  return { h, b, dots: flow(parent, [red, black], 6) };
}

/** One battery and a dim bulb, beside two batteries and a bright one. */
function cellsStation(): Part {
  const { group, world } = station(CELLS);
  const one = simpleLoop(group, 1, -0.38, -0.13);
  const two = simpleLoop(group, 2, 0.17, 0.5);
  const oneAt = vec(-0.38, 0.07, 0.08);
  const twoAt = vec(0.17, 0.07, 0.08);
  return {
    group,
    update: (f) => {
      const t = clock(f, 2);
      one.b.lit(0.42);
      two.b.lit(1);
      one.dots.update(t * 0.6, 0.7);
      two.dots.update(t, 1);
      mark(["cells"], "oneCell", world(oneAt), [0, 0.04, 0]);
      mark(["cells"], "twoCells", world(twoAt), [0, 0.04, 0]);
    },
  };
}

const OUT_BEAT = 5;

/** How far a bulb is unscrewed and lifted out (0..1) at time `x` on the out-and-back loop. */
function outAt(x: number) {
  const u = ((x % OUT_BEAT) + OUT_BEAT) % OUT_BEAT;
  if (u < 2.4) return 0;
  if (u < 2.9) return smooth((u - 2.4) / 0.5);
  if (u < 4.4) return 1;
  if (u < 4.9) return 1 - smooth((u - 4.4) / 0.5);
  return 0;
}

/** Lifts a bulb out of its holder, turning it as if unscrewed. */
function lift(screw: THREE.Object3D, out: number) {
  screw.position.y = 0.036 + out * 0.055;
  screw.rotation.y = -out * Math.PI * 1.5;
  screw.rotation.z = out * 0.25;
}

/** Two bulbs in a row on one path. Every few seconds one is taken out, and the other goes dark too. */
function seriesStation(): Part {
  const { group, world } = station(SERIES);
  const h = holder(2);
  h.group.position.set(-0.24, 0, 0.1);
  group.add(h.group);
  pickable(h.group, "battery");
  const a = bulb();
  a.group.position.set(-0.02, 0, -0.08);
  group.add(a.group);
  pickable(a.group, "bulb");
  const b = bulb();
  b.group.position.set(0.2, 0, -0.08);
  group.add(b.group);
  pickable(b.group, "outS");
  const P = (p: THREE.Vector3, o: THREE.Object3D) => p.clone().add(o.position);
  const plus = P(h.plus, h.group);
  const minus = P(h.minus, h.group);
  const w1 = new Wire(group, RED, route(plus, P(a.left, a.group), 0.03, -0.06));
  const w2 = new Wire(
    group,
    RED,
    route(P(a.right, a.group), P(b.left, b.group), 0.02, -0.03),
  );
  const bR = P(b.right, b.group);
  const w3 = new Wire(group, BLACK, [
    bR,
    vec(bR.x + 0.04, 0.006, bR.z + 0.1),
    vec(0.05, 0.006, 0.26),
    vec(minus.x - 0.04, 0.006, minus.z + 0.07),
    minus,
  ]);
  const dots = flow(group, [w1, w2, w3], 5);
  let start = 0;
  const label = vec(-0.06, 0.12, -0.08);
  const outTop = vec(0.2, 0.1, -0.08);
  return {
    group,
    update: (f) => {
      const t = clock(f, 3.6);
      if (since("outS") < f.dt * 1.5) start = t - 2.4;
      const out = outAt(t - start);
      lift(b.screw, out);
      const level = out < 0.02 ? 0.45 : 0;
      a.lit(level);
      b.lit(level);
      dots.update(t * 0.6, level ? 0.8 : 0);
      mark(["series"], "series", world(label), [-0.04, 0.03, 0]);
      mark(
        ["series"],
        "out",
        world(outTop).setY(BENCH_H + 0.1 + out * 0.055),
        [0.07, 0.04, 0],
      );
    },
  };
}

/** Two bulbs, each on a path of its own. When one is taken out, the other keeps shining. */
function parallelStation(): Part {
  const { group, world } = station(PARALLEL);
  const h = holder(2);
  h.group.position.set(-0.26, 0, 0.14);
  group.add(h.group);
  pickable(h.group, "battery");
  const a = bulb();
  a.group.position.set(-0.04, 0, -0.1);
  group.add(a.group);
  pickable(a.group, "bulb");
  const b = bulb();
  b.group.position.set(0.22, 0, -0.1);
  group.add(b.group);
  pickable(b.group, "outP");
  const P = (p: THREE.Vector3, o: THREE.Object3D) => p.clone().add(o.position);
  const plus = P(h.plus, h.group);
  const minus = P(h.minus, h.group);
  const aL = P(a.left, a.group);
  const aR = P(a.right, a.group);
  const bL = P(b.left, b.group);
  const bR = P(b.right, b.group);
  // each bulb's own way out from + and back to −
  const a1 = new Wire(group, RED, route(plus, aL, 0.03, -0.04));
  const a2 = new Wire(group, BLACK, [
    aR,
    vec(aR.x + 0.03, 0.006, aR.z + 0.08),
    vec(-0.05, 0.006, 0.27),
    vec(minus.x - 0.03, 0.006, minus.z + 0.08),
    minus,
  ]);
  const b1 = new Wire(group, RED, [
    plus,
    vec(plus.x + 0.03, 0.03, plus.z - 0.05),
    vec(0.05, 0.035, -0.2),
    vec(bL.x - 0.03, 0.02, bL.z - 0.04),
    bL,
  ]);
  const b2 = new Wire(
    group,
    BLACK,
    [
      bR,
      vec(bR.x + 0.04, 0.006, bR.z + 0.1),
      vec(0.1, 0.006, 0.33),
      vec(minus.x - 0.06, 0.006, minus.z + 0.1),
      minus,
    ],
    0.0042,
  );
  const dotsA = flow(group, [a1, a2], 5);
  const dotsB = flow(group, [b1, b2], 5);
  let start = 0;
  const label = vec(-0.08, 0.12, -0.1);
  const outTop = vec(0.22, 0.1, -0.1);
  return {
    group,
    update: (f) => {
      const t = clock(f, 3.6);
      if (since("outP") < f.dt * 1.5) start = t - 2.4;
      const out = outAt(t - start);
      lift(b.screw, out);
      a.lit(1);
      b.lit(out < 0.02 ? 1 : 0);
      dotsA.update(t, 1);
      dotsB.update(t, out < 0.02 ? 1 : 0);
      mark(["parallel"], "parallel", world(label), [-0.04, 0.03, 0]);
      mark(
        ["parallel"],
        "out",
        world(outTop).setY(BENCH_H + 0.1 + out * 0.055),
        [0.07, 0.04, 0],
      );
    },
  };
}

/* ------------------------------------------------------------------ staying safe */

/** The double socket on the wall with a lamp plugged in, and a warning sign above it. */
function socketStation(): Part {
  const group = new THREE.Group();
  const s = socketPlate();
  s.group.position.set(...SOCKET);
  group.add(s.group);
  pickable(s.group, "socket");
  const sign = warningSign(0.18);
  sign.position.set(SOCKET[0], SOCKET[1] + 0.2, SOCKET[2] + 0.012);
  group.add(sign);
  sign.userData.noShadow = true;
  const tb = table(0.5, 0.4, 0.62);
  tb.position.set(SOCKET[0] + 0.75, 0, SOCKET[2] + 0.35);
  group.add(tb);
  const l = lamp();
  l.position.set(SOCKET[0] + 0.8, 0.62, SOCKET[2] + 0.32);
  l.rotation.y = -0.4;
  group.add(l);
  const cordFrom = s.cord.clone().add(s.group.position);
  new Wire(
    group,
    "#e9e6df",
    [
      cordFrom,
      vec(cordFrom.x + 0.01, cordFrom.y - 0.15, cordFrom.z + 0.03),
      vec(cordFrom.x + 0.06, 0.01, cordFrom.z + 0.14),
      vec(SOCKET[0] + 0.55, 0.01, SOCKET[2] + 0.3),
      vec(SOCKET[0] + 0.62, 0.3, SOCKET[2] + 0.2),
      vec(SOCKET[0] + 0.74, 0.62, SOCKET[2] + 0.28),
    ],
    0.004,
  );
  const empty = s.empty.clone().add(s.group.position);
  const plug = s.plugAt.clone().add(s.group.position);
  return {
    group,
    update: () => {
      mark(["socket"], "socket", empty, [-0.02, 0.08, 0.02]);
      mark(["socket"], "plug", plug, [0.04, 0.06, 0.02]);
    },
  };
}

/** A worn cable on the floor, split so its copper shows, by a puddle of spilt water. Now and then it sparks. */
function frayedStation(): Part {
  const group = new THREE.Group();
  const strip = powerStrip();
  strip.position.set(FRAYED[0] - 0.55, 0, -2.25);
  strip.rotation.y = 0.2;
  group.add(strip);
  pickable(strip, "socket");
  const path = curve([
    vec(FRAYED[0] - 0.42, 0.02, -2.2),
    vec(FRAYED[0] - 0.5, 0.012, -1.3),
    vec(FRAYED[0] - 0.25, 0.012, -0.2),
    vec(FRAYED[0], 0.012, 0.55),
    vec(FRAYED[0] + 0.45, 0.012, 0.9),
    vec(FRAYED[0] + 0.95, 0.012, 0.85),
  ]);
  const piece = (u0: number, u1: number) =>
    curve(
      Array.from({ length: 24 }, (_, i) =>
        path.getPointAt(u0 + ((u1 - u0) * i) / 23),
      ),
    );
  const jacket = std("#e9e6df", { roughness: 0.5 });
  const split = 0.7;
  mesh(
    new THREE.TubeGeometry(piece(0, split - 0.02), 120, 0.009, 8),
    jacket,
    group,
  );
  mesh(
    new THREE.TubeGeometry(piece(split + 0.03, 1), 60, 0.009, 8),
    jacket,
    group,
  );
  // the split: two torn flaps of plastic and the copper showing between them
  const cu = std("#d9804a", { metalness: 0.85, roughness: 0.3 });
  for (const s of [-1, 1]) {
    const bare = piece(split - 0.025, split + 0.035);
    const pts = bare
      .getPoints(12)
      .map((p, i) =>
        p.clone().add(vec(0, 0, s * 0.003 * Math.sin((i / 12) * Math.PI))),
      );
    mesh(new THREE.TubeGeometry(curve(pts), 20, 0.0035, 6), cu, group);
  }
  const at0 = path.getPointAt(split);
  for (const s of [-1, 1]) {
    const flap = mesh(
      new THREE.BoxGeometry(0.03, 0.002, 0.012),
      jacket,
      group,
      at0.x + s * 0.02,
      0.016,
      at0.z + s * 0.012,
    );
    flap.rotation.set(s * 0.5, 0.6, s * 0.4);
  }
  pickable(group, "socket");
  // an old radio at the end of the cable
  const radio = new THREE.Group();
  radio.position.set(FRAYED[0] + 1.1, 0, 0.8);
  radio.rotation.y = -0.5;
  group.add(radio);
  mesh(
    box(0.34, 0.2, 0.14, 0.02),
    std("#b0402c", { roughness: 0.45 }),
    radio,
    0,
    0.1,
    0,
  );
  mesh(
    new THREE.CylinderGeometry(0.06, 0.06, 0.01, 24),
    std("#2b2f36", { roughness: 0.6 }),
    radio,
    -0.07,
    0.1,
    0.072,
  ).rotation.x = Math.PI / 2;
  mesh(
    box(0.1, 0.04, 0.01, 0.004),
    std("#f2e6c8", { roughness: 0.4 }),
    radio,
    0.08,
    0.12,
    0.072,
  );
  const aerial = mesh(
    new THREE.CylinderGeometry(0.003, 0.003, 0.3, 6),
    std("#cfd4db", { metalness: 0.85, roughness: 0.28 }),
    radio,
    0.12,
    0.33,
    -0.03,
  );
  aerial.rotation.z = -0.35;
  // the puddle
  const puddleGeo = new THREE.CircleGeometry(0.28, 40);
  puddleGeo.scale(1.3, 0.8, 1);
  const puddle = mesh(
    puddleGeo,
    new THREE.MeshPhysicalMaterial({
      color: "#4f9fdc",
      roughness: 0.05,
      transparent: true,
      opacity: 0.6,
      clearcoat: 1,
    }),
    group,
    at0.x + 0.36,
    0.003,
    at0.z + 0.22,
  );
  puddle.rotation.x = -Math.PI / 2;
  puddle.userData.noShadow = true;
  // sparks: little bright points that crackle at the split
  const sparks = Array.from({ length: 4 }, () => {
    const s = glow("#9fd8ff", 0.06);
    group.add(s);
    return s;
  });
  const r = rng(9);
  const offs = sparks.map(() =>
    vec((r() - 0.5) * 0.05, 0.02 + r() * 0.03, (r() - 0.5) * 0.05),
  );
  const waterAt = vec(at0.x + 0.36, 0.0, at0.z + 0.22);
  return {
    group,
    update: (f) => {
      const t = clock(f, 0.15);
      const burst = t % 2.3 < 0.35 ? 1 : 0;
      for (const [i, s] of sparks.entries()) {
        const on = burst && Math.sin(t * 60 + i * 2.1) > 0;
        s.visible = !!on || !f.still;
        s.position.copy(at0).add(offs[i]);
        s.scale.setScalar(0.04 + 0.03 * Math.abs(Math.sin(t * 37 + i)));
      }
      mark(["frayed"], "frayed", at0, [0, 0.07, 0]);
      mark(["frayed"], "water", waterAt, [0.05, 0.05, 0.05]);
    },
  };
}

/* ------------------------------------------------------------------ the playground's board */

const PLAY_ITEMS: Record<ItemId, string> = {
  spoon: "spoon",
  clip: "clip",
  eraser: "eraser",
  wood: "wood",
  plastic: "plastic",
};

/**
 * The playground: a board with a battery holder, a switch, a bulb and a gap between two probes. Whatever the reader
 * picks drops into the gap, the holder shows one or two batteries, and the switch and the bulb follow along.
 */
function playStation(): Part {
  const tb = table(1.0, 0.7, PLAY_H);
  tb.position.set(...PLAY);
  const { group } = station([PLAY[0], PLAY_H, PLAY[2]]);
  const root = new THREE.Group();
  root.add(tb, group);
  mesh(
    box(0.78, 0.02, 0.5, 0.006),
    std("#d9b98a", { roughness: 0.6 }),
    group,
    0,
    0.01,
    0,
  );
  const board = new THREE.Group();
  board.position.y = 0.02;
  group.add(board);
  pickable(board, "board");
  const hx = -0.1;
  const hz = 0.13;
  const holders = [holder(1), holder(2)];
  for (const h of holders) {
    h.group.position.set(hx, 0, hz);
    board.add(h.group);
  }
  const sw = leverSwitch();
  sw.group.position.set(0.25, 0, 0.1);
  board.add(sw.group);
  const b = bulb();
  b.group.position.set(0.18, 0, -0.14);
  board.add(b.group);
  const G = vec(-0.17, 0.012, -0.13);
  probe(board, vec(G.x - 0.067, G.y, G.z), 1, BLACK);
  probe(board, vec(G.x + 0.067, G.y, G.z), -1, RED);
  const backL = vec(G.x - 0.102, G.y, G.z);
  const backR = vec(G.x + 0.102, G.y, G.z);
  const P = (p: THREE.Vector3, o: THREE.Object3D) => p.clone().add(o.position);
  const sa = P(sw.a, sw.group);
  const sb = P(sw.b, sw.group);
  const left = P(b.left, b.group);
  const right = P(b.right, b.group);
  const toSwitch = (n: number) => {
    const plus = P(holders[n - 1].plus, holders[n - 1].group);
    return [plus, vec((plus.x + sa.x) / 2, 0.006, plus.z + 0.04), sa];
  };
  const toMinus = (n: number) => {
    const minus = P(holders[n - 1].minus, holders[n - 1].group);
    return [
      backL,
      vec(backL.x - 0.06, 0.006, backL.z + 0.04),
      vec(minus.x - 0.08, 0.006, minus.z - 0.06),
      vec(minus.x - 0.05, 0.01, minus.z),
      minus,
    ];
  };
  const w1 = new Wire(board, RED, toSwitch(1));
  const w2 = new Wire(board, RED, [
    sb,
    vec(sb.x + 0.05, 0.006, sb.z - 0.06),
    vec(right.x + 0.06, 0.006, right.z + 0.05),
    right,
  ]);
  const w3 = new Wire(board, BLACK, [
    left,
    vec(left.x - 0.06, 0.006, left.z + 0.04),
    vec(backR.x + 0.05, 0.006, backR.z + 0.02),
    backR,
  ]);
  const w4 = new Wire(board, BLACK, toMinus(1));
  const dots = flow(board, [w1, w2, w3, w4], 5);
  const items = Object.fromEntries(
    ITEMS.map((k) => {
      const it = testItem(PLAY_ITEMS[k]);
      it.position.set(G.x, 0.008, G.z);
      board.add(it);
      return [k, it];
    }),
  ) as Record<ItemId, THREE.Group>;
  let cells = 0;
  let item: ItemId | null = null;
  let dropAt = -9;
  let angle = 0;
  let light = 0;
  return {
    group: root,
    update: (f) => {
      const t = clock(f, 2);
      if (play.cells !== cells) {
        cells = play.cells;
        holders[0].group.visible = cells === 1;
        holders[1].group.visible = cells === 2;
        w1.set(toSwitch(cells));
        w4.set(toMinus(cells));
      }
      if (play.item !== item) {
        item = play.item;
        dropAt = f.t;
      }
      const drop = f.still ? smooth(Math.min(1, (f.t - dropAt) / 0.35)) : 1;
      for (const k of ITEMS) {
        items[k].visible = k === item;
        items[k].position.y = 0.008 + (1 - drop) * 0.09;
      }
      angle = ease(angle, play.on ? 0 : 0.9, 9, f.dt);
      if (!f.still) angle = play.on ? 0 : 0.9;
      sw.lever.rotation.z = angle;
      const want =
        drop > 0.98 && angle < 0.04
          ? brightness(play.item, play.cells, play.on)
          : 0;
      light = ease(light, want, 12, f.dt);
      if (!f.still) light = want;
      b.lit(light);
      dots.update(t * (0.5 + light * 0.5), light > 0.05 ? 1 : 0);
    },
  };
}

/* ------------------------------------------------------------------ all together */

export type Room = { root: THREE.Group; update: (f: Frame) => void };

export function buildRoom(): Room {
  const root = new THREE.Group();
  // the stations go before Glim, since they may tell Glim where to fly and what to look at
  const parts: Part[] = [
    roomPart(),
    cellStation(),
    loopStation(),
    bulbStation(),
    switchStation(),
    testStation(),
    cordStation(),
    cellsStation(),
    seriesStation(),
    parallelStation(),
    socketStation(),
    frayedStation(),
    playStation(),
    guidePart(),
  ];
  for (const p of parts) root.add(p.group);
  // solid things cast shadows; glass, water, glows, the floor and the view outside don't
  root.traverse((o) => {
    if (!(o instanceof THREE.Mesh || o instanceof THREE.InstancedMesh)) return;
    const m = (
      Array.isArray(o.material) ? o.material[0] : o.material
    ) as THREE.Material;
    const quiet = o.userData.noShadow === true || m.transparent;
    o.castShadow =
      o.userData.alwaysShadow === true ||
      (!quiet && !(m instanceof THREE.MeshBasicMaterial));
    o.receiveShadow = !(m instanceof THREE.MeshBasicMaterial);
  });
  return {
    root,
    update: (f) => {
      glim.face = null;
      glim.goal = null;
      for (const p of parts) p.update?.(f);
    },
  };
}

/** Where the label `id` points this frame. */
export const labelPoint = (id: LabelId) => anchor[id];

/** Makes the sound of the thing the reader tapped. Only ever called from a tap, so the browser lets it play. */
export function sing(id: string) {
  if (id === "glim") sound.twinkle();
  else if (id === "bulb" || id === "bigBulb") sound.glow(1);
  else if (id === "switch") sound.click(true);
  else if (id === "outS" || id === "outP") sound.click(false);
  else if (id.startsWith("item:")) {
    const k = id.slice(5);
    if (["spoon", "key", "clip"].includes(k)) {
      sound.tink();
      sound.glow(0.7);
    } else sound.thud();
  } else if (id === "cable") sound.tink();
  else if (id === "socket") sound.hum();
  else sound.click(true);
}
