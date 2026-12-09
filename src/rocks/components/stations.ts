// The stations on and in the block, built once when the stage starts, each where room.ts puts it: the tray of rock
// samples with its magnifying glass; the volcano with its glowing crater, its lava flow and its black basalt
// columns; the magma and the granite in the cut; the boulder that's cracking apart; the river and its pebbles, and
// the mud settling in the lake; the layers under the lake and the fossils in them; the striped cliff; the dinosaur
// dig; the folded rock and the marble quarry; the arrows of the rock cycle; and the stand of the rock changer.
import * as THREE from "three";
import * as sound from "@/rocks/lib/audio";
import { result, ROCK, type Process, type RockName } from "@/rocks/lib/content";
import type { KeyName, LabelId } from "@/rocks/lib/keys";
import {
  BASALT,
  BONES,
  BOULDER,
  CHAMBER,
  CLIFF,
  DELTA,
  DIG,
  groundY,
  LAYERS,
  MOUNTAIN,
  PLUTON,
  PLUTON_R,
  QUARRY,
  SHELL,
  SQUEEZE,
  STAND,
  TRAY,
  VOLCANO,
  volcanoH,
  WATER,
  Z1,
  type V3,
} from "@/rocks/lib/room";
import { play } from "@/rocks/lib/timeline";
import { guidePart } from "./guide";
import { land, landPart } from "./land";
import {
  anchor,
  at,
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
  lavaTexture,
  puffTexture,
  rockTexture,
  tentTexture,
  type RockKind,
} from "./textures";
import { BAND, bandY, BANDS } from "./textures";
import { ease, live, ORDER, picks, rng, seen, since, storyName } from "./world";

/* ------------------------------------------------------------------ helpers */

const vec = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const v3 = (p: V3) => new THREE.Vector3(...p);

/** Marks a thing and everything on it as something a tap can land on. */
function pickable(o: THREE.Object3D, id: string) {
  o.traverse((m) => m instanceof THREE.Mesh && picks.set(m, id));
}

const isAt = (...names: KeyName[]) => names.includes(storyName());
const index = (name: KeyName) => ORDER.indexOf(name);
/** True once the story has reached `name`. */
const reached = (name: KeyName) => live.story >= index(name);

/** Sets a label's point only while the reader is at one of `names`, so stations that share a label don't fight. */
function mark(names: KeyName[], id: LabelId, p: THREE.Vector3 | V3, off: V3) {
  if (isAt(...names)) at(id, p, off);
}

const smoothstep = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

/** An invisible shape that catches taps on something drawn flat on the cut face. */
function tapZone(
  parent: THREE.Object3D,
  id: string,
  x: number,
  y: number,
  w: number,
  h: number,
) {
  const m = mesh(
    new THREE.PlaneGeometry(w, h),
    new THREE.MeshBasicMaterial({ visible: false }),
    parent,
    x,
    y,
    Z1 + 0.05,
  );
  picks.set(m, id);
  return m;
}

/** A lumpy rock: a ball pushed in and out by a few waves, the same lumps on every visit. */
function lumpGeo(r: number, seed: number, detail = 4, squash = 0.8) {
  const geo = new THREE.IcosahedronGeometry(r, detail);
  const p = geo.attributes.position;
  const v = new THREE.Vector3();
  const k = rng(seed);
  const waves = Array.from({ length: 5 }, () => [
    vec(k() - 0.5, k() - 0.5, k() - 0.5).normalize(),
    2 + k() * 3,
    k() * 6.28,
  ]) as [THREE.Vector3, number, number][];
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    const n = v.clone().normalize();
    let m = 1;
    for (const [d, f, ph] of waves) m += 0.05 * Math.sin(n.dot(d) * f * 3 + ph);
    v.multiplyScalar(m);
    v.y *= squash;
    p.setXYZ(i, v.x, v.y, v.z);
  }
  // wrap the rock's picture round it like a globe
  const uv = geo.attributes.uv;
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i).normalize();
    uv.setXY(
      i,
      0.5 + Math.atan2(v.z, v.x) / (Math.PI * 2),
      0.5 + Math.asin(v.y) / Math.PI,
    );
  }
  geo.computeVertexNormals();
  return geo;
}

const rockMats = new Map<RockKind, THREE.MeshStandardMaterial>();
function rockMat(kind: RockKind) {
  let m = rockMats.get(kind);
  if (!m) {
    m = new THREE.MeshStandardMaterial({
      map: rockTexture(kind),
      roughness: kind === "marble" || kind === "quartzite" ? 0.45 : 0.8,
    });
    rockMats.set(kind, m);
  }
  return m;
}

/** Eases towards 1 while `on`, towards 0 otherwise. */
function fader(rate = 2.5) {
  let v = 0;
  return (on: boolean, dt: number) =>
    (v = live.started ? ease(v, on ? 1 : 0, rate, dt) : on ? 1 : 0);
}

/* ------------------------------------------------------------------ the tray of samples */

function trayStation(): Part {
  const group = new THREE.Group();
  group.position.set(...TRAY);
  const wood = std("#a7744a", { roughness: 0.6 });
  mesh(box(1.8, 0.06, 0.8, 0.02), wood, group, 0, 0.03, 0);
  for (const [x, z, w, d] of [
    [0, -0.39, 1.8, 0.04],
    [0, 0.39, 1.8, 0.04],
    [-0.88, 0, 0.04, 0.8],
    [0.88, 0, 0.04, 0.8],
  ])
    mesh(box(w, 0.1, d, 0.015), wood, group, x, 0.08, z);
  // three rocks, one of each kind, each on its own little card
  const kinds: RockKind[] = ["granite", "sandstone", "marble"];
  const card = std("#f6efe2", { roughness: 0.9 });
  const samples = kinds.map((kind, i) => {
    const x = (i - 1) * 0.56;
    mesh(new THREE.BoxGeometry(0.42, 0.01, 0.36), card, group, x, 0.065, 0.05);
    const s = mesh(
      lumpGeo(0.17, 7 + i * 3),
      rockMat(kind),
      group,
      x,
      0.2,
      0.02,
    );
    s.rotation.y = i * 1.3;
    pickable(s, "sample");
    return s;
  });

  // the magnifying glass: a brass ring with a handle, and a lens that shows the granite's grains big
  const lensGroup = new THREE.Group();
  group.add(lensGroup);
  const brass = std("#c9a24a", { metalness: 0.75, roughness: 0.3 });
  const ring = mesh(
    new THREE.TorusGeometry(0.2, 0.018, 10, 40),
    brass,
    lensGroup,
  );
  ring.userData.noShadow = true;
  const handle = mesh(
    new THREE.CylinderGeometry(0.022, 0.026, 0.28, 10),
    std("#3b2a22"),
    lensGroup,
    0,
    -0.34,
    0,
  );
  handle.userData.noShadow = true;
  const lens = mesh(
    new THREE.CircleGeometry(0.2, 40),
    new THREE.MeshStandardMaterial({
      map: rockTexture("granite", 2.5),
      roughness: 0.15,
      metalness: 0.1,
      emissive: "#ffffff",
      emissiveMap: rockTexture("granite", 2.5),
      emissiveIntensity: 0.12,
    }),
    lensGroup,
  );
  lens.userData.noShadow = true;
  const show = fader(2.2);

  return {
    group,
    update: ({ t, dt, still }) => {
      for (const [i, s] of samples.entries()) {
        const tap = since(`sample`) < 0.6 && i === 0 ? since("sample") : 1;
        s.position.y = 0.2 + Math.sin(Math.min(1, tap / 0.6) * Math.PI) * 0.12;
      }
      // the glass rises over the granite for a close look, and lies on the tray the rest of the time
      const k = show(isAt("minerals"), dt);
      lensGroup.position.set(
        -0.56 + 0.02 * k,
        0.12 + 0.36 * k + (still ? Math.sin(t * 1.3) * 0.015 * k : 0),
        0.32 - 0.2 * k,
      );
      lensGroup.rotation.set(
        -Math.PI / 2 + k * (Math.PI / 2 - 0.55),
        0,
        -0.6 + 0.6 * k,
      );
      const g = samples[0].getWorldPosition(anchor.granite);
      mark(["minerals"], "granite", g, [-0.05, 0.22, 0]);
      mark(
        ["minerals"],
        "crystals",
        lens.getWorldPosition(anchor.crystals),
        [0, 0.26, 0],
      );
      mark(["kinds"], "igneous", g, [0, 0.26, 0]);
      mark(
        ["kinds"],
        "sedimentary",
        samples[1].getWorldPosition(anchor.sedimentary),
        [0, 0.26, 0],
      );
      mark(
        ["kinds"],
        "metamorphic",
        samples[2].getWorldPosition(anchor.metamorphic),
        [0, 0.26, 0],
      );
    },
  };
}

/* ------------------------------------------------------------------ the volcano and the magma */

const CRATER = vec(VOLCANO[0], volcanoH(VOLCANO[0], Z1) + 0.05, Z1 - 0.35);
/** The path the lava has run, from the crater down to the black field. */
const LAVA_PATH = [
  [-9.5, 3.05],
  [-8.6, 2.85],
  [-7.6, 2.6],
  [-6.6, 2.35],
  [-5.8, 2.2],
  [-5.1, 2.1],
].map(([x, z]) => vec(x, groundY(x, z) + 0.04, z));

function lavaRibbon() {
  const c = curve(LAVA_PATH);
  const n = 120;
  const pos: number[] = [];
  const uvs: number[] = [];
  const idx: number[] = [];
  const p = new THREE.Vector3();
  const d = new THREE.Vector3();
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    c.getPointAt(t, p);
    c.getTangentAt(t, d);
    const w = 0.16 + 0.42 * t;
    const sx = -d.z * w;
    const sz = d.x * w;
    for (const s of [1, -1]) {
      const x = p.x + sx * s;
      const z = p.z + sz * s;
      pos.push(x, groundY(x, z) + 0.1, z);
    }
    uvs.push(t, 0, t, 1);
    if (i < n) {
      const k = i * 2;
      idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  return { geo, curve: c };
}

function volcanoStation(): Part {
  const group = new THREE.Group();
  // the glow over the crater
  const craterGlow = glow("#ff7a2a", 2.6);
  craterGlow.position.copy(CRATER).y += 0.3;
  group.add(craterGlow);
  const pool = mesh(
    new THREE.CircleGeometry(0.42, 24),
    new THREE.MeshStandardMaterial({
      color: "#ff8a2a",
      emissive: "#ff5a10",
      emissiveIntensity: 2.2,
    }),
    group,
    CRATER.x,
    CRATER.y - 0.25,
    CRATER.z,
  );
  pool.rotation.x = -Math.PI / 2;
  pool.userData.noShadow = true;

  // steam and gas, puffing up from the crater
  const puffs = Array.from({ length: 6 }, (_, i) => {
    const s = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: puffTexture(80 + i),
        transparent: true,
        depthWrite: false,
        color: "#e9e3dd",
      }),
    );
    s.userData.noShadow = true;
    group.add(s);
    return s;
  });

  // the lava flow: hot and bright at the top, crusting over and cooling to black rock lower down
  const lava = lavaRibbon();
  const lavaMat = new THREE.MeshStandardMaterial({
    map: lavaTexture(false),
    emissiveMap: lavaTexture(true),
    emissive: "#ffffff",
    emissiveIntensity: 2,
    roughness: 0.6,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    side: THREE.DoubleSide,
  });
  const flow = mesh(lava.geo, lavaMat, group);
  flow.userData.noShadow = true;
  pickable(flow, "lava");

  // basalt columns where the old lava cooled and cracked into six-sided pillars
  const cols = new THREE.Group();
  cols.position.set(...BASALT);
  group.add(cols);
  const colMat = std("#3a3738", { roughness: 0.75, flatShading: true });
  const r = rng(91);
  const colGeo = new THREE.CylinderGeometry(0.13, 0.13, 1, 6);
  colGeo.translate(0, 0.5, 0);
  for (let q = -2; q <= 2; q++)
    for (let s = -2; s <= 2; s++) {
      if (Math.abs(q + s) > 2) continue;
      const x = (q + s / 2) * 0.24;
      const z = s * 0.21;
      const h =
        0.25 + (2.4 - Math.hypot(x, z) * 2.2) * 0.3 * (0.75 + r() * 0.5);
      const c = mesh(
        colGeo,
        colMat,
        cols,
        x,
        groundY(BASALT[0] + x, BASALT[2] + z) - BASALT[1] - 0.05,
        z,
      );
      c.scale.set(1, Math.max(0.2, h), 1);
      c.rotation.y = Math.PI / 6;
    }
  pickable(cols, "basalt");
  const colTop = vec(BASALT[0], BASALT[1] + 0.6, BASALT[2]);

  // bubbles of magma rising up the pipe, seen in the cut
  const pipe = curve([
    vec(CHAMBER[0], CHAMBER[1] + 1.2, Z1 + 0.03),
    vec(CHAMBER[0] + 0.05, 0, Z1 + 0.03),
    vec(CHAMBER[0], CRATER.y - 0.3, Z1 + 0.03),
  ]);
  const bubbles = new Drops(group, [pipe], 9, "#ffd76a", 0.09, 0.7);
  tapZone(group, "magma", CHAMBER[0], CHAMBER[1], 6.4, 3.4);
  // the crater answers a tap too
  const craterZone = mesh(
    new THREE.SphereGeometry(1.3, 10, 8),
    new THREE.MeshBasicMaterial({ visible: false }),
    group,
  );
  craterZone.position.copy(CRATER);
  picks.set(craterZone, "volcano");

  const lavaMid = new THREE.Vector3();
  lava.curve.getPointAt(0.35, lavaMid);
  return {
    group,
    update: ({ t, dt, still }) => {
      const poked = Math.max(
        0,
        1 - since("volcano") / 2,
        1 - since("magma") / 2,
      );
      const hot = isAt("magma", "lava") ? 1 : 0.6;
      craterGlow.scale.setScalar(
        (2.2 + 0.4 * Math.sin(t * 2.3) * still + 1.6 * poked) * hot,
      );
      lavaMat.emissiveIntensity =
        (1.6 + 0.35 * Math.sin(t * 1.7) * still + poked) * hot;
      if (land.face) land.face.emissiveIntensity += poked * 0.8;
      for (const [i, s] of puffs.entries()) {
        const u =
          (((t * (0.12 + 0.05 * poked) * (still || 0.3) + i / puffs.length) %
            1) +
            1) %
          1;
        s.position.set(
          CRATER.x + Math.sin(u * 3 + i) * 0.5 + u * 1.6,
          CRATER.y + 0.3 + u * 4.2,
          CRATER.z - u * 1.2,
        );
        s.scale.setScalar(1 + u * 3.2);
        s.material.opacity = 0.7 * Math.sin(u * Math.PI);
      }
      bubbles.update(t, isAt("magma") ? 1 : 0.6);
      void dt;
      mark(["magma"], "magma", CHAMBER, [0.4, 0.5, 0.05]);
      mark(["magma"], "lava", CRATER, [0.4, 0.75, 0]);
      mark(["lava"], "lava", lavaMid, [0, 0.35, 0]);
      mark(["lava"], "basalt", colTop, [0, 0.35, 0]);
    },
  };
}

/* ------------------------------------------------------------------ the granite */

function graniteStation(): Part {
  const group = new THREE.Group();
  tapZone(
    group,
    "granite",
    PLUTON[0],
    PLUTON[1],
    PLUTON_R[0] * 2,
    PLUTON_R[1] * 2,
  );
  const peak = vec(MOUNTAIN[0], groundY(MOUNTAIN[0], MOUNTAIN[2]), MOUNTAIN[2]);
  return {
    group,
    update: () => {
      mark(["granite"], "pluton", PLUTON, [0, 0.4, 0.05]);
      mark(["granite"], "mountain", peak, [0, 0.5, 0]);
    },
  };
}

/* ------------------------------------------------------------------ the boulder that's cracking apart */

function boulderStation(): Part {
  const group = new THREE.Group();
  group.position.set(...BOULDER);
  const R = 0.75;
  const mat = rockMat("granite");
  const inside = std("#c9a090", { roughness: 0.95 });
  // one lumpy boulder, cut down the middle: two halves that can drift apart along x
  const whole = lumpGeo(R, 33, 4, 0.78);
  const halves = [-1, 1].map((side) => {
    const g = new THREE.Group();
    group.add(g);
    const geo = whole.clone();
    const p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) if (p.getX(i) * side < 0) p.setX(i, 0);
    geo.computeVertexNormals();
    mesh(geo, mat, g, 0, R * 0.62, 0);
    // the broken face inside the crack
    const cap = mesh(
      new THREE.CircleGeometry(R * 0.9, 24),
      inside,
      g,
      0,
      R * 0.62,
      0,
    );
    cap.rotation.y = (side * -Math.PI) / 2;
    cap.scale.set(1, 0.78, 1);
    pickable(g, "boulder");
    return g;
  });

  // a tree behind it, with a root that has pushed down into the crack
  const bark = std("#6b4b32", { roughness: 0.9 });
  const treeAt = vec(0.15, 0, -1.05);
  mesh(
    new THREE.CylinderGeometry(0.06, 0.1, 1.2, 7),
    bark,
    group,
    treeAt.x,
    0.6,
    treeAt.z,
  );
  const crown = mesh(
    new THREE.IcosahedronGeometry(0.62, 1),
    std("#5d9440", { roughness: 0.85, flatShading: true }),
    group,
    treeAt.x,
    1.45,
    treeAt.z,
  );
  crown.scale.set(1, 0.85, 1);
  const rootPath = curve([
    vec(treeAt.x, 0.05, treeAt.z + 0.05),
    vec(0.05, R * 0.9, -0.55),
    vec(0, R * 1.18, -0.2),
    vec(0, R * 0.9, 0.05),
    vec(0, R * 0.45, 0.2),
  ]);
  const root = mesh(taperTube(rootPath, 40, 0.06, 0.012, 7), bark, group);
  const rootMid = new THREE.Vector3();

  // bits that have already broken off, lying round the foot
  const r = rng(37);
  for (let i = 0; i < 7; i++) {
    const a = r() * 6.28;
    const d = R + 0.15 + r() * 0.5;
    const s = mesh(
      lumpGeo(0.06 + r() * 0.07, 40 + i, 1, 0.7),
      mat,
      group,
      Math.cos(a) * d,
      0.04,
      Math.sin(a) * d + 0.2,
    );
    s.rotation.set(r() * 3, r() * 3, 0);
  }

  // rain falling on it, only in its own step
  const drops = 140;
  const rainGeo = new THREE.BufferGeometry();
  const rainPos = new Float32Array(drops * 6);
  rainGeo.setAttribute("position", new THREE.BufferAttribute(rainPos, 3));
  const seeds = Array.from({ length: drops }, () => [
    r() * 4 - 2,
    r() * 4 - 2,
    r(),
  ]);
  const rainMat = new THREE.LineBasicMaterial({
    color: "#cfe6f5",
    transparent: true,
    opacity: 0,
  });
  const rain = new THREE.LineSegments(rainGeo, rainMat);
  rain.frustumCulled = false;
  group.add(rain);

  const open = fader(1.2);
  const wet = fader(2);
  const top = new THREE.Vector3();
  return {
    group,
    update: ({ t, dt, still }) => {
      const k = open(reached("weather"), dt);
      const tap = since("boulder");
      const jolt = tap < 0.5 ? Math.sin((tap / 0.5) * Math.PI) * 0.06 : 0;
      const gap = 0.004 + 0.09 * k + jolt;
      halves[0].position.x = -gap;
      halves[1].position.x = gap;
      halves[0].rotation.z = 0.06 * k;
      halves[1].rotation.z = -0.06 * k;
      root.visible = k > 0.05;
      root.scale.setScalar(0.4 + 0.6 * k);
      const w = wet(isAt("weather"), dt);
      rain.visible = w > 0.02;
      rainMat.opacity = 0.55 * w;
      if (rain.visible)
        for (let i = 0; i < drops; i++) {
          const [x, z, ph] = seeds[i];
          const y =
            3.2 - ((((t * 3.2 * (still || 0.2) + ph * 3.2) % 3.2) + 3.2) % 3.2);
          rainPos.set([x, y, z, x - 0.02, y - 0.18, z], i * 6);
        }
      rainGeo.attributes.position.needsUpdate = true;
      top.set(BOULDER[0], BOULDER[1] + R * 1.25, BOULDER[2] + 0.15);
      rootPath.getPointAt(0.25, rootMid).add(group.position);
      mark(["weather"], "crack", top, [0, 0.12, 0]);
      mark(["weather"], "root", rootMid, [-0.1, 0.15, 0]);
    },
  };
}

/* ------------------------------------------------------------------ the river, and the mud settling in the lake */

function riverStation(): Part {
  const group = new THREE.Group();
  const path = land.river!;
  // pebbles tumbling down the river, three lanes side by side
  const lanes = [-0.18, 0, 0.18].map((off) => {
    const pts: THREE.Vector3[] = [];
    const p = new THREE.Vector3();
    const d = new THREE.Vector3();
    for (let i = 0; i <= 30; i++) {
      path.getPointAt(i / 30, p);
      path.getTangentAt(i / 30, d);
      const x = p.x - d.z * off;
      const z = p.z + d.x * off;
      pts.push(vec(x, groundY(x, z) + 0.06, z));
    }
    return curve(pts);
  });
  const pebbles = new Drops(group, lanes, 42, "#9c948a", 0.055, 0.5);
  (pebbles.mesh.material as THREE.MeshStandardMaterial).emissiveIntensity =
    0.05;
  pickable(pebbles.mesh, "river");

  // mud drifting out into the lake and sinking slowly to the bottom
  const r = rng(71);
  const mouth = vec(DELTA[0] - 0.2, WATER - 0.05, DELTA[2]);
  const mudPaths = Array.from({ length: 10 }, () => {
    const a = -0.9 + r() * 1.6;
    const far = 1.2 + r() * 3.2;
    const x = mouth.x + Math.cos(a) * far;
    const z = mouth.z + Math.sin(a) * far * 0.8;
    return curve([
      mouth.clone(),
      vec(
        mouth.x + Math.cos(a) * far * 0.5,
        WATER - 0.2,
        mouth.z + Math.sin(a) * far * 0.4,
      ),
      vec(x, groundY(x, z) + 0.05, z),
    ]);
  });
  const mud = new Drops(group, mudPaths, 50, "#a8957a", 0.045, 0.35);
  (mud.mesh.material as THREE.MeshStandardMaterial).emissiveIntensity = 0.1;

  const showMud = fader(2);
  const riverMid = new THREE.Vector3();
  const pebbleAt = new THREE.Vector3();
  path.getPointAt(0.32, riverMid);
  riverMid.y = groundY(riverMid.x, riverMid.z);
  path.getPointAt(0.62, pebbleAt);
  pebbleAt.y = groundY(pebbleAt.x, pebbleAt.z);
  return {
    group,
    update: ({ t, dt, still }) => {
      const fast = 1 + Math.max(0, 1 - since("river") / 2) * 1.5;
      pebbles.update(t * fast * (still || 0.05), 1);
      mud.update(t * (still || 0.05), 0.15 + 0.85 * showMud(isAt("delta"), dt));
      mark(["river"], "river", riverMid, [0, 0.45, 0]);
      mark(["river"], "pebbles", pebbleAt, [0, 0.35, 0]);
      mark(
        ["delta"],
        "delta",
        vec(DELTA[0] + 0.9, WATER, DELTA[2] + 0.3),
        [0, 0.35, 0],
      );
    },
  };
}

/* ------------------------------------------------------------------ the layers under the lake */

function layersStation(): Part {
  const group = new THREE.Group();
  // new layers settling one by one on top of the old ones, drawn just in front of the cut
  const x0 = 6.6;
  const x1 = 16;
  const strip = (top: (x: number) => number, h: number) => {
    const pos: number[] = [];
    const idx: number[] = [];
    const n = 60;
    for (let i = 0; i <= n; i++) {
      const x = x0 + ((x1 - x0) * i) / n;
      pos.push(x, top(x) - h, Z1 + 0.012, x, top(x), Z1 + 0.012);
      if (i < n)
        idx.push(i * 2, i * 2 + 2, i * 2 + 1, i * 2 + 1, i * 2 + 2, i * 2 + 3);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    g.setIndex(idx);
    return g;
  };
  const colors = ["#d9c49a", "#a89377", "#ccb88e"];
  const third = BAND / 3;
  const settling = colors.map((c, i) => {
    const m = new THREE.MeshBasicMaterial({
      color: c,
      transparent: true,
      opacity: 0,
      depthWrite: false,
    });
    const s = mesh(
      strip((x) => bandY(0, x) + third * (i + 1) - 0.02, third),
      m,
      group,
    );
    s.userData.noShadow = true;
    s.renderOrder = 3;
    return m;
  });
  // the weight of the layers above presses down on the ones below
  const press = new Flow(
    group,
    curve([
      vec(15, bandY(0, 15) + 1.2, Z1 + 0.1),
      vec(15, bandY(BANDS - 1, 15), Z1 + 0.1),
    ]),
    6,
    0.34,
    (_u, c) => c.set("#7a4f22"),
  );
  tapZone(
    group,
    "layers",
    (x0 + x1) / 2,
    bandY(BANDS / 2, 11),
    x1 - x0,
    BAND * BANDS,
  );
  const show = fader(2);
  return {
    group,
    update: ({ t, dt, still }) => {
      const k = show(isAt("layers"), dt);
      // a loop of five seconds: each new layer drifts down in turn, then they all fade together
      const u = ((t * (still || 0)) / 5) % 1;
      for (const [i, m] of settling.entries()) {
        const on =
          smoothstep(0.12 + i * 0.22, 0.28 + i * 0.22, u) *
          (1 - smoothstep(0.9, 1, u));
        m.opacity = 0.95 * on * k;
      }
      press.update(dt, -0.6, k);
      mark(
        ["layers"],
        "newLayer",
        vec(12.2, bandY(0, 12.2), Z1),
        [0, 0.35, 0.05],
      );
      mark(
        ["layers"],
        "oldLayer",
        vec(12.2, bandY(BANDS - 1, 12.2) - BAND / 2, Z1),
        [0, 0, 0.05],
      );
      mark(
        ["layers"],
        "sandstone",
        vec(10.5, bandY(1, 10.5) - BAND / 2, Z1),
        [0, 0, 0.05],
      );
      mark(
        ["layers"],
        "shale",
        vec(10.5, bandY(3, 10.5) - BAND / 2, Z1),
        [0, 0, 0.05],
      );
      mark(["cycle"], "sedimentary", LAYERS, [0.6, 0.4, 0.05]);
    },
  };
}

/* ------------------------------------------------------------------ fossils */

const BONE = () => std("#efe3c8", { roughness: 0.55 });

/**
 * A long-necked plant-eating dinosaur's skeleton, side on, nose towards +x, about `len` metres long: a curving
 * backbone of little bones, ribs hanging under it, four legs and a small head.
 */
function skeleton(len: number, mat: THREE.Material) {
  const g = new THREE.Group();
  const s = len / 4;
  const spine = curve(
    [
      [-2, 0.1],
      [-1.4, 0.35],
      [-0.7, 0.62],
      [0, 0.75],
      [0.6, 0.72],
      [1.1, 0.95],
      [1.5, 1.45],
      [1.9, 1.75],
    ].map(([x, y]) => vec(x * s, y * s, 0)),
  );
  const p = new THREE.Vector3();
  const bead = new THREE.SphereGeometry(0.075 * s, 8, 6);
  for (let i = 0; i <= 44; i++) {
    spine.getPointAt(i / 44, p);
    const tail = 1 - i / 44;
    const b = mesh(bead, mat, g, p.x, p.y, p.z);
    b.scale.set(1.2, 1 - 0.4 * tail * tail, 1);
    if (i < 14) b.scale.multiplyScalar(0.55 + 0.45 * (i / 14));
  }
  // the head
  const head = mesh(
    new THREE.SphereGeometry(0.16 * s, 10, 8),
    mat,
    g,
    2.05 * s,
    1.8 * s,
    0,
  );
  head.scale.set(1.5, 0.8, 0.8);
  // ribs
  for (let i = 0; i < 8; i++) {
    const u = 0.42 + i * 0.03;
    spine.getPointAt(u, p);
    const depth = (0.45 + 0.25 * Math.sin((i / 7) * Math.PI)) * s;
    const rib = curve([
      p.clone(),
      vec(p.x + 0.08 * s, p.y - depth * 0.6, 0),
      vec(p.x - 0.02 * s, p.y - depth, 0),
    ]);
    mesh(taperTube(rib, 10, 0.03 * s, 0.012 * s, 5), mat, g);
  }
  // legs: a thigh, a shin and a foot each
  for (const [x, lean] of [
    [-0.45, 0.15],
    [0.75, -0.1],
  ] as [number, number][]) {
    spine.getPointAt(x < 0 ? 0.36 : 0.62, p);
    const knee = vec(p.x + lean * s, p.y - 0.5 * s, 0);
    const foot = vec(p.x + lean * 0.5 * s, p.y - 0.95 * s, 0);
    mesh(taperTube(curve([p.clone(), knee]), 6, 0.07 * s, 0.05 * s, 6), mat, g);
    mesh(taperTube(curve([knee, foot]), 6, 0.05 * s, 0.04 * s, 6), mat, g);
    mesh(
      new THREE.SphereGeometry(0.07 * s, 8, 6),
      mat,
      g,
      foot.x + 0.05 * s,
      foot.y,
      0,
    ).scale.set(1.6, 0.6, 1);
  }
  return g;
}

/** An ammonite: a coiled shell with ribs, lying flat. */
function ammonite(r: number, mat: THREE.Material) {
  const pts: THREE.Vector3[] = [];
  for (let i = 0; i <= 120; i++) {
    const a = (i / 120) * Math.PI * 6.2;
    const d = r * Math.exp(-0.21 * (Math.PI * 6.2 - a));
    pts.push(vec(Math.cos(a) * d, Math.sin(a) * d, 0));
  }
  const c = new THREE.CatmullRomCurve3(pts);
  const g = new THREE.Group();
  mesh(taperTube(c, 160, r * 0.03, r * 0.3, 10), mat, g).scale.z = 0.4;
  return g;
}

function fossilStation(): Part {
  const group = new THREE.Group();
  const bone = BONE();
  const shell = ammonite(0.34, std("#e8dcc0", { roughness: 0.4 }));
  shell.position.set(SHELL[0], SHELL[1], Z1 + 0.02);
  group.add(shell);
  const bones = skeleton(1.5, bone);
  bones.position.set(BONES[0] - 0.1, BONES[1] - 0.25, Z1 + 0.02);
  bones.rotation.z = -0.08;
  bones.scale.z = 0.3;
  group.add(bones);
  bones.traverse((o) => (o.userData.noShadow = true));
  shell.traverse((o) => (o.userData.noShadow = true));
  pickable(shell, "fossil");
  pickable(bones, "fossil");
  return {
    group,
    update: () => {
      mark(["fossil"], "shell", SHELL, [0, 0.5, 0.05]);
      mark(["fossil"], "bones", BONES, [0.1, 0.55, 0.05]);
    },
  };
}

/* ------------------------------------------------------------------ the cliff */

function cliffStation(): Part {
  const group = new THREE.Group();
  const face = vec(CLIFF[0], 2.3, CLIFF[2] - 0.2);
  const zone = mesh(
    new THREE.BoxGeometry(7, 4.2, 0.6),
    new THREE.MeshBasicMaterial({ visible: false }),
    group,
    CLIFF[0],
    2.1,
    CLIFF[2] - 0.5,
  );
  picks.set(zone, "cliff");
  return {
    group,
    update: () => mark(["cliff"], "cliff", face, [0, 0.4, 0]),
  };
}

/* ------------------------------------------------------------------ the dig */

function digStation(): Part {
  const group = new THREE.Group();
  group.position.set(...DIG);
  // the skeleton, lying on its side in the ground, half dug out
  const bones = skeleton(2.6, BONE());
  bones.rotation.set(-Math.PI / 2, 0, 0.25);
  bones.position.set(-0.2, 0.02, -0.25);
  bones.scale.z = 0.5;
  group.add(bones);
  pickable(bones, "dig");
  // pegs and string marking out the dig in squares
  const peg = std("#8a6a45");
  const corners: [number, number][] = [
    [-1.5, -1.2],
    [1.5, -1.2],
    [1.5, 1],
    [-1.5, 1],
  ];
  for (const [x, z] of corners)
    mesh(
      new THREE.CylinderGeometry(0.02, 0.02, 0.3, 6),
      peg,
      group,
      x,
      0.15,
      z,
    );
  const lines: number[] = [];
  const y = 0.26;
  for (let i = 0; i < 4; i++) {
    const [a, b] = [corners[i], corners[(i + 1) % 4]];
    lines.push(a[0], y, a[1], b[0], y, b[1]);
  }
  for (const x of [-0.5, 0.5]) lines.push(x, y, -1.2, x, y, 1);
  lines.push(-1.5, y, -0.1, 1.5, y, -0.1);
  const string = new THREE.LineSegments(
    new THREE.BufferGeometry().setAttribute(
      "position",
      new THREE.Float32BufferAttribute(lines, 3),
    ),
    new THREE.LineBasicMaterial({ color: "#f2f0ea" }),
  );
  group.add(string);
  // a brush, a bucket and a little tent
  const brush = new THREE.Group();
  brush.position.set(0.9, 0.05, 0.6);
  brush.rotation.y = 0.6;
  group.add(brush);
  mesh(
    new THREE.CylinderGeometry(0.018, 0.018, 0.32, 8),
    std("#b5562f"),
    brush,
    0,
    0.02,
    0,
  ).rotation.z = Math.PI / 2;
  mesh(box(0.08, 0.05, 0.06, 0.01), std("#e8d49b"), brush, 0.2, 0.02, 0);
  const bucket = mesh(
    new THREE.CylinderGeometry(0.14, 0.11, 0.24, 14),
    std("#2f7fd6", { roughness: 0.45 }),
    group,
    1.9,
    0.12,
    0.6,
  );
  bucket.userData.tag = "bucket";
  const tent = new THREE.Group();
  tent.position.set(2.1, 0, -1.3);
  tent.rotation.y = -0.5;
  group.add(tent);
  const shape = new THREE.Shape();
  shape.moveTo(-0.55, 0);
  shape.lineTo(0, 0.75);
  shape.lineTo(0.55, 0);
  const cloth = new THREE.MeshStandardMaterial({
    map: tentTexture(),
    roughness: 0.85,
    side: THREE.DoubleSide,
  });
  const body = mesh(
    new THREE.ExtrudeGeometry(shape, { depth: 0.9, bevelEnabled: false }),
    cloth,
    tent,
    0,
    0,
    -0.45,
  );
  body.userData.noShadow = false;
  // dust kicked up by the brush
  const dust = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: puffTexture(91),
      transparent: true,
      depthWrite: false,
      color: "#e9d6a8",
      opacity: 0,
    }),
  );
  dust.userData.noShadow = true;
  group.add(dust);
  const centre = new THREE.Vector3(DIG[0] - 0.1, DIG[1], DIG[2] - 0.2);
  return {
    group,
    update: () => {
      const tap = since("dig");
      const puff = tap < 1.4 ? tap / 1.4 : 1;
      dust.material.opacity = 0.7 * Math.sin(puff * Math.PI);
      dust.position.set(0.2, 0.2 + puff * 0.5, 0);
      dust.scale.setScalar(0.6 + puff * 1.4);
      brush.position.x = 0.9 + (tap < 1.2 ? Math.sin(tap * 18) * 0.06 : 0);
      mark(["dig"], "skeleton", centre, [0, 0.45, 0]);
    },
  };
}

/* ------------------------------------------------------------------ squeezed rock and the quarry */

function squeezeStation(): Part {
  const group = new THREE.Group();
  const [sx, sy] = [SQUEEZE[0], SQUEEZE[1]];
  const tint = (_u: number, c: THREE.Color) => c.set("#b4366a");
  const pushes = [-1, 1].map(
    (side) =>
      new Flow(
        group,
        curve([
          vec(sx + side * 4.2, sy, Z1 + 0.1),
          vec(sx + side * 2.6, sy, Z1 + 0.1),
        ]),
        4,
        0.42,
        tint,
      ),
  );
  tapZone(group, "squeeze", sx, sy, 5, 3.4);

  // the quarry: white marble cut out in steps, with a few blocks waiting to go
  const q = new THREE.Group();
  q.position.set(QUARRY[0], groundY(QUARRY[0], QUARRY[2]), QUARRY[2]);
  group.add(q);
  const marble = rockMat("marble");
  const r = rng(13);
  const blocks: THREE.Mesh[] = [];
  for (let i = 0; i < 7; i++) {
    const w = 0.35 + r() * 0.25;
    const b = mesh(
      box(w, 0.3 + r() * 0.15, 0.3 + r() * 0.15, 0.02),
      marble,
      q,
      -0.7 + i * 0.25,
      0.15,
      (r() - 0.5) * 0.9,
    );
    b.rotation.y = r() * 0.6;
    blocks.push(b);
  }
  mesh(
    box(0.9, 0.5, 0.5, 0.02),
    marble,
    q,
    1.5,
    groundY(QUARRY[0] + 1.5, QUARRY[2] + 0.9) - q.position.y + 0.25,
    0.9,
  ).rotation.y = 0.3;
  pickable(q, "marble");
  const show = fader(2);
  const top = vec(QUARRY[0], q.position.y + 0.5, QUARRY[2]);
  return {
    group,
    update: ({ dt }) => {
      const k = show(isAt("squeeze"), dt);
      for (const p of pushes) p.update(dt, 0.9, k);
      mark(["squeeze"], "squeeze", SQUEEZE, [0, 1.75, 0.05]);
      mark(["squeeze"], "folds", SQUEEZE, [1.5, -0.9, 0.05]);
      mark(["squeeze"], "marble", top, [0, 0.35, 0]);
      mark(["cycle"], "metamorphic", SQUEEZE, [0, 0.3, 0.05]);
    },
  };
}

/* ------------------------------------------------------------------ the rock cycle, and the rock changer */

/** Points round the rock cycle, each with the kind of rock that's on its way there. */
const CYCLE: [V3, "fire" | "sand" | "change"][] = [
  [[CHAMBER[0] + 0.3, CHAMBER[1] + 1.2, Z1 + 0.35], "fire"],
  [[CHAMBER[0] + 0.1, 1.5, Z1 + 0.35], "fire"],
  [[CRATER.x + 0.2, CRATER.y + 0.9, CRATER.z + 0.4], "fire"],
  [[-7, 3.2, 2.6], "fire"],
  [[BASALT[0], BASALT[1] + 1.3, BASALT[2]], "sand"],
  [[0.5, 3.4, -4.5], "sand"],
  [[3.4, 1.4, -4.6], "sand"],
  [[7.6, 0.9, -2.2], "sand"],
  [[11.6, 0.4, 2.6], "sand"],
  [[12.6, -2.6, Z1 + 0.35], "change"],
  [[11.4, -6.6, Z1 + 0.35], "change"],
  [[4.5, -7.9, Z1 + 0.35], "change"],
  [[SQUEEZE[0] + 0.6, SQUEEZE[1] - 0.7, Z1 + 0.35], "fire"],
  [[CHAMBER[0] + 2.4, CHAMBER[1] - 1.4, Z1 + 0.35], "fire"],
];
const FAMILY_COLOR = { fire: "#ff7a2a", sand: "#e0a640", change: "#a35bd6" };

/** The paths the rock changer's picks take. */
const ROUTES: Record<Process, V3[]> = {
  erupt: [
    [CHAMBER[0], CHAMBER[1] + 1, Z1 + 0.3],
    [CHAMBER[0] + 0.1, 2, Z1 + 0.3],
    [CRATER.x, CRATER.y + 0.8, CRATER.z + 0.4],
    [-7.6, 3.1, 2.6],
    [BASALT[0], BASALT[1] + 1.1, BASALT[2]],
  ],
  slow: [
    [CHAMBER[0] + 1.4, CHAMBER[1], Z1 + 0.3],
    [-6, -7.3, Z1 + 0.3],
    [-2.6, -6.6, Z1 + 0.3],
    [PLUTON[0], PLUTON[1], Z1 + 0.3],
  ],
  wear: [
    [MOUNTAIN[0], groundY(MOUNTAIN[0], MOUNTAIN[2]) + 0.6, MOUNTAIN[2]],
    [1.2, 1.4, -6.6],
    [4.8, 0.8, -4.3],
    [9.4, 0.4, -1],
    [11.8, -0.1, 2.8],
    [12.2, -2.4, Z1 + 0.3],
  ],
  squeeze: [
    [12, -2.6, Z1 + 0.3],
    [10.8, -6.4, Z1 + 0.3],
    [4, -7.7, Z1 + 0.3],
    [SQUEEZE[0] + 0.6, SQUEEZE[1] - 0.4, Z1 + 0.3],
  ],
};

function cycleStation(): Part {
  const group = new THREE.Group();
  const loop = new THREE.CatmullRomCurve3(
    CYCLE.map(([p]) => v3(p)),
    true,
    "centripetal",
  );
  // the colour along the loop: the kind of rock at the point it is heading from
  const colors = CYCLE.map(([, f]) => new THREE.Color(FAMILY_COLOR[f]));
  const tint = (u: number, c: THREE.Color) => {
    const t = loop.getUtoTmapping(u, 0) * CYCLE.length;
    const i = Math.floor(t) % CYCLE.length;
    return c
      .copy(colors[i])
      .lerp(
        colors[(i + 1) % CYCLE.length],
        smoothstep(0.6, 1, t - Math.floor(t)),
      );
  };
  const arrows = new Flow(group, loop, 64, 0.45, tint, true);

  // the rock changer's routes, one for each choice
  const routes = Object.fromEntries(
    (Object.keys(ROUTES) as Process[]).map((k) => [
      k,
      new Flow(group, curve(ROUTES[k].map(v3)), 22, 0.4, (_u, c) =>
        c.set(
          k === "wear"
            ? FAMILY_COLOR.sand
            : k === "squeeze"
              ? FAMILY_COLOR.change
              : FAMILY_COLOR.fire,
        ),
      ),
    ]),
  ) as Record<Process, Flow>;

  const show = fader(1.6);
  const shows = Object.fromEntries(
    (Object.keys(ROUTES) as Process[]).map((k) => [k, fader(2.5)]),
  ) as Record<Process, ReturnType<typeof fader>>;
  const peak = vec(1, 7.4, -3.5);
  return {
    group,
    update: ({ dt, still }) => {
      arrows.update(dt, 1.6 * (still || 0.15), show(isAt("cycle"), dt));
      for (const k of Object.keys(ROUTES) as Process[])
        routes[k].update(
          dt,
          1.4 * (still || 0.15),
          shows[k](isAt("play") && play.process === k, dt),
        );
      mark(["cycle"], "cycle", peak, [0, 0, 0]);
      mark(["cycle"], "igneous", BASALT, [0.2, 1.8, 0]);
    },
  };
}

/** The rock changer's stand: the rock picked, a little arrow, and what it turns into. */
function standStation(): Part {
  const group = new THREE.Group();
  group.position.set(...STAND);
  const plinth = std("#e9e2d6", { roughness: 0.6 });
  mesh(
    new THREE.CylinderGeometry(0.75, 0.85, 0.25, 32),
    plinth,
    group,
    0,
    0.12,
    0,
  );
  mesh(
    new THREE.CylinderGeometry(0.6, 0.6, 0.06, 32),
    std("#2c2a33", { roughness: 0.4 }),
    group,
    0,
    0.27,
    0,
  );
  const startRock = mesh(
    lumpGeo(0.17, 61),
    rockMat("granite"),
    group,
    -0.36,
    0.45,
    0.05,
  );
  const madeRock = mesh(
    lumpGeo(0.26, 67),
    rockMat("basalt"),
    group,
    0.3,
    0.52,
    0,
  );
  const arrow = mesh(
    new THREE.ConeGeometry(0.06, 0.16, 12),
    std("#f0873c", { emissive: "#f0873c", emissiveIntensity: 0.4 }),
    group,
    -0.04,
    0.5,
    0.05,
  );
  arrow.rotation.z = -Math.PI / 2;
  pickable(group, "stand");
  let changes = -1;
  let popAt = -99;
  let shown: RockName = "basalt";
  return {
    group,
    update: ({ t, still }) => {
      const made = result(play.rock, play.process).made;
      if (play.changes !== changes) {
        if (changes >= 0) popAt = t;
        changes = play.changes;
        startRock.material = rockMat(play.rock);
        shown = made;
        madeRock.material = rockMat(made);
      }
      const pop =
        t - popAt < 0.6 ? Math.sin(((t - popAt) / 0.6) * Math.PI) * 0.35 : 0;
      madeRock.scale.setScalar(1 + pop);
      madeRock.rotation.y = t * 0.4 * still;
      startRock.rotation.y = -t * 0.3 * still;
      // only the two rocks on the stand have labels
      for (const id of Object.values(ROCK).map((r) => r.label)) seen[id] = 0;
      const a = ROCK[play.rock].label;
      const b = ROCK[shown].label;
      seen[a] = 1;
      seen[b] = 1;
      if (a !== b) startRock.getWorldPosition(anchor[a]).y += 0.3;
      madeRock.getWorldPosition(anchor[b]).y += 0.45;
    },
  };
}

/* ------------------------------------------------------------------ the whole block */

export type Room = { root: THREE.Group; update: (f: Frame) => void };

export function buildRoom(): Room {
  const root = new THREE.Group();
  const parts: Part[] = [landPart()];
  parts.push(
    trayStation(),
    volcanoStation(),
    graniteStation(),
    boulderStation(),
    riverStation(),
    layersStation(),
    fossilStation(),
    cliffStation(),
    digStation(),
    squeezeStation(),
    cycleStation(),
    standStation(),
  );
  const guide = guidePart();
  pickable(guide.group, "pip");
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
  if (id === "pip") sound.hop();
  else if (id === "volcano" || id === "magma" || id === "squeeze")
    sound.rumble();
  else if (id === "lava" || id === "basalt") sound.sizzle();
  else if (id === "boulder") sound.crack();
  else if (id === "river") sound.stream();
  else if (id === "layers") sound.bloop();
  else if (id === "fossil" || id === "dig") sound.brush();
  else if (id === "stand") sound.sparkle();
  else sound.knock();
}
