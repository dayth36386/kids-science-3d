// The things in the music room, each built from simple shapes facing the reader (+z): drums, a desk, a tuning fork, a
// string telephone, a ranat, bottles, a one-string box, an ear model and a loudspeaker. Each builder hands back the
// parts that move; the stations decide how they move.
import * as THREE from "three";
import { ball, box, curve, mesh, rod, std, taperTube } from "./parts";
import {
  grilleTexture,
  shellTexture,
  skinTexture,
  teakTexture,
} from "./textures";
import { rng } from "./world";

const v = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

let shellMap: THREE.Texture | null = null;
let skinMap: THREE.Texture | null = null;

/**
 * A drum standing on three short legs, with grains of rice on its skin. `shake(amount, t)` makes the skin bounce
 * (the middle moves most, the rim not at all), and `rice(lift)` throws the grains up by `lift` metres.
 */
export function drum(r: number, h: number, grains: number, seed: number) {
  shellMap ??= shellTexture();
  skinMap ??= skinTexture();
  const group = new THREE.Group();
  const legH = 0.12;
  const wood = std("#5a3a22", { roughness: 0.7 });
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2 + 0.5;
    rod(
      [Math.cos(a) * r * 0.75, 0, Math.sin(a) * r * 0.75],
      [Math.cos(a) * r * 0.6, legH + 0.04, Math.sin(a) * r * 0.6],
      0.018,
      wood,
      group,
      6,
    );
  }
  // a barrel that bulges a little in the middle
  const profile: THREE.Vector2[] = [];
  for (let i = 0; i <= 12; i++) {
    const k = i / 12;
    profile.push(
      new THREE.Vector2(
        r * (0.96 + 0.06 * Math.sin(k * Math.PI)),
        legH + k * h,
      ),
    );
  }
  const shell = mesh(
    new THREE.LatheGeometry(profile, 40),
    new THREE.MeshPhysicalMaterial({
      map: shellMap,
      roughness: 0.35,
      clearcoat: 0.7,
      clearcoatRoughness: 0.25,
    }),
    group,
  );
  // a band of studs round the top, holding the skin on
  const stud = std("#3a2412", { roughness: 0.5 });
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2;
    mesh(
      ball(0.008, 6, 4),
      stud,
      group,
      Math.cos(a) * r * 0.97,
      legH + h - 0.02,
      Math.sin(a) * r * 0.97,
    );
  }
  const top = legH + h;
  // more rings of vertices than a plain circle has, so the skin can bounce in a smooth dome
  const dome = new THREE.RingGeometry(0.001, r * 0.97, 48, 10);
  dome.rotateX(-Math.PI / 2);
  const skin = mesh(
    dome,
    std("#ffffff", { map: skinMap, roughness: 0.75 }),
    group,
    0,
    top,
    0,
  );
  const rest = Float32Array.from(
    dome.attributes.position.array as Float32Array,
  );
  const radius = Float32Array.from({ length: rest.length / 3 }, (_, i) =>
    Math.hypot(rest[i * 3], rest[i * 3 + 2]),
  );

  // grains of rice scattered over the skin
  const rand = rng(seed);
  const spots = Array.from({ length: grains }, () => {
    const a = rand() * Math.PI * 2;
    const d = Math.sqrt(rand()) * r * 0.75;
    return {
      x: Math.cos(a) * d,
      z: Math.sin(a) * d,
      yaw: rand() * 6.3,
      k: 0.6 + rand() * 0.6,
      spin: rand(),
    };
  });
  const rice = new THREE.InstancedMesh(
    ball(1, 8, 6),
    std("#fbf6ea", { roughness: 0.5 }),
    grains,
  );
  rice.userData.noShadow = true;
  group.add(rice);
  const m = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const e = new THREE.Euler();
  const sc = new THREE.Vector3(0.0075, 0.0035, 0.0035);
  const p = new THREE.Vector3();

  /** How far the middle of the skin is up or down this frame. */
  let middle = 0;
  return {
    group,
    shell,
    skin,
    top,
    shake(amount: number, t: number, hz = 9) {
      middle = amount * Math.sin(t * hz * Math.PI * 2);
      const pos = dome.attributes.position;
      for (let i = 0; i < radius.length; i++)
        pos.setY(
          i,
          middle * Math.cos((radius[i] / (r * 0.97)) * Math.PI * 0.5),
        );
      pos.needsUpdate = true;
      dome.computeVertexNormals();
    },
    rice(lift: number) {
      for (const [i, s] of spots.entries()) {
        const d = Math.hypot(s.x, s.z) / r;
        const up = lift * s.k * Math.cos(d * Math.PI * 0.5);
        e.set(up * s.spin * 30, s.yaw + up * 20, 0);
        q.setFromEuler(e);
        p.set(s.x, top + 0.003 + Math.max(0, up), s.z);
        rice.setMatrixAt(i, m.compose(p, q, sc));
      }
      rice.instanceMatrix.needsUpdate = true;
    },
  };
}

/** A drumstick: a wooden handle and a padded head, pivoting at the handle's end so it can swing down and hit. */
export function stick(len: number, head = 0.03) {
  const pivot = new THREE.Group();
  const wood = std("#c79a62", { roughness: 0.55 });
  const handle = mesh(
    new THREE.CylinderGeometry(0.008, 0.01, len, 8),
    wood,
    pivot,
    len / 2,
    0,
    0,
  );
  handle.rotation.z = Math.PI / 2;
  mesh(
    ball(head, 16, 12),
    std("#f2efe8", { roughness: 0.9 }),
    pivot,
    len,
    0,
    0,
  );
  return pivot;
}

/** The teacher's desk: a top, four legs and a drawer. */
export function desk(w: number, d: number, h: number) {
  const group = new THREE.Group();
  const wood = std("#ffffff", { map: teakTexture([2, 1]), roughness: 0.55 });
  mesh(box(w, 0.04, d, 0.01), wood, group, 0, h - 0.02, 0);
  const leg = std("#6b4224", { roughness: 0.6 });
  for (const sx of [-1, 1])
    for (const sz of [-1, 1])
      mesh(
        box(0.05, h - 0.04, 0.05, 0.01),
        leg,
        group,
        sx * (w / 2 - 0.05),
        (h - 0.04) / 2,
        sz * (d / 2 - 0.05),
      );
  mesh(box(w * 0.5, 0.12, d * 0.9, 0.01), wood, group, -w * 0.15, h - 0.1, 0);
  mesh(
    ball(0.012, 10, 8),
    std("#c9a44a", { metalness: 0.6, roughness: 0.3 }),
    group,
    -w * 0.15,
    h - 0.1,
    d * 0.46,
  );
  return group;
}

/** A plain stool. */
export function stool(h: number, r = 0.16) {
  const group = new THREE.Group();
  const wood = std("#9a6a3c", { roughness: 0.6 });
  mesh(
    new THREE.CylinderGeometry(r, r, 0.035, 24),
    wood,
    group,
    0,
    h - 0.018,
    0,
  );
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2 + 0.3;
    rod(
      [Math.cos(a) * r * 0.9, 0, Math.sin(a) * r * 0.9],
      [Math.cos(a) * r * 0.6, h - 0.03, Math.sin(a) * r * 0.6],
      0.015,
      wood,
      group,
      6,
    );
  }
  return group;
}

/** A tuning fork, handle up, with its two prongs hanging down. Each prong pivots at the bend so it can shake. */
export function tuningFork(len = 0.16) {
  const group = new THREE.Group();
  const steel = std("#d6dbe2", { metalness: 0.9, roughness: 0.22 });
  mesh(
    new THREE.CylinderGeometry(0.006, 0.006, len * 0.6, 10),
    steel,
    group,
    0,
    len * 0.3 + 0.012,
    0,
  );
  const bend = mesh(
    new THREE.TorusGeometry(0.014, 0.005, 8, 16, Math.PI),
    steel,
    group,
  );
  bend.rotation.z = Math.PI;
  const prongs: THREE.Group[] = [];
  for (const s of [-1, 1]) {
    const pivot = new THREE.Group();
    pivot.position.set(s * 0.014, 0, 0);
    group.add(pivot);
    mesh(
      new THREE.BoxGeometry(0.008, len, 0.008),
      steel,
      pivot,
      0,
      -len / 2,
      0,
    );
    prongs.push(pivot);
  }
  return { group, prongs, tip: -len };
}

/** A paper cup lying on its side, its open mouth towards +x, with a string tied through its bottom. */
export function paperCup() {
  const group = new THREE.Group();
  const geo = new THREE.CylinderGeometry(0.05, 0.036, 0.1, 28, 1, true);
  geo.rotateZ(-Math.PI / 2);
  const paper = new THREE.MeshStandardMaterial({
    color: "#f4f1ea",
    roughness: 0.8,
    side: THREE.DoubleSide,
  });
  mesh(geo, paper, group);
  const bottom = mesh(
    new THREE.CircleGeometry(0.036, 28),
    paper,
    group,
    -0.05,
    0,
    0,
  );
  bottom.rotation.y = -Math.PI / 2;
  // a red stripe round the rim
  const rim = mesh(
    new THREE.TorusGeometry(0.05, 0.003, 6, 32),
    std("#d6453a"),
    group,
    0.048,
    0,
    0,
  );
  rim.rotation.y = Math.PI / 2;
  return { group, bottom };
}

/** The ranat: a boat-shaped wooden body and a row of bars hung over it, long and low on the left to short and high. */
export function ranat(bars: number) {
  const group = new THREE.Group();
  const teak = std("#ffffff", { map: teakTexture([3, 1]), roughness: 0.45 });
  const dark = std("#5a3218", { roughness: 0.5 });
  // the body: a boat seen side on, curving up at both ends, extruded front to back
  const len = 1.5;
  const side = new THREE.Shape();
  side.moveTo(-len / 2 - 0.12, 0.36);
  side.quadraticCurveTo(-len / 2, 0.1, -len / 2 + 0.25, 0.08);
  side.lineTo(len / 2 - 0.25, 0.08);
  side.quadraticCurveTo(len / 2, 0.1, len / 2 + 0.12, 0.36);
  side.lineTo(len / 2 + 0.06, 0.36);
  side.quadraticCurveTo(len / 2 - 0.05, 0.2, len / 2 - 0.3, 0.2);
  side.lineTo(-len / 2 + 0.3, 0.2);
  side.quadraticCurveTo(-len / 2 + 0.05, 0.2, -len / 2 - 0.06, 0.36);
  side.closePath();
  for (const z of [-0.16, 0.16]) {
    const g = new THREE.ExtrudeGeometry(side, {
      depth: 0.03,
      bevelEnabled: true,
      bevelSize: 0.008,
      bevelThickness: 0.008,
      bevelSegments: 2,
      curveSegments: 16,
    });
    g.translate(0, 0, z - 0.015);
    mesh(g, teak, group);
  }
  mesh(box(len - 0.4, 0.03, 0.34, 0.01), teak, group, 0, 0.09, 0);
  // a pedestal foot
  mesh(box(0.5, 0.09, 0.24, 0.02), dark, group, 0, 0.045, 0);
  // two cords along the top, and the bars hanging on them
  const cord = std("#3a2a1e", { roughness: 0.8 });
  for (const z of [-0.09, 0.09])
    rod(
      [-len / 2 + 0.02, 0.33, z],
      [len / 2 - 0.02, 0.33, z],
      0.004,
      cord,
      group,
      5,
    );
  const barMat = new THREE.MeshPhysicalMaterial({
    color: "#b8742e",
    roughness: 0.35,
    clearcoat: 0.5,
  });
  const items: THREE.Mesh[] = [];
  const gap = (len - 0.2) / bars;
  for (let i = 0; i < bars; i++) {
    const depth = 0.3 - (i / (bars - 1)) * 0.14;
    const b = mesh(
      box(gap * 0.82, 0.022, depth, 0.008),
      barMat,
      group,
      -len / 2 + 0.1 + gap * (i + 0.5),
      0.345,
      0,
    );
    items.push(b);
  }
  return { group, bars: items, gap };
}

/** A glass bottle holding water `fill` of the way up (0..1). */
export function bottle(fill: number, tint: THREE.ColorRepresentation) {
  const group = new THREE.Group();
  const h = 0.26;
  const pts = [
    [0.0, 0],
    [0.045, 0],
    [0.05, 0.01],
    [0.05, 0.15],
    [0.03, 0.2],
    [0.016, 0.22],
    [0.016, h],
  ].map(([x, y]) => new THREE.Vector2(x, y));
  const glass = new THREE.MeshPhysicalMaterial({
    color: "#e9f6f2",
    roughness: 0.06,
    transmission: 0.9,
    thickness: 0.01,
    ior: 1.45,
    transparent: true,
    opacity: 0.55,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const shell = mesh(new THREE.LatheGeometry(pts, 32), glass, group);
  shell.renderOrder = 2;
  const wh = 0.15 * fill;
  const water = mesh(
    new THREE.CylinderGeometry(0.046, 0.042, wh, 28),
    new THREE.MeshStandardMaterial({
      color: tint,
      roughness: 0.1,
      transparent: true,
      opacity: 0.8,
    }),
    group,
    0,
    0.006 + wh / 2,
    0,
  );
  water.renderOrder = 1;
  return { group, shell, top: h };
}

/** A spoon, bowl down, pivoting at the end of its handle. */
export function spoon() {
  const pivot = new THREE.Group();
  const steel = std("#d6dbe2", { metalness: 0.9, roughness: 0.25 });
  const h = mesh(
    new THREE.BoxGeometry(0.13, 0.004, 0.012),
    steel,
    pivot,
    0.065,
    0,
    0,
  );
  h.rotation.y = 0;
  const bowl = mesh(ball(0.02, 12, 8), steel, pivot, 0.145, 0, 0);
  bowl.scale.set(1.3, 0.35, 0.9);
  return pivot;
}

/** A low table. */
export function table(w: number, d: number, h: number) {
  const group = new THREE.Group();
  const top = std("#e6d2b0", { roughness: 0.5 });
  const leg = std("#8a5a32", { roughness: 0.6 });
  mesh(box(w, 0.035, d, 0.012), top, group, 0, h - 0.018, 0);
  for (const sx of [-1, 1])
    for (const sz of [-1, 1])
      mesh(
        new THREE.CylinderGeometry(0.02, 0.016, h - 0.035, 8),
        leg,
        group,
        sx * (w / 2 - 0.06),
        (h - 0.035) / 2,
        sz * (d / 2 - 0.06),
      );
  return group;
}

/**
 * The playground's one-string box: a long teak box, a steel string along its top from a fixed nut at the left to a
 * peg at the right, and a bridge that slides along it to set how much of the string is free to shake.
 */
export function monochord(len: number) {
  const group = new THREE.Group();
  const teak = std("#ffffff", { map: teakTexture([3, 1]), roughness: 0.45 });
  mesh(box(len + 0.16, 0.09, 0.2, 0.02), teak, group, 0, 0.045, 0);
  const hole = mesh(
    new THREE.CircleGeometry(0.035, 24),
    std("#2a170a", { roughness: 1 }),
    group,
    0.06,
    0.0905,
    0,
  );
  hole.rotation.x = -Math.PI / 2;
  const ivory = std("#f3ead6", { roughness: 0.4 });
  // the nut at the left end, and a peg at the right
  mesh(box(0.016, 0.03, 0.12, 0.004), ivory, group, -len / 2, 0.105, 0);
  mesh(
    new THREE.CylinderGeometry(0.012, 0.012, 0.09, 10),
    std("#3a2412"),
    group,
    len / 2 + 0.05,
    0.135,
    0,
  );
  const bridge = new THREE.Group();
  group.add(bridge);
  mesh(box(0.02, 0.05, 0.12, 0.004), ivory, bridge, 0, 0.115, 0);
  return { group, bridge, y: 0.138 };
}

/** A tiny screen on a stand, dark, with a glowing line that draws the sound's wave. */
export function scope(w: number, h: number) {
  const group = new THREE.Group();
  const body = std("#3b3f4a", { roughness: 0.45 });
  mesh(box(w + 0.06, h + 0.06, 0.08, 0.02), body, group, 0, 0, 0);
  const glass = mesh(
    new THREE.PlaneGeometry(w, h),
    new THREE.MeshBasicMaterial({ color: "#0e1f1a", toneMapped: false }),
    group,
    0,
    0,
    0.041,
  );
  glass.userData.noShadow = true;
  // a faint grid
  const grid = new THREE.MeshBasicMaterial({
    color: "#1f4a3a",
    toneMapped: false,
  });
  for (let i = 1; i < 6; i++)
    mesh(
      new THREE.PlaneGeometry(0.002, h),
      grid,
      group,
      -w / 2 + (w / 6) * i,
      0,
      0.0415,
    );
  mesh(new THREE.PlaneGeometry(w, 0.002), grid, group, 0, 0, 0.0415);
  // the trace: a strip whose points are moved every frame
  const n = 160;
  const geo = new THREE.PlaneGeometry(w * 0.94, 0.008, n - 1, 1);
  const trace = mesh(
    geo,
    new THREE.MeshBasicMaterial({ color: "#7dffb0", toneMapped: false }),
    group,
    0,
    0,
    0.043,
  );
  trace.userData.noShadow = true;
  const xs = Float32Array.from(
    { length: n },
    (_, i) => (i / (n - 1) - 0.5) * w * 0.94,
  );
  return {
    group,
    /** Draws y = f(u) across the screen, u from 0 to 1, y from -1 to 1. */
    draw(f: (u: number) => number) {
      const p = geo.attributes.position;
      for (let i = 0; i < n; i++) {
        const y = f(i / (n - 1)) * h * 0.42;
        p.setXYZ(i, xs[i], y + 0.004, 0);
        p.setXYZ(i + n, xs[i], y - 0.004, 0);
      }
      p.needsUpdate = true;
    },
  };
}

/**
 * A big classroom model of the ear, cut open: the outer ear on the left, the ear canal going in, the eardrum across
 * its end, the three tiny bones, and the snail-shaped inner ear with its nerve. Built about 0.9 m across.
 */
export function earModel() {
  const group = new THREE.Group();
  const skin = std("#f0b9a0", { roughness: 0.55 });
  const bone = std("#f6efdc", { roughness: 0.45 });
  const coch = std("#c98ad6", { roughness: 0.4 });
  const nerve = std("#f2cf4a", { roughness: 0.5 });
  // the cut face: a rounded slab of "head" behind everything
  const slab = mesh(
    box(0.9, 0.62, 0.08, 0.06),
    std("#f3d2bf", { roughness: 0.8 }),
    group,
    0.05,
    0,
    -0.08,
  );
  slab.userData.slab = true;
  // the outer ear: a curled rim round a bowl, opening to the left and the front
  const rim = mesh(
    new THREE.TorusGeometry(0.17, 0.035, 12, 40, Math.PI * 1.55),
    skin,
    group,
    -0.3,
    0.02,
    0.02,
  );
  rim.rotation.set(0, -0.5, Math.PI * 0.5);
  const bowl = mesh(
    new THREE.SphereGeometry(0.12, 24, 16, 0, Math.PI),
    skin,
    group,
    -0.28,
    0,
    0.0,
  );
  bowl.rotation.y = -Math.PI / 2 - 0.4;
  bowl.scale.set(1, 1.25, 0.6);
  const lobe = mesh(ball(0.06, 16, 12), skin, group, -0.33, -0.19, 0.02);
  lobe.scale.set(0.8, 1, 0.6);
  // the ear canal: a tube running in, slightly up
  const canalPath = curve([
    v(-0.2, 0, 0.02),
    v(-0.08, 0.02, 0.02),
    v(0.04, 0.03, 0.02),
  ]);
  const canal = mesh(
    taperTube(canalPath, 16, 0.045, 0.038, 16),
    new THREE.MeshStandardMaterial({
      color: "#e9a593",
      roughness: 0.6,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.55,
      depthWrite: false,
    }),
    group,
  );
  canal.renderOrder = 2;
  // the eardrum: a thin pink skin across the end of the canal
  const drum = mesh(
    new THREE.CircleGeometry(0.04, 28),
    new THREE.MeshPhysicalMaterial({
      color: "#ff9aa6",
      roughness: 0.4,
      side: THREE.DoubleSide,
      sheen: 1,
    }),
    group,
    0.045,
    0.03,
    0.02,
  );
  drum.rotation.y = Math.PI / 2;
  // the three tiny bones: hammer, anvil and stirrup, each a small knobbly shape
  const bones: THREE.Group[] = [];
  const spots: [number, number, number, number][] = [
    [0.075, 0.05, 0.02, 0.4],
    [0.11, 0.065, 0.02, -0.5],
    [0.145, 0.045, 0.02, 0.2],
  ];
  for (const [x, y, z, tilt] of spots) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.rotation.z = tilt;
    group.add(g);
    mesh(new THREE.CapsuleGeometry(0.009, 0.035, 4, 8), bone, g);
    mesh(ball(0.014, 10, 8), bone, g, 0, 0.022, 0);
    bones.push(g);
  }
  // the inner ear: a snail-shell spiral, and the nerve leading off to the brain
  const spiral: THREE.Vector3[] = [];
  for (let i = 0; i <= 60; i++) {
    const k = i / 60;
    const a = k * Math.PI * 5;
    const rr = 0.07 * (1 - k * 0.8);
    spiral.push(
      v(0.24 + Math.cos(a) * rr, 0.0 + Math.sin(a) * rr, 0.02 + k * 0.03),
    );
  }
  const cochlea = mesh(
    taperTube(curve(spiral), 120, 0.022, 0.008, 10),
    coch,
    group,
  );
  const loops: THREE.Mesh[] = [];
  for (const [x, y, rot] of [
    [0.19, 0.12, 0.2],
    [0.24, 0.14, -0.3],
    [0.29, 0.11, 0.6],
  ] as const) {
    const l = mesh(
      new THREE.TorusGeometry(0.035, 0.008, 8, 24),
      coch,
      group,
      x,
      y,
      0.03,
    );
    l.rotation.set(0.3, rot, rot);
    loops.push(l);
  }
  const nerveC = curve([
    v(0.28, -0.02, 0.03),
    v(0.34, -0.04, 0.03),
    v(0.42, -0.02, 0.03),
    v(0.47, 0.05, 0.03),
  ]);
  const nerveMesh = mesh(taperTube(nerveC, 20, 0.014, 0.01, 8), nerve, group);
  return { group, drum, bones, cochlea, nerve: nerveMesh, nerveC, canalPath };
}

/** A tall loudspeaker on its back feet, its cone facing -x. */
export function loudspeaker() {
  const group = new THREE.Group();
  const cabinet = std("#2e2f38", { roughness: 0.5 });
  mesh(box(0.42, 0.9, 0.4, 0.03), cabinet, group, 0, 0.47, 0);
  const front = mesh(
    new THREE.PlaneGeometry(0.36, 0.84),
    std("#ffffff", { map: grilleTexture(), roughness: 0.95 }),
    group,
    -0.211,
    0.47,
    0,
  );
  front.rotation.y = -Math.PI / 2;
  const pts = [
    [0.02, 0.0],
    [0.04, -0.005],
    [0.15, -0.05],
    [0.16, -0.052],
  ].map(([x, y]) => new THREE.Vector2(x, y));
  const coneMat = std("#151519", { roughness: 0.7, side: THREE.DoubleSide });
  const cones: THREE.Group[] = [];
  for (const [y, s] of [
    [0.32, 1],
    [0.7, 0.55],
  ] as const) {
    const g = new THREE.Group();
    g.position.set(-0.215, y, 0);
    g.rotation.z = -Math.PI / 2;
    g.scale.setScalar(s);
    group.add(g);
    mesh(new THREE.LatheGeometry(pts, 32), coneMat, g);
    mesh(
      ball(0.03, 12, 8),
      std("#5b5d66", { metalness: 0.5, roughness: 0.3 }),
      g,
      0,
      -0.01,
      0,
    ).scale.y = 0.5;
    const ring = mesh(
      new THREE.TorusGeometry(0.16, 0.01, 8, 36),
      std("#55575f", { metalness: 0.4, roughness: 0.4 }),
      g,
      0,
      -0.052,
      0,
    );
    ring.rotation.x = Math.PI / 2;
    cones.push(g);
  }
  return { group, cones };
}
