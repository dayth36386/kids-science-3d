"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import {
  Bloom,
  DepthOfField,
  EffectComposer,
  N8AO,
  ToneMapping,
  Vignette,
} from "@react-three/postprocessing";
import { type DepthOfFieldEffect, ToneMappingMode } from "postprocessing";
import { Suspense, useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { ANIMALS, type Animal } from "@/life/lib/content";
import {
  BOTTOM,
  COOP,
  fbm,
  FLOWERS,
  gardenRho,
  height,
  LEAF,
  LILY,
  NEST,
  outlinePoint,
  POND,
  pondD,
  rng,
  SUN_POS,
  TREE,
  WATER_Y,
} from "@/life/lib/garden";
import {
  blankKey,
  KEYS,
  mixKeys,
  type Key,
  type KeyName,
} from "@/life/lib/keys";
import { growStore, play, timeline } from "@/life/lib/timeline";
import {
  makeBird,
  makeButterfly,
  makeChicken,
  makeFrog,
  wrap,
} from "./animals";
import { LABEL_IDS, labelEls } from "./labels";
import { pondMaterial, RIPPLE_MAX, skyMaterial } from "./shaders";
import { strawTexture } from "./textures";

const TAU = Math.PI * 2;
const smooth = (t: number) => t * t * (3 - 2 * t);
const clamp01 = (t: number) => Math.min(Math.max(t, 0), 1);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const smoothstep = (a: number, b: number, x: number) =>
  smooth(clamp01((x - a) / (b - a)));
const srgb = (hex: string) => new THREE.Color(hex);

/* ------------------------------------------------------------------ state shared by the render loop */
const live = {
  key: blankKey(),
  target: blankKey(),
  started: false,
  lastReport: 0,
};

/** Which key fields belong to which animal. */
const G = { chicken: "gC", butterfly: "gB", frog: "gF" } as const;
const LOOP = { chicken: "loopC", butterfly: "loopB", frog: "loopF" } as const;
const LAB = { chicken: "labC", butterfly: "labB", frog: "labF" } as const;
/** How far each animal has grown this frame, 0..4. */
const grow: Record<Animal, number> = { chicken: 0, butterfly: 0, frog: 0 };
/** When a scene goes round the cycle by itself: one turn takes about 13 seconds, each animal a little apart. */
const LOOP_SPEED = 0.3;
const LOOP_FROM: Record<Animal, number> = {
  chicken: 0,
  butterfly: 1.3,
  frog: 2.6,
};

const PLAY_KEY: Record<Animal, KeyName> = {
  chicken: "playChicken",
  butterfly: "playButterfly",
  frog: "playFrog",
};
/** The playground's three keys stand for one place in the page: the one for the animal that's chosen. */
const resolve = (name: KeyName): Key =>
  KEYS[name.startsWith("play") ? PLAY_KEY[play.animal] : name];

/** The render clock, in seconds. */
const clock = { now: 0 };

/** Rings spreading on the pond. */
const ripples: { x: number; z: number; at: number }[] = [];
function addRipple(x: number, z: number) {
  ripples.push({ x, z, at: clock.now }, { x, z, at: clock.now + 0.3 });
  while (ripples.length > RIPPLE_MAX) ripples.shift();
}

const noop = () => {};
/** Things a tap can land on, and what a tap does to each; when each was last tapped. */
const taps = new Map<THREE.Object3D, (at: THREE.Vector3) => void>();
const tappedAt = new Map<THREE.Object3D, number>();
const ageOf = (o: THREE.Object3D) => clock.now - (tappedAt.get(o) ?? -99);
const tapped = (o: THREE.Object3D) => () => tappedAt.set(o, clock.now);
/** a little jump, and a jelly wobble */
const hopY = (age: number) =>
  age < 0 || age > 0.5 ? 0 : Math.sin((age / 0.5) * Math.PI) * 0.12;
const wobble = (age: number) =>
  age < 0 || age > 2 ? 0 : Math.sin(age * 16) * Math.exp(-age * 3.2);
function jelly(o: THREE.Object3D, w: number, k = 1) {
  o.scale.set(1 - 0.06 * w * k, 1 + 0.1 * w * k, 1 - 0.06 * w * k);
}

/** The mouse, for the gentle lean of the view on computers. */
const pointer = { fine: false, x: 0, y: 0, sx: 0, sy: 0 };

const uTime = { value: 0 };

function keyAtScroll(y: number, out: Key) {
  const anchors = timeline.anchors;
  let i = 0;
  while (i < anchors.length - 1 && y >= anchors[i + 1].y) i++;
  const from = resolve(anchors[i].key);
  if (i >= anchors.length - 1) return mixKeys(from, from, 0, out);
  const to = resolve(anchors[i + 1].key);
  const span = Math.max(anchors[i + 1].y - anchors[i].y, 1);
  return mixKeys(from, to, smooth(clamp01((y - anchors[i].y) / span)), out);
}

/** Works out where everything is this frame. Runs before every other frame callback. */
function Director() {
  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.1);
    const t = state.clock.elapsedTime;
    clock.now = t;
    uTime.value = t;
    const target = timeline.pinned
      ? mixKeys(
          resolve(timeline.pinned),
          resolve(timeline.pinned),
          0,
          live.target,
        )
      : keyAtScroll(timeline.scrollY, live.target);
    const k =
      !live.started || timeline.reducedMotion ? 1 : 1 - Math.exp(-dt * 3.2);
    live.started = true;
    const key = mixKeys(live.key, target, k, live.key);

    // the playground's animal grows by itself while its button is on
    if (play.auto && key.user > 0.5) {
      play.g = (play.g + dt * 0.32) % 4;
      if (t - live.lastReport > 0.1) {
        live.lastReport = t;
        growStore.set(Math.round(play.g * 100));
      }
    }

    for (const a of ANIMALS) {
      let g = key[G[a]];
      const loop = key[LOOP[a]];
      if (loop > 0.001) g = lerp(g, (t * LOOP_SPEED + LOOP_FROM[a]) % 4, loop);
      if (a === play.animal && key.user > 0.001) g = lerp(g, play.g, key.user);
      grow[a] = wrap(g);
    }
  }, -2);
  return null;
}

/* ------------------------------------------------------------------ camera */
const tmp = {
  pos: new THREE.Vector3(),
  look: new THREE.Vector3(),
  right: new THREE.Vector3(),
  up: new THREE.Vector3(0, 1, 0),
  a: new THREE.Vector3(),
  b: new THREE.Vector3(),
};

function CameraRig() {
  useFrame((state) => {
    const camera = state.camera as THREE.PerspectiveCamera;
    const aspect = state.size.width / state.size.height;
    const key = live.key;
    const pos = tmp.pos.fromArray(key.pos);
    const look = tmp.look.fromArray(key.look);
    const portrait = aspect < 1;

    // resting views drift slowly round the garden
    if (key.idle > 0 && !timeline.reducedMotion) {
      const angle = Math.sin(state.clock.elapsedTime * 0.06) * 0.16 * key.idle;
      pos.sub(look).applyAxisAngle(tmp.up, angle).add(look);
    }

    // tall screens: aim at the subject itself, since there is no text beside it to make room for
    if (portrait) {
      const d = tmp.a.fromArray(key.focus).sub(look);
      pos.add(d);
      look.add(d);
    }

    // narrow screens: step back so the subject still fits
    const pullBack = portrait
      ? 1 + (1 - aspect) * 1.35
      : 1 + Math.max(0, 1.7 - aspect) * 0.35;
    pos.sub(look).multiplyScalar(pullBack).add(look);

    // wide screens: slide the subject right, clear of the text
    tmp.right.subVectors(look, pos).cross(tmp.up).normalize();
    const pan = portrait ? 0 : key.shift * Math.min(1, aspect / 1.6);
    pos.addScaledVector(tmp.right, -pan);
    look.addScaledVector(tmp.right, -pan);

    // tall screens: the text sits in the lower half, so lift the subject into the upper half
    if (portrait) {
      const forward = tmp.a.subVectors(look, pos);
      const halfHeight =
        forward.length() * Math.tan(THREE.MathUtils.degToRad(key.fov / 2));
      const camUp = tmp.b.crossVectors(tmp.right, forward).normalize();
      const lift = 0.5 * halfHeight * Math.min(1, (1 - aspect) / 0.5);
      pos.addScaledVector(camUp, -lift);
      look.addScaledVector(camUp, -lift);
    }

    // on a computer, the view leans a little with the mouse
    if (pointer.fine && !timeline.reducedMotion) {
      pointer.sx += (pointer.x - pointer.sx) * 0.06;
      pointer.sy += (pointer.y - pointer.sy) * 0.06;
      const forward = tmp.a.subVectors(look, pos);
      const dist = forward.length();
      const camUp = tmp.b.crossVectors(tmp.right, forward).normalize();
      pos.addScaledVector(tmp.right, pointer.sx * dist * 0.035);
      pos.addScaledVector(camUp, pointer.sy * dist * 0.02);
    }

    camera.position.copy(pos);
    camera.lookAt(look);
    if (Math.abs(camera.fov - key.fov) > 1e-3) {
      camera.fov = key.fov;
      camera.updateProjectionMatrix();
    }
  }, -1);
  return null;
}

/* ------------------------------------------------------------------ helpers for building */
function std(color: string, o: THREE.MeshStandardMaterialParameters = {}) {
  return new THREE.MeshStandardMaterial({ color, roughness: 0.85, ...o });
}

const Y = new THREE.Vector3(0, 1, 0);
/** A tapered log from a to b, as geometry. */
function limb(
  a: THREE.Vector3,
  b: THREE.Vector3,
  r0: number,
  r1: number,
  sides = 8,
) {
  const len = a.distanceTo(b);
  const g = new THREE.CylinderGeometry(r1, r0, len, sides, 1);
  g.translate(0, len / 2, 0);
  const dir = b.clone().sub(a).normalize();
  g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(Y, dir));
  g.translate(a.x, a.y, a.z);
  return g;
}

/** Pushes each corner of a low-poly blob in or out a little, so clumps and stones don't look machine-made. */
function lumpy(g: THREE.BufferGeometry, amount: number, seed: number) {
  const p = g.attributes.position;
  const v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    const n = fbm(v.x * 2.3 + seed, v.z * 2.3 + v.y * 1.7 - seed, 3);
    v.multiplyScalar(1 + (n - 0.5) * amount);
    p.setXYZ(i, v.x, v.y, v.z);
  }
  g.computeVertexNormals();
  return g;
}

const dummy = new THREE.Object3D();

/** A lily pad: a disc with its little notch. */
const padGeometry = (r: number) =>
  new THREE.CircleGeometry(r, 32, 0.35, TAU - 0.5).rotateX(-Math.PI / 2);

/* ------------------------------------------------------------------ the garden's ground and the earth beneath it */
const COL = {
  grass: srgb("#7fbf4d"),
  meadow: srgb("#a3d25e"),
  shade: srgb("#4f9440"),
  lip: srgb("#5f9f3f"),
  dirt: srgb("#c89c66"),
  sand: srgb("#dcc890"),
  mud: srgb("#7d7448"),
  deep: srgb("#4d6a43"),
  soil: srgb("#8b5c3a"),
  soilDark: srgb("#6a432b"),
  band: srgb("#b2804f"),
  stone: srgb("#a09689"),
  under: srgb("#57392a"),
};
/** where the chickens have scratched the grass away: round the coop and the nest */
const YARD: [number, number] = [-1.15, -1.65];

function groundColor(x: number, z: number, c: THREE.Color) {
  const n = fbm(x * 1.7 + 11, z * 1.7 - 4);
  c.copy(COL.grass).lerp(COL.meadow, clamp01((n - 0.42) * 3));
  c.lerp(
    COL.shade,
    0.4 * (1 - smoothstep(0.5, 1.9, Math.hypot(x - TREE[0], z - TREE[1]))),
  );
  const yard =
    Math.hypot((x - YARD[0]) / 1.25, (z - YARD[1]) / 0.95) +
    (fbm(x * 3, z * 3) - 0.5) * 0.5;
  c.lerp(COL.dirt, 0.85 * (1 - smoothstep(0.7, 1.0, yard)));
  const d = pondD(x, z) + (fbm(x * 5 + 3, z * 5) - 0.5) * 0.08;
  if (d < 1.14) {
    c.lerp(COL.sand, 0.8 * (1 - smoothstep(0.98, 1.14, d)));
    c.lerp(COL.mud, 1 - smoothstep(0.78, 0.95, d));
    c.lerp(COL.deep, 1 - smoothstep(0.15, 0.8, d));
  }
  c.lerp(COL.lip, smoothstep(0.95, 1.0, gardenRho(x, z)) * 0.6);
  c.multiplyScalar(0.94 + 0.12 * fbm(x * 6, z * 6));
}

function buildGround(mobile: boolean) {
  const N = mobile ? 192 : 256;
  const R = mobile ? 60 : 80;
  const pos: number[] = [];
  const col: number[] = [];
  const idx: number[] = [];
  const c = new THREE.Color();

  // the top: rings out from the middle to the edge
  pos.push(0, height(0, 0), 0);
  groundColor(0, 0, c);
  col.push(c.r, c.g, c.b);
  for (let j = 1; j <= R; j++)
    for (let i = 0; i < N; i++) {
      const [x, z] = outlinePoint((i / N) * TAU, j / R);
      pos.push(x, height(x, z), z);
      groundColor(x, z, c);
      col.push(c.r, c.g, c.b);
    }
  const at = (j: number, i: number) =>
    j === 0 ? 0 : 1 + (j - 1) * N + (i % N);
  for (let j = 0; j < R; j++)
    for (let i = 0; i < N; i++) {
      const a = at(j, i);
      const b = at(j, i + 1);
      const cc = at(j + 1, i);
      const d = at(j + 1, i + 1);
      if (j > 0) idx.push(a, b, cc);
      idx.push(b, d, cc);
    }
  const top = new THREE.BufferGeometry();
  top.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  top.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
  top.setIndex(idx);
  top.computeVertexNormals();

  // the side and underside: a bowl of earth with layers in it, like a slice of garden lifted out
  const RW = 22;
  const wp: number[] = [];
  const wc: number[] = [];
  const wi: number[] = [];
  for (let i = 0; i <= N; i++) {
    const t = (i / N) * TAU;
    const [ex, ez] = outlinePoint(t);
    const he = height(ex, ez);
    for (let j = 0; j <= RW; j++) {
      const f = j / RW;
      const y = he + (BOTTOM - he) * f;
      const g = Math.max(0, (f - 0.08) / 0.92);
      const bump = (fbm(t * 9, f * 4) - 0.5) * 0.12 * smoothstep(0.02, 0.2, f);
      const [x, z] = outlinePoint(
        t,
        Math.sqrt(Math.max(0, 1 - g * g)) * (1 + bump),
      );
      wp.push(x, y, z);
      const depth = he - y;
      if (depth < 0.06) c.copy(COL.lip);
      else {
        c.copy(COL.soil).lerp(COL.soilDark, fbm(t * 4, y * 2));
        const s = Math.sin((y + (fbm(t * 6, y * 2) - 0.5) * 0.3) * 17);
        c.lerp(COL.band, smoothstep(0.55, 0.9, s) * 0.7);
        if (fbm(t * 34, y * 14, 2) > 0.7) c.lerp(COL.stone, 0.8);
        c.lerp(COL.under, smoothstep(0.45, 0.9, f));
      }
      wc.push(c.r, c.g, c.b);
    }
  }
  for (let i = 0; i < N; i++)
    for (let j = 0; j < RW; j++) {
      const a = i * (RW + 1) + j;
      const b = (i + 1) * (RW + 1) + j;
      wi.push(a, b, a + 1, b, b + 1, a + 1);
    }
  const wall = new THREE.BufferGeometry();
  wall.setAttribute("position", new THREE.Float32BufferAttribute(wp, 3));
  wall.setAttribute("color", new THREE.Float32BufferAttribute(wc, 3));
  wall.setIndex(wi);
  wall.computeVertexNormals();
  return { top, wall };
}

function Ground({ mobile }: { mobile: boolean }) {
  const parts = useMemo(() => {
    const { top, wall } = buildGround(mobile);
    return {
      top,
      wall,
      mat: new THREE.MeshStandardMaterial({
        vertexColors: true,
        roughness: 0.95,
      }),
    };
  }, [mobile]);
  const ground = useRef<THREE.Mesh>(null);
  useEffect(() => {
    const g = ground.current!;
    taps.set(g, noop);
    return () => {
      taps.delete(g);
    };
  }, []);
  return (
    <group>
      <mesh
        ref={ground}
        geometry={parts.top}
        material={parts.mat}
        receiveShadow
      />
      <mesh geometry={parts.wall} material={parts.mat} />
    </group>
  );
}

/* ------------------------------------------------------------------ wind */
/**
 * Makes an instanced material sway in the breeze. `along` is the axis of the shape that runs from where it's
 * fixed (0) to its free end (`reach`): grass bends more towards its tip, a leaf flutters more towards its point.
 * `shade` darkens the fixed end, as grass is darker low down where the light doesn't reach.
 */
function windy(
  mat: THREE.MeshStandardMaterial,
  o: {
    along: "x" | "y";
    reach: number;
    sway: number;
    shade?: [number, number];
  },
) {
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uTime = uTime;
    shader.vertexShader = shader.vertexShader
      .replace(
        "#include <common>",
        "#include <common>\nuniform float uTime;\nvarying float vReach;",
      )
      .replace(
        "#include <begin_vertex>",
        `#include <begin_vertex>
        float reach = clamp(position.${o.along} / ${o.reach.toFixed(4)}, 0.0, 1.0);
        vReach = reach;
        vec3 root = instanceMatrix[3].xyz;
        float phase = uTime * 1.6 + root.x * 1.3 + root.z * 0.9;
        float gust = 0.55 + 0.45 * sin(uTime * 0.42 + root.x * 0.3 - root.z * 0.2);
        vec2 push = vec2(sin(phase), 0.6 * cos(phase * 0.83 + 1.3)) * ${o.sway.toFixed(4)} * gust * reach * reach;
        transformed.xz += push / max(length(instanceMatrix[0].xyz), 1e-3);`,
      );
    if (o.shade)
      shader.fragmentShader = shader.fragmentShader
        .replace(
          "#include <common>",
          "#include <common>\nvarying float vReach;",
        )
        .replace(
          "#include <color_fragment>",
          `#include <color_fragment>
          diffuseColor.rgb *= mix(${o.shade[0].toFixed(3)}, ${o.shade[1].toFixed(3)}, vReach);`,
        );
  };
  mat.customProgramCacheKey = () =>
    `windy-${o.along}-${o.reach}-${o.sway}-${o.shade}`;
  return mat;
}

/** One blade of grass: a thin strip narrowing to a point and curving over, its normals facing up like the lawn. */
const BLADE_H = 0.2;
function bladeGeometry() {
  const rows = 4;
  const pos: number[] = [];
  const idx: number[] = [];
  for (let i = 0; i < rows; i++) {
    const f = i / rows;
    const w = 0.009 * (1 - f * 0.8);
    const lean = f * f * 0.05;
    pos.push(-w, f * BLADE_H, lean, w, f * BLADE_H, lean);
  }
  pos.push(0, BLADE_H, 0.05);
  for (let i = 0; i < rows - 1; i++) {
    const a = i * 2;
    idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
  }
  idx.push((rows - 1) * 2, (rows - 1) * 2 + 1, rows * 2);
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute(
    "normal",
    new THREE.Float32BufferAttribute(
      Array.from({ length: pos.length / 3 }, () => [0, 1, 0]).flat(),
      3,
    ),
  );
  g.setIndex(idx);
  return g;
}

/* ------------------------------------------------------------------ grass, stones and the stepping-stone path */
const PATH = [
  [0.75, 3.35],
  [0.55, 2.85],
  [0.42, 2.3],
  [0.38, 1.75],
  [0.28, 1.2],
  [0.12, 0.65],
  [-0.05, 0.1],
] as const;

function Grass({ mobile }: { mobile: boolean }) {
  const parts = useMemo(() => {
    const rand = rng(41);
    // clumps of blades, thick in the open lawn and thinning out where the chickens scratch
    const clumps = mobile ? 520 : 1100;
    const per = 8;
    const spots: [number, number, number][] = [];
    while (spots.length < clumps) {
      const t = rand() * TAU;
      const [x, z] = outlinePoint(t, Math.sqrt(rand()) * 0.95);
      if (pondD(x, z) < 1.15) continue;
      if (Math.hypot(x - COOP[0], z - COOP[1]) < 0.85) continue;
      if (Math.hypot(x - NEST[0], z - NEST[2]) < 0.6) continue;
      if (Math.hypot(x - TREE[0], z - TREE[1]) < 0.4) continue;
      if (Math.hypot(x - FLOWERS[0], z - FLOWERS[1]) < 0.8) continue;
      if (PATH.some(([px, pz]) => Math.hypot(x - px, z - pz) < 0.25)) continue;
      if (
        Math.hypot((x - YARD[0]) / 1.25, (z - YARD[1]) / 0.95) < 0.9 &&
        rand() < 0.85
      )
        continue;
      spots.push([x, z, rand()]);
    }
    const mat = windy(
      std("#ffffff", { roughness: 0.85, side: THREE.DoubleSide }),
      { along: "y", reach: BLADE_H, sway: 0.035, shade: [0.5, 1.12] },
    );
    const mesh = new THREE.InstancedMesh(bladeGeometry(), mat, clumps * per);
    const c = new THREE.Color();
    const GREENS = ["#5e9f37", "#74b443", "#8cc451", "#a3cf5c", "#6aa83c"];
    let n = 0;
    for (const [cx, cz, r] of spots) {
      const tall = 0.6 + r * 0.8;
      for (let k = 0; k < per; k++) {
        const a = rand() * TAU;
        const d = Math.sqrt(rand()) * 0.06;
        const x = cx + Math.cos(a) * d;
        const z = cz + Math.sin(a) * d;
        dummy.position.set(x, height(x, z) - 0.01, z);
        dummy.rotation.set(
          (rand() - 0.5) * 0.4,
          rand() * TAU,
          (rand() - 0.5) * 0.4,
        );
        dummy.scale.setScalar(tall * (0.65 + rand() * 0.5));
        dummy.updateMatrix();
        mesh.setMatrixAt(n, dummy.matrix);
        mesh.setColorAt(n, c.set(GREENS[Math.floor(rand() * GREENS.length)]));
        n++;
      }
    }

    // stones in the grass
    const stoneGeo = lumpy(new THREE.DodecahedronGeometry(1, 1), 0.35, 3);
    const stones = new THREE.InstancedMesh(
      stoneGeo,
      std("#b4ab9c", { roughness: 1 }),
      26,
    );
    for (let i = 0; i < 26; i++) {
      let x = 0;
      let z = 0;
      do {
        [x, z] = outlinePoint(rand() * TAU, 0.3 + rand() * 0.62);
      } while (pondD(x, z) < 1.2 || Math.hypot(x - NEST[0], z - NEST[2]) < 0.7);
      const s = 0.025 + rand() * 0.05;
      dummy.position.set(x, height(x, z), z);
      dummy.rotation.set(rand(), rand() * TAU, 0);
      dummy.scale.set(s * 1.3, s * 0.6, s);
      dummy.updateMatrix();
      stones.setMatrixAt(i, dummy.matrix);
      stones.setColorAt(
        i,
        c.set("#b4ab9c").multiplyScalar(0.85 + rand() * 0.3),
      );
    }

    // flat stepping stones from the front edge into the middle
    const stepGeo = lumpy(new THREE.CylinderGeometry(1, 1, 0.3, 12), 0.2, 9);
    const steps = new THREE.InstancedMesh(
      stepGeo,
      std("#c9c1b2", { roughness: 0.95 }),
      PATH.length,
    );
    PATH.forEach(([x, z], i) => {
      const s = 0.15 + 0.03 * Math.sin(i * 2.1);
      dummy.position.set(x, height(x, z) + 0.008, z);
      dummy.rotation.set(0, i * 0.9, 0);
      dummy.scale.set(s, 0.12, s * 0.85);
      dummy.updateMatrix();
      steps.setMatrixAt(i, dummy.matrix);
    });
    return { mesh, stones, steps };
  }, [mobile]);
  return (
    <group>
      <primitive object={parts.mesh} receiveShadow />
      <primitive object={parts.stones} castShadow receiveShadow />
      <primitive object={parts.steps} receiveShadow />
    </group>
  );
}

/* ------------------------------------------------------------------ the pond */
/** a second pad for another frog, one under a lotus, and a little one */
const PADS = [
  { x: -2.35, z: 1.85, r: 0.22 },
  { x: -2.75, z: 1.02, r: 0.2 },
  { x: -1.75, z: 0.78, r: 0.15 },
];
const LOTUS = PADS[1];

function Pond() {
  const parts = useMemo(() => {
    const rand = rng(7);
    const ripple = Array.from(
      { length: RIPPLE_MAX },
      () => new THREE.Vector3(0, 0, -1),
    );
    const water = new THREE.CircleGeometry(1, 72).rotateX(-Math.PI / 2);

    // rocks round the rim
    const rockGeo = lumpy(new THREE.DodecahedronGeometry(1, 1), 0.4, 5);
    const rocks = new THREE.InstancedMesh(
      rockGeo,
      std("#a59d90", { roughness: 1 }),
      22,
    );
    const c = new THREE.Color();
    for (let i = 0; i < 22; i++) {
      const a = (i / 22) * TAU + rand() * 0.2;
      const d = 1.0 + rand() * 0.1;
      const x = POND.x + Math.cos(a) * POND.rx * d;
      const z = POND.z + Math.sin(a) * POND.rz * d;
      const s = 0.06 + rand() * 0.09;
      dummy.position.set(x, height(x, z) + s * 0.15, z);
      dummy.rotation.set(rand(), rand() * TAU, rand() * 0.4);
      dummy.scale.set(s * 1.2, s * 0.7, s);
      dummy.updateMatrix();
      rocks.setMatrixAt(i, dummy.matrix);
      rocks.setColorAt(i, c.set("#a59d90").multiplyScalar(0.8 + rand() * 0.35));
    }

    // reeds and bulrushes on the far, left-hand bank
    const reedGeos: THREE.BufferGeometry[] = [];
    const headGeos: THREE.BufferGeometry[] = [];
    for (let i = 0; i < 18; i++) {
      const a = Math.PI * (0.95 + rand() * 0.6);
      const d = 0.9 + rand() * 0.14;
      const x = POND.x + Math.cos(a) * POND.rx * d;
      const z = POND.z + Math.sin(a) * POND.rz * d;
      const h = 0.35 + rand() * 0.3;
      const base = new THREE.Vector3(
        x,
        Math.min(height(x, z), WATER_Y) - 0.02,
        z,
      );
      const tip = base
        .clone()
        .add(
          new THREE.Vector3((rand() - 0.5) * 0.12, h, (rand() - 0.5) * 0.12),
        );
      reedGeos.push(limb(base, tip, 0.008, 0.004, 5));
      if (i % 3 === 0) {
        const hd = new THREE.CapsuleGeometry(0.018, 0.08, 3, 6);
        hd.translate(tip.x, tip.y - 0.07, tip.z);
        headGeos.push(hd);
      }
    }

    // a lotus flower: two rings of pink petals round a yellow middle
    const petal = new THREE.SphereGeometry(1, 10, 6);
    petal.scale(0.03, 0.075, 0.016);
    petal.translate(0, 0.06, 0);
    const petals: THREE.BufferGeometry[] = [];
    for (let ring = 0; ring < 2; ring++)
      for (let i = 0; i < 8; i++) {
        const g = petal.clone();
        g.rotateX(ring ? 0.75 : 0.32);
        g.rotateY((i / 8) * TAU + ring * 0.4);
        petals.push(g);
      }
    const lotus = mergeGeometries(petals)!;

    return {
      ripple,
      water,
      mat: pondMaterial({ uTime, uRipples: { value: ripple } }),
      rocks,
      reeds: mergeGeometries(reedGeos)!,
      heads: mergeGeometries(headGeos)!,
      reedMat: std("#5f8f3a"),
      headMat: std("#7a4b2a"),
      pad: padGeometry(1),
      padMat: std("#4f9d3e", { side: THREE.DoubleSide, roughness: 0.5 }),
      lotus,
      lotusMat: std("#f4a3bf", { roughness: 0.6 }),
      core: new THREE.SphereGeometry(0.022, 10, 8),
      coreMat: std("#f2c94c"),
    };
  }, []);

  useFrame(() => {
    const now = clock.now;
    parts.ripple.forEach((v, i) => {
      const r = ripples[ripples.length - 1 - i];
      if (r) v.set(r.x, r.z, now - r.at);
      else v.set(0, 0, -1);
    });
  });

  return (
    <group>
      <mesh
        geometry={parts.water}
        material={parts.mat}
        position={[POND.x, WATER_Y, POND.z]}
        scale={[POND.rx, 1, POND.rz]}
        renderOrder={2}
      />
      <primitive object={parts.rocks} castShadow receiveShadow />
      <mesh geometry={parts.reeds} material={parts.reedMat} castShadow />
      <mesh geometry={parts.heads} material={parts.headMat} castShadow />
      {PADS.map((p, i) => (
        <mesh
          key={i}
          geometry={parts.pad}
          material={parts.padMat}
          position={[p.x, WATER_Y + 0.008, p.z]}
          rotation={[0, i * 2.1, 0]}
          scale={p.r}
          receiveShadow
        />
      ))}
      <group position={[LOTUS.x + 0.04, WATER_Y + 0.01, LOTUS.z - 0.02]}>
        <mesh geometry={parts.lotus} material={parts.lotusMat} castShadow />
        <mesh
          geometry={parts.core}
          material={parts.coreMat}
          position={[0, 0.04, 0]}
        />
      </group>
    </group>
  );
}

/* ------------------------------------------------------------------ the lime tree */
/** The butterfly's leaf turns so its stalk points back to the tree. */
const LEAF_V = new THREE.Vector3(...LEAF);
const LEAF_TURN = Math.atan2(-(LEAF[2] - TREE[1]), LEAF[0] - TREE[0]);
/** where the leaf's twig joins the branch: the end of the twig in the butterfly's own model */
const TWIG_END = new THREE.Vector3(-0.44, -0.15, 0.02)
  .applyAxisAngle(Y, LEAF_TURN)
  .add(LEAF_V);

function Tree({ mobile }: { mobile: boolean }) {
  const parts = useMemo(() => {
    const rand = rng(23);
    const base = height(TREE[0], TREE[1]);
    const v = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
    const t0 = v(TREE[0], base - 0.05, TREE[1]);
    const t1 = v(TREE[0] - 0.04, 1.0, TREE[1] + 0.05);
    const t2 = v(TREE[0] + 0.04, 1.75, TREE[1] - 0.05);
    const fork = v(TREE[0] - 0.03, 0.92, TREE[1] + 0.04);
    const mid = fork
      .clone()
      .lerp(TWIG_END, 0.55)
      .add(v(0, 0.08, 0));
    const wood = mergeGeometries([
      limb(t0, t1, 0.13, 0.1),
      limb(t1, t2, 0.1, 0.07),
      limb(fork, mid, 0.045, 0.028),
      limb(mid, TWIG_END, 0.028, 0.01),
      limb(
        v(TREE[0], 1.45, TREE[1]),
        v(TREE[0] - 0.55, 1.95, TREE[1] + 0.3),
        0.05,
        0.025,
      ),
      limb(
        v(TREE[0], 1.55, TREE[1]),
        v(TREE[0] + 0.6, 2.05, TREE[1] - 0.2),
        0.05,
        0.025,
      ),
      limb(t2, v(TREE[0], 2.35, TREE[1] - 0.55), 0.06, 0.025),
    ])!;

    // the crown: dark, glossy clumps, as citrus trees have
    const CLUMPS: [number, number, number, number][] = [
      [0, 2.35, -0.05, 0.75],
      [-0.55, 2.05, 0.3, 0.55],
      [0.55, 2.1, 0.25, 0.55],
      [0.1, 2.15, -0.6, 0.6],
      [-0.4, 2.3, -0.45, 0.5],
      [0.4, 2.6, -0.25, 0.5],
      [-0.1, 2.75, 0.05, 0.45],
    ];
    // dark shade inside, so there are no holes to see through between the leaves
    const clumps = CLUMPS.map(([x, y, z, s], i) => {
      const g = lumpy(new THREE.IcosahedronGeometry(1, 2), 0.3, i * 3.1);
      g.scale(s * 0.84, s * 0.7, s * 0.84);
      g.translate(TREE[0] + x, y, TREE[1] + z);
      return g;
    });
    const crown = mergeGeometries(clumps)!;
    const cc = new THREE.Color();
    const cp = crown.attributes.position;
    const ccol = new Float32Array(cp.count * 3);
    for (let i = 0; i < cp.count; i++) {
      const n = fbm(cp.getX(i) * 3, cp.getY(i) * 3 + cp.getZ(i) * 2);
      cc.set("#24561f").lerp(srgb("#356f2c"), clamp01((n - 0.35) * 2.2));
      ccol.set([cc.r, cc.g, cc.b], i * 3);
    }
    crown.setAttribute("color", new THREE.BufferAttribute(ccol, 3));

    // thousands of glossy leaves over the clumps, each folded a little along its middle, fluttering in the wind
    const LEAF_LEN = 0.12;
    const leafOutline = new THREE.Shape();
    leafOutline.moveTo(0, 0);
    leafOutline.bezierCurveTo(0.02, 0.03, 0.08, 0.034, LEAF_LEN, 0);
    leafOutline.bezierCurveTo(0.08, -0.034, 0.02, -0.03, 0, 0);
    const crownLeaf = new THREE.ShapeGeometry(leafOutline, 4);
    const lp = crownLeaf.attributes.position;
    for (let i = 0; i < lp.count; i++) lp.setZ(i, -Math.abs(lp.getY(i)) * 0.5);
    crownLeaf.computeVertexNormals();
    const LEAVES = mobile ? 1500 : 2800;
    const foliage = new THREE.InstancedMesh(
      crownLeaf,
      windy(std("#ffffff", { roughness: 0.42, side: THREE.DoubleSide }), {
        along: "x",
        reach: LEAF_LEN,
        sway: 0.018,
        shade: [0.78, 1.04],
      }),
      LEAVES,
    );
    const weights = CLUMPS.map(([, , , s]) => s * s);
    const total = weights.reduce((a, b) => a + b, 0);
    const GLOSS = [
      "#2f7a2e",
      "#3a8a34",
      "#46963b",
      "#53a443",
      "#3f8f37",
      "#7dbd55",
    ];
    const dir = new THREE.Vector3();
    const at = new THREE.Vector3();
    for (let i = 0; i < LEAVES; i++) {
      let pick = rand() * total;
      let k = 0;
      while (pick > weights[k] && k < CLUMPS.length - 1) pick -= weights[k++];
      const [x, y, z, s] = CLUMPS[k];
      dir.set(rand() * 2 - 1, rand() * 1.7 - 0.7, rand() * 2 - 1).normalize();
      const r = s * (0.82 + rand() * 0.2);
      at.set(
        TREE[0] + x + dir.x * r,
        y + dir.y * r * 0.8,
        TREE[1] + z + dir.z * r,
      );
      dummy.position.copy(at);
      dummy.lookAt(at.add(dir));
      dummy.rotateZ(rand() * TAU);
      dummy.rotateX((rand() - 0.5) * 0.9);
      dummy.scale.setScalar(0.8 + rand() * 0.45);
      dummy.updateMatrix();
      foliage.setMatrixAt(i, dummy.matrix);
      foliage.setColorAt(
        i,
        cc.set(GLOSS[i % 9 === 0 ? 5 : Math.floor(rand() * 5)]),
      );
    }

    // limes hanging round the lower half of the crown
    const limes = new THREE.InstancedMesh(
      new THREE.SphereGeometry(1, 12, 9),
      std("#a6cc3c", { roughness: 0.45 }),
      14,
    );
    for (let i = 0; i < 14; i++) {
      const [x, y, z, s] = CLUMPS[i % CLUMPS.length];
      const a = rand() * TAU;
      const dir = v(Math.cos(a), -0.2 - rand() * 0.5, Math.sin(a)).normalize();
      dummy.position.set(
        TREE[0] + x + dir.x * s * 0.92,
        y + dir.y * s * 0.82,
        TREE[1] + z + dir.z * s * 0.92,
      );
      dummy.rotation.set(rand(), rand(), 0);
      dummy.scale.set(0.045, 0.052, 0.045);
      dummy.updateMatrix();
      limes.setMatrixAt(i, dummy.matrix);
      limes.setColorAt(i, cc.set(i % 4 === 0 ? "#d8e05a" : "#8fbf35"));
    }

    // a few more leaves along the butterfly's branch, so its leaf isn't the only one
    const leafShape = new THREE.Shape();
    leafShape.moveTo(0, 0);
    leafShape.bezierCurveTo(0.05, 0.06, 0.2, 0.07, 0.28, 0);
    leafShape.bezierCurveTo(0.2, -0.07, 0.05, -0.06, 0, 0);
    const leaf = new THREE.ShapeGeometry(leafShape, 6).rotateX(-Math.PI / 2);
    const leaves = new THREE.InstancedMesh(
      leaf,
      std("#468f37", { side: THREE.DoubleSide, roughness: 0.55 }),
      9,
    );
    for (let i = 0; i < 9; i++) {
      const u = 0.2 + (i / 9) * 0.6;
      const p =
        i % 2
          ? fork.clone().lerp(mid, u * 1.4)
          : mid.clone().lerp(TWIG_END, u * 0.7);
      dummy.position.copy(p).add(v(0, 0.015, 0));
      dummy.rotation.set(
        (rand() - 0.5) * 0.6,
        LEAF_TURN + (i % 2 ? 1 : -1) * (0.9 + rand() * 0.8),
        (rand() - 0.3) * 0.5,
      );
      dummy.scale.setScalar(0.75 + rand() * 0.35);
      dummy.updateMatrix();
      leaves.setMatrixAt(i, dummy.matrix);
    }

    return {
      wood,
      woodMat: std("#7b5a3f", { roughness: 0.95 }),
      crown,
      crownMat: new THREE.MeshStandardMaterial({
        vertexColors: true,
        roughness: 0.8,
      }),
      foliage,
      limes,
      leaves,
      // the crown wobbles round its own middle
      pivot: v(TREE[0], 1.6, TREE[1]),
    };
  }, [mobile]);

  const top = useRef<THREE.Group>(null);
  useEffect(() => {
    const g = top.current!;
    taps.set(g, tapped(g));
    return () => {
      taps.delete(g);
    };
  }, []);
  useFrame(() => {
    const g = top.current!;
    jelly(g, wobble(ageOf(g)), 0.6);
    // the whole crown leans a touch in the breeze
    const t = clock.now;
    g.rotation.set(Math.sin(t * 0.37) * 0.008, 0, Math.sin(t * 0.5) * 0.012);
  });

  return (
    <group>
      <mesh
        geometry={parts.wood}
        material={parts.woodMat}
        castShadow
        receiveShadow
      />
      <primitive object={parts.leaves} castShadow />
      <group ref={top} position={parts.pivot}>
        <group position={parts.pivot.clone().negate()}>
          <mesh
            geometry={parts.crown}
            material={parts.crownMat}
            receiveShadow
          />
          <primitive object={parts.foliage} castShadow receiveShadow />
          <primitive object={parts.limes} castShadow />
        </group>
      </group>
    </group>
  );
}

/* ------------------------------------------------------------------ the coop and the nest */
/** Paints a piece one colour, ready to merge with the others into a single mesh. */
function paint(g: THREE.BufferGeometry, color: THREE.ColorRepresentation) {
  const flat = g.index ? g.toNonIndexed() : g;
  const c = new THREE.Color(color);
  const n = flat.attributes.position.count;
  const rgb = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) rgb.set([c.r, c.g, c.b], i * 3);
  flat.setAttribute("color", new THREE.BufferAttribute(rgb, 3));
  return flat;
}
const boxAt = (
  w: number,
  h: number,
  d: number,
  at: [number, number, number],
  color: THREE.ColorRepresentation,
) => paint(new THREE.BoxGeometry(w, h, d).translate(...at), color);

const COOP_WOOD = ["#d99a56", "#cf8e4b", "#e2a663", "#c98647", "#d6964f"];
const TRIM = "#f5ead3";
const DARK_WOOD = "#8a5b36";
const ROOF = ["#c8493a", "#bb4134", "#cf5242"];
const COOP_TURN = Math.atan2(NEST[0] - COOP[0], NEST[2] - COOP[1]);
const COOP_Y = height(COOP[0], COOP[1]) - 0.02;
/** ground height under a point given in the coop's own space, measured from the coop's floor level */
const coopGround = (x: number, z: number) => {
  const c = Math.cos(COOP_TURN);
  const s = Math.sin(COOP_TURN);
  return height(COOP[0] + x * c + z * s, COOP[1] - x * s + z * c) - COOP_Y;
};

/**
 * A little wooden henhouse on legs: board walls with gaps between the planks, cream trim on the corners, a
 * shingled gable roof, a door left open, a window with a flower box, a nesting box on the side and a ramp with
 * cleats for little feet. Front faces the nest.
 */
function buildCoop() {
  const rand = rng(53);
  const W = 1.0;
  const D = 0.85;
  const H = 0.6;
  const LEG = 0.32;
  const RISE = 0.38;
  const TOP = LEG + H;
  const RIDGE = TOP + RISE;
  const pieces: THREE.BufferGeometry[] = [];
  const wood = () =>
    new THREE.Color(
      COOP_WOOD[Math.floor(rand() * COOP_WOOD.length)],
    ).multiplyScalar(0.94 + rand() * 0.1);
  /** height of the roof's underside above a point x across the front */
  const roofAt = (x: number) =>
    TOP + RISE * Math.max(0, 1 - Math.abs(x) / (W / 2));

  // corner posts run from the ground to the eaves and double as the trim
  for (const sx of [-1, 1])
    for (const sz of [-1, 1])
      pieces.push(
        boxAt(
          0.075,
          TOP + 0.01,
          0.075,
          [sx * (W / 2), (TOP + 0.01) / 2, sz * (D / 2)],
          TRIM,
        ),
      );
  // the floor, and a dark inside that shows through the gaps and the doorway
  pieces.push(boxAt(W + 0.07, 0.05, D + 0.07, [0, LEG, 0], DARK_WOOD));
  pieces.push(boxAt(W - 0.05, H, D - 0.05, [0, LEG + H / 2, 0], "#3a2516"));
  const core = new THREE.Shape();
  core.moveTo(-W / 2 + 0.03, 0);
  core.lineTo(W / 2 - 0.03, 0);
  core.lineTo(0, RISE - 0.02);
  core.closePath();
  pieces.push(
    paint(
      new THREE.ExtrudeGeometry(core, {
        depth: D - 0.05,
        bevelEnabled: false,
      }).translate(0, TOP, -(D - 0.05) / 2),
      "#3a2516",
    ),
  );

  // the walls: one plank at a time, with a hole left for the door and the window
  const DOOR = { x0: -0.34, x1: -0.06, y0: LEG, y1: LEG + 0.42 };
  const WINDOW = { x0: 0.13, x1: 0.37, y0: LEG + 0.25, y1: LEG + 0.45 };
  const walls: {
    span: number;
    face: (
      u: number,
      y0: number,
      y1: number,
      w: number,
    ) => THREE.BufferGeometry;
    front?: boolean;
    gable: boolean;
  }[] = [
    {
      span: W,
      gable: true,
      front: true,
      face: (u, y0, y1, w) =>
        new THREE.BoxGeometry(w, y1 - y0, 0.024).translate(
          u,
          (y0 + y1) / 2,
          D / 2 + 0.012,
        ),
    },
    {
      span: W,
      gable: true,
      face: (u, y0, y1, w) =>
        new THREE.BoxGeometry(w, y1 - y0, 0.024).translate(
          u,
          (y0 + y1) / 2,
          -D / 2 - 0.012,
        ),
    },
    {
      span: D,
      gable: false,
      face: (u, y0, y1, w) =>
        new THREE.BoxGeometry(0.024, y1 - y0, w).translate(
          W / 2 + 0.012,
          (y0 + y1) / 2,
          u,
        ),
    },
    {
      span: D,
      gable: false,
      face: (u, y0, y1, w) =>
        new THREE.BoxGeometry(0.024, y1 - y0, w).translate(
          -W / 2 - 0.012,
          (y0 + y1) / 2,
          u,
        ),
    },
  ];
  for (const wall of walls) {
    const n = Math.round(wall.span / 0.1);
    const step = wall.span / n;
    for (let k = 0; k < n; k++) {
      const u0 = -wall.span / 2 + k * step + 0.004;
      const u1 = u0 + step - 0.008;
      const u = (u0 + u1) / 2;
      const top = wall.gable
        ? roofAt(Math.max(Math.abs(u0), Math.abs(u1))) - 0.01
        : TOP;
      let spans: [number, number][] = [[LEG + 0.025, top]];
      if (wall.front)
        for (const hole of [DOOR, WINDOW]) {
          if (u1 <= hole.x0 || u0 >= hole.x1) continue;
          spans = spans.flatMap(([a, b]) => {
            const out: [number, number][] = [];
            if (hole.y0 > a) out.push([a, Math.min(b, hole.y0)]);
            if (hole.y1 < b) out.push([Math.max(a, hole.y1), b]);
            return out;
          });
        }
      const c = wood();
      for (const [a, b] of spans)
        if (b - a > 0.01) pieces.push(paint(wall.face(u, a, b, u1 - u0), c));
    }
  }

  // the roof: rows of shingles down each side, each row standing a little proud of the one below, and a ridge cap
  const OVER = 0.13;
  const slope = Math.atan2(RISE, W / 2);
  const L = (W / 2 + OVER) / Math.cos(slope);
  const ROWS = 6;
  for (const s of [-1, 1])
    for (let i = 0; i < ROWS; i++) {
      const d = (i + 0.5) * (L / ROWS);
      const g = new THREE.BoxGeometry((L / ROWS) * 1.18, 0.028, D + 2 * OVER);
      g.rotateZ(-s * (slope + 0.07));
      g.translate(
        s * Math.cos(slope) * d,
        RIDGE + 0.035 - Math.sin(slope) * d,
        0,
      );
      pieces.push(
        paint(
          g,
          new THREE.Color(
            ROOF[(i + (s > 0 ? 1 : 0)) % ROOF.length],
          ).multiplyScalar(0.95 + rand() * 0.08),
        ),
      );
    }
  pieces.push(
    boxAt(0.1, 0.055, D + 2 * OVER + 0.02, [0, RIDGE + 0.06, 0], "#9e352b"),
  );
  // cream boards along the roof's edges at both ends
  for (const zf of [-1, 1])
    for (const s of [-1, 1]) {
      const g = new THREE.BoxGeometry(L, 0.055, 0.025);
      g.rotateZ(-s * slope);
      g.translate(
        s * Math.cos(slope) * (L / 2),
        RIDGE + 0.005 - Math.sin(slope) * (L / 2),
        zf * (D / 2 + OVER - 0.005),
      );
      pieces.push(paint(g, TRIM));
    }

  // a round vent in the front gable
  const ventY = TOP + RISE * 0.42;
  pieces.push(
    paint(
      new THREE.CylinderGeometry(0.055, 0.055, 0.02, 20)
        .rotateX(Math.PI / 2)
        .translate(0, ventY, D / 2 + 0.026),
      "#2b1a10",
    ),
  );
  pieces.push(
    paint(
      new THREE.TorusGeometry(0.06, 0.013, 8, 24).translate(
        0,
        ventY,
        D / 2 + 0.034,
      ),
      TRIM,
    ),
  );
  for (const dy of [-0.025, 0, 0.025])
    pieces.push(boxAt(0.1, 0.008, 0.01, [0, ventY + dy, D / 2 + 0.036], TRIM));

  // the doorway's frame, and the door itself standing half open on its hinges
  const zf = D / 2 + 0.03;
  pieces.push(boxAt(0.03, 0.44, 0.03, [DOOR.x0 - 0.012, LEG + 0.22, zf], TRIM));
  pieces.push(boxAt(0.03, 0.44, 0.03, [DOOR.x1 + 0.012, LEG + 0.22, zf], TRIM));
  pieces.push(
    boxAt(
      0.34,
      0.035,
      0.03,
      [(DOOR.x0 + DOOR.x1) / 2, DOOR.y1 + 0.018, zf],
      TRIM,
    ),
  );
  const door: THREE.BufferGeometry[] = [];
  for (let k = 0; k < 3; k++)
    door.push(boxAt(0.085, 0.39, 0.022, [0.045 + k * 0.09, 0.2, 0], wood()));
  for (const y of [0.08, 0.32])
    door.push(boxAt(0.26, 0.035, 0.016, [0.135, y, 0.018], DARK_WOOD));
  const brace = new THREE.BoxGeometry(0.3, 0.03, 0.014);
  brace.rotateZ(Math.atan2(0.24, 0.24));
  door.push(paint(brace.translate(0.135, 0.2, 0.018), DARK_WOOD));
  for (const g of door) {
    g.rotateY(-2.15);
    g.translate(DOOR.x0 - 0.012, LEG + 0.02, zf);
    pieces.push(g);
  }

  // the window: blue glass, a cream frame with a cross, and a box of flowers under the sill
  const wx = (WINDOW.x0 + WINDOW.x1) / 2;
  const wy = (WINDOW.y0 + WINDOW.y1) / 2;
  pieces.push(boxAt(0.24, 0.2, 0.01, [wx, wy, D / 2 + 0.01], "#9fd0dc"));
  pieces.push(boxAt(0.29, 0.03, 0.03, [wx, WINDOW.y1 + 0.012, zf], TRIM));
  pieces.push(boxAt(0.29, 0.03, 0.03, [wx, WINDOW.y0 - 0.012, zf], TRIM));
  pieces.push(boxAt(0.03, 0.23, 0.03, [WINDOW.x0 - 0.012, wy, zf], TRIM));
  pieces.push(boxAt(0.03, 0.23, 0.03, [WINDOW.x1 + 0.012, wy, zf], TRIM));
  pieces.push(boxAt(0.016, 0.2, 0.02, [wx, wy, zf - 0.004], TRIM));
  pieces.push(boxAt(0.24, 0.016, 0.02, [wx, wy, zf - 0.004], TRIM));
  pieces.push(
    boxAt(0.3, 0.06, 0.07, [wx, WINDOW.y0 - 0.06, D / 2 + 0.06], DARK_WOOD),
  );
  ["#ff7aa8", "#ffd83d", "#f2553c", "#ffffff", "#ffb12e"].forEach((c, i) => {
    const x = wx - 0.11 + i * 0.055;
    pieces.push(
      paint(
        new THREE.SphereGeometry(0.03, 8, 6).translate(
          x,
          WINDOW.y0 - 0.02,
          D / 2 + 0.06,
        ),
        "#4f9a3a",
      ),
    );
    pieces.push(
      paint(
        new THREE.SphereGeometry(0.02, 8, 6).translate(
          x + 0.01,
          WINDOW.y0 + 0.01,
          D / 2 + 0.07,
        ),
        c,
      ),
    );
  });

  // a nesting box on the side, under its own little sloping roof
  const NB = { x: W / 2 + 0.11, y: LEG + 0.24, w: 0.22, h: 0.26, d: 0.5 };
  for (let k = 0; k < 3; k++)
    pieces.push(
      boxAt(
        NB.w,
        NB.h / 3 - 0.008,
        NB.d,
        [NB.x, NB.y - NB.h / 2 + (k + 0.5) * (NB.h / 3), 0],
        wood(),
      ),
    );
  const lid = new THREE.BoxGeometry(NB.w + 0.09, 0.028, NB.d + 0.08);
  lid.rotateZ(-0.42);
  pieces.push(
    paint(lid.translate(NB.x + 0.01, NB.y + NB.h / 2 + 0.03, 0), ROOF[0]),
  );
  for (const sz of [-1, 1]) {
    const strut = limb(
      new THREE.Vector3(W / 2 + 0.01, NB.y - 0.28, sz * 0.18),
      new THREE.Vector3(NB.x + 0.07, NB.y - NB.h / 2, sz * 0.18),
      0.012,
      0.012,
      5,
    );
    pieces.push(paint(strut, DARK_WOOD));
  }

  // diagonal braces between the legs
  for (const sx of [-1, 1])
    pieces.push(
      paint(
        limb(
          new THREE.Vector3(sx * (W / 2), 0.04, -D / 2 + 0.04),
          new THREE.Vector3(sx * (W / 2), LEG - 0.03, D / 2 - 0.04),
          0.014,
          0.014,
          5,
        ),
        DARK_WOOD,
      ),
    );
  pieces.push(
    paint(
      limb(
        new THREE.Vector3(-W / 2 + 0.04, 0.04, -D / 2),
        new THREE.Vector3(W / 2 - 0.04, LEG - 0.03, -D / 2),
        0.014,
        0.014,
        5,
      ),
      DARK_WOOD,
    ),
  );

  // the ramp from the doorway to the ground, with cleats so little feet don't slip
  const dx = (DOOR.x0 + DOOR.x1) / 2;
  const from = new THREE.Vector3(dx, LEG + 0.02, D / 2 + 0.03);
  const to = new THREE.Vector3(
    dx,
    coopGround(dx, D / 2 + 0.66) + 0.01,
    D / 2 + 0.66,
  );
  const along = to.clone().sub(from);
  const tilt = Math.atan2(-along.y, along.z);
  const ramp = new THREE.BoxGeometry(0.24, 0.025, along.length());
  ramp.rotateX(tilt);
  pieces.push(
    paint(
      ramp.translate(...from.clone().add(to).multiplyScalar(0.5).toArray()),
      wood(),
    ),
  );
  for (let k = 1; k <= 5; k++) {
    const p = from.clone().lerp(to, k / 6.2);
    const cleat = new THREE.BoxGeometry(0.24, 0.018, 0.022);
    cleat.rotateX(tilt);
    pieces.push(paint(cleat.translate(p.x, p.y + 0.02, p.z), DARK_WOOD));
  }

  return mergeGeometries(pieces)!;
}

/** A metal feeder and a water dish in the yard, with grain spilled round the feeder. */
function buildYard() {
  const rand = rng(61);
  const metal: THREE.BufferGeometry[] = [];
  const at = (x: number, z: number) => coopGround(x, z);
  const fx = 0.68;
  const fz = 0.7;
  const fy = at(fx, fz);
  metal.push(
    paint(
      new THREE.CylinderGeometry(0.115, 0.12, 0.03, 24).translate(
        fx,
        fy + 0.015,
        fz,
      ),
      "#b9c2c6",
    ),
  );
  metal.push(
    paint(
      new THREE.CylinderGeometry(0.065, 0.065, 0.17, 20).translate(
        fx,
        fy + 0.115,
        fz,
      ),
      "#a7b1b6",
    ),
  );
  metal.push(
    paint(
      new THREE.ConeGeometry(0.085, 0.07, 20).translate(fx, fy + 0.235, fz),
      "#c3cbcf",
    ),
  );
  metal.push(
    paint(
      new THREE.TorusGeometry(0.03, 0.006, 6, 14).translate(fx, fy + 0.28, fz),
      "#8d979c",
    ),
  );
  const plain: THREE.BufferGeometry[] = [];
  const wx = -0.72;
  const wz = 0.62;
  const wy = at(wx, wz);
  plain.push(
    paint(
      new THREE.CylinderGeometry(0.1, 0.09, 0.04, 24).translate(
        wx,
        wy + 0.02,
        wz,
      ),
      "#e0533f",
    ),
  );
  plain.push(
    paint(
      new THREE.CylinderGeometry(0.084, 0.084, 0.005, 24).translate(
        wx,
        wy + 0.038,
        wz,
      ),
      "#8fd0e3",
    ),
  );
  for (let i = 0; i < 46; i++) {
    const a = rand() * TAU;
    const r = 0.12 + Math.sqrt(rand()) * 0.22;
    const x = fx + Math.cos(a) * r;
    const z = fz + Math.sin(a) * r;
    plain.push(
      paint(
        new THREE.SphereGeometry(0.007, 5, 4).translate(x, at(x, z) + 0.004, z),
        rand() < 0.5 ? "#e8c35a" : "#c9953f",
      ),
    );
  }
  return { metal: mergeGeometries(metal)!, plain: mergeGeometries(plain)! };
}

function Coop() {
  const parts = useMemo(() => {
    const yard = buildYard();
    return {
      coop: buildCoop(),
      mat: new THREE.MeshStandardMaterial({
        vertexColors: true,
        roughness: 0.82,
      }),
      metal: yard.metal,
      metalMat: new THREE.MeshStandardMaterial({
        vertexColors: true,
        roughness: 0.38,
        metalness: 0.65,
      }),
      plain: yard.plain,
      plainMat: new THREE.MeshStandardMaterial({
        vertexColors: true,
        roughness: 0.5,
      }),
    };
  }, []);
  const g = useRef<THREE.Group>(null);
  useEffect(() => {
    const o = g.current!;
    taps.set(o, tapped(o));
    return () => {
      taps.delete(o);
    };
  }, []);
  useFrame(() => jelly(g.current!, wobble(ageOf(g.current!)), 0.5));
  return (
    <group position={[COOP[0], COOP_Y, COOP[1]]} rotation={[0, COOP_TURN, 0]}>
      <group ref={g}>
        <mesh
          geometry={parts.coop}
          material={parts.mat}
          castShadow
          receiveShadow
        />
      </group>
      <mesh
        geometry={parts.metal}
        material={parts.metalMat}
        castShadow
        receiveShadow
      />
      <mesh
        geometry={parts.plain}
        material={parts.plainMat}
        castShadow
        receiveShadow
      />
    </group>
  );
}

/** A white picket fence round the back of the garden, behind the coop. */
function Fence() {
  const geo = useMemo(() => {
    const rand = rng(91);
    const pieces: THREE.BufferGeometry[] = [];
    const T0 = -2.62;
    const T1 = -1.3;
    const RHO = 0.93;
    const pointAt = (t: number) => {
      const [x, z] = outlinePoint(t, RHO);
      return new THREE.Vector3(x, height(x, z), z);
    };
    // walk along the curve in even steps, a picket at each
    const pts: THREE.Vector3[] = [];
    let last = pointAt(T0);
    pts.push(last);
    for (let t = T0; t < T1; t += 0.001) {
      const p = pointAt(t);
      if (p.distanceTo(last) >= 0.085) {
        pts.push(p);
        last = p;
      }
    }
    const white = (k = 1) =>
      new THREE.Color("#f3eee4").multiplyScalar(k * (0.94 + rand() * 0.07));
    pts.forEach((p, i) => {
      const post = i % 6 === 0;
      const h = post ? 0.3 : 0.24 + 0.01 * Math.sin(i * 1.7);
      const w = post ? 0.045 : 0.032;
      const next = pts[Math.min(i + 1, pts.length - 1)];
      const prev = pts[Math.max(i - 1, 0)];
      const yaw = Math.atan2(next.x - prev.x, next.z - prev.z) + Math.PI / 2;
      const picket = new THREE.BoxGeometry(w, h, 0.014);
      const tip = new THREE.ConeGeometry(w * 0.72, 0.04, 4)
        .rotateY(Math.PI / 4)
        .scale(1, 1, 0.3)
        .translate(0, h / 2 + 0.02, 0);
      for (const g of [picket, tip]) {
        g.rotateY(yaw);
        g.translate(p.x, p.y + h / 2 - 0.02, p.z);
        pieces.push(paint(g, white(post ? 0.97 : 1)));
      }
    });
    // two rails behind the pickets
    for (const y of [0.07, 0.18])
      for (let i = 0; i < pts.length - 1; i++) {
        const a = pts[i].clone();
        const b = pts[i + 1].clone();
        a.y += y;
        b.y += y;
        const toOut = new THREE.Vector3(a.x, 0, a.z)
          .normalize()
          .multiplyScalar(0.014);
        pieces.push(
          paint(limb(a.add(toOut), b.add(toOut), 0.011, 0.011, 4), white(0.9)),
        );
      }
    return mergeGeometries(pieces)!;
  }, []);
  const mat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.75 }),
    [],
  );
  return <mesh geometry={geo} material={mat} castShadow receiveShadow />;
}

/** A bed of straw in front of the coop, big enough for the hen and her egg. */
const BED = new THREE.Vector3(NEST[0] - 0.14, 0, NEST[2] - 0.08);
BED.y = height(BED.x, BED.z);
const STRAWS = [
  "#ecc96e",
  "#d8ab4f",
  "#c4953f",
  "#f3dc98",
  "#b98a3c",
  "#cdb35c",
];

/**
 * The nest: a low ring of packed straw round a soft floor of it, with loose strands woven over the ring and
 * lying across the floor, and a few strays kicked out onto the grass.
 */
function Nest({ mobile }: { mobile: boolean }) {
  const parts = useMemo(() => {
    const rand = rng(17);
    const R = 0.36;
    const tex = strawTexture();
    const ringTex = tex.clone();
    ringTex.repeat.set(7, 1);
    ringTex.needsUpdate = true;
    const floorTex = tex.clone();
    floorTex.repeat.set(2.5, 2.5);
    floorTex.needsUpdate = true;
    const rim = new THREE.TorusGeometry(R, 0.07, 10, 48).rotateX(Math.PI / 2);
    rim.scale(1, 0.5, 1);

    // one strand: a thin, slightly bowed tube a unit long, laid along x and sized per copy
    const bow = new THREE.QuadraticBezierCurve3(
      new THREE.Vector3(-0.5, 0, 0),
      new THREE.Vector3(0, 0.05, 0.02),
      new THREE.Vector3(0.5, 0, 0),
    );
    const blade = new THREE.TubeGeometry(bow, 6, 0.017, 4, false);
    const ring = mobile ? 520 : 1100;
    const floor = mobile ? 200 : 420;
    const stray = mobile ? 40 : 80;
    const straw = new THREE.InstancedMesh(
      blade,
      new THREE.MeshStandardMaterial({ roughness: 0.75 }),
      ring + floor + stray,
    );
    const c = new THREE.Color();
    let n = 0;
    const put = (
      x: number,
      y: number,
      z: number,
      yaw: number,
      pitch: number,
      len: number,
    ) => {
      dummy.position.set(x, y, z);
      dummy.rotation.set(rand() * TAU, yaw, pitch, "YZX");
      dummy.scale.setScalar(len);
      dummy.updateMatrix();
      straw.setMatrixAt(n, dummy.matrix);
      straw.setColorAt(
        n++,
        c
          .set(STRAWS[Math.floor(rand() * STRAWS.length)])
          .multiplyScalar(0.85 + rand() * 0.25),
      );
    };
    // woven round the ring, crossing it at a slant, mostly over its top
    for (let i = 0; i < ring; i++) {
      const a = rand() * TAU;
      const v = -0.25 + rand() * (Math.PI + 0.5);
      const rr = R + Math.cos(v) * 0.072;
      put(
        Math.cos(a) * rr,
        0.02 + Math.max(Math.sin(v), -0.2) * 0.037,
        Math.sin(a) * rr,
        -a - Math.PI / 2 + (rand() - 0.5) * 1.1,
        (rand() - 0.5) * 0.35,
        0.07 + rand() * 0.11,
      );
    }
    // across the floor every which way
    for (let i = 0; i < floor; i++) {
      const a = rand() * TAU;
      const r = Math.sqrt(rand()) * (R - 0.02);
      put(
        Math.cos(a) * r,
        0.012 + rand() * 0.01,
        Math.sin(a) * r,
        rand() * TAU,
        (rand() - 0.5) * 0.12,
        0.06 + rand() * 0.1,
      );
    }
    // strays on the grass, pointing out
    for (let i = 0; i < stray; i++) {
      const a = rand() * TAU;
      const r = R + 0.08 + rand() * 0.14;
      put(
        Math.cos(a) * r,
        0.006,
        Math.sin(a) * r,
        -a + (rand() - 0.5) * 1.4,
        (rand() - 0.5) * 0.1,
        0.08 + rand() * 0.12,
      );
    }
    straw.instanceMatrix.needsUpdate = true;
    return {
      rim,
      rimMat: new THREE.MeshStandardMaterial({
        map: ringTex,
        bumpMap: ringTex,
        bumpScale: 2,
        roughness: 0.95,
      }),
      base: new THREE.CircleGeometry(R + 0.04, 40).rotateX(-Math.PI / 2),
      baseMat: new THREE.MeshStandardMaterial({
        map: floorTex,
        color: "#d9c39a",
        roughness: 1,
      }),
      straw,
    };
  }, [mobile]);
  return (
    <group position={BED}>
      <mesh
        geometry={parts.base}
        material={parts.baseMat}
        position={[0, 0.008, 0]}
        receiveShadow
      />
      <mesh
        geometry={parts.rim}
        material={parts.rimMat}
        position={[0, 0.02, 0]}
        castShadow
        receiveShadow
      />
      <primitive object={parts.straw} receiveShadow />
    </group>
  );
}

/* ------------------------------------------------------------------ the flower bed */
function Flowers() {
  const parts = useMemo(() => {
    const rand = rng(31);
    const N = 36;
    const stems = new THREE.InstancedMesh(
      new THREE.CylinderGeometry(0.008, 0.01, 1, 5).translate(0, 0.5, 0),
      std("#4f8f34"),
      N,
    );
    const head = new THREE.CylinderGeometry(1, 0.55, 0.3, 12);
    const heads = new THREE.InstancedMesh(
      head,
      std("#ffffff", { roughness: 0.7 }),
      N,
    );
    const cores = new THREE.InstancedMesh(
      new THREE.SphereGeometry(1, 8, 6),
      std("#7a4a1c"),
      N,
    );
    const COLS = [
      "#ff7aa8",
      "#ffb12e",
      "#ffd83d",
      "#f2553c",
      "#c86de0",
      "#ffffff",
    ];
    const c = new THREE.Color();
    for (let i = 0; i < N; i++) {
      const a = rand() * TAU;
      const r = Math.sqrt(rand()) * 0.62;
      const x = FLOWERS[0] + Math.cos(a) * r;
      const z = FLOWERS[1] + Math.sin(a) * r * 0.8;
      const y = height(x, z);
      const h = 0.2 + rand() * 0.2 + (0.62 - r) * 0.2;
      const tilt = (rand() - 0.5) * 0.25;
      dummy.position.set(x, y - 0.02, z);
      dummy.rotation.set(tilt, 0, tilt * 0.7);
      dummy.scale.set(1, h, 1);
      dummy.updateMatrix();
      stems.setMatrixAt(i, dummy.matrix);
      const s = 0.045 + rand() * 0.03;
      dummy.position.set(
        x + Math.sin(tilt * 0.7) * -h * 0.7,
        y - 0.02 + h,
        z + Math.sin(tilt) * h,
      );
      dummy.rotation.set(tilt * 2, rand() * TAU, tilt);
      dummy.scale.set(s, s, s);
      dummy.updateMatrix();
      heads.setMatrixAt(i, dummy.matrix);
      heads.setColorAt(i, c.set(COLS[i % COLS.length]));
      dummy.position.setY(dummy.position.y + s * 0.18);
      dummy.scale.setScalar(s * 0.35);
      dummy.updateMatrix();
      cores.setMatrixAt(i, dummy.matrix);
      cores.setColorAt(i, c.set(i % 3 ? "#7a4a1c" : "#f0b530"));
    }
    // low leafy bushes the flowers grow out of
    const bushes = mergeGeometries(
      Array.from({ length: 6 }, (_, i) => {
        const a = (i / 6) * TAU + 0.4;
        const x = FLOWERS[0] + Math.cos(a) * 0.38;
        const z = FLOWERS[1] + Math.sin(a) * 0.3;
        const s = 0.2 + 0.05 * (i % 3);
        return lumpy(new THREE.IcosahedronGeometry(1, 1), 0.3, i)
          .scale(s, s * 0.55, s)
          .translate(x, height(x, z) + 0.02, z);
      }),
    )!;
    return {
      stems,
      heads,
      cores,
      bushes,
      bushMat: std("#4d9a3a", { flatShading: true }),
    };
  }, []);
  const g = useRef<THREE.Group>(null);
  useEffect(() => {
    const o = g.current!;
    taps.set(o, tapped(o));
    return () => {
      taps.delete(o);
    };
  }, []);
  const pivot: [number, number, number] = [
    FLOWERS[0],
    height(FLOWERS[0], FLOWERS[1]),
    FLOWERS[1],
  ];
  useFrame(() => jelly(g.current!, wobble(ageOf(g.current!))));
  return (
    <group position={pivot}>
      <group ref={g}>
        <group position={[-pivot[0], -pivot[1], -pivot[2]]}>
          <primitive object={parts.stems} castShadow />
          <primitive object={parts.heads} castShadow />
          <primitive object={parts.cores} />
          <mesh
            geometry={parts.bushes}
            material={parts.bushMat}
            castShadow
            receiveShadow
          />
        </group>
      </group>
    </group>
  );
}

/* ------------------------------------------------------------------ the animals */
/** Chickens out for a walk: where each one wanders, how far and how fast, and how old it is. */
const WANDER = [
  { c: [-1.45, -1.05], r: 0.3, speed: 0.35, age: 0.14, seed: 0.1 },
  { c: [-1.3, -0.45], r: 0.22, speed: 0.42, age: 0.2, seed: 0.55 },
  { c: [1.0, 0.9], r: 0.35, speed: 0.2, age: 0.9, seed: 0.8 },
] as const;
/** Stop and go, as chickens do: a few quick steps round their patch, then a pause to peck. */
const wanderAt = (
  w: (typeof WANDER)[number],
  t: number,
  out: THREE.Vector3,
) => {
  const beat = t * w.speed + w.seed * 5;
  const n = Math.floor(beat);
  const ph =
    (n + smooth(clamp01((beat - n - 0.45) / 0.55))) * 0.9 + w.seed * TAU;
  const x = w.c[0] + Math.cos(ph) * w.r;
  const z = w.c[1] + Math.sin(ph) * w.r * 0.8;
  return out.set(x, height(x, z), z);
};

/** the extra frog sits on the first spare pad; the hen sits beside the nest */
const TOAD = PADS[0];
const HEN = new THREE.Vector3(NEST[0] - 0.36, 0, NEST[2] - 0.2);
HEN.y = height(HEN.x, HEN.z) + 0.02;
const SPAWN_AT = new THREE.Vector3(LILY[0] - 0.42, WATER_Y, LILY[2] - 0.1);

const heroes = {
  chicken: null as null | ReturnType<typeof makeChicken>,
  butterfly: null as null | ReturnType<typeof makeButterfly>,
  frog: null as null | ReturnType<typeof makeFrog>,
};

function shadows(o: THREE.Object3D) {
  o.traverse((m) => {
    if ((m as THREE.Mesh).isMesh) m.castShadow = true;
  });
  return o;
}

/** Built once and kept: the animals carry their own state from frame to frame. */
let animals: ReturnType<typeof buildAnimals> | null = null;
const getAnimals = () => (animals ??= buildAnimals());

function buildAnimals() {
  const chicken = makeChicken();
  chicken.group.position.set(NEST[0], height(NEST[0], NEST[2]) + 0.02, NEST[2]);
  chicken.group.userData.y = chicken.group.position.y;

  const hen = makeBird();
  hen.group.position.copy(HEN);
  hen.group.rotation.y = 0.55;
  hen.group.userData.y = HEN.y;

  const butterfly = makeButterfly();
  butterfly.group.position.copy(LEAF_V);
  butterfly.group.rotation.y = LEAF_TURN;
  butterfly.group.updateMatrixWorld();
  const around = butterfly.group.worldToLocal(
    new THREE.Vector3(
      FLOWERS[0],
      height(FLOWERS[0], FLOWERS[1]) + 0.2,
      FLOWERS[1],
    ),
  );

  const frog = makeFrog();
  frog.group.position.set(LILY[0], LILY[1], LILY[2]);

  const walkers = WANDER.map(() => makeBird());
  walkers.forEach((w) => (w.group.userData.y = 0));
  const flyers = [makeButterfly(false), makeButterfly(false)];
  flyers.forEach((f) =>
    f.group.position.set(
      FLOWERS[0],
      height(FLOWERS[0], FLOWERS[1]) + 0.2,
      FLOWERS[1],
    ),
  );
  const toad = makeFrog(false);
  toad.group.position.set(TOAD.x, WATER_Y + 0.012, TOAD.z);
  toad.group.rotation.y = 0.8;
  toad.group.userData.y = toad.group.position.y;

  const extras = new THREE.Group();
  extras.add(
    ...walkers.map((w) => w.group),
    ...flyers.map((f) => f.group),
    toad.group,
  );
  const root = new THREE.Group();
  root.add(chicken.group, hen.group, butterfly.group, frog.group, extras);
  shadows(root);
  return {
    root,
    chicken,
    hen,
    butterfly,
    around,
    frog,
    walkers,
    flyers,
    toad,
    extras,
  };
}

function Animals() {
  useEffect(() => {
    const p = getAnimals();
    heroes.chicken = p.chicken;
    heroes.butterfly = p.butterfly;
    heroes.frog = p.frog;
    const hop = [
      p.chicken.group,
      p.hen.group,
      p.toad.group,
      ...p.walkers.map((w) => w.group),
    ];
    hop.forEach((o) => taps.set(o, tapped(o)));
    const splash = (at: THREE.Vector3) => addRipple(at.x, at.z);
    taps.set(p.frog.group, splash);
    taps.set(p.butterfly.group, noop);
    return () => {
      [...hop, p.frog.group, p.butterfly.group].forEach((o) => taps.delete(o));
      heroes.chicken = heroes.butterfly = heroes.frog = null;
    };
  }, []);

  const lastFrog = useRef(0);
  const here = useMemo(() => new THREE.Vector3(), []);
  const next = useMemo(() => new THREE.Vector3(), []);

  useFrame((_, delta) => {
    const t = clock.now;
    const dt = Math.min(delta, 0.1);
    const key = live.key;
    const p = getAnimals();
    /** wings beat while a tapped bird is in the air */
    const flap = (o: THREE.Object3D) => (ageOf(o) < 0.55 ? 1 : 0);

    p.chicken.set(grow.chicken, t, {
      cut: key.cut,
      flap: flap(p.chicken.group),
    });
    p.hen.set(0.95, t, {
      sit: key.sit,
      peck: 1 - key.sit,
      seed: 0.7,
      flap: flap(p.hen.group),
    });
    p.butterfly.set(grow.butterfly, t, { fly: key.fly, around: p.around });
    p.frog.set(grow.frog, t);
    // the frog jumping back into the water makes a splash
    const gf = grow.frog;
    if (lastFrog.current < 3.93 && gf >= 3.93 && gf < 3.99)
      addRipple(SPAWN_AT.x, SPAWN_AT.z);
    lastFrog.current = gf;

    for (const o of [p.chicken.group, p.hen.group, p.toad.group])
      o.position.y = o.userData.y + hopY(ageOf(o));

    // the others fade in and out together
    const e = key.extras;
    p.extras.visible = e > 0.01;
    if (p.extras.visible) {
      p.walkers.forEach((w, i) => {
        const spec = WANDER[i];
        wanderAt(spec, t, here);
        wanderAt(spec, t + 0.15, next);
        w.group.position.copy(here);
        w.group.position.y += hopY(ageOf(w.group));
        const dx = next.x - here.x;
        const dz = next.z - here.z;
        if (dx * dx + dz * dz > 1e-7) w.group.rotation.y = Math.atan2(dx, dz);
        // legs keep pace with how fast it is going
        const speed = Math.hypot(dx, dz) / 0.15;
        const u = w.group.userData;
        u.step = (u.step ?? 0) + speed * dt * 75;
        w.set(spec.age, t, {
          peck: 1,
          seed: spec.seed,
          walk: clamp01(speed / 0.08),
          step: u.step,
          flap: flap(w.group),
        });
        w.group.scale.setScalar(e);
      });
      p.flyers.forEach((f, i) => {
        f.set(3.6, t + i * 4.7, {
          fly: 1,
          around: new THREE.Vector3(i * 0.15, i * 0.12, 0),
        });
        f.group.scale.setScalar(e);
      });
      p.toad.set(3.5, t + 1.3);
      p.toad.group.scale.setScalar(e);
    }
  });

  return <primitive object={getAnimals().root} />;
}

/* ------------------------------------------------------------------ sky and light */
function Sky({ mobile }: { mobile: boolean }) {
  const parts = useMemo(
    () => ({
      sky: new THREE.SphereGeometry(90, 32, 16),
      skyMat: skyMaterial(),
    }),
    [],
  );
  const size = mobile ? 1024 : 2048;
  return (
    <group>
      <mesh geometry={parts.sky} material={parts.skyMat} renderOrder={-1} />
      <directionalLight
        position={SUN_POS}
        intensity={2.7}
        color="#fff0d6"
        castShadow
        shadow-mapSize={[size, size]}
        shadow-camera-left={-7}
        shadow-camera-right={7}
        shadow-camera-top={7}
        shadow-camera-bottom={-7}
        shadow-camera-near={2}
        shadow-camera-far={26}
        shadow-bias={-0.0004}
        shadow-normalBias={0.02}
      />
      <hemisphereLight args={["#e8f6ff", "#a3cc74", 1.15]} />
      {/* a soft fill from the front, and a warm rim from behind that outlines fluff, feathers and leaves */}
      <directionalLight
        position={[-4, 3, 10]}
        intensity={0.5}
        color="#ffffff"
      />
      <directionalLight
        position={[-3, 4, -8]}
        intensity={0.7}
        color="#fff1d0"
      />
      <Clouds />
    </group>
  );
}

/** Puffy clouds drifting slowly round the floating garden, some above it and some below. */
function Clouds() {
  const parts = useMemo(() => {
    const rand = rng(77);
    const puffs: THREE.BufferGeometry[] = [];
    for (let c = 0; c < 9; c++) {
      const a = (c / 9) * TAU + rand() * 0.4;
      const r = 15 + rand() * 9;
      const cx = Math.cos(a) * r;
      const cz = Math.sin(a) * r * 0.8 - 4;
      const cy = -3 + rand() * 5.5;
      const size = 1.2 + rand() * 1.1;
      for (let k = 0; k < 7; k++) {
        const ball = new THREE.SphereGeometry(1, 18, 12);
        const s = size * (0.45 + rand() * 0.5) * (k === 0 ? 1.3 : 1);
        ball.scale(s, s * 0.78, s);
        ball.translate(
          cx + (rand() - 0.5) * size * 2.6,
          cy + rand() * size * 0.5,
          cz + (rand() - 0.5) * size * 1.2,
        );
        puffs.push(ball);
      }
    }
    return {
      geo: mergeGeometries(puffs)!,
      mat: std("#ffffff", {
        roughness: 1,
        emissive: new THREE.Color("#e4eef2"),
        emissiveIntensity: 0.45,
      }),
    };
  }, []);
  const g = useRef<THREE.Group>(null);
  useFrame(() => {
    g.current!.rotation.y = clock.now * 0.006;
  });
  return (
    <group ref={g}>
      <mesh geometry={parts.geo} material={parts.mat} />
    </group>
  );
}

/* ------------------------------------------------------------------ the camera's look */
const lens = {
  focus: new THREE.Vector3(),
  pos: new THREE.Vector3(),
};

/**
 * Soft shading where things touch, a gentle glow on bright spots, and, on close-ups, a blurred background
 * like a macro photo, so the eye goes straight to the little animal in focus.
 */
function Effects({ mobile }: { mobile: boolean }) {
  const dof = useRef<DepthOfFieldEffect>(null);
  useFrame((state) => {
    const effect = dof.current;
    if (!effect) return;
    const k = live.key;
    const portrait = state.size.width < state.size.height;
    lens.focus.fromArray(portrait ? k.focus : k.look);
    const dist = lens.pos.fromArray(k.pos).distanceTo(lens.focus);
    const close = clamp01((6 - dist) / 3.8);
    effect.target = lens.focus;
    effect.cocMaterial.focusRange = 0.25 + dist * 0.22;
    effect.bokehScale = 1 + 4.5 * close;
    effect.blendMode.opacity.value = close;
  });
  if (mobile)
    return (
      <EffectComposer multisampling={0}>
        <Bloom mipmapBlur luminanceThreshold={0.95} intensity={0.3} />
        <ToneMapping mode={ToneMappingMode.NEUTRAL} />
        <Vignette offset={0.35} darkness={0.35} />
      </EffectComposer>
    );
  return (
    <EffectComposer multisampling={4}>
      <N8AO
        halfRes
        quality="medium"
        aoRadius={0.45}
        distanceFalloff={0.8}
        intensity={2.2}
        color="#16331d"
      />
      <DepthOfField ref={dof} focusRange={1} bokehScale={1} />
      <Bloom
        mipmapBlur
        luminanceThreshold={0.95}
        luminanceSmoothing={0.25}
        intensity={0.35}
      />
      <ToneMapping mode={ToneMappingMode.NEUTRAL} />
      <Vignette offset={0.32} darkness={0.38} />
    </EffectComposer>
  );
}

/* ------------------------------------------------------------------ taps on the garden */
/** Taps (and clicks) that miss the page's own controls and text go to the garden. */
const ON_PAGE =
  "a, button, input, select, textarea, label, summary, .step-card, .quiz-card, .play-card, .order-card";

function Interact() {
  const camera = useThree((s) => s.camera);
  useEffect(() => {
    const ray = new THREE.Raycaster();
    const ndc = new THREE.Vector2();
    pointer.fine = matchMedia("(pointer: fine)").matches;

    const onPage = (target: EventTarget | null) =>
      target instanceof Element && target.closest(ON_PAGE) !== null;
    const aim = (x: number, y: number) => {
      ndc.set((x / innerWidth) * 2 - 1, -(y / innerHeight) * 2 + 1);
      ray.setFromCamera(ndc, camera);
    };
    /** What a tap here would do, or null when it would do nothing. */
    const find = () => {
      const [hit] = ray.intersectObjects([...taps.keys()], true);
      // the pond: where the ray meets the water, if that comes before anything else
      const { origin: o, direction: v } = ray.ray;
      if (v.y < -1e-4) {
        const k = (WATER_Y - o.y) / v.y;
        const x = o.x + v.x * k;
        const z = o.z + v.z * k;
        const nearer = !hit || k < hit.distance + 0.02;
        if (nearer && pondD(x, z) < 0.96) return () => addRipple(x, z);
      }
      if (!hit) return null;
      let obj: THREE.Object3D | null = hit.object;
      while (obj && !taps.has(obj)) obj = obj.parent;
      if (!obj) return null;
      const act = taps.get(obj)!;
      // plain ground, and things that only stop a tap going through them
      if (act === noop) return null;
      const point = hit.point.clone();
      return () => act(point);
    };

    const onClick = (e: MouseEvent) => {
      if (onPage(e.target) || getSelection()?.isCollapsed === false) return;
      aim(e.clientX, e.clientY);
      find()?.();
    };
    let lastHover = 0;
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      pointer.x = (e.clientX / innerWidth) * 2 - 1;
      pointer.y = -(e.clientY / innerHeight) * 2 + 1;
      const now = performance.now();
      if (now - lastHover < 120) return;
      lastHover = now;
      aim(e.clientX, e.clientY);
      const live = !onPage(e.target) && find() !== null;
      document.body.style.cursor = live ? "pointer" : "";
    };
    window.addEventListener("click", onClick);
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      window.removeEventListener("click", onClick);
      window.removeEventListener("pointermove", onMove);
      document.body.style.cursor = "";
    };
  }, [camera]);
  return null;
}
/* ------------------------------------------------------------------ labels */
const PLACE_AT = {
  coop: new THREE.Vector3(COOP[0], height(COOP[0], COOP[1]) + 1.55, COOP[1]),
  tree: new THREE.Vector3(TREE[0], 3.2, TREE[1]),
  pond: new THREE.Vector3(POND.x - 0.2, 0.12, POND.z + 0.1),
  flowers: new THREE.Vector3(
    FLOWERS[0],
    height(FLOWERS[0], FLOWERS[1]) + 0.8,
    FLOWERS[1],
  ),
};
const STAGE_OF: Record<"c" | "b" | "f", Animal> = {
  c: "chicken",
  b: "butterfly",
  f: "frog",
};
const labelP = new THREE.Vector3();

/** Puts each label where it belongs this frame: plain page elements laid over the canvas. */
function LabelDriver() {
  useFrame((state) => {
    const k = live.key;
    const camera = state.camera;
    const { width, height: h } = state.size;
    for (const id of LABEL_IDS) {
      const el = labelEls.get(id);
      if (!el) continue;
      let o: number;
      if (id.length === 2) {
        const animal = STAGE_OF[id[0] as "c" | "b" | "f"];
        const hero = heroes[animal];
        const showing = Math.floor(grow[animal]) % 4 === Number(id[1]);
        o = showing && hero ? k[LAB[animal]] : 0;
        if (hero) labelP.copy(hero.anchor);
      } else {
        o = k.lab[id as keyof typeof PLACE_AT];
        labelP.copy(PLACE_AT[id as keyof typeof PLACE_AT]);
      }
      if (o < 0.01) {
        el.style.visibility = "hidden";
        continue;
      }
      const v = labelP.project(camera);
      if (v.z > 1) {
        el.style.visibility = "hidden";
        continue;
      }
      el.style.visibility = "visible";
      el.style.opacity = o.toFixed(3);
      // keep the whole label on screen
      const half = el.offsetWidth / 2 + 8;
      const x = Math.min(Math.max(((v.x + 1) / 2) * width, half), width - half);
      el.style.transform = `translate3d(${x}px, ${((1 - v.y) / 2) * h}px, 0) translate(-50%, -100%)`;
    }
  });
  return null;
}
/* ------------------------------------------------------------------ canvas */
function Stage({ onReady, mobile }: { onReady: () => void; mobile: boolean }) {
  useEffect(() => {
    // the garden is built while the components mount; wait for the first frame on screen
    let id = requestAnimationFrame(() => {
      id = requestAnimationFrame(onReady);
    });
    return () => cancelAnimationFrame(id);
  }, [onReady]);
  return (
    <>
      <Director />
      <CameraRig />
      <Sky mobile={mobile} />
      <Ground mobile={mobile} />
      <Grass mobile={mobile} />
      <Pond />
      <Tree mobile={mobile} />
      <Coop />
      <Fence />
      <Nest mobile={mobile} />
      <Flowers />
      <Animals />
      <Interact />
      <LabelDriver />
    </>
  );
}

export default function Scene({
  onReady,
  mobile,
}: {
  onReady: () => void;
  mobile: boolean;
}) {
  return (
    <Canvas
      shadows
      dpr={[1, mobile ? 1.5 : 1.75]}
      gl={{ antialias: false, powerPreference: "high-performance" }}
      camera={{ fov: 36, near: 0.03, far: 200, position: KEYS.hero.pos }}
      aria-hidden
    >
      <color attach="background" args={["#dff1e6"]} />
      {/* a light morning haze, so the far side of the garden and the clouds sit back */}
      <fog attach="fog" args={["#e2f2e4", 18, 56]} />
      <Suspense fallback={null}>
        <Stage onReady={onReady} mobile={mobile} />
        <Effects mobile={mobile} />
      </Suspense>
    </Canvas>
  );
}
