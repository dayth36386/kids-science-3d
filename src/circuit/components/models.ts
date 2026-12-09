// The things in the workshop, built from simple shapes: batteries and their holders, bulbs, a switch, wires that can
// move, the big cut-open cable, the things to test, the wall socket and its lamp, and the furniture.
import * as THREE from "three";
import { ball, box, curve, glow, mesh, std } from "./parts";
import { pegboardTexture, signTexture, teakTexture } from "./textures";

const vec = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

/** Bright metal for caps, terminals and clips, and brass for screws and posts. */
const steel = std("#cfd4db", { metalness: 0.85, roughness: 0.28 });
const brass = std("#d6aa4c", { metalness: 0.8, roughness: 0.32 });
const copper = std("#d9804a", { metalness: 0.85, roughness: 0.3 });

/** Lays a cylinder along x instead of y. */
function alongX<T extends THREE.BufferGeometry>(g: T) {
  g.rotateZ(-Math.PI / 2);
  return g;
}

/* ------------------------------------------------------------------ batteries */

export const CELL_LEN = 0.16;
export const CELL_R = 0.032;

/**
 * A battery lying along x with its + end (the one with the bump) towards +x: a red jacket with a gold band by the +
 * end, steel caps, and a + printed on the band.
 */
export function cell(len = CELL_LEN, r = CELL_R) {
  const group = new THREE.Group();
  const jacket = std("#d23a2c", { roughness: 0.35, metalness: 0.1 });
  const band = std("#f2c230", { roughness: 0.35, metalness: 0.2 });
  const body = len * 0.94;
  mesh(
    alongX(new THREE.CylinderGeometry(r, r, body * 0.7, 32)),
    jacket,
    group,
    -body * 0.15,
    0,
    0,
  );
  mesh(
    alongX(new THREE.CylinderGeometry(r, r, body * 0.3, 32)),
    band,
    group,
    body * 0.35,
    0,
    0,
  );
  for (const s of [-1, 1])
    mesh(
      alongX(new THREE.CylinderGeometry(r * 0.97, r * 0.97, len * 0.03, 32)),
      steel,
      group,
      s * (len / 2 - len * 0.015),
      0,
      0,
    );
  mesh(
    alongX(new THREE.CylinderGeometry(r * 0.34, r * 0.34, len * 0.05, 20)),
    steel,
    group,
    len / 2 + len * 0.02,
    0,
    0,
  );
  // a dark + on the band, facing up
  const mark = std("#2a1a10", { roughness: 0.5 });
  mesh(
    new THREE.BoxGeometry(r * 0.55, 0.002, r * 0.13),
    mark,
    group,
    body * 0.35,
    r,
    0,
  );
  mesh(
    new THREE.BoxGeometry(r * 0.13, 0.002, r * 0.55),
    mark,
    group,
    body * 0.35,
    r,
    0,
  );
  // and a − by the flat end
  mesh(
    new THREE.BoxGeometry(r * 0.5, 0.002, r * 0.13),
    std("#ffffff", { roughness: 0.5 }),
    group,
    -body * 0.38,
    r,
    0,
  );
  return {
    group,
    plus: vec(len / 2 + len * 0.045, 0, 0),
    minus: vec(-len / 2, 0, 0),
  };
}

/** A plastic tray holding `n` batteries end to end, + towards +x, with a brass post at each end for the wires. */
export function holder(n: number, len = CELL_LEN, r = CELL_R) {
  const group = new THREE.Group();
  const plastic = std("#2b2f36", { roughness: 0.5 });
  const inner = n * len + 0.012;
  const w = 2 * r + 0.014;
  mesh(box(inner + 0.03, 0.01, w, 0.004), plastic, group, 0, 0.005, 0);
  for (const s of [-1, 1]) {
    mesh(
      box(inner + 0.03, r * 0.9, 0.006, 0.002),
      plastic,
      group,
      0,
      r * 0.45 + 0.008,
      s * (w / 2 - 0.003),
    );
    mesh(
      box(0.008, r * 1.6, w, 0.002),
      plastic,
      group,
      s * (inner / 2 + 0.008),
      r * 0.8 + 0.006,
      0,
    );
    // a springy steel tab inside each end
    mesh(
      box(0.003, r * 1.1, r * 0.9, 0.001),
      steel,
      group,
      s * (inner / 2 + 0.002),
      r + 0.01,
      0,
    );
  }
  const cells = Array.from({ length: n }, (_, i) => {
    const c = cell(len, r);
    c.group.position.set(-inner / 2 + 0.006 + len / 2 + i * len, r + 0.011, 0);
    group.add(c.group);
    return c.group;
  });
  const post = (x: number) => {
    mesh(
      new THREE.CylinderGeometry(0.007, 0.007, 0.02, 12),
      brass,
      group,
      x,
      0.02,
      0,
    );
    mesh(
      new THREE.CylinderGeometry(0.01, 0.01, 0.004, 14),
      brass,
      group,
      x,
      0.03,
      0,
    );
    return vec(x, 0.03, 0);
  };
  return {
    group,
    cells,
    plus: post(inner / 2 + 0.025),
    minus: post(-inner / 2 - 0.025),
  };
}

/* ------------------------------------------------------------------ bulbs */

/** A bulb's light: the filament glows past white, the glass warms up and a soft halo spreads round it. */
function bulbLight(
  filament: THREE.MeshStandardMaterial,
  glass: THREE.MeshPhysicalMaterial,
  halo: THREE.Sprite,
  size: number,
) {
  const dark = new THREE.Color("#4a3b2e");
  const hot = new THREE.Color("#fff1c9");
  return (level: number) => {
    filament.color.copy(dark).lerp(hot, Math.min(1, level * 1.5));
    filament.emissiveIntensity = level * 7;
    glass.emissiveIntensity = level * 0.9;
    halo.visible = level > 0.01;
    halo.material.opacity = Math.min(1, level * 1.1);
    halo.scale.setScalar(size * (0.5 + level));
  };
}

/** A thin wire that zigzags between two points: a filament. */
function zigzag(
  a: THREE.Vector3,
  b: THREE.Vector3,
  turns: number,
  amp: number,
) {
  const pts: THREE.Vector3[] = [];
  for (let i = 0; i <= turns * 8; i++) {
    const u = i / (turns * 8);
    const p = a.clone().lerp(b, u);
    p.y += Math.sin(u * turns * Math.PI * 2) * amp;
    p.z += Math.cos(u * turns * Math.PI * 2) * amp;
    pts.push(p);
  }
  return curve(pts);
}

/**
 * A small bulb screwed into a holder on a green base, with a brass post on each side for the wires. `screw` is the
 * bulb itself, so a station can unscrew it and lift it out; `lit` sets how bright it shines (0..1).
 */
export function bulb() {
  const group = new THREE.Group();
  mesh(
    box(0.08, 0.016, 0.05, 0.004),
    std("#2f7a55", { roughness: 0.5 }),
    group,
    0,
    0.008,
    0,
  );
  mesh(
    new THREE.CylinderGeometry(0.016, 0.018, 0.022, 20),
    std("#e9e6df", { roughness: 0.4 }),
    group,
    0,
    0.027,
    0,
  );
  const post = (x: number) => {
    mesh(
      new THREE.CylinderGeometry(0.006, 0.006, 0.014, 12),
      brass,
      group,
      x,
      0.022,
      0,
    );
    return vec(x, 0.028, 0);
  };
  const screw = new THREE.Group();
  screw.position.y = 0.036;
  group.add(screw);
  mesh(
    new THREE.CylinderGeometry(0.0115, 0.0115, 0.018, 20),
    brass,
    screw,
    0,
    0.004,
    0,
  );
  for (let i = 0; i < 3; i++) {
    const ring = mesh(
      new THREE.TorusGeometry(0.0118, 0.0014, 6, 20),
      brass,
      screw,
      0,
      -0.002 + i * 0.006,
      0,
    );
    ring.rotation.x = Math.PI / 2;
  }
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: "#fffaf0",
    emissive: "#ffd27a",
    emissiveIntensity: 0,
    roughness: 0.05,
    transparent: true,
    opacity: 0.34,
    depthWrite: false,
  });
  const g = mesh(ball(0.027, 28, 20), glassMat, screw, 0, 0.038, 0);
  g.scale.set(1, 1.15, 1);
  g.renderOrder = 3;
  const filMat = new THREE.MeshStandardMaterial({
    color: "#4a3b2e",
    emissive: "#ffb347",
    emissiveIntensity: 0,
    roughness: 0.5,
  });
  for (const s of [-1, 1])
    mesh(
      new THREE.CylinderGeometry(0.0009, 0.0009, 0.03, 5),
      steel,
      screw,
      s * 0.007,
      0.026,
      0,
    );
  mesh(
    new THREE.TubeGeometry(
      zigzag(vec(-0.007, 0.041, 0), vec(0.007, 0.041, 0), 4, 0.0016),
      48,
      0.0008,
      5,
    ),
    filMat,
    screw,
  );
  const halo = glow("#ffd37a", 0.2);
  halo.position.y = 0.04;
  screw.add(halo);
  const lit = bulbLight(filMat, glassMat, halo, 0.2);
  lit(0);
  return {
    group,
    screw,
    left: post(-0.03),
    right: post(0.03),
    top: vec(0, 0.1, 0),
    lit,
  };
}

/**
 * A big bulb on a stand, as tall as a ruler, so you can see inside it: the coiled filament held up by two support
 * wires on a glass stem, and the screw base with its contact underneath.
 */
export function bigBulb() {
  const group = new THREE.Group();
  const wood = std("#7a5232", { roughness: 0.55 });
  mesh(
    new THREE.CylinderGeometry(0.12, 0.13, 0.03, 32),
    wood,
    group,
    0,
    0.015,
    0,
  );
  mesh(
    new THREE.CylinderGeometry(0.075, 0.09, 0.05, 32),
    std("#e9e6df", { roughness: 0.4 }),
    group,
    0,
    0.055,
    0,
  );
  const base = new THREE.Group();
  base.position.y = 0.08;
  group.add(base);
  mesh(
    new THREE.CylinderGeometry(0.06, 0.055, 0.07, 32),
    brass,
    base,
    0,
    0.035,
    0,
  );
  for (let i = 0; i < 4; i++) {
    const ring = mesh(
      new THREE.TorusGeometry(0.06, 0.005, 8, 32),
      brass,
      base,
      0,
      0.008 + i * 0.017,
      0,
    );
    ring.rotation.x = Math.PI / 2;
  }
  mesh(
    new THREE.CylinderGeometry(0.062, 0.062, 0.012, 32),
    std("#1c1c1c", { roughness: 0.6 }),
    base,
    0,
    0.076,
    0,
  );
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: "#fffaf0",
    emissive: "#ffd27a",
    emissiveIntensity: 0,
    roughness: 0.04,
    clearcoat: 1,
    transparent: true,
    opacity: 0.22,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const shape = [
    [0.058, 0.08],
    [0.06, 0.11],
    [0.09, 0.16],
    [0.135, 0.23],
    [0.15, 0.29],
    [0.14, 0.35],
    [0.1, 0.4],
    [0.04, 0.425],
    [0.0, 0.43],
  ].map(([x, y]) => new THREE.Vector2(x, y));
  const glass = mesh(
    new THREE.LatheGeometry(shape, 48),
    glassMat,
    base,
    0,
    -0.08,
    0,
  );
  glass.renderOrder = 3;
  // the glass stem and the two support wires that hold the filament up
  const clear = std("#e7f1f5", {
    roughness: 0.1,
    transparent: true,
    opacity: 0.6,
  });
  mesh(
    new THREE.CylinderGeometry(0.012, 0.025, 0.09, 16),
    clear,
    base,
    0,
    0.12,
    0,
  );
  const filMat = new THREE.MeshStandardMaterial({
    color: "#4a3b2e",
    emissive: "#ffb347",
    emissiveIntensity: 0,
    roughness: 0.5,
  });
  const top = 0.25;
  for (const s of [-1, 1]) {
    const c = curve([
      vec(s * 0.008, 0.14, 0),
      vec(s * 0.02, 0.19, 0),
      vec(s * 0.045, top, 0),
    ]);
    mesh(new THREE.TubeGeometry(c, 12, 0.0018, 6), steel, base);
  }
  // the coil: a tight spring of very thin wire
  const coil: THREE.Vector3[] = [];
  const turns = 14;
  for (let i = 0; i <= turns * 12; i++) {
    const u = i / (turns * 12);
    const a = u * turns * Math.PI * 2;
    coil.push(
      vec(
        -0.045 + u * 0.09,
        top + 0.006 * Math.sin(a) + Math.sin(u * Math.PI) * 0.012,
        0.006 * Math.cos(a),
      ),
    );
  }
  mesh(new THREE.TubeGeometry(curve(coil), 400, 0.0012, 5), filMat, base);
  const halo = glow("#ffd37a", 0.6);
  halo.position.y = top + 0.01;
  base.add(halo);
  const lit = bulbLight(filMat, glassMat, halo, 0.55);
  lit(0);
  return {
    group,
    lit,
    filament: vec(0, 0.08 + top + 0.01, 0),
    glass: vec(0.13, 0.08 + 0.3, 0),
    contact: vec(0, 0.06, 0),
  };
}

/* ------------------------------------------------------------------ the switch and the wires */

/**
 * A lever switch on a wooden block: a brass blade on a hinge at one end that drops into a clip at the other. `lever`
 * turns about z: 0 is closed, about 0.9 is lifted open.
 */
export function leverSwitch() {
  const group = new THREE.Group();
  mesh(
    box(0.11, 0.014, 0.045, 0.003),
    std("#b98a55", { roughness: 0.55 }),
    group,
    0,
    0.007,
    0,
  );
  mesh(box(0.012, 0.018, 0.02, 0.002), brass, group, -0.035, 0.023, 0);
  for (const s of [-1, 1])
    mesh(
      box(0.012, 0.022, 0.004, 0.001),
      brass,
      group,
      0.035,
      0.025,
      s * 0.006,
    );
  const lever = new THREE.Group();
  lever.position.set(-0.035, 0.028, 0);
  group.add(lever);
  mesh(box(0.078, 0.004, 0.008, 0.001), brass, lever, 0.039, 0, 0);
  const handle = mesh(
    new THREE.CylinderGeometry(0.006, 0.007, 0.03, 12),
    std("#d23a2c", { roughness: 0.4 }),
    lever,
    0.078,
    0.014,
    0,
  );
  handle.rotation.z = 0.2;
  const post = (x: number) => {
    mesh(
      new THREE.CylinderGeometry(0.006, 0.006, 0.01, 12),
      brass,
      group,
      x,
      0.019,
      0.014,
    );
    return vec(x, 0.022, 0.014);
  };
  return { group, lever, a: post(-0.048), b: post(0.048) };
}

/**
 * A wire: a plastic-covered tube through a few points, kept as one curve so dots can run along it. `set` moves its
 * points and rebuilds it, for a wire end being pulled off and pushed back on.
 */
export class Wire {
  path = new THREE.CatmullRomCurve3(
    [vec(0, 0, 0), vec(0.01, 0, 0)],
    false,
    "centripetal",
  );
  mesh: THREE.Mesh;
  constructor(
    parent: THREE.Object3D,
    color: THREE.ColorRepresentation,
    points: THREE.Vector3[],
    private r = 0.0045,
  ) {
    this.mesh = mesh(
      new THREE.BufferGeometry(),
      std(color, { roughness: 0.45 }),
      parent,
    );
    this.set(points);
  }
  set(points: THREE.Vector3[]) {
    this.path.points = points;
    this.path.updateArcLengths();
    this.mesh.geometry.dispose();
    this.mesh.geometry = new THREE.TubeGeometry(
      this.path,
      Math.max(24, points.length * 10),
      this.r,
      7,
    );
  }
}

/** Points for a wire from `a` to `b` that rises `lift` in the middle and bows `bow` towards the reader. */
export function route(
  a: THREE.Vector3,
  b: THREE.Vector3,
  lift = 0.02,
  bow = 0,
) {
  return [0, 0.25, 0.5, 0.75, 1].map((u) => {
    const p = a.clone().lerp(b, u);
    const k = Math.sin(u * Math.PI);
    p.y += lift * k;
    p.z += bow * k;
    return p;
  });
}

/** A probe at a wire's end: a steel tip pointing along x (s = 1) or back along it (s = −1). */
export function probe(
  parent: THREE.Object3D,
  at: THREE.Vector3,
  s: number,
  color: THREE.ColorRepresentation,
) {
  const g = new THREE.Group();
  g.position.copy(at);
  parent.add(g);
  mesh(
    alongX(new THREE.CylinderGeometry(0.009, 0.009, 0.035, 12)),
    std(color, { roughness: 0.4 }),
    g,
    -s * 0.0175,
    0,
    0,
  );
  const tip = mesh(
    alongX(new THREE.ConeGeometry(0.006, 0.022, 12)),
    steel,
    g,
    s * 0.011,
    0,
    0,
  );
  if (s < 0) tip.rotation.z = Math.PI;
  return g;
}

/* ------------------------------------------------------------------ things to test */

/** The things to try across the tester's gap, each about 10 cm long, lying flat along x. */
export function testItem(kind: string) {
  const g = new THREE.Group();
  if (kind === "spoon") {
    mesh(box(0.1, 0.005, 0.014, 0.002), steel, g, -0.025, 0.004, 0);
    const bowl = mesh(ball(0.026, 20, 12), steel, g, 0.045, 0.008, 0);
    bowl.scale.set(1.25, 0.32, 0.85);
  } else if (kind === "key") {
    const ring = mesh(
      new THREE.TorusGeometry(0.018, 0.006, 8, 20),
      brass,
      g,
      -0.04,
      0.006,
      0,
    );
    ring.rotation.x = Math.PI / 2;
    mesh(box(0.075, 0.006, 0.012, 0.002), brass, g, 0.015, 0.004, 0);
    for (const [x, d] of [
      [0.02, 0.008],
      [0.034, 0.012],
      [0.046, 0.006],
    ] as const)
      mesh(box(0.008, 0.006, d, 0.001), brass, g, x, 0.004, -0.006 - d / 2);
  } else if (kind === "clip") {
    const pts = [
      [0.05, 0.012],
      [-0.045, 0.012],
      [-0.045, -0.012],
      [0.04, -0.012],
      [0.04, 0.006],
      [-0.03, 0.006],
      [-0.03, -0.004],
    ].map(([x, z]) => vec(x, 0.003, z));
    mesh(
      new THREE.TubeGeometry(
        new THREE.CatmullRomCurve3(pts, false, "catmullrom", 0.1),
        80,
        0.0022,
        6,
      ),
      steel,
      g,
    );
  } else if (kind === "eraser") {
    mesh(
      box(0.08, 0.02, 0.035, 0.004),
      std("#f6f2ea", { roughness: 0.8 }),
      g,
      0,
      0.01,
      0,
    );
    mesh(
      box(0.04, 0.021, 0.036, 0.003),
      std("#2f6fd0", { roughness: 0.7 }),
      g,
      0.012,
      0.01,
      0,
    );
  } else if (kind === "wood") {
    mesh(
      box(0.1, 0.028, 0.04, 0.003),
      std("#c89b62", { roughness: 0.7 }),
      g,
      0,
      0.014,
      0,
    );
  } else {
    mesh(
      box(0.15, 0.004, 0.035, 0.002),
      std("#3d8fd6", { roughness: 0.25 }),
      g,
      0,
      0.002,
      0,
    );
    for (let i = 0; i < 14; i++)
      mesh(
        new THREE.BoxGeometry(0.0012, 0.001, i % 5 ? 0.007 : 0.012),
        std("#ffffff"),
        g,
        -0.065 + i * 0.01,
        0.0045,
        0.012,
      );
  }
  return g;
}

/* ------------------------------------------------------------------ the cable */

/**
 * A big piece of cable cut open, lying along x: a thick plastic skin with its end cut clean so you can see the
 * copper wires twisted together inside, and the copper running on bare past the cut.
 */
export function bigCable() {
  const group = new THREE.Group();
  const skinMat = std("#e8e4da", { roughness: 0.5, side: THREE.DoubleSide });
  const R = 0.05;
  const r = 0.036;
  const x0 = -0.32;
  const x1 = 0.08;
  const L = x1 - x0;
  mesh(
    alongX(new THREE.CylinderGeometry(R, R, L, 40, 1, true)),
    skinMat,
    group,
    (x0 + x1) / 2,
    0,
    0,
  );
  mesh(
    alongX(new THREE.CylinderGeometry(r, r, L, 40, 1, true)),
    std("#cfc9bc", { roughness: 0.6, side: THREE.BackSide }),
    group,
    (x0 + x1) / 2,
    0,
    0,
  );
  for (const x of [x0, x1]) {
    const ring = mesh(
      new THREE.RingGeometry(r, R, 40),
      skinMat,
      group,
      x,
      0,
      0,
    );
    ring.rotation.y = x > 0 ? Math.PI / 2 : -Math.PI / 2;
  }
  // seven copper strands, six twisted round one, running on bare past the cut and fanning out a little at the end
  const end = 0.3;
  for (let k = 0; k < 7; k++) {
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i <= 40; i++) {
      const u = i / 40;
      const x = x0 + 0.01 + u * (end - x0 - 0.01);
      const fan = Math.max(0, (x - 0.2) / 0.1) * 0.012;
      if (k === 6) pts.push(vec(x, 0, 0));
      else {
        const a = (k / 6) * Math.PI * 2 + x * 22;
        const rr = 0.021 + fan;
        pts.push(vec(x, Math.sin(a) * rr, Math.cos(a) * rr));
      }
    }
    mesh(new THREE.TubeGeometry(curve(pts), 120, 0.0105, 8), copper, group);
  }
  return {
    group,
    path: curve([vec(x0 + 0.02, 0.034, 0), vec(end, 0.034, 0)]),
    copperAt: vec(0.2, 0.035, 0),
    plasticAt: vec(-0.14, R, 0),
  };
}

/* ------------------------------------------------------------------ by the wall */

/**
 * A double wall socket (two flat slots and a round hole for each plug) with a plug pushed into the right one. The
 * socket faces +z; `plugAt` is where the plug sticks out and `cord` where its cable leaves.
 */
export function socketPlate() {
  const group = new THREE.Group();
  const white = std("#f6f4ef", { roughness: 0.35 });
  const dark = std("#26262a", { roughness: 0.5 });
  mesh(box(0.2, 0.11, 0.014, 0.006), white, group, 0, 0, 0.007);
  const face = (x: number) => {
    mesh(
      new THREE.CylinderGeometry(0.035, 0.035, 0.006, 28),
      white,
      group,
      x,
      0,
      0.017,
    ).rotation.x = Math.PI / 2;
    for (const s of [-1, 1])
      mesh(
        box(0.004, 0.016, 0.004, 0.001),
        dark,
        group,
        x + s * 0.011,
        0.006,
        0.02,
      );
    mesh(
      new THREE.CylinderGeometry(0.0045, 0.0045, 0.004, 12),
      dark,
      group,
      x,
      -0.014,
      0.02,
    ).rotation.x = Math.PI / 2;
    return vec(x, 0, 0.02);
  };
  const empty = face(-0.05);
  const used = face(0.05);
  const plug = new THREE.Group();
  plug.position.copy(used);
  group.add(plug);
  mesh(
    box(0.04, 0.05, 0.034, 0.008),
    std("#33363d", { roughness: 0.45 }),
    plug,
    0,
    0,
    0.017,
  );
  mesh(
    new THREE.CylinderGeometry(0.008, 0.01, 0.02, 12),
    std("#33363d", { roughness: 0.45 }),
    plug,
    0,
    -0.034,
    0.017,
  );
  return {
    group,
    empty,
    plugAt: vec(used.x, used.y, 0.05),
    cord: vec(used.x, used.y - 0.044, 0.017),
  };
}

/** A warning sign: a yellow triangle with a lightning bolt, facing +z. */
export function warningSign(size: number) {
  return mesh(
    new THREE.PlaneGeometry(size, size),
    new THREE.MeshStandardMaterial({
      map: signTexture(),
      transparent: true,
      alphaTest: 0.5,
      roughness: 0.5,
    }),
    new THREE.Group(),
  );
}

/** A desk lamp with a cone shade, lit. */
export function lamp() {
  const group = new THREE.Group();
  const paint = std("#2f6fd0", { roughness: 0.4, metalness: 0.2 });
  mesh(
    new THREE.CylinderGeometry(0.08, 0.09, 0.025, 28),
    paint,
    group,
    0,
    0.0125,
    0,
  );
  mesh(
    new THREE.CylinderGeometry(0.008, 0.008, 0.36, 10),
    steel,
    group,
    0,
    0.2,
    0,
  );
  const shade = mesh(
    new THREE.ConeGeometry(0.1, 0.12, 28, 1, true),
    std("#2f6fd0", { roughness: 0.4, side: THREE.DoubleSide }),
    group,
    0,
    0.36,
    0,
  );
  shade.userData.alwaysShadow = true;
  const glowMat = new THREE.MeshStandardMaterial({
    color: "#fff6dc",
    emissive: "#ffd27a",
    emissiveIntensity: 2.4,
  });
  mesh(ball(0.035, 16, 12), glowMat, group, 0, 0.31, 0);
  const halo = glow("#ffd37a", 0.5);
  halo.position.y = 0.28;
  group.add(halo);
  return group;
}

/* ------------------------------------------------------------------ furniture */

/** The long workbench: a thick wooden top, sturdy legs, a shelf underneath and a row of drawers. */
export function workbench(
  from: number,
  to: number,
  z: number,
  d: number,
  h: number,
) {
  const group = new THREE.Group();
  const w = to - from;
  const cx = (from + to) / 2;
  const top = std("#ffffff", {
    map: teakTexture([Math.round(w / 1.5), 1]),
    roughness: 0.5,
  });
  mesh(box(w, 0.05, d, 0.01), top, group, cx, h - 0.025, z);
  const frame = std("#5a3d26", { roughness: 0.6 });
  const legs = Math.max(2, Math.round(w / 2.6) + 1);
  for (let i = 0; i < legs; i++) {
    const x = from + 0.08 + (i / (legs - 1)) * (w - 0.16);
    for (const s of [-1, 1])
      mesh(
        box(0.07, h - 0.05, 0.07, 0.01),
        frame,
        group,
        x,
        (h - 0.05) / 2,
        z + s * (d / 2 - 0.06),
      );
  }
  mesh(box(w - 0.1, 0.03, d - 0.12, 0.005), frame, group, cx, 0.16, z);
  mesh(
    box(w - 0.06, 0.08, 0.03, 0.005),
    frame,
    group,
    cx,
    h - 0.09,
    z + d / 2 - 0.03,
  );
  return group;
}

/** A pegboard with tools hanging on it, and coils of red and black wire. */
export function pegboard(w: number, h: number) {
  const group = new THREE.Group();
  mesh(
    box(w, h, 0.02, 0.005),
    std("#ffffff", { map: pegboardTexture([w * 2, h * 2]), roughness: 0.8 }),
    group,
    0,
    0,
    0,
  );
  const dark = std("#2b2f36", { roughness: 0.5 });
  const wood = std("#b98a55", { roughness: 0.6 });
  const red = std("#d23a2c", { roughness: 0.45 });
  const yellow = std("#f2c230", { roughness: 0.45 });
  const span = w / 2 - 0.3;
  for (let i = 0; i * 0.9 < span * 2; i++) {
    const x = -span + i * 0.9;
    const kind = i % 4;
    const g = new THREE.Group();
    g.position.set(x, 0.05, 0.03);
    group.add(g);
    if (kind === 0) {
      // a hammer
      mesh(box(0.03, 0.3, 0.02, 0.006), wood, g, 0, -0.05, 0);
      mesh(box(0.14, 0.045, 0.035, 0.008), steel, g, 0.02, 0.11, 0);
    } else if (kind === 1) {
      // a coil of red wire and a coil of black
      for (const [dx, m] of [
        [-0.08, red],
        [0.08, dark],
      ] as const)
        mesh(new THREE.TorusGeometry(0.07, 0.014, 10, 32), m, g, dx, 0, 0.01);
    } else if (kind === 2) {
      // pliers with yellow handles
      for (const s of [-1, 1]) {
        const h = mesh(
          box(0.022, 0.18, 0.016, 0.006),
          yellow,
          g,
          s * 0.022,
          -0.06,
          0,
        );
        h.rotation.z = s * 0.12;
      }
      mesh(box(0.04, 0.08, 0.016, 0.005), steel, g, 0, 0.06, 0);
    } else {
      // two screwdrivers
      for (const s of [-1, 1]) {
        mesh(
          new THREE.CylinderGeometry(0.014, 0.016, 0.1, 12),
          s < 0 ? red : yellow,
          g,
          s * 0.05,
          0.02,
          0,
        );
        mesh(
          new THREE.CylinderGeometry(0.004, 0.004, 0.14, 8),
          steel,
          g,
          s * 0.05,
          -0.1,
          0,
        );
      }
    }
  }
  return group;
}

/** A simple wooden table. */
export function table(w: number, d: number, h: number) {
  const g = new THREE.Group();
  const wood = std("#9a6a3c", { roughness: 0.55 });
  mesh(box(w, 0.04, d, 0.008), wood, g, 0, h - 0.02, 0);
  for (const sx of [-1, 1])
    for (const sz of [-1, 1])
      mesh(
        new THREE.CylinderGeometry(0.022, 0.018, h - 0.04, 10),
        std("#5a3d26", { roughness: 0.6 }),
        g,
        sx * (w / 2 - 0.06),
        (h - 0.04) / 2,
        sz * (d / 2 - 0.06),
      );
  return g;
}

/** A power strip on the floor: a white bar with sockets and a red switch. */
export function powerStrip() {
  const g = new THREE.Group();
  const white = std("#f2f0ea", { roughness: 0.4 });
  const dark = std("#26262a", { roughness: 0.5 });
  mesh(box(0.34, 0.04, 0.07, 0.01), white, g, 0, 0.02, 0);
  for (let i = 0; i < 3; i++) {
    const x = -0.09 + i * 0.075;
    for (const s of [-1, 1])
      mesh(box(0.004, 0.003, 0.014, 0.001), dark, g, x + s * 0.01, 0.041, 0);
  }
  mesh(
    box(0.03, 0.012, 0.03, 0.004),
    std("#d23a2c", { roughness: 0.4 }),
    g,
    0.14,
    0.046,
    0,
  );
  return g;
}
