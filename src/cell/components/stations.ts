// The benches in the lab, built once when the stage starts, one for each part of the lesson. Each reads the shared
// state in world.ts every frame and moves its own pieces: the microscope and what it shows, the dish of pond water
// and its single cells, the animal cell model on its stand, the plant cell, the cells shaped for their jobs, and the
// row from one cell to a whole plant.
import * as THREE from "three";
import { mergeVertices } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import type { CellPart } from "@/cell/lib/content";
import {
  ANIMAL,
  ANIMAL_SCALE,
  BENCH_Y,
  DISH,
  DISH_R,
  LEVELS,
  PLANT,
  PLANT_D,
  PLANT_H,
  PLANT_W,
  SCOPE,
  SHAPES,
  type V3,
} from "@/cell/lib/lab";
import type { LabelId } from "@/cell/lib/keys";
import { play } from "@/cell/lib/timeline";
import * as sound from "@/cell/lib/audio";
import { meebaPart } from "./meeba";
import {
  anchor,
  arrow,
  at,
  ball,
  box,
  discGeometry,
  glow,
  mesh,
  path,
  pointAlong,
  std,
  tube,
  vec,
  type Frame,
  type Part,
} from "./parts";
import { roomPart } from "./room";
import { onionTexture } from "./textures";
import {
  clamp01,
  ease,
  live,
  picks,
  rng,
  seen,
  smooth,
  stepClock,
  wobble,
} from "./world";

const tmp = {
  a: new THREE.Vector3(),
  b: new THREE.Vector3(),
};

/** Marks a thing and everything on it as something a tap can land on. */
function pickable(o: THREE.Object3D, id: string) {
  o.traverse((m) => m instanceof THREE.Mesh && picks.set(m, id));
}

/** A welded round blob that can be reshaped every frame and still shade smoothly: the amoebas. */
function blobGeometry(r: number, detail = 3) {
  return mergeVertices(
    new THREE.IcosahedronGeometry(r, detail)
      .deleteAttribute("normal")
      .deleteAttribute("uv"),
  );
}

/* ------------------------------------------------------------------ the playground */

/** Which labels name each part on the animal cell and on the plant cell. */
const PART_LABELS: Record<CellPart, { a?: LabelId; p: LabelId }> = {
  membrane: { a: "aMembrane", p: "pMembrane" },
  cytoplasm: { a: "aCyto", p: "pCyto" },
  nucleus: { a: "aNucleus", p: "pNucleus" },
  mito: { a: "aMito", p: "pMito" },
  vacuole: { a: "aVacuole", p: "pVacuole" },
  wall: { p: "pWall" },
  chloro: { p: "pChloro" },
};
const PART_LABEL_IDS = Object.values(PART_LABELS).flatMap((l) =>
  l.a ? [l.a, l.p] : [l.p],
);

/** How brightly `part` is lit in the playground this frame, 0 to 1, pulsing once it has been shown. */
function lit(part: CellPart, t: number) {
  const k = live.key.probe;
  if (k < 0.01 || play.part !== part || !play.shown) return 0;
  return k * (0.6 + 0.4 * Math.sin(t * 5));
}

/** In the playground, only the picked part is named, and only once it has been shown. */
function gatePartLabels() {
  const probing = live.key.probe > 0.5;
  const l = play.part && play.shown ? PART_LABELS[play.part] : null;
  for (const id of PART_LABEL_IDS)
    seen[id] = !probing ? 1 : l && (l.a === id || l.p === id) ? 1 : 0;
}

const HILITE = new THREE.Color("#ffc94a");
const BLACK = new THREE.Color(0, 0, 0);

/* ------------------------------------------------------------------ the microscope */

function scopePart(): Part {
  const group = new THREE.Group();
  group.position.set(...SCOPE);
  const body = std("#f3f4f6", { roughness: 0.35, metalness: 0.1 });
  const dark = std("#2b3340", { roughness: 0.4, metalness: 0.3 });
  const chrome = std("#d6dbe2", { roughness: 0.2, metalness: 0.9 });

  // base, arm, and the stage with its clips
  mesh(box(0.34, 0.05, 0.44, 0.02), body, group, 0, 0.025, 0);
  const arm = path([
    vec(0, 0.05, -0.15),
    vec(0, 0.22, -0.17),
    vec(0, 0.4, -0.12),
    vec(0, 0.52, -0.04),
  ]);
  tube(arm, 0.045, body, group, 24, 12);
  mesh(box(0.28, 0.025, 0.26, 0.01), dark, group, 0, 0.24, 0.03);
  for (const s of [-1, 1])
    mesh(box(0.012, 0.006, 0.09), chrome, group, s * 0.07, 0.256, 0.06);
  // the slide, with a stained speck of onion skin
  const glass = new THREE.MeshPhysicalMaterial({
    color: "#eaf6ff",
    roughness: 0.05,
    transparent: true,
    opacity: 0.55,
  });
  mesh(box(0.2, 0.004, 0.065, 0.002), glass, group, 0, 0.255, 0.04);
  mesh(
    new THREE.CylinderGeometry(0.018, 0.018, 0.002, 16),
    std("#d8a74a", { roughness: 0.6 }),
    group,
    0,
    0.258,
    0.04,
  );
  // the lamp under the stage
  const lampMat = std("#fff6d6", {
    emissive: "#fff1b8",
    emissiveIntensity: 0,
  });
  mesh(
    new THREE.CylinderGeometry(0.035, 0.04, 0.03, 18),
    lampMat,
    group,
    0,
    0.065,
    0.04,
  );
  const beam = glow("#fff4c2", 0.25);
  beam.position.set(0, 0.2, 0.04);
  group.add(beam);
  // focus knobs either side of the arm
  for (const s of [-1, 1]) {
    const k = mesh(
      new THREE.CylinderGeometry(0.05, 0.05, 0.03, 20),
      dark,
      group,
      s * 0.06,
      0.3,
      -0.15,
    );
    k.rotation.z = Math.PI / 2;
  }

  // the head: the turret of objective lenses, the body tube and the eyepiece leaning towards the reader
  const turret = new THREE.Group();
  turret.position.set(0, 0.42, 0.03);
  group.add(turret);
  mesh(new THREE.CylinderGeometry(0.07, 0.075, 0.035, 24), chrome, turret);
  ["#d8333f", "#f2c14e", "#2f80d0"].forEach((c, i) => {
    const a = (i / 3) * Math.PI * 2;
    const o = new THREE.Group();
    o.position.set(Math.sin(a) * 0.04, -0.02, Math.cos(a) * 0.04);
    o.rotation.set(Math.cos(a) * 0.25, 0, -Math.sin(a) * 0.25);
    turret.add(o);
    const h = 0.07 + i * 0.02;
    mesh(
      new THREE.CylinderGeometry(0.018, 0.012, h, 14),
      chrome,
      o,
      0,
      -h / 2,
      0,
    );
    mesh(
      new THREE.CylinderGeometry(0.0185, 0.0185, 0.008, 14),
      std(c),
      o,
      0,
      -h * 0.3,
      0,
    );
  });
  mesh(
    new THREE.CylinderGeometry(0.04, 0.045, 0.1, 18),
    body,
    group,
    0,
    0.49,
    0.03,
  );
  const eyeTube = new THREE.Group();
  eyeTube.position.set(0, 0.54, 0.03);
  eyeTube.rotation.x = 0.7;
  group.add(eyeTube);
  mesh(
    new THREE.CylinderGeometry(0.028, 0.032, 0.18, 16),
    body,
    eyeTube,
    0,
    0.09,
    0,
  );
  mesh(
    new THREE.CylinderGeometry(0.03, 0.03, 0.05, 16),
    dark,
    eyeTube,
    0,
    0.2,
    0,
  );
  pickable(group, "scope");

  // what the eyepiece shows: onion skin cells in a round bright view, floating beside the microscope
  const view = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: onionTexture(),
      transparent: true,
      depthWrite: false,
    }),
  );
  view.position.set(0.62, 0.66, -0.25);
  view.userData.noShadow = true;
  group.add(view);

  const eyeTop = new THREE.Vector3();
  let lamp = 0;
  return {
    group,
    update: ({ dt }) => {
      const k = live.key.lens;
      lamp = ease(lamp, k > 0.5 ? 1 : 0, 4, dt);
      lampMat.emissiveIntensity = lamp * 2.2;
      beam.material.opacity = lamp * 0.8;
      const pop = smooth(clamp01(k * 1.4 - 0.4));
      view.scale.setScalar(Math.max(0.001, 0.5 * pop));
      view.visible = pop > 0.01;
      turret.rotation.y = wobble("scope") * 0.6;
      eyeTube.localToWorld(eyeTop.set(0, 0.23, 0));
      at("eyepiece", eyeTop, [0, 0.03, 0]);
      at(
        "objective",
        group.localToWorld(tmp.a.set(0.04, 0.33, 0.07)),
        [0, 0, 0],
      );
      at("slide", group.localToWorld(tmp.a.set(0.1, 0.26, 0.04)), [0, 0, 0]);
    },
  };
}

/* ------------------------------------------------------------------ pond water */

function dishPart(): Part {
  const group = new THREE.Group();
  group.position.set(...DISH);
  const glass = new THREE.MeshPhysicalMaterial({
    color: "#eef8ff",
    roughness: 0.05,
    transparent: true,
    opacity: 0.3,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  mesh(
    new THREE.CylinderGeometry(DISH_R, DISH_R, 0.07, 48, 1, true),
    glass,
    group,
    0,
    0.035,
    0,
  );
  mesh(
    new THREE.CylinderGeometry(DISH_R, DISH_R, 0.006, 48),
    glass,
    group,
    0,
    0.003,
    0,
  );
  const water = mesh(
    new THREE.CylinderGeometry(DISH_R - 0.01, DISH_R - 0.01, 0.04, 48),
    std("#b9e6dc", {
      roughness: 0.15,
      transparent: true,
      opacity: 0.55,
      depthWrite: false,
    }),
    group,
    0,
    0.024,
    0,
  );
  water.renderOrder = 1;

  // two amoebas, crawling and changing shape, and three paramecia, slipper-shaped and fringed with tiny hairs
  const amoebaMat = std("#9fbfd6", {
    roughness: 0.3,
    transparent: true,
    opacity: 0.95,
  });
  const coreMat = std("#6e8fb0", { roughness: 0.4 });
  const amoebas = [0, 1].map((i) => {
    const geo = blobGeometry(0.1, 3);
    const rest = Float32Array.from(geo.attributes.position.array);
    const g = new THREE.Group();
    group.add(g);
    mesh(geo, amoebaMat, g).scale.y = 0.35;
    mesh(ball(0.028, 12, 10), coreMat, g, 0.01, 0.012, -0.01);
    return { g, geo, rest, phase: i * 2.4 };
  });
  const paraMat = std("#f1d7a6", {
    roughness: 0.4,
    transparent: true,
    opacity: 0.92,
  });
  const hairMat = new THREE.MeshBasicMaterial({
    color: "#fff6dd",
    transparent: true,
    opacity: 0.45,
    depthWrite: false,
  });
  const slipper = new THREE.CapsuleGeometry(0.03, 0.12, 6, 14);
  const fringe = new THREE.CapsuleGeometry(0.038, 0.12, 6, 14);
  const paras = [0, 1, 2].map((i) => {
    const g = new THREE.Group();
    group.add(g);
    const b = mesh(slipper, paraMat, g);
    b.rotation.z = Math.PI / 2;
    b.scale.set(1, 1, 0.75);
    const hair = mesh(fringe, hairMat, g);
    hair.rotation.z = Math.PI / 2;
    hair.scale.set(1, 1, 0.75);
    mesh(ball(0.014, 10, 8), coreMat, g, 0, 0.01, 0);
    g.position.y = 0.03;
    g.scale.setScalar(1.3);
    return { g, hair, phase: i * 2.1 };
  });
  pickable(group, "pond");

  return {
    group,
    update: ({ t, still }) => {
      const s = t * (0.25 + live.key.swim * 0.75) * (still || 0.15);
      amoebas.forEach((a, i) => {
        const r = 0.22 + i * 0.12;
        const u = s * 0.12 + a.phase;
        a.g.position.set(Math.cos(u) * r, 0.03, Math.sin(u) * r * 0.8);
        const pos = a.geo.attributes.position as THREE.BufferAttribute;
        for (let j = 0; j < pos.count; j++) {
          const x = a.rest[j * 3];
          const y = a.rest[j * 3 + 1];
          const z = a.rest[j * 3 + 2];
          const ang = Math.atan2(z, x);
          // a few pseudopods that slowly reach out and pull back
          const f =
            1 +
            0.35 * Math.max(0, Math.sin(ang * 3 + s * 0.9 + a.phase)) ** 2 +
            0.08 * Math.sin(ang * 7 - s * 1.3);
          pos.setXYZ(j, x * f, y, z * f);
        }
        pos.needsUpdate = true;
        a.geo.computeVertexNormals();
      });
      paras.forEach((p, i) => {
        const u = s * (0.5 + i * 0.12) + p.phase;
        const r = 0.36 - i * 0.07;
        const dx = -Math.sin(u) * r;
        const dz = Math.cos(u * 1.3) * r * 0.75 * 1.3;
        p.g.position.set(Math.cos(u) * r, 0.03, Math.sin(u * 1.3) * r * 0.75);
        p.g.rotation.y = -Math.atan2(dz, dx);
        p.hair.scale.y = 1 + Math.sin(t * 30 + i) * 0.08 * still;
      });
      at("amoeba", amoebas[0].g.getWorldPosition(tmp.a), [0, 0.05, 0]);
      at("paramecium", paras[0].g.getWorldPosition(tmp.b), [0, 0.05, 0]);
    },
  };
}

/* ------------------------------------------------------------------ the animal cell model */

/** Where each named part sits on the model, in its own units, as x and z from a top view. */
const MODEL_SPOTS = {
  nucleus: [0, -0.09],
  mito: [-0.57, 0.42],
  vacuole: [-0.24, 0.5],
  cyto: [0.3, 0.62],
} as const;
type Spot = keyof typeof MODEL_SPOTS;

function animalPart(model: THREE.Object3D): Part {
  const group = new THREE.Group();
  group.position.set(...ANIMAL);
  // a round white stand
  mesh(
    new THREE.CylinderGeometry(0.62, 0.7, 0.16, 48),
    std("#ffffff", { roughness: 0.45 }),
    group,
    0,
    -0.08,
    0,
  );
  const turn = new THREE.Group();
  group.add(turn);
  const cell = model;
  cell.scale.setScalar(ANIMAL_SCALE);
  turn.add(cell);
  let shape: THREE.Mesh | undefined;
  cell.traverse((o) => {
    if (!(o instanceof THREE.Mesh)) return;
    shape ??= o;
    (o.material as THREE.MeshStandardMaterial).envMapIntensity = 0.8;
  });
  pickable(cell, "animal");
  group.updateMatrixWorld(true);

  // find the visible surface at each spot, looking down at it the way the reader does
  const ray = new THREE.Raycaster();
  const toward = new THREE.Vector3(0, -Math.sin(0.7), -Math.cos(0.7));
  const surface = (x: number, z: number) => {
    const target = cell.localToWorld(new THREE.Vector3(x, 0.9, z));
    ray.set(target.clone().addScaledVector(toward, -6), toward);
    const hit = ray.intersectObject(cell, true)[0];
    return hit
      ? cell.worldToLocal(hit.point.clone())
      : new THREE.Vector3(x, 0.9, z);
  };
  const spots = Object.fromEntries(
    (Object.keys(MODEL_SPOTS) as Spot[]).map((k) => {
      const [x, z] = MODEL_SPOTS[k];
      return [k, surface(x, z)];
    }),
  ) as Record<Spot, THREE.Vector3>;
  // the membrane: the outside of the cell, found from the reader's right, the side clear of the text
  const side = cell.localToWorld(new THREE.Vector3(0, 0.75, 0.3));
  ray.set(side.clone().add(tmp.a.set(6, 0, 0)), tmp.b.set(-1, 0, 0));
  const rimHit = ray.intersectObject(cell, true)[0];
  const rim = rimHit
    ? cell.worldToLocal(rimHit.point.clone())
    : new THREE.Vector3(0.9, 0.75, 0.3);

  // the playground's highlights: a glow on each part, and an outline round the whole cell for its membrane
  const glows = (
    [
      ["nucleus", spots.nucleus, 1.05],
      ["mito", spots.mito, 0.8],
      ["vacuole", spots.vacuole, 0.65],
      ["cytoplasm", spots.cyto, 1.5],
    ] as const
  ).map(([part, spot, size]) => {
    const g = glow(HILITE, size);
    g.position.copy(spot).y += 0.05;
    g.visible = false;
    cell.add(g);
    return { part, g };
  });
  const outlineMat = new THREE.MeshBasicMaterial({
    color: HILITE,
    side: THREE.BackSide,
    transparent: true,
    opacity: 0,
    depthWrite: false,
  });
  let outline: THREE.Mesh | null = null;
  if (shape) {
    // grown a little about the cell's middle, so it shows as a rim round the outside
    const hold = new THREE.Group();
    hold.position.set(0, 0.86, 0);
    hold.scale.setScalar(1.035);
    cell.add(hold);
    outline = mesh(shape.geometry, outlineMat, hold, 0, -0.86, 0);
    outline.visible = false;
    outline.userData.noShadow = true;
  }

  let angle = 0;
  const p = new THREE.Vector3();
  const label = (id: LabelId, spot: THREE.Vector3, off: V3) =>
    at(id, cell.localToWorld(p.copy(spot)), off);

  return {
    group,
    update: ({ t, dt, still }) => {
      // sways gently on its stand in the opening views, its open side always to the reader, and settles to face
      // the reader for the lesson
      const sway = live.key.spin > 0.5 && still ? Math.sin(t * 0.3) * 0.5 : 0;
      angle = ease(angle, sway, 2.5, dt);
      turn.rotation.y = angle + wobble("animal") * 0.12;

      for (const { part, g } of glows) {
        const l = lit(part, t);
        g.visible = l > 0.01;
        g.material.opacity = l;
      }
      const m = lit("membrane", t);
      if (outline) outline.visible = m > 0.01;
      outlineMat.opacity = m * 0.85;

      label("aNucleus", spots.nucleus, [0, 0.08, 0]);
      label("aMito", spots.mito, [0, 0.05, 0]);
      label("aVacuole", spots.vacuole, [0, 0.05, 0]);
      label("aCyto", spots.cyto, [0, 0.04, 0]);
      label("aMembrane", rim, [0.05, 0, 0]);
      at("aCell", group.position, [0, 2.35, 0]);
    },
  };
}

/* ------------------------------------------------------------------ the plant cell */

function plantPart(): Part {
  const group = new THREE.Group();
  group.position.set(...PLANT);
  const W = PLANT_W;
  const H = PLANT_H;
  const D = PLANT_D;
  const T = 0.075;

  // a low stand under it
  const lift = PLANT[1] - BENCH_Y - H / 2;
  mesh(
    box(W + 0.3, lift, D + 0.2, 0.03),
    std("#ffffff", { roughness: 0.45 }),
    group,
    0,
    -H / 2 - lift / 2,
    0,
  );

  // the wall: stiff green-gold slabs, open at the front and over the front half of the top, like a cut-away
  const wallMat = std("#b6d77a", { roughness: 0.65 });
  const slab = (
    w: number,
    h: number,
    d: number,
    x: number,
    y: number,
    z: number,
  ) => mesh(box(w, h, d, 0.02), wallMat, group, x, y, z);
  slab(W, H, T, 0, 0, -D / 2 + T / 2);
  slab(T, H, D, -W / 2 + T / 2, 0, 0);
  slab(T, H, D, W / 2 - T / 2, 0, 0);
  slab(W, T, D, 0, -H / 2 + T / 2, 0);
  slab(W, T, D / 2, 0, H / 2 - T / 2, -D / 4);

  // the membrane: a thin pink skin pressed just inside the wall
  const memMat = std("#f7c3d2", { roughness: 0.5 });
  const iw = W - T * 2 - 0.02;
  const ih = H - T * 2 - 0.02;
  const id = D - T - 0.02;
  const zc = T / 2;
  const th = 0.014;
  const skin = (
    w: number,
    h: number,
    d: number,
    x: number,
    y: number,
    z: number,
  ) => mesh(new THREE.BoxGeometry(w, h, d), memMat, group, x, y, z);
  skin(iw, ih, th, 0, 0, -id / 2 + zc);
  skin(th, ih, id, -iw / 2, 0, zc);
  skin(th, ih, id, iw / 2, 0, zc);
  skin(iw, th, id, 0, -ih / 2, zc);
  skin(iw, th, id / 2, 0, ih / 2, zc - id / 4);

  // the cytoplasm: a faint jelly filling the cell
  const cytoMat = std("#eef6c8", {
    roughness: 0.4,
    transparent: true,
    opacity: 0.22,
    depthWrite: false,
  });
  mesh(
    new THREE.BoxGeometry(iw - 0.03, ih - 0.03, id - 0.03),
    cytoMat,
    group,
    0,
    0,
    zc,
  );

  // the big vacuole, a see-through bag of water in the middle
  const vacMat = new THREE.MeshPhysicalMaterial({
    color: "#9fd8ff",
    roughness: 0.1,
    clearcoat: 1,
    transparent: true,
    opacity: 0.55,
    depthWrite: false,
  });
  const vacuole = mesh(ball(1, 40, 28), vacMat, group, 0.12, -0.02, -0.02);
  vacuole.renderOrder = 2;
  const VAC = new THREE.Vector3(W * 0.31, H * 0.33, D * 0.3);

  // the nucleus, pushed to one side by the vacuole: blue, as on the animal cell model
  const nucMat = std("#3f7fd6", { roughness: 0.35 });
  const nucleus = mesh(ball(0.2, 28, 20), nucMat, group, -0.68, 0.18, 0.15);
  mesh(
    ball(0.075, 16, 12),
    std("#24539e", { roughness: 0.35 }),
    nucleus,
    0.03,
    0.03,
    0.15,
  );

  // chloroplasts round the edges, green, glowing when the light is on them
  const CHLORO_GLOW = new THREE.Color("#7dff8a");
  const chloroMat = std("#3fae52", {
    roughness: 0.45,
    emissive: CHLORO_GLOW,
    emissiveIntensity: 0,
  });
  const granaMat = std("#2a8a3d", { roughness: 0.5 });
  const grana = new THREE.CylinderGeometry(0.28, 0.28, 0.5, 12);
  const rand = rng(11);
  const place: V3[] = [];
  for (let i = 0; i < 9; i++)
    place.push([
      -iw / 2 + 0.25 + (i / 8) * (iw - 0.5),
      -ih / 2 + 0.1,
      -0.1 + (i % 3) * 0.2,
    ]);
  for (let i = 0; i < 6; i++)
    place.push([
      -iw / 2 + 0.3 + (i / 5) * (iw - 0.6),
      -0.25 + (i % 2) * 0.5,
      -id / 2 + zc + 0.08,
    ]);
  for (let i = 0; i < 4; i++)
    place.push([iw / 2 - 0.1, -0.35 + i * 0.24, -0.25 + (i % 2) * 0.4]);
  place.push([-iw / 2 + 0.1, -0.3, -0.25], [-iw / 2 + 0.1, 0.4, -0.25]);
  const chloros = place.map(([x, y, z]) => {
    const c = mesh(ball(1, 18, 12), chloroMat, group, x, y, z);
    c.scale.set(0.11, 0.055, 0.065);
    c.rotation.set(rand() * 0.6, rand() * Math.PI, rand() * 0.4);
    // the stacks inside, seen as darker bands
    for (const s of [-0.45, 0, 0.45]) mesh(grana, granaMat, c, s, 0, 0);
    return c;
  });

  // a few mitochondria, yellow, as on the animal cell model
  const mitoMat = std("#f2c64a", { roughness: 0.45 });
  const mitos = (
    [
      [-0.42, -0.36, 0.35],
      [0.72, 0.38, 0.3],
      [-0.75, -0.3, -0.25],
    ] as V3[]
  ).map(([x, y, z], i) => {
    const m = mesh(
      new THREE.CapsuleGeometry(0.04, 0.1, 6, 12),
      mitoMat,
      group,
      x,
      y,
      z,
    );
    m.rotation.set(0.3 * i, 0.8 * i, Math.PI / 2 + 0.4 * i);
    return m;
  });
  pickable(group, "plant");

  const hl = (m: THREE.MeshStandardMaterial, l: number) =>
    m.emissive.copy(BLACK).lerp(HILITE, Math.min(1, l));
  let swell = 0;
  let light = 0;
  const L = (id: LabelId, o: THREE.Object3D | V3, off: V3) =>
    at(
      id,
      Array.isArray(o)
        ? group.localToWorld(tmp.a.set(o[0], o[1], o[2]))
        : o.getWorldPosition(tmp.a),
      off,
    );

  return {
    group,
    update: ({ t, dt, still }) => {
      const key = live.key;
      // the vacuole fills with water, and breathes gently
      swell = ease(swell, key.swell > 0.5 ? 1 : 0, 2.5, dt);
      const fill = 0.86 + 0.16 * swell + Math.sin(t * 1.6) * 0.012 * still;
      const v = 1 + wobble("plant") * 0.04;
      vacuole.scale.set(VAC.x * fill * v, (VAC.y * fill) / v, VAC.z * fill * v);
      light = ease(light, key.sun > 0.5 ? 1 : 0, 3, dt);

      hl(wallMat, lit("wall", t));
      hl(memMat, lit("membrane", t));
      const lc = lit("cytoplasm", t);
      hl(cytoMat, lc);
      cytoMat.opacity = 0.22 + lc * 0.4;
      hl(nucMat, lit("nucleus", t));
      hl(mitoMat, lit("mito", t));
      hl(vacMat, lit("vacuole", t));
      const lch = lit("chloro", t);
      if (lch > 0.01) {
        hl(chloroMat, lch);
        chloroMat.emissiveIntensity = 1;
      } else {
        chloroMat.emissive.copy(CHLORO_GLOW);
        chloroMat.emissiveIntensity =
          light * (0.35 + 0.15 * Math.sin(t * 3) * still);
      }

      L("pWall", [-W / 2 + T / 2, H / 2 - 0.05, D / 2 - 0.05], [0, 0.04, 0]);
      L("pMembrane", [iw / 2, 0.15, id / 2 + zc - 0.05], [-0.02, 0, 0]);
      L("pCyto", [0.55, -ih / 2 + 0.25, 0.45], [0, 0, 0]);
      L("pNucleus", nucleus, [0, 0.2, 0.05]);
      L("pMito", mitos[0], [0, 0.06, 0]);
      L("pVacuole", [0.12, VAC.y * fill * 0.7, 0.2], [0, 0, 0]);
      L("pChloro", chloros[4], [0, 0.07, 0.03]);
      at("pCell", group.position, [0, H / 2 + 0.55, 0]);
    },
  };
}

/* ------------------------------------------------------------------ cells shaped for their jobs */

function shapesPart(): Part {
  const group = new THREE.Group();
  group.position.set(...SHAPES);
  const standMat = std("#ffffff", { roughness: 0.45 });
  const stand = (x: number) =>
    mesh(
      new THREE.CylinderGeometry(0.28, 0.32, 0.06, 32),
      standMat,
      group,
      x,
      0.03,
      0,
    );

  // red blood cells: dimpled discs, a little stack of three
  stand(-0.95);
  const rbcMat = std("#d63b45", { roughness: 0.35 });
  const rbcs = new THREE.Group();
  rbcs.position.set(-0.95, 0.38, 0);
  group.add(rbcs);
  const disc = discGeometry(0.2, 36);
  // one facing the reader to show its dimple, one on its edge to show how thin it is, one tipped between
  (
    [
      [-0.08, 0.06, 0, Math.PI / 2 - 0.45, 0, 0, 1],
      [0.2, -0.08, 0.08, 0.1, 0, Math.PI / 2, 0.8],
      [-0.14, -0.2, -0.1, Math.PI / 2 - 0.2, 0.6, 0, 0.75],
    ] as const
  ).forEach(([x, y, z, rx, ry, rz, s]) => {
    const d = mesh(disc, rbcMat, rbcs, x, y, z);
    d.rotation.set(rx, ry, rz);
    d.scale.setScalar(s);
  });
  pickable(rbcs, "rbc");

  // a nerve cell: a round body with branching dendrites, and a long axon ending in little feet
  stand(0);
  const nerveMat = std("#f2c14e", { roughness: 0.4 });
  const nerve = new THREE.Group();
  nerve.position.set(0, 0.6, 0);
  group.add(nerve);
  mesh(ball(0.085, 20, 14), nerveMat, nerve);
  mesh(ball(0.035, 12, 10), std("#b07a1c"), nerve, 0, 0, 0.06);
  const rand = rng(5);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + 0.3;
    const pts = [vec(0, 0, 0)];
    let x = 0;
    let y = 0;
    for (let s = 1; s <= 3; s++) {
      x += Math.cos(a) * 0.08 + (rand() - 0.5) * 0.04;
      y += Math.sin(a) * 0.08 + 0.02 + (rand() - 0.5) * 0.04;
      pts.push(vec(x, Math.max(y, -0.05), (rand() - 0.5) * 0.06));
    }
    tube(path(pts), 0.012, nerveMat, nerve, 16, 6);
  }
  const axon = path([
    vec(0, -0.05, 0),
    vec(0.05, -0.2, 0.02),
    vec(-0.03, -0.35, 0),
    vec(0.02, -0.46, 0),
  ]);
  tube(axon, 0.016, nerveMat, nerve, 24, 8);
  for (const dx of [-0.05, 0, 0.05])
    tube(
      path([vec(0.02, -0.46, 0), vec(0.02 + dx, -0.5, 0.02)]),
      0.008,
      nerveMat,
      nerve,
      6,
      6,
    );
  pickable(nerve, "nerve");

  // a muscle cell: long and thin, with several nuclei along it
  stand(0.95);
  const muscleMat = std("#e7798c", { roughness: 0.45 });
  const muscle = new THREE.Group();
  muscle.position.set(0.95, 0.42, 0);
  muscle.rotation.z = 0.55;
  group.add(muscle);
  const prof: THREE.Vector2[] = [];
  for (let i = 0; i <= 16; i++) {
    const u = i / 16;
    prof.push(
      new THREE.Vector2(
        Math.max(0.002, Math.sin(u * Math.PI) ** 0.8 * 0.065),
        (u - 0.5) * 0.85,
      ),
    );
  }
  const spindle = mesh(new THREE.LatheGeometry(prof, 20), muscleMat, muscle);
  for (const y of [-0.15, 0.02, 0.18])
    mesh(ball(0.02, 10, 8), std("#9b3550"), muscle, 0.045, y, 0.03).scale.set(
      0.6,
      1.6,
      0.6,
    );
  pickable(muscle, "muscle");

  return {
    group,
    update: ({ t, still }) => {
      // the muscle cell squeezes and relaxes; the blood cells turn slowly
      const squeeze =
        1 -
        (0.5 + 0.5 * Math.sin(t * 2)) * 0.12 * still +
        wobble("muscle") * 0.1;
      const fat = 1 / Math.sqrt(squeeze);
      spindle.scale.set(fat, squeeze, fat);
      rbcs.rotation.y = Math.sin(t * 0.5) * 0.4 * still + wobble("rbc") * 0.3;
      nerve.rotation.y = wobble("nerve") * 0.3;
      at("rbc", rbcs.getWorldPosition(tmp.a), [0, 0.25, 0]);
      at("nerve", nerve.getWorldPosition(tmp.a), [0, 0.3, 0]);
      at("muscle", muscle.getWorldPosition(tmp.a), [0.15, 0.32, 0]);
    },
  };
}

/* ------------------------------------------------------------------ cell, tissue, organ, plant */

/** The outline of a leaf, pointing up +y from its stalk. */
function leafShape(len: number, w: number) {
  const s = new THREE.Shape();
  s.moveTo(0, 0);
  s.bezierCurveTo(w, len * 0.2, w * 0.9, len * 0.75, 0, len);
  s.bezierCurveTo(-w * 0.9, len * 0.75, -w, len * 0.2, 0, 0);
  return s;
}

function levelsPart(): Part {
  const group = new THREE.Group();
  group.position.set(...LEVELS);
  const green = std("#8cc865", { roughness: 0.55 });
  const deep = std("#3fae52", { roughness: 0.5 });
  const wallMat = std("#c5e08e", { roughness: 0.6 });
  const nucMat = std("#3f7fd6", { roughness: 0.4 });
  const standMat = std("#ffffff", { roughness: 0.45 });
  const XS = [-1.35, -0.45, 0.45, 1.35];
  const items: THREE.Group[] = [];
  const stand = (x: number) => {
    mesh(
      new THREE.CylinderGeometry(0.26, 0.3, 0.05, 32),
      standMat,
      group,
      x,
      0.025,
      0,
    );
    const g = new THREE.Group();
    g.position.set(x, 0.05, 0);
    group.add(g);
    items.push(g);
    return g;
  };
  const tinyCell = (
    parent: THREE.Object3D,
    x: number,
    y: number,
    s: number,
  ) => {
    const c = mesh(
      box(0.2 * s, 0.14 * s, 0.14 * s, 0.02 * s),
      wallMat,
      parent,
      x,
      y,
      0,
    );
    mesh(ball(0.03 * s, 10, 8), nucMat, c, -0.05 * s, 0.02 * s, 0.06 * s);
    for (const dx of [0.02, 0.06])
      mesh(ball(0.018 * s, 8, 6), deep, c, dx * s, -0.03 * s, 0.065 * s);
  };

  // one plant cell
  tinyCell(stand(XS[0]), 0, 0.25, 1.4);

  // tissue: many of the same cell side by side, a sheet standing on edge
  const tissue = stand(XS[1]);
  for (let r = 0; r < 4; r++)
    for (let c = 0; c < 4; c++)
      tinyCell(
        tissue,
        (c - 1.5) * 0.15 + (r % 2) * 0.03,
        0.12 + r * 0.105,
        0.7,
      );

  // an organ: a leaf on its stalk
  const organ = stand(XS[2]);
  const leaf = mesh(
    new THREE.ExtrudeGeometry(leafShape(0.55, 0.22), {
      depth: 0.01,
      bevelEnabled: true,
      bevelSize: 0.006,
      bevelThickness: 0.006,
      bevelSegments: 1,
    }),
    deep,
    organ,
    0,
    0.12,
    0,
  );
  leaf.rotation.x = -0.25;
  mesh(
    new THREE.CylinderGeometry(0.008, 0.01, 0.14, 8),
    green,
    organ,
    0,
    0.07,
    0,
  );

  // the whole plant in its pot
  const plant = stand(XS[3]);
  mesh(
    new THREE.CylinderGeometry(0.15, 0.11, 0.2, 24),
    std("#d9825b", { roughness: 0.8 }),
    plant,
    0,
    0.1,
    0,
  );
  mesh(
    new THREE.CylinderGeometry(0.14, 0.14, 0.02, 24),
    std("#6b4a33", { roughness: 0.95 }),
    plant,
    0,
    0.19,
    0,
  );
  tube(
    path([vec(0, 0.2, 0), vec(0.02, 0.45, 0), vec(-0.01, 0.7, 0)]),
    0.014,
    green,
    plant,
    16,
    8,
  );
  const leafGeo = new THREE.ShapeGeometry(leafShape(0.22, 0.09));
  const leafMat = std("#4cb860", { roughness: 0.55, side: THREE.DoubleSide });
  for (let i = 0; i < 6; i++)
    mesh(leafGeo, leafMat, plant, 0, 0.3 + i * 0.07, 0).rotation.set(
      -0.3,
      i * 2.4,
      (i % 2 ? 1 : -1) * 1.0,
    );

  // amber arrows between them
  const arrowMat = std("#f2a93b", {
    roughness: 0.4,
    emissive: "#f2a93b",
    emissiveIntensity: 0,
  });
  const arrows = [0, 1, 2].map((i) => {
    const a = arrow(0.36, 0.018, arrowMat);
    a.position.set((XS[i] + XS[i + 1]) / 2 - 0.18, 0.35, 0.1);
    pointAlong(a, tmp.a.set(1, 0, 0));
    group.add(a);
    return a;
  });
  pickable(group, "levels");

  const ids: LabelId[] = ["lvCell", "lvTissue", "lvOrgan", "lvPlant"];
  const tops = [0.42, 0.58, 0.8, 0.88];
  return {
    group,
    update: ({ t, still }) => {
      // arriving at this step, the levels pop up one after another, left to right
      const c = still ? stepClock("levels") : -1;
      items.forEach((g, i) => {
        const age = c < 0 ? 9 : c - 0.25 - i * 0.4;
        const s =
          age < 0
            ? 0.001
            : age < 0.15
              ? age / 0.15
              : 1 + Math.sin(age * 9) * Math.exp(-age * 5) * 0.25;
        g.scale.setScalar(Math.max(0.001, s));
        at(
          ids[i],
          group.localToWorld(tmp.a.set(XS[i], tops[i], 0)),
          [0, 0.05, 0],
        );
      });
      arrows.forEach((a, i) => (a.visible = c < 0 || c > 0.6 + i * 0.4));
      arrowMat.emissiveIntensity =
        live.key.build * (0.3 + 0.2 * Math.sin(t * 3));
      items[3].rotation.y = wobble("levels") * 0.3;
    },
  };
}

/* ------------------------------------------------------------------ all together */

export type Field = { root: THREE.Group; update: (f: Frame) => void };

export function buildField(model: THREE.Object3D): Field {
  const root = new THREE.Group();
  const parts: Part[] = [
    roomPart(),
    scopePart(),
    dishPart(),
    animalPart(model),
    plantPart(),
    shapesPart(),
    levelsPart(),
    meebaPart(),
  ];
  for (const p of parts) root.add(p.group);
  // solid things cast shadows; see-through things, glows and the floor don't
  root.traverse((o) => {
    if (!(o instanceof THREE.Mesh)) return;
    const m = (
      Array.isArray(o.material) ? o.material[0] : o.material
    ) as THREE.Material;
    const basic = m instanceof THREE.MeshBasicMaterial;
    o.castShadow = !o.userData.noShadow && !m.transparent && !basic;
    o.receiveShadow = !basic;
  });
  return {
    root,
    update: (f) => {
      gatePartLabels();
      for (const p of parts) p.update?.(f);
    },
  };
}

/** Where the label `id` points this frame. */
export const labelPoint = (id: LabelId) => anchor[id];

/** How things answer a tap with a sound: the reader's own tap, so the browser lets it play. */
export function sing(id: string) {
  if (id === "meeba") sound.boing();
  else if (id === "pond") sound.splash();
  else if (id === "scope") sound.whirr();
  else if (["animal", "plant", "rbc", "muscle", "nerve"].includes(id))
    sound.blip();
  else sound.knock();
}
