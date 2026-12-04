"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import {
  Bloom,
  EffectComposer,
  ToneMapping,
} from "@react-three/postprocessing";
import { ToneMappingMode } from "postprocessing";
import { Suspense, useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import {
  BRAIN,
  clamp01,
  DUCT,
  ESOPHAGUS,
  EYE,
  GALL,
  HEAD_C,
  HEAD_R,
  HEART,
  khaoRadius,
  khaoTint,
  LARGE,
  lerp,
  LIPS,
  LIVER,
  LUNG,
  MOUTH,
  PANCREAS,
  pathPoint,
  pathS,
  RECTUM,
  SEGMENTS,
  SMALL,
  smooth,
  STOMACH,
  tubeRadius,
  where,
} from "@/body/lib/anatomy";
import { MENU } from "@/body/lib/content";
import {
  blankKey,
  KEYS,
  LABEL_IDS,
  mixKeys,
  type Key,
  type LabelId,
} from "@/body/lib/keys";
import { atStore, autoStore, play, timeline } from "@/body/lib/timeline";
import { labelEls } from "./labels";
import {
  brainGeometry,
  gallGeometry,
  gumGeometry,
  hairGeometry,
  heartGeometry,
  khaoGeometry,
  khaoSpots,
  liverGeometry,
  lungGeometry,
  pancreasGeometry,
  pipe,
  rng,
  skinGeometry,
  teethGeometry,
  tongueGeometry,
  tractGeometry,
} from "./organs";
import {
  backdropMaterial,
  floorMaterial,
  organMaterial,
  skinMaterial,
  flatMaterial,
  sparkMaterial,
  tractMaterial,
  type SkinUniforms,
  type TractUniforms,
} from "./shaders";

const V = (p: readonly number[]) => new THREE.Vector3(p[0], p[1], p[2]);

/* ------------------------------------------------------------------ state shared by the render loop */
const live = {
  key: blankKey(),
  target: blankKey(),
  started: false,
  /** the playground's food, eased towards where the slider says */
  playAt: play.at,
  /** where Khao is on the path this frame, how big, and how much of it shows */
  at: -1,
  khaoR: 0.13,
  vis: 1,
  khao: new THREE.Vector3(),
  /** how high the child is hopping */
  hop: 0,
  /** how closed the jaw is while chewing, 0..1 */
  jaw: 0,
  lastReport: 0,
};

/** What the gut is doing this frame: the story's key, or the playground's journey when it takes over. */
const eff = {
  open: 0,
  chew: 0,
  churn: 0,
  juice: 0,
  nutri: 0,
  reach: 0,
  water: 0,
  pump: 0,
};
const EFF_FIELDS = Object.keys(eff) as (keyof typeof eff)[];

/** Taps: what was poked, and when (render clock, seconds). */
const fx = { now: 0, pokes: new Map<string, number>() };
const poke = (id: string) => fx.pokes.set(id, fx.now);
const since = (id: string) => fx.now - (fx.pokes.get(id) ?? -99);
/** A springy shake that dies away after a poke. */
const wobble = (id: string) => {
  const age = since(id);
  return age > 2.5 ? 0 : Math.sin(age * 16) * Math.exp(-age * 3.2);
};

/** The mouse, for the gentle lean of the view on computers. */
const pointer = { fine: false, x: 0, y: 0, sx: 0, sy: 0 };

const U = {
  time: { value: 0 },
  px: { value: 800 },
};

const TRACT_COLORS = [
  "#000000",
  "#000000",
  "#ee8b97", // food pipe
  "#f28f9f", // stomach
  "#f6aa8a", // small intestine
  "#de8d70", // large intestine
  "#de8d70",
];
const tractU: TractUniforms = {
  uTime: U.time,
  uKS: { value: 0 },
  uBulge: { value: 0 },
  uWave: { value: 0.25 },
  uChurn: { value: 0 },
  uKhao: { value: new THREE.Vector3() },
  uWin: { value: 0.1 },
  uSee: { value: 0 },
  uColors: { value: TRACT_COLORS.map((c) => new THREE.Color(c)) },
  uGlow: { value: [0, 0, 0, 0, 0, 0, 0] },
};
const skinU: SkinUniforms = {
  uShell: { value: 1 },
  uSkin: { value: new THREE.Color("#ffcdb2") },
  uShorts: { value: new THREE.Color("#6c5cf0") },
  uRim: { value: new THREE.Color("#ffffff") },
};

/** Per-frame glow and fading, shared with the materials that use them. */
const glowU = {
  brain: { value: 0 },
  heart: { value: 0 },
  lungs: { value: 0 },
  liver: { value: 0 },
  gall: { value: 0 },
  pancreas: { value: 0 },
  teeth: { value: 0 },
  tongue: { value: 0 },
  khao: { value: 0 },
};
const fadeU = {
  /** hair, eyes, cheeks and lips fade with the skin, but never quite away */
  face: { value: 1 },
  /** the inside of the open mouth */
  mouth: { value: 0 },
  /** the lungs, when what's behind them matters */
  lungs: { value: 1 },
};
const khaoColor = { value: new THREE.Color("#fffaf0") };

function keyAtScroll(y: number, out: Key) {
  const anchors = timeline.anchors;
  let i = 0;
  while (i < anchors.length - 1 && y >= anchors[i + 1].y) i++;
  const from = KEYS[anchors[i].key];
  if (i >= anchors.length - 1) return mixKeys(from, from, 0, out);
  const to = KEYS[anchors[i + 1].key];
  const span = Math.max(anchors[i + 1].y - anchors[i].y, 1);
  return mixKeys(from, to, smooth(clamp01((y - anchors[i].y) / span)), out);
}

/** 1 inside [lo, hi] of the path, easing in and out at the ends. */
const band = (at: number, lo: number, hi: number) =>
  smooth(clamp01((at - lo + 0.12) / 0.24)) *
  (1 - smooth(clamp01((at - hi + 0.12) / 0.24)));

/** Works out where everything is this frame. Runs before every other frame callback. */
function Director() {
  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.1);
    const t = state.clock.elapsedTime;
    fx.now = t;
    const target = timeline.pinned
      ? mixKeys(KEYS[timeline.pinned], KEYS[timeline.pinned], 0, live.target)
      : keyAtScroll(timeline.scrollY, live.target);
    // a fresh bite after the end of the journey appears at once, rather than travelling back up the gut
    if (Math.abs(target.at - live.key.at) > 3) live.key.at = target.at;
    const k =
      !live.started || timeline.reducedMotion ? 1 : 1 - Math.exp(-dt * 3.2);
    live.started = true;
    const key = mixKeys(live.key, target, k, live.key);

    // the playground's food: travelling by itself, or following the slider
    if (play.auto) {
      play.at = Math.min(play.at + dt * 0.55, 6);
      if (play.at >= 6) {
        play.auto = false;
        autoStore.set(false);
      }
    }
    if (Math.abs(play.at - live.playAt) > 3) live.playAt = play.at;
    else live.playAt += (play.at - live.playAt) * (1 - Math.exp(-dt * 7));
    if (t - live.lastReport > 0.05) {
      live.lastReport = t;
      atStore.set(Math.round(play.at * 100));
    }

    const u = key.user;
    const at = u < 0.5 ? key.at : live.playAt;
    live.at = at;
    // Khao hides while the view swaps between the story and the playground, and shrinks away as it leaves the body
    const swap = smooth(clamp01(Math.abs(u - 0.5) * 3));
    live.vis = key.khao * swap * (1 - smooth(clamp01((at - 5.62) / 0.3)));

    const sim = {
      open: band(at, -0.35, 1.15),
      chew: band(at, 0.8, 1.12),
      churn: band(at, 2.1, 2.95),
      juice: band(at, 2.98, 3.4),
      nutri: band(at, 3.2, 4.4),
      reach: 0.7 * band(at, 3.45, 7),
      water: band(at, 4.1, 5.3),
      pump: 0.35 + 0.5 * band(at, 3.3, 7),
    };
    for (const f of EFF_FIELDS) eff[f] = lerp(key[f], sim[f], u);

    const still = timeline.reducedMotion ? 0 : 1;
    live.jaw = eff.chew * (0.5 + 0.5 * Math.sin(t * 9)) * still;

    // the child hops when tapped, and for joy at the end
    const hopAge = since("skin");
    const tapHop =
      hopAge < 0.55 ? Math.sin((hopAge / 0.55) * Math.PI) * 0.22 : 0;
    live.hop = (tapHop + key.happy * Math.abs(Math.sin(t * 3.4)) * 0.1) * still;

    // Khao, and the tube round it
    const { seg, u: su } = where(at);
    const tubeR = tubeRadius(seg, su);
    live.khaoR = khaoRadius(at);
    pathPoint(at, live.khao);
    tractU.uKS.value = pathS(at);
    tractU.uBulge.value =
      tubeR > 0 ? Math.max(0, live.khaoR * 1.2 - tubeR) * live.vis : 0;
    tractU.uWin.value = tubeR + live.khaoR + 0.04;
    tractU.uSee.value = tubeR > 0 ? live.vis : 0;
    tractU.uKhao.value.copy(live.khao).y += live.hop;
    tractU.uWave.value = key.wave * still;
    tractU.uChurn.value =
      (eff.churn + Math.abs(wobble("stomach")) * 1.5) * still;
    const glow = tractU.uGlow.value;
    glow[ESOPHAGUS] = key.lab.esophagus;
    glow[STOMACH] = key.lab.stomach + Math.abs(wobble("stomach")) * 0.6;
    glow[SMALL] = key.lab.smallIn;
    glow[LARGE] = glow[RECTUM] = key.lab.largeIn;
    skinU.uShell.value = key.shell;

    U.time.value = t;
    const camera = state.camera as THREE.PerspectiveCamera;
    U.px.value =
      (state.size.height * state.viewport.dpr) /
      (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)));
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

    // close-ups ride along with Khao between steps
    if (key.follow > 0.001) {
      const d = tmp.a
        .copy(live.khao)
        .sub(look)
        .multiplyScalar(key.follow * clamp01(live.vis * 2));
      pos.add(d);
      look.add(d);
    }

    // resting views drift slowly round the child
    if (key.idle > 0 && !timeline.reducedMotion) {
      const angle = Math.sin(state.clock.elapsedTime * 0.07) * 0.2 * key.idle;
      pos.sub(look).applyAxisAngle(tmp.up, angle).add(look);
    }

    // tall screens: aim at the subject itself, since there is no text beside it to make room for
    if (portrait) {
      const d = tmp.a.fromArray(key.focus).sub(tmp.b.fromArray(key.look));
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
      pos.addScaledVector(tmp.right, pointer.sx * dist * 0.03);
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

/* ------------------------------------------------------------------ taps */

/** Meshes a tap can land on, and the name of what they are. */
const picks = new Map<THREE.Object3D, string>();
const pickRef = (id: string) => (m: THREE.Object3D | null) => {
  if (m) picks.set(m, id);
};
const skinRef: { current: THREE.Mesh | null } = { current: null };
const khaoRef: { current: THREE.Group | null } = { current: null };

/* ------------------------------------------------------------------ the room */

function Room() {
  const parts = useMemo(
    () => ({
      sky: new THREE.SphereGeometry(40, 32, 16),
      skyMat: backdropMaterial(),
      floor: new THREE.CircleGeometry(2.8, 64).rotateX(-Math.PI / 2),
      floorMat: floorMaterial(),
    }),
    [],
  );
  return (
    <>
      <mesh geometry={parts.sky} material={parts.skyMat} renderOrder={-1} />
      <mesh
        geometry={parts.floor}
        material={parts.floorMat}
        position={[0, 0.002, 0]}
      />
    </>
  );
}

/** Everything that belongs to the child, so it all hops together. */
function Root({ children }: { children: React.ReactNode }) {
  const ref = useRef<THREE.Group>(null);
  useFrame(() => {
    ref.current!.position.y = live.hop;
  });
  return <group ref={ref}>{children}</group>;
}

/* ------------------------------------------------------------------ the child */

/** Turns an object at `p` on the head so it faces straight out of the head's surface. */
function faceOut(o: THREE.Object3D, p: THREE.Vector3) {
  const n = new THREE.Vector3(
    (p.x - HEAD_C[0]) / HEAD_R[0] ** 2,
    (p.y - HEAD_C[1]) / HEAD_R[1] ** 2,
    (p.z - HEAD_C[2]) / HEAD_R[2] ** 2,
  ).normalize();
  o.position.copy(p);
  o.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), n);
}

function Kid() {
  const parts = useMemo(() => {
    const smile = new THREE.TorusGeometry(0.075, 0.014, 8, 24, Math.PI);
    smile.rotateZ(Math.PI);
    const cheekMat = flatMaterial("#ff8fa8", fadeU.face, 0.55);
    cheekMat.depthWrite = false;
    return {
      skin: skinGeometry(),
      skinMat: skinMaterial(skinU),
      hair: hairGeometry(),
      hairMat: organMaterial("#3a2a3d", U.time, {
        wet: 0.35,
        opacity: fadeU.face,
      }),
      eye: new THREE.SphereGeometry(0.07, 20, 14).scale(1, 1.25, 0.55),
      eyeMat: flatMaterial("#2a2547", fadeU.face),
      shine: new THREE.SphereGeometry(0.022, 10, 8),
      shineMat: flatMaterial("#ffffff", fadeU.face),
      cheek: new THREE.SphereGeometry(0.085, 16, 10).scale(1, 0.62, 0.3),
      cheekMat,
      smile,
      lips: new THREE.TorusGeometry(0.068, 0.019, 10, 32),
      lipMat: organMaterial("#e0607a", U.time, { opacity: fadeU.face }),
      hole: new THREE.CircleGeometry(0.07, 28),
      holeMat: flatMaterial("#5a1a2e", fadeU.mouth),
    };
  }, []);
  const eyes = useRef<THREE.Group>(null);
  const lips = useRef<THREE.Mesh>(null);
  const smile = useRef<THREE.Mesh>(null);
  const hole = useRef<THREE.Mesh>(null);

  // eyes, cheeks and mouth sit on the curve of the face
  const place = useMemo(() => {
    const at = (x: number, y: number, z: number) => {
      const o = new THREE.Object3D();
      faceOut(o, new THREE.Vector3(x, y, z));
      return { position: o.position.clone(), quaternion: o.quaternion.clone() };
    };
    return {
      eyes: [at(EYE[0], EYE[1], EYE[2]), at(-EYE[0], EYE[1], EYE[2])],
      cheeks: [at(0.35, 3.58, 0.415), at(-0.35, 3.58, 0.415)],
      lips: at(LIPS[0], LIPS[1], LIPS[2]),
    };
  }, []);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    const o = 0.22 + 0.78 * smooth(clamp01(live.key.shell / 0.5));
    fadeU.face.value = o;
    fadeU.mouth.value = o * smooth(clamp01(eff.open * 2));

    // blink now and then
    const blink = timeline.reducedMotion
      ? 0
      : Math.max(0, 1 - Math.abs(((t % 4.2) - 0.1) / 0.07));
    eyes.current!.children.forEach((e) => e.scale.set(1, 1 - 0.9 * blink, 1));

    const open = eff.open * (1 - 0.5 * live.jaw);
    lips.current!.scale.set(1, lerp(0.15, 1, open), 1);
    lips.current!.visible = eff.open > 0.02;
    smile.current!.scale.setScalar(Math.max(1 - eff.open * 1.6, 0.001));
    smile.current!.visible = eff.open < 0.6;
    hole.current!.scale.set(1, lerp(0.1, 0.85, open), 1);
  });

  return (
    <>
      <mesh
        ref={(m) => {
          skinRef.current = m;
        }}
        geometry={parts.skin}
        material={parts.skinMat}
        renderOrder={10}
      />
      <mesh geometry={parts.hair} material={parts.hairMat} renderOrder={6} />
      <group ref={eyes}>
        {place.eyes.map((p, i) => (
          <group key={i} position={p.position} quaternion={p.quaternion}>
            <mesh
              geometry={parts.eye}
              material={parts.eyeMat}
              renderOrder={6}
            />
            <mesh
              geometry={parts.shine}
              material={parts.shineMat}
              position={[0.022, 0.03, 0.035]}
              renderOrder={7}
            />
          </group>
        ))}
      </group>
      {place.cheeks.map((p, i) => (
        <mesh
          key={i}
          geometry={parts.cheek}
          material={parts.cheekMat}
          position={p.position}
          quaternion={p.quaternion}
          renderOrder={6}
        />
      ))}
      <group position={place.lips.position} quaternion={place.lips.quaternion}>
        <mesh
          ref={smile}
          geometry={parts.smile}
          material={parts.lipMat}
          position={[0, 0.035, 0]}
          renderOrder={6}
        />
        <mesh
          ref={lips}
          geometry={parts.lips}
          material={parts.lipMat}
          renderOrder={6}
        />
        <mesh
          ref={hole}
          geometry={parts.hole}
          material={parts.holeMat}
          position={[0, 0, -0.012]}
          renderOrder={5}
        />
      </group>
    </>
  );
}

/* ------------------------------------------------------------------ organs */

/** A heartbeat: a strong thump and a softer one, faster when the heart works hard. */
function thump(t: number, pump: number) {
  const phase = (t * lerp(1.1, 1.8, pump)) % 1;
  return (
    Math.exp(-(((phase - 0.08) / 0.05) ** 2)) +
    0.55 * Math.exp(-(((phase - 0.28) / 0.05) ** 2))
  );
}

function Organs() {
  const parts = useMemo(() => {
    const m = (c: string, glow: { value: number }, wet = 0.28) =>
      organMaterial(c, U.time, { glow, wet });
    const heartMat = m("#e2405c", glowU.heart, 0.4);
    return {
      brain: brainGeometry(),
      brainMat: m("#f3a8bc", glowU.brain),
      heart: heartGeometry(),
      heartMat,
      aorta: pipe(
        [
          [0.05, 2.55, 0.08],
          [0.04, 2.68, 0.04],
          [0.0, 2.74, -0.02],
          [-0.05, 2.7, -0.08],
          [-0.06, 2.6, -0.11],
        ],
        0.026,
      ),
      lungL: lungGeometry(true),
      lungR: lungGeometry(false),
      lungMat: organMaterial("#f4a0b0", U.time, {
        glow: glowU.lungs,
        opacity: fadeU.lungs,
      }),
      airway: mergeGeometries([
        pipe(
          [
            [0, 3.22, 0.06],
            [0, 3.0, 0.06],
            [0, 2.86, 0.04],
          ],
          0.026,
        ),
        pipe(
          [
            [0, 2.88, 0.04],
            [0.08, 2.79, 0.02],
            [0.2, 2.72, 0.0],
          ],
          0.017,
          24,
        ),
        pipe(
          [
            [0, 2.88, 0.04],
            [-0.08, 2.79, 0.02],
            [-0.2, 2.72, 0.0],
          ],
          0.017,
          24,
        ),
      ])!,
      airwayMat: organMaterial("#f6d3dc", U.time, { opacity: fadeU.lungs }),
      liver: liverGeometry(),
      liverMat: m("#a8404f", glowU.liver, 0.35),
      gall: gallGeometry(),
      gallMat: m("#7cc35b", glowU.gall),
      pancreas: pancreasGeometry(),
      pancreasMat: m("#f2c35a", glowU.pancreas),
      teethU: teethGeometry(true),
      teethL: teethGeometry(false),
      teethMat: m("#fffaf2", glowU.teeth, 0.5),
      gumU: gumGeometry(true),
      gumL: gumGeometry(false),
      gumMat: organMaterial("#ef8aa0", U.time),
      tongue: tongueGeometry(),
      tongueMat: m("#e5586f", glowU.tongue, 0.45),
    };
  }, []);
  const brain = useRef<THREE.Mesh>(null);
  const heart = useRef<THREE.Mesh>(null);
  const lungs = useRef<THREE.Group>(null);
  const liver = useRef<THREE.Mesh>(null);
  const lower = useRef<THREE.Group>(null);
  const tongue = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    const k = live.key;
    const still = timeline.reducedMotion ? 0.3 : 1;
    const beat = thump(t, eff.pump) * still;
    const extra = since("heart") < 2 ? 1 : 0;
    heart.current!.scale.setScalar(
      1 + (0.05 + 0.07 * eff.pump + 0.08 * extra) * beat,
    );
    glowU.heart.value =
      k.lab.heart + 0.35 * eff.pump * beat + Math.abs(wobble("heart"));

    // breathing, and a deep breath when tapped
    const age = since("lungs");
    const deep = age < 3 ? Math.sin((age / 3) * Math.PI) : 0;
    const breath = 1 + (0.035 * Math.sin(t * 1.5) + 0.12 * deep) * still;
    lungs.current!.children.forEach((l) =>
      l.scale.set(breath, 1 + (breath - 1) * 0.6, breath),
    );
    fadeU.lungs.value = 1 - 0.75 * k.chest;
    glowU.lungs.value = k.lab.lungs + 0.5 * deep;

    brain.current!.scale.setScalar(1 + 0.04 * wobble("brain"));
    glowU.brain.value = k.lab.brain + Math.abs(wobble("brain")) * 0.8;
    liver.current!.scale.setScalar(1 + 0.05 * wobble("liver"));
    glowU.liver.value = k.lab.liver + Math.abs(wobble("liver")) * 0.8;
    glowU.gall.value = 0.6 * k.lab.liver + 0.5 * eff.juice;
    glowU.pancreas.value =
      k.lab.pancreas + 0.3 * eff.juice + Math.abs(wobble("pancreas")) * 0.8;
    glowU.teeth.value = 0.6 * k.lab.teeth;
    glowU.tongue.value = k.lab.tongue;

    // the jaw drops to open the mouth, and works up and down to chew
    const open = eff.open * (1 - 0.6 * live.jaw);
    lower.current!.position.set(0, 3.405 - 0.03 * open, -0.006 * open);
    tongue.current!.position.set(0, 3.383 - 0.022 * open, 0.31);
    tongue.current!.rotation.x = 0.25 * live.jaw * Math.sin(t * 4.5);
  });

  return (
    <>
      <mesh
        ref={(m) => {
          brain.current = m;
          pickRef("brain")(m);
        }}
        geometry={parts.brain}
        material={parts.brainMat}
        position={BRAIN}
      />
      <mesh
        ref={(m) => {
          heart.current = m;
          pickRef("heart")(m);
        }}
        geometry={parts.heart}
        material={parts.heartMat}
        position={HEART}
        rotation={[-0.3, 0, 0.5]}
      />
      <mesh geometry={parts.aorta} material={parts.heartMat} />
      <group ref={lungs}>
        <mesh
          ref={pickRef("lungs")}
          geometry={parts.lungL}
          material={parts.lungMat}
          position={LUNG}
          renderOrder={4}
        />
        <mesh
          ref={pickRef("lungs")}
          geometry={parts.lungR}
          material={parts.lungMat}
          position={[-LUNG[0], LUNG[1], LUNG[2]]}
          renderOrder={4}
        />
      </group>
      <mesh
        geometry={parts.airway}
        material={parts.airwayMat}
        renderOrder={4}
      />
      <mesh
        ref={(m) => {
          liver.current = m;
          pickRef("liver")(m);
        }}
        geometry={parts.liver}
        material={parts.liverMat}
        position={LIVER}
        rotation={[0.15, 0, -0.12]}
      />
      <mesh
        geometry={parts.gall}
        material={parts.gallMat}
        position={GALL}
        rotation={[0.3, 0, 0.4]}
      />
      <mesh
        ref={pickRef("pancreas")}
        geometry={parts.pancreas}
        material={parts.pancreasMat}
        position={PANCREAS}
        rotation={[0, 0.25, 0.18]}
      />
      <group position={[0, 3.49, 0]}>
        <mesh geometry={parts.teethU} material={parts.teethMat} />
        <mesh geometry={parts.gumU} material={parts.gumMat} />
      </group>
      <group ref={lower}>
        <mesh geometry={parts.teethL} material={parts.teethMat} />
        <mesh geometry={parts.gumL} material={parts.gumMat} />
      </group>
      <mesh ref={tongue} geometry={parts.tongue} material={parts.tongueMat} />
    </>
  );
}

/* ------------------------------------------------------------------ the digestive tube */

function Tract() {
  const parts = useMemo(
    () => ({
      inner: tractMaterial(tractU, true),
      outer: tractMaterial(tractU, false),
      segs: [ESOPHAGUS, STOMACH, SMALL, LARGE, RECTUM].map((s) => ({
        s,
        g: tractGeometry(s, s === STOMACH ? 28 : 16),
      })),
    }),
    [],
  );
  return (
    <>
      {parts.segs.map(({ s, g }) => (
        <group key={s}>
          <mesh geometry={g} material={parts.inner} />
          <mesh
            ref={s === STOMACH ? pickRef("stomach") : undefined}
            geometry={g}
            material={parts.outer}
            renderOrder={3}
          />
        </group>
      ))}
    </>
  );
}

/* ------------------------------------------------------------------ Khao */

const tint = new THREE.Color();
const foodTint = new THREE.Color();
const dummy = new THREE.Object3D();
const faceTo = new THREE.Quaternion();

function Khao() {
  const parts = useMemo(() => {
    const smile = new THREE.TorusGeometry(0.17, 0.04, 8, 20, Math.PI);
    smile.rotateZ(Math.PI);
    return {
      body: khaoGeometry(),
      bodyMat: organMaterial(khaoColor, U.time, {
        wet: 0.22,
        glow: glowU.khao,
      }),
      grain: new THREE.CapsuleGeometry(0.065, 0.17, 3, 8),
      grainMat: organMaterial("#fffdf6", U.time, { wet: 0.35 }),
      grains: khaoSpots(30, 7),
      specks: khaoSpots(8, 21),
      speck: new THREE.SphereGeometry(0.085, 10, 8).scale(1, 0.6, 1),
      eggMat: organMaterial("#ffd23f", U.time),
      greenMat: organMaterial("#5cbf4a", U.time),
      eye: new THREE.SphereGeometry(0.12, 16, 12).scale(1, 1.25, 0.6),
      eyeMat: new THREE.MeshBasicMaterial({ color: "#2a2547" }),
      shine: new THREE.SphereGeometry(0.04, 8, 6),
      shineMat: new THREE.MeshBasicMaterial({ color: "#ffffff" }),
      smile,
      cheek: new THREE.SphereGeometry(0.11, 12, 8).scale(1, 0.6, 0.35),
      cheekMat: new THREE.MeshBasicMaterial({ color: "#ff8fb3" }),
    };
  }, []);
  const group = useRef<THREE.Group>(null);
  const turn = useRef<THREE.Group>(null);
  const squash = useRef<THREE.Group>(null);
  const grains = useRef<THREE.InstancedMesh>(null);
  const eggs = useRef<THREE.InstancedMesh>(null);
  const greens = useRef<THREE.InstancedMesh>(null);

  useEffect(() => {
    khaoRef.current = group.current;
    return () => {
      khaoRef.current = null;
    };
  }, []);

  useFrame((state, delta) => {
    const g = group.current!;
    const t = state.clock.elapsedTime;
    const still = timeline.reducedMotion ? 0 : 1;
    const at = live.at;
    g.visible = live.vis > 0.01;
    if (!g.visible) return;

    // a little hop and a spin when tapped
    const age = since("khao");
    const hop = age < 0.7 ? Math.sin((age / 0.7) * Math.PI) * 2.2 : 0;
    const bob = at < 0 ? Math.sin(t * 2.1) * 0.25 * still : 0;
    const r = live.khaoR * smooth(clamp01(live.vis * 1.4));
    g.position.copy(live.khao);
    g.position.y += (hop + bob) * live.khaoR;
    g.scale.setScalar(Math.max(r, 1e-4));

    // always smiling at the reader
    const tn = turn.current!;
    dummy.position.copy(g.getWorldPosition(dummy.position));
    dummy.lookAt(state.camera.position);
    faceTo.copy(dummy.quaternion);
    if (age < 0.7)
      faceTo.multiply(
        dummy.quaternion.setFromAxisAngle(tmp.up, (age / 0.7) * Math.PI * 2),
      );
    tn.quaternion.slerp(faceTo, 1 - Math.exp(-Math.min(delta, 0.1) * 8));

    // squashed between the teeth
    const sq = squash.current!;
    sq.scale.set(1 + 0.18 * live.jaw, 1 - 0.28 * live.jaw, 1 + 0.12 * live.jaw);

    // white rice, creamy in the stomach, browner towards the end; in the playground, the chosen food's colour
    khaoTint(at, tint);
    const user = live.key.user;
    if (user > 0.5) {
      foodTint.set(MENU[play.food].color);
      tint.lerp(foodTint, 1 - smooth(clamp01((at - 1.6) / 3)));
    }
    khaoColor.value.copy(tint);
    glowU.khao.value = 0.15 + live.key.lab.khao * 0.25;

    // grains and bits melt into mush after the mouth; chewing shakes them loose
    const mush = smooth(clamp01((at - 1.3) / 0.8));
    const grainSize = (1 - mush) * (user > 0.5 && play.food !== "rice" ? 0 : 1);
    const im = grains.current!;
    parts.grains.forEach((s, i) => {
      const out = 0.97 + 0.22 * live.jaw * s.out;
      dummy.position.copy(s.at).multiplyScalar(out);
      dummy.quaternion.copy(s.spin);
      dummy.scale.setScalar(Math.max(grainSize, 1e-4));
      dummy.updateMatrix();
      im.setMatrixAt(i, dummy.matrix);
    });
    im.instanceMatrix.needsUpdate = true;
    im.visible = grainSize > 0.01;
    const speckSize = (1 - mush) * (user > 0.5 ? 0 : 1);
    [eggs.current!, greens.current!].forEach((m, which) => {
      parts.specks.forEach((s, i) => {
        if (i % 2 !== which) return;
        dummy.position.copy(s.at).multiplyScalar(0.97);
        dummy.quaternion.copy(s.spin);
        dummy.scale.setScalar(Math.max(speckSize, 1e-4));
        dummy.updateMatrix();
        m.setMatrixAt(i >> 1, dummy.matrix);
      });
      m.instanceMatrix.needsUpdate = true;
      m.visible = speckSize > 0.01;
    });
  });

  return (
    <group ref={group}>
      <group ref={turn}>
        <group ref={squash}>
          <mesh geometry={parts.body} material={parts.bodyMat} />
          <instancedMesh
            ref={grains}
            args={[parts.grain, parts.grainMat, parts.grains.length]}
          />
          <instancedMesh
            ref={eggs}
            args={[parts.speck, parts.eggMat, parts.specks.length >> 1]}
          />
          <instancedMesh
            ref={greens}
            args={[parts.speck, parts.greenMat, parts.specks.length >> 1]}
          />
          {[-1, 1].map((side) => (
            <group key={side} position={[0.3 * side, 0.14, 0.9]}>
              <mesh geometry={parts.eye} material={parts.eyeMat} />
              <mesh
                geometry={parts.shine}
                material={parts.shineMat}
                position={[0.04, 0.06, 0.07]}
              />
            </group>
          ))}
          <mesh
            geometry={parts.smile}
            material={parts.eyeMat}
            position={[0, -0.12, 0.95]}
          />
          {[-1, 1].map((side) => (
            <mesh
              key={side}
              geometry={parts.cheek}
              material={parts.cheekMat}
              position={[0.55 * side, -0.06, 0.78]}
              rotation={[0, 0.55 * side, 0]}
            />
          ))}
        </group>
      </group>
    </group>
  );
}

/* ------------------------------------------------------------------ sparks */

/** A spark's route (a to b, or for nutrients a to b to c to d, bending through ab and cd) and its look. */
type Spark = {
  a: THREE.Vector3;
  b: THREE.Vector3;
  c: THREE.Vector3;
  d: THREE.Vector3;
  ab: THREE.Vector3;
  cd: THREE.Vector3;
  /** where along its route it starts, 0..1, and how many routes a second */
  phase: number;
  speed: number;
  size: number;
  color: THREE.Color;
};
/** How far the sparks have travelled: nutrients go faster when the heart pumps harder. */
const sparkClock = { nutri: 0, base: 0 };
const sparkTmp = {
  p: new THREE.Vector3(),
  c: new THREE.Color(),
  food: new THREE.Color(),
};

function writeSpark(
  geo: THREE.BufferGeometry,
  i: number,
  pos: THREE.Vector3,
  col: THREE.Color,
  alpha: number,
  size: number,
) {
  const xyz = geo.attributes.position.array as Float32Array;
  const rgba = geo.attributes.aColor.array as Float32Array;
  xyz[i * 3] = pos.x;
  xyz[i * 3 + 1] = pos.y;
  xyz[i * 3 + 2] = pos.z;
  rgba[i * 4] = col.r;
  rgba[i * 4 + 1] = col.g;
  rgba[i * 4 + 2] = col.b;
  rgba[i * 4 + 3] = alpha;
  (geo.attributes.aSize.array as Float32Array)[i] = size;
}
function markSparks(geo: THREE.BufferGeometry) {
  geo.attributes.position.needsUpdate = true;
  geo.attributes.aColor.needsUpdate = true;
  geo.attributes.aSize.needsUpdate = true;
}

const quad = (
  a: THREE.Vector3,
  c: THREE.Vector3,
  b: THREE.Vector3,
  t: number,
  out: THREE.Vector3,
) => {
  const s = 1 - t;
  return out
    .copy(a)
    .multiplyScalar(s * s)
    .addScaledVector(c, 2 * s * t)
    .addScaledVector(b, t * t);
};
/** Up quickly, gone gently. */
const bell = (p: number) =>
  smooth(clamp01(p / 0.12)) * (1 - smooth(clamp01((p - 0.7) / 0.3)));

const NUTRIENT_COLORS = [
  "#ffc233",
  "#ff6f91",
  "#52d273",
  "#ff9f1c",
  "#5ec8ff",
].map((c) => new THREE.Color(c));
/** Where the blood takes the nutrients: the brain, arms, hands, belly, legs and feet. */
const DESTINATIONS: [number, number, number][] = [
  [0, 3.9, 0],
  [0.12, 3.95, 0.1],
  [-0.12, 3.85, -0.1],
  [0.84, 1.6, 0.06],
  [-0.84, 1.6, 0.06],
  [0.7, 2.3, 0.02],
  [-0.7, 2.3, 0.02],
  [0.28, 0.16, 0.12],
  [-0.28, 0.16, 0.12],
  [0.26, 0.75, 0.02],
  [-0.26, 0.75, 0.02],
  [0.32, 1.95, 0.3],
  [-0.32, 1.95, 0.3],
  [0.25, 2.8, 0.22],
  [-0.25, 2.8, 0.22],
];

function sparkBuffers(n: number) {
  const g = new THREE.BufferGeometry();
  g.setAttribute(
    "position",
    new THREE.BufferAttribute(new Float32Array(n * 3), 3),
  );
  g.setAttribute(
    "aColor",
    new THREE.BufferAttribute(new Float32Array(n * 4), 4),
  );
  g.setAttribute("aSize", new THREE.BufferAttribute(new Float32Array(n), 1));
  // the sparks move all over the body; never cull them
  g.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 2, 0), 10);
  return g;
}

function Sparks({ mobile }: { mobile: boolean }) {
  const parts = useMemo(() => {
    const r = rng(11);
    const jitter = (s: number) =>
      new THREE.Vector3((r() - 0.5) * s, (r() - 0.5) * s, (r() - 0.5) * s);
    const onTube = (seg: number, u0: number, u1: number, inside: number) => {
      const u = lerp(u0, u1, r());
      const p = SEGMENTS[seg].getPointAt(u);
      return p.add(jitter(tubeRadius(seg, u) * 2 * inside));
    };
    /** a spark that runs from a to b, bending through a point near the middle */
    const spark = (
      a: THREE.Vector3,
      b: THREE.Vector3,
      color: string,
      size: number,
      speed: number,
      bend = 0.08,
    ): Spark => ({
      a,
      b,
      c: b,
      d: b,
      ab: a.clone().lerp(b, 0.5).add(jitter(bend)),
      cd: b,
      phase: r(),
      speed,
      size,
      color: new THREE.Color(color),
    });

    // nutrients: out of the small intestine, through the liver, to the heart, then out to the whole body
    const nutrients: Spark[] = Array.from(
      { length: mobile ? 110 : 150 },
      (_, i) => {
        const a = onTube(SMALL, 0.1, 0.96, 1.6);
        const b = V(LIVER)
          .add(new THREE.Vector3(0.06, -0.04, 0.12))
          .add(jitter(0.08));
        const c = V(HEART)
          .add(new THREE.Vector3(0, 0.02, 0.06))
          .add(jitter(0.06));
        const d = V(DESTINATIONS[i % DESTINATIONS.length]).add(jitter(0.1));
        return {
          a,
          b,
          c,
          d,
          ab: a.clone().lerp(b, 0.5).add(jitter(0.16)),
          cd: c.clone().lerp(d, 0.5).add(jitter(0.5)),
          phase: r(),
          speed: 0.09 + 0.05 * r(),
          size: 0.022 + 0.014 * r(),
          color: NUTRIENT_COLORS[i % NUTRIENT_COLORS.length],
        };
      },
    );
    // water drawn back out of the large intestine
    const water = Array.from({ length: 40 }, () => {
      const a = onTube(LARGE, 0.08, 0.92, 0.6);
      return spark(
        a,
        a.clone().add(jitter(0.32)),
        "#48c6ef",
        0.022,
        0.35 + 0.15 * r(),
      );
    });
    // bile from the gallbladder and juice from the pancreas, into the start of the small intestine
    const juice = Array.from({ length: 40 }, (_, i) => {
      const bile = i % 2 === 0;
      const from = bile
        ? V(GALL).add(jitter(0.03))
        : V(PANCREAS).add(new THREE.Vector3(lerp(-0.08, 0.16, r()), 0, 0.02));
      return spark(
        from,
        V(DUCT).add(jitter(0.02)),
        bile ? "#8fd14f" : "#ffd23f",
        0.02,
        0.4 + 0.2 * r(),
        0.1,
      );
    });
    // acid bubbles inside the stomach
    const bubbles = Array.from({ length: 34 }, () => {
      const a = onTube(STOMACH, 0.2, 0.82, 0.55);
      return spark(
        a,
        a.clone().add(new THREE.Vector3(0, 0.07, 0)),
        "#e3f56a",
        0.016 + 0.012 * r(),
        0.4 + 0.3 * r(),
        0.02,
      );
    });
    // crumbs while chewing, and saliva
    const mouth = Array.from({ length: 26 }, (_, i) => {
      const crumb = i % 2 === 0;
      const a = V(MOUTH).add(
        new THREE.Vector3(
          (r() - 0.5) * 0.15,
          (r() - 0.7) * 0.05,
          (r() - 0.4) * 0.12,
        ),
      );
      return spark(
        a,
        a,
        crumb ? "#fffdf6" : "#a8e6ff",
        crumb ? 0.02 : 0.016,
        0,
        0,
      );
    });

    return {
      nutrients,
      water,
      juice,
      bubbles,
      mouth,
      outerGeo: sparkBuffers(nutrients.length + water.length + juice.length),
      innerGeo: sparkBuffers(bubbles.length + mouth.length),
      mat: sparkMaterial(U.px),
    };
  }, [mobile]);
  const outer = useRef<THREE.Points>(null);
  const inner = useRef<THREE.Points>(null);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.1) * (timeline.reducedMotion ? 0.4 : 1);
    const t = state.clock.elapsedTime;
    const user = live.key.user;
    sparkClock.nutri += dt * (0.55 + 0.7 * eff.pump);
    sparkClock.base += dt;
    sparkTmp.food.set(MENU[play.food].spark);
    const p = sparkTmp.p;
    const c = sparkTmp.c;

    const og = outer.current!.geometry;
    let i = 0;
    for (const s of parts.nutrients) {
      const q = (s.phase + sparkClock.nutri * s.speed) % 1;
      if (q < 0.28) quad(s.a, s.ab, s.b, q / 0.28, p);
      else if (q < 0.42) p.copy(s.b).lerp(s.c, smooth((q - 0.28) / 0.14));
      else quad(s.c, s.cd, s.d, (q - 0.42) / 0.58, p);
      const into = lerp(
        eff.nutri,
        eff.reach,
        smooth(clamp01((q - 0.4) / 0.06)),
      );
      const ends =
        smooth(clamp01(q / 0.05)) * (1 - smooth(clamp01((q - 0.93) / 0.07)));
      c.copy(s.color).lerp(sparkTmp.food, user);
      writeSpark(og, i++, p, c, into * ends, s.size);
    }
    for (const [list, amount] of [
      [parts.water, eff.water],
      [parts.juice, eff.juice],
    ] as const)
      for (const s of list) {
        const q = (s.phase + sparkClock.base * s.speed) % 1;
        quad(s.a, s.ab, s.b, q, p);
        writeSpark(og, i++, p, s.color, amount * bell(q), s.size);
      }
    markSparks(og);

    const ig = inner.current!.geometry;
    i = 0;
    for (const s of parts.bubbles) {
      const q = (s.phase + sparkClock.base * s.speed) % 1;
      quad(s.a, s.ab, s.b, q, p);
      writeSpark(ig, i++, p, s.color, eff.churn * bell(q), s.size);
    }
    parts.mouth.forEach((s, k) => {
      const crumb = k % 2 === 0;
      p.copy(s.a);
      p.y += Math.sin(t * 9 + k) * 0.012 * live.jaw;
      p.x += Math.sin(t * 3 + k * 1.7) * 0.004;
      const alpha = crumb
        ? eff.chew
        : 0.8 * eff.open * (0.7 + 0.3 * Math.sin(t * 2 + k));
      writeSpark(ig, i++, p, s.color, alpha, s.size);
    });
    markSparks(ig);
  });

  return (
    <>
      <points
        ref={inner}
        geometry={parts.innerGeo}
        material={parts.mat}
        renderOrder={2}
      />
      <points
        ref={outer}
        geometry={parts.outerGeo}
        material={parts.mat}
        renderOrder={5}
      />
    </>
  );
}

/* ------------------------------------------------------------------ taps */

/** Taps (and clicks) that miss the page's own controls and text go to the body. */
const ON_PAGE =
  "a, button, input, select, textarea, label, summary, [role='meter'], .reading, .step-card, .quiz-card, .phone-card, .food-card";

function Interact() {
  const camera = useThree((s) => s.camera);
  useEffect(() => {
    const ray = new THREE.Raycaster();
    const ndc = new THREE.Vector2();
    const centre = new THREE.Vector3();
    pointer.fine = matchMedia("(pointer: fine)").matches;

    const onPage = (target: EventTarget | null) =>
      target instanceof Element && target.closest(ON_PAGE) !== null;
    const aim = (x: number, y: number) => {
      ndc.set((x / innerWidth) * 2 - 1, -(y / innerHeight) * 2 + 1);
      ray.setFromCamera(ndc, camera);
    };
    /** The nearest thing under the pointer, and what tapping it does. */
    const find = () => {
      const k = khaoRef.current;
      if (k?.visible && live.vis > 0.3) {
        k.getWorldPosition(centre);
        if (ray.ray.distanceSqToPoint(centre) < (live.khaoR * 1.5) ** 2)
          return () => poke("khao");
      }
      const [hit] = ray.intersectObjects([...picks.keys()], false);
      if (hit) {
        const id = picks.get(hit.object)!;
        return () => poke(id);
      }
      const skin = skinRef.current;
      if (skin && ray.intersectObject(skin, false).length)
        return () => poke("skin");
      return null;
    };

    const onClick = (e: MouseEvent) => {
      // skip clicks on the page's own controls, and the end of selecting text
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
const LABEL_AT: Partial<Record<LabelId, THREE.Vector3>> = {
  brain: new THREE.Vector3(0.3, 4.05, 0.25),
  heart: new THREE.Vector3(0.24, 2.4, 0.26),
  lungs: new THREE.Vector3(-0.36, 2.78, 0.15),
  teeth: new THREE.Vector3(0.14, 3.52, 0.44),
  tongue: new THREE.Vector3(-0.07, 3.37, 0.42),
  esophagus: new THREE.Vector3(0.02, 3.0, -0.1),
  stomach: new THREE.Vector3(0.34, 2.15, 0.14),
  liver: new THREE.Vector3(-0.38, 2.2, 0.16),
  pancreas: new THREE.Vector3(0.26, 1.86, -0.06),
  smallIn: new THREE.Vector3(0.05, 1.47, 0.14),
  largeIn: new THREE.Vector3(-0.38, 1.55, 0.12),
};
const label = { p: new THREE.Vector3() };

/** Puts each label where it belongs this frame: the plain DOM elements sit over the canvas. */
function LabelDriver() {
  useFrame((state) => {
    const k = live.key;
    const camera = state.camera;
    const { width, height: h } = state.size;
    const p = label.p;
    for (const id of LABEL_IDS) {
      const el = labelEls.get(id);
      if (!el) continue;
      let o = k.lab[id];
      if (id === "khao" || id === "nutrients") o *= live.vis;
      if (o < 0.01) {
        el.style.visibility = "hidden";
        continue;
      }
      if (id === "khao") p.copy(live.khao).y += live.khaoR + 0.08;
      else if (id === "nutrients")
        p.copy(live.khao).add(tmp.b.set(0.03, 0.12, 0.05));
      else p.copy(LABEL_AT[id]!);
      p.y += live.hop;
      const v = p.project(camera);
      if (v.z > 1) {
        el.style.visibility = "hidden";
        continue;
      }
      el.style.visibility = "visible";
      el.style.opacity = o.toFixed(3);
      // keep the whole label on screen
      const half = el.offsetWidth / 2 + 8;
      const x = Math.min(Math.max(((v.x + 1) / 2) * width, half), width - half);
      el.style.transform = `translate3d(${x}px, ${((1 - v.y) / 2) * h}px, 0) translate(-50%, -50%)`;
    }
  });
  return null;
}

/* ------------------------------------------------------------------ canvas */
function Stage({ onReady, mobile }: { onReady: () => void; mobile: boolean }) {
  useEffect(() => {
    // the body is built while the components mount; wait for the first frame on screen
    let id = requestAnimationFrame(() => {
      id = requestAnimationFrame(onReady);
    });
    return () => cancelAnimationFrame(id);
  }, [onReady]);
  return (
    <>
      <Director />
      <CameraRig />
      <Room />
      <Root>
        <Kid />
        <Organs />
        <Tract />
        <Khao />
        <Sparks mobile={mobile} />
      </Root>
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
      dpr={[1, mobile ? 1.5 : 1.75]}
      gl={{ antialias: false, powerPreference: "high-performance" }}
      camera={{ fov: 34, near: 0.03, far: 120, position: [-1.4, 2.9, 8.4] }}
      aria-hidden
    >
      <color attach="background" args={["#f3eeff"]} />
      <Suspense fallback={null}>
        <Stage onReady={onReady} mobile={mobile} />
        <EffectComposer multisampling={mobile ? 0 : 4}>
          <Bloom
            mipmapBlur
            luminanceThreshold={1.0}
            luminanceSmoothing={0.2}
            intensity={0.55}
          />
          <ToneMapping mode={ToneMappingMode.NEUTRAL} />
        </EffectComposer>
      </Suspense>
    </Canvas>
  );
}
