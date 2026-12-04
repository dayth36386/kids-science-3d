"use client";

import { Canvas, useFrame, useThree, type RootState } from "@react-three/fiber";
import {
  Bloom,
  EffectComposer,
  N8AO,
  ToneMapping,
  Vignette,
} from "@react-three/postprocessing";
import { ToneMappingMode } from "postprocessing";
import { Suspense, useEffect, useMemo } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import {
  KEYS,
  LABEL_IDS,
  mixKeys,
  type Key,
  type KeyName,
  type LabelId,
} from "@/matter/lib/keys";
import { play, timeline } from "@/matter/lib/timeline";
import {
  centreView,
  fitLabels,
  isSide,
  measureView,
  pullBackFor,
  type LabelSpot,
} from "@/lib/stage";
import { labelEls } from "./labels";
import {
  buildKitchen,
  labelPoint,
  movePinch,
  pinchInGlass,
  stationFocus,
  type Kitchen,
} from "./stations";
import {
  clamp01,
  live,
  ORDER,
  picks,
  pinch,
  poke,
  PROCS,
  RATE,
  smooth,
  STARTS,
} from "./world";

/** The mouse, for the gentle lean of the view on computers. */
const pointer = { fine: false, x: 0, y: 0, sx: 0, sy: 0 };

const tmp = {
  pos: new THREE.Vector3(),
  look: new THREE.Vector3(),
  right: new THREE.Vector3(),
  up: new THREE.Vector3(0, 1, 0),
  a: new THREE.Vector3(),
  b: new THREE.Vector3(),
  focus: new THREE.Vector3(),
};
const PLAY_LOOK = new THREE.Vector3().fromArray(KEYS.play.look);

/* ------------------------------------------------------------------ the story */
function keyAtScroll(y: number, out: Key) {
  const anchors = timeline.anchors;
  let i = 0;
  while (i < anchors.length - 1 && y >= anchors[i + 1].y) i++;
  const from = anchors[i].key;
  if (i >= anchors.length - 1) {
    live.story = ORDER.indexOf(from);
    return mixKeys(KEYS[from], KEYS[from], 0, out);
  }
  const to = anchors[i + 1].key;
  const span = Math.max(anchors[i + 1].y - anchors[i].y, 1);
  const f = smooth(clamp01((y - anchors[i].y) / span));
  live.story = ORDER.indexOf(f < 0.5 ? from : to);
  return mixKeys(KEYS[from], KEYS[to], f, out);
}

function pinKey(name: KeyName) {
  live.story = ORDER.indexOf(name);
  mixKeys(KEYS[name], KEYS[name], 0, live.target);
}

/** Works out where everything is this frame. Runs before every other frame callback. */
function direct(state: RootState, delta: number) {
  const dt = Math.min(delta, 0.1);
  const t = state.clock.elapsedTime;
  live.now = t;
  if (timeline.pinned) pinKey(timeline.pinned);
  else keyAtScroll(timeline.scrollY, live.target);
  const instant = !live.started || timeline.reducedMotion;
  live.started = true;
  mixKeys(
    live.key,
    live.target,
    instant ? 1 : 1 - Math.exp(-dt * 3.2),
    live.key,
  );

  // the slow changes: each runs at its own pace, and holds once done
  for (const p of PROCS) {
    const goal = live.story >= STARTS[p] ? 1 : 0;
    const v = live.proc[p];
    if (instant) live.proc[p] = goal;
    else if (goal > v) {
      // the chocolate sets only once the mould is full; Pinch dissolves only once in the water
      if (p === "set" && live.proc.pour < 0.98) continue;
      if (p === "gone" && live.story === STARTS.gone && !pinchInGlass())
        continue;
      live.proc[p] = Math.min(goal, v + dt * RATE[p]);
    } else live.proc[p] = Math.max(goal, v - dt * 1.5);
  }
  const hot = live.key.hot;
  live.heat = instant
    ? hot
    : hot > live.heat
      ? Math.min(hot, live.heat + dt * 0.28)
      : Math.max(hot, live.heat - dt * 0.6);

  // a press of "try it" starts the experiment from the beginning
  if (play.run !== live.run.n) {
    live.run.n = play.run;
    live.run.at = t;
    live.run.item = play.item;
    live.run.method = play.method;
  }
  if (live.run.n > 0) stationFocus(live.run.method, tmp.focus);
  else tmp.focus.copy(PLAY_LOOK);
  const ease = instant ? 1 : 1 - Math.exp(-dt * 2.4);
  live.focus.lerp(tmp.focus, ease);
  live.zoom += ((live.run.n > 0 ? 1 : 0) - live.zoom) * ease;

  movePinch(dt, state.camera.position, instant);
}

function Director() {
  useFrame(direct, -2);
  return null;
}

/* ------------------------------------------------------------------ camera */
function aim(state: RootState, delta: number) {
  const dt = Math.min(delta, 0.1);
  const camera = state.camera as THREE.PerspectiveCamera;
  const { width, height } = state.size;
  const aspect = width / height;
  const key = live.key;
  const pos = tmp.pos.fromArray(key.pos);
  const look = tmp.look.fromArray(key.look);
  const side = isSide(width, height);
  measureView(height, side, dt);

  // resting views drift slowly along the counter
  if (key.idle > 0 && !timeline.reducedMotion) {
    const angle = Math.sin(state.clock.elapsedTime * 0.07) * 0.12 * key.idle;
    pos.sub(look).applyAxisAngle(tmp.up, angle).add(look);
  }

  // upright screens: aim at the subject itself, since there is no text beside it to make room for
  if (!side) {
    const d = tmp.a.fromArray(key.focus).sub(tmp.b.fromArray(key.look));
    pos.add(d);
    look.add(d);
  }

  // the playground turns towards the tool being tried
  if (key.user > 0.001) {
    const d = tmp.a.copy(live.focus).sub(PLAY_LOOK).multiplyScalar(key.user);
    pos.add(d);
    look.add(d);
  }
  // and comes in closer once an experiment is running, so the reader can see what happens
  const near = 1 - 0.4 * live.zoom * key.user;
  pos.sub(look).multiplyScalar(near).add(look);

  // step back so the subject fits the room the text leaves
  const pullBack = pullBackFor(width, height, side);
  pos.sub(look).multiplyScalar(pullBack).add(look);

  // wide screens: slide the subject right, clear of the text
  tmp.right.subVectors(look, pos).cross(tmp.up).normalize();
  if (side) {
    const pan = key.shift * near * Math.min(1, aspect / 1.6);
    pos.addScaledVector(tmp.right, -pan);
    look.addScaledVector(tmp.right, -pan);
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
  centreView(camera, width, height);
  if (Math.abs(camera.fov - key.fov) > 1e-3) {
    camera.fov = key.fov;
    camera.updateProjectionMatrix();
  }
}

function CameraRig() {
  useFrame(aim, -1);
  return null;
}

/* ------------------------------------------------------------------ the kitchen and its light */
function tick(kitchen: Kitchen, state: RootState, delta: number) {
  kitchen.update({
    t: state.clock.elapsedTime,
    dt: Math.min(delta, 0.1),
    still: timeline.reducedMotion ? 0 : 1,
  });
}

function dispose(root: THREE.Object3D) {
  root.traverse((o) => {
    if (!(o instanceof THREE.Mesh || o instanceof THREE.Sprite)) return;
    o.geometry.dispose();
    const mats = Array.isArray(o.material) ? o.material : [o.material];
    for (const m of mats) {
      for (const v of Object.values(m))
        if (v instanceof THREE.Texture) v.dispose();
      m.dispose();
    }
  });
}

function KitchenStage() {
  const kitchen = useMemo(() => buildKitchen(), []);
  useEffect(() => () => dispose(kitchen.root), [kitchen]);
  useFrame((state, delta) => tick(kitchen, state, delta));
  return <primitive object={kitchen.root} />;
}

/** Keeps the sun's shadow box over the part of the counter in view, moving in whole shadow-map texels. */
function followSun(sun: THREE.DirectionalLight, size: number) {
  const texel = 16 / size;
  const x = Math.round(live.key.look[0] / texel) * texel;
  sun.target.position.set(x, 0, -0.2);
  sun.position.set(x - 5, 11, 7.5);
}

function makeSun(size: number) {
  const sun = new THREE.DirectionalLight("#fff0d8", 2.9);
  sun.castShadow = true;
  sun.shadow.mapSize.set(size, size);
  const c = sun.shadow.camera;
  c.left = c.bottom = -8;
  c.right = c.top = 8;
  c.near = 1;
  c.far = 32;
  sun.shadow.bias = -0.0004;
  sun.shadow.normalBias = 0.02;
  return sun;
}

function Lights({ mobile }: { mobile: boolean }) {
  const size = mobile ? 1024 : 2048;
  const sun = useMemo(() => makeSun(size), [size]);
  useFrame(() => followSun(sun, size), -1);
  return (
    <>
      <primitive object={sun} />
      <primitive object={sun.target} />
      <hemisphereLight args={["#fff7e8", "#e3b98a", 0.62]} />
      {/* a soft fill from the front, so the faces of things are never dark */}
      <directionalLight position={[-4, 5, 12]} intensity={0.5} />
    </>
  );
}

function setEnvironment(scene: THREE.Scene, env: THREE.Texture | null) {
  scene.environment = env;
  scene.environmentIntensity = 0.4;
}

/** A soft studio room reflected in the metal, glass and water, made on the spot so nothing is downloaded. */
function Reflections() {
  const gl = useThree((s) => s.gl);
  const scene = useThree((s) => s.scene);
  useEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    const room = new RoomEnvironment();
    const env = pmrem.fromScene(room, 0.04).texture;
    setEnvironment(scene, env);
    return () => {
      setEnvironment(scene, null);
      env.dispose();
      room.dispose();
      pmrem.dispose();
    };
  }, [gl, scene]);
  return null;
}

/* ------------------------------------------------------------------ taps */
/** Taps (and clicks) that miss the page's own controls and text go to the kitchen. */
const ON_PAGE =
  "a, button, input, select, textarea, label, summary, .reading, .step-card, .quiz-card, .play-panel, .phone-card";

function Interact() {
  const camera = useThree((s) => s.camera);
  useEffect(() => {
    const ray = new THREE.Raycaster();
    const ndc = new THREE.Vector2();
    pointer.fine = matchMedia("(pointer: fine)").matches;

    const onPage = (target: EventTarget | null) =>
      target instanceof Element && target.closest(ON_PAGE) !== null;
    const aimAt = (x: number, y: number) => {
      ndc.set((x / innerWidth) * 2 - 1, -(y / innerHeight) * 2 + 1);
      ray.setFromCamera(ndc, camera);
    };
    /** The nearest thing under the pointer that answers a tap. */
    const find = () => {
      const [hit] = ray.intersectObjects([...picks.keys()], false);
      if (!hit || !hit.object.visible) return null;
      if (picks.get(hit.object) === "pinch" && pinch.scale < 0.3) return null;
      return picks.get(hit.object)!;
    };

    const onClick = (e: MouseEvent) => {
      // skip clicks on the page's own controls, and the end of selecting text
      if (onPage(e.target) || getSelection()?.isCollapsed === false) return;
      aimAt(e.clientX, e.clientY);
      const id = find();
      if (id) poke(id);
    };
    let lastHover = 0;
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      pointer.x = (e.clientX / innerWidth) * 2 - 1;
      pointer.y = -(e.clientY / innerHeight) * 2 + 1;
      const now = performance.now();
      if (now - lastHover < 120) return;
      lastHover = now;
      aimAt(e.clientX, e.clientY);
      const over = !onPage(e.target) && find() !== null;
      document.body.style.cursor = over ? "pointer" : "";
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
/** Pinch's own label claims its spot first; the rest fit round it. */
const LABEL_ORDER: LabelId[] = [
  "pinch",
  ...LABEL_IDS.filter((id) => id !== "pinch"),
];
const spots: LabelSpot[] = [];
const labelP = new THREE.Vector3();

/** Where each label's point lands on the screen this frame, and how much the key wants it shown. */
function placeLabels(state: RootState, delta: number) {
  const { width, height } = state.size;
  spots.length = 0;
  for (const id of LABEL_ORDER) {
    const el = labelEls.get(id);
    if (!el) continue;
    let o = live.key.lab[id];
    if (id === "pinch") o *= clamp01(pinch.scale * 2 - 0.6);
    const v = labelP.copy(labelPoint(id)).project(state.camera);
    spots.push({
      el,
      x: ((v.x + 1) / 2) * width,
      y: ((1 - v.y) / 2) * height,
      opacity: v.z > 1 ? 0 : o,
    });
  }
  fitLabels(spots, width, height, Math.min(delta, 0.1));
}

function LabelDriver() {
  useFrame(placeLabels);
  return null;
}

/* ------------------------------------------------------------------ canvas */
function Effects({ mobile }: { mobile: boolean }) {
  if (mobile)
    return (
      <EffectComposer multisampling={0}>
        <Bloom mipmapBlur luminanceThreshold={1} intensity={0.45} />
        <ToneMapping mode={ToneMappingMode.NEUTRAL} />
      </EffectComposer>
    );
  return (
    <EffectComposer multisampling={4}>
      <N8AO
        halfRes
        quality="medium"
        aoRadius={0.35}
        distanceFalloff={0.8}
        intensity={1.6}
        color="#3a2418"
      />
      <Bloom
        mipmapBlur
        luminanceThreshold={1}
        luminanceSmoothing={0.2}
        intensity={0.5}
      />
      <ToneMapping mode={ToneMappingMode.NEUTRAL} />
      <Vignette offset={0.32} darkness={0.3} />
    </EffectComposer>
  );
}

function Stage({ onReady, mobile }: { onReady: () => void; mobile: boolean }) {
  useEffect(() => {
    // the kitchen is built while the components mount; wait for the first frame on screen
    let id = requestAnimationFrame(() => {
      id = requestAnimationFrame(onReady);
    });
    return () => cancelAnimationFrame(id);
  }, [onReady]);
  return (
    <>
      <Director />
      <CameraRig />
      <Lights mobile={mobile} />
      <Reflections />
      <KitchenStage />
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
      camera={{ fov: 34, near: 0.05, far: 120, position: KEYS.hero.pos }}
      aria-hidden
    >
      <color attach="background" args={["#ffe3a8"]} />
      <Suspense fallback={null}>
        <Stage onReady={onReady} mobile={mobile} />
        <Effects mobile={mobile} />
      </Suspense>
    </Canvas>
  );
}
