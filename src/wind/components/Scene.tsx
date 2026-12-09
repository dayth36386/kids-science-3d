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
} from "@/wind/lib/keys";
import { timeline } from "@/wind/lib/timeline";
import {
  centreView,
  fitLabels,
  isSide,
  measureView,
  pullBackFor,
  type LabelSpot,
} from "@/lib/stage";
import { labelEls } from "./labels";
import { MOON_DIR, tone, updateTone } from "./beach";
import { buildRoom, labelPoint, sing, type Room } from "./stations";
import {
  air,
  clamp01,
  live,
  ORDER,
  picks,
  poke,
  seen,
  smooth,
  updateAir,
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
};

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

/** Works out where the story is this frame. Runs before every other frame callback. */
function direct(state: RootState, delta: number) {
  const dt = Math.min(delta, 0.1);
  const t = state.clock.elapsedTime;
  live.now = t;
  const was = live.story;
  if (timeline.pinned) pinKey(timeline.pinned);
  else keyAtScroll(timeline.scrollY, live.target);
  if (live.story !== was) live.storyAt = t;
  const instant = !live.started || timeline.reducedMotion;
  mixKeys(
    live.key,
    live.target,
    instant ? 1 : 1 - Math.exp(-dt * 3.2),
    live.key,
  );
  live.eye.copy(state.camera.position);
  updateAir(live.key);
  updateTone();
}

function Director() {
  useFrame(direct, -2);
  return null;
}

/* ------------------------------------------------------------------ camera */
function aim(state: RootState, delta: number) {
  const camera = state.camera as THREE.PerspectiveCamera;
  const { width, height } = state.size;
  const aspect = width / height;
  const key = live.key;
  const pos = tmp.pos.fromArray(key.pos);
  const look = tmp.look.fromArray(key.look);
  const side = isSide(width, height);
  measureView(height, side, Math.min(delta, 0.1));

  // resting views drift slowly round the room
  if (key.idle > 0 && !timeline.reducedMotion) {
    const angle = Math.sin(state.clock.elapsedTime * 0.07) * 0.1 * key.idle;
    pos.sub(look).applyAxisAngle(tmp.up, angle).add(look);
  }

  // upright screens: aim at the subject itself, since there is no text beside it to make room for
  if (!side) {
    const d = tmp.a.fromArray(key.focus).sub(tmp.b.fromArray(key.look));
    pos.add(d);
    look.add(d);
  }

  // step back so the subject fits the room the text leaves
  const pullBack = pullBackFor(width, height, side);
  pos.sub(look).multiplyScalar(pullBack).add(look);

  // wide screens: slide the subject right, clear of the text
  tmp.right.subVectors(look, pos).cross(tmp.up).normalize();
  if (side) {
    const pan = key.shift * Math.min(1, aspect / 1.6);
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

/* ------------------------------------------------------------------ the room */
function tick(room: Room, state: RootState, delta: number) {
  room.update({
    t: state.clock.elapsedTime,
    dt: Math.min(delta, 0.1),
    still: timeline.reducedMotion ? 0 : 1,
  });
  live.started = true;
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

/** A soft room for the dew, the ball and the metal to reflect, made on the spot so nothing is downloaded. */
function makeEnv(gl: THREE.WebGLRenderer) {
  const pmrem = new THREE.PMREMGenerator(gl);
  const room = new RoomEnvironment();
  const env = pmrem.fromScene(room, 0.04).texture;
  room.dispose();
  pmrem.dispose();
  return env;
}

function setEnvironment(scene: THREE.Scene, env: THREE.Texture | null) {
  scene.environment = env;
  scene.environmentIntensity = 0.4;
}

function RoomStage() {
  const gl = useThree((s) => s.gl);
  const scene = useThree((s) => s.scene);
  const env = useMemo(() => makeEnv(gl), [gl]);
  const room = useMemo(() => buildRoom(), []);
  useEffect(() => {
    setEnvironment(scene, env);
    return () => {
      setEnvironment(scene, null);
      env.dispose();
    };
  }, [scene, env]);
  useEffect(
    () => () => {
      dispose(room.root);
      picks.clear();
    },
    [room],
  );
  useFrame((state, delta) => tick(room, state, delta));
  return <primitive object={room.root} />;
}

/* ------------------------------------------------------------------ sunlight */
/** The shadow box is this many metres across: wide enough for the whole station in view. */
const SHADOW_SPAN = 44;
const sunAt = new THREE.Vector3();

/**
 * Keeps the Sun's shadow box over the part of the beach in view, moving in whole shadow-map texels, and sets its
 * colour and strength for the hour. The Moon gives a faint blue light at night.
 */
function followSun(
  sun: THREE.DirectionalLight,
  moon: THREE.DirectionalLight,
  hemi: THREE.HemisphereLight,
  size: number,
) {
  const texel = SHADOW_SPAN / size;
  const look = live.key.look;
  const x = Math.round(look[0] / texel) * texel;
  const z = Math.round(look[2] / texel) * texel;
  sunAt.copy(air.sun);
  // keep the light above the ground, so the shadows of a low Sun stay long but never flip under
  sunAt.y = Math.max(sunAt.y, 0.12);
  sunAt.normalize();
  sun.target.position.set(x, 0, z);
  sun.position.set(x + sunAt.x * 30, sunAt.y * 30, z + sunAt.z * 30);
  sun.color.copy(tone.sunColor);
  sun.intensity = tone.sunPower;
  sun.visible = tone.sunPower > 0.01;
  moon.position.copy(MOON_DIR).multiplyScalar(30).add(sun.target.position);
  moon.target.position.copy(sun.target.position);
  moon.intensity = tone.moonPower;
  moon.visible = tone.moonPower > 0.01;
  hemi.color.copy(tone.hemiSky);
  hemi.groundColor.copy(tone.hemiGround);
  hemi.intensity = tone.hemiPower;
}

function makeSun(size: number) {
  const sun = new THREE.DirectionalLight("#fff2dc", 2.4);
  sun.castShadow = true;
  sun.shadow.mapSize.set(size, size);
  const c = sun.shadow.camera;
  c.left = c.bottom = -SHADOW_SPAN / 2;
  c.right = c.top = SHADOW_SPAN / 2;
  c.near = 1;
  c.far = 80;
  sun.shadow.bias = -0.0005;
  sun.shadow.normalBias = 0.03;
  return sun;
}

/** The haze over the beach: thin and far off by day, thick and close in the dawn fog. */
function updateFog(scene: THREE.Scene) {
  const fog = scene.fog as THREE.Fog | null;
  if (!fog) return;
  fog.color.copy(tone.fogColor);
  fog.near = 70 - 58 * air.fog;
  fog.far = 330 - 255 * air.fog;
}

function Lights({ mobile }: { mobile: boolean }) {
  const size = mobile ? 1024 : 2048;
  const sun = useMemo(() => makeSun(size), [size]);
  const moon = useMemo(() => new THREE.DirectionalLight("#aebcff", 0), []);
  const hemi = useMemo(
    () => new THREE.HemisphereLight("#d6ebff", "#c8a77a", 0.8),
    [],
  );
  useEffect(() => () => sun.dispose(), [sun]);
  useFrame((state) => {
    followSun(sun, moon, hemi, size);
    updateFog(state.scene);
  }, -1);
  return (
    <>
      <primitive object={sun} />
      <primitive object={sun.target} />
      <primitive object={moon} />
      <primitive object={moon.target} />
      <primitive object={hemi} />
      <fog attach="fog" args={["#cdeafb", 70, 330]} />
    </>
  );
}

/* ------------------------------------------------------------------ taps */
/** Taps (and clicks) that miss the page's own controls and text go to the room. */
const ON_PAGE =
  "a, button, input, select, textarea, label, summary, .reading, .step-card, .quiz-card, .play-panel, .phone-card";

function Interact() {
  const camera = useThree((s) => s.camera);
  useEffect(() => {
    const ray = new THREE.Raycaster();
    ray.layers.enableAll();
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
      const hits = ray.intersectObjects([...picks.keys()], false);
      const hit = hits.find((h) => h.object.visible);
      return hit ? picks.get(hit.object)! : null;
    };

    const onClick = (e: MouseEvent) => {
      // skip clicks on the page's own controls, and the end of selecting text
      if (onPage(e.target) || getSelection()?.isCollapsed === false) return;
      aimAt(e.clientX, e.clientY);
      const id = find();
      if (!id) return;
      poke(id);
      // a tap is a reader's own action, so the browser lets it make a sound
      sing(id);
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
/** Kit's own label claims its spot first; the rest fit round it. */
const LABEL_ORDER: LabelId[] = [
  "kit",
  ...LABEL_IDS.filter((id) => id !== "kit"),
];
const spots: LabelSpot[] = [];
const labelP = new THREE.Vector3();
/** When each label's thing was last on show, so a label doesn't blink out with a passing moment. */
const shownAt = Object.fromEntries(LABEL_IDS.map((id) => [id, -99])) as Record<
  LabelId,
  number
>;

/** How much a label can show: as much as its thing is on show, held a moment after it goes. */
function held(id: LabelId, seenNow: number) {
  if (seenNow > 0.5) shownAt[id] = live.now;
  return live.now - shownAt[id] < 0.6 ? Math.max(seenNow, 0.999) : seenNow;
}

function placeLabels(state: RootState, delta: number) {
  const { width, height } = state.size;
  spots.length = 0;
  for (const id of LABEL_ORDER) {
    const el = labelEls.get(id);
    if (!el) continue;
    const o = live.key.lab[id] * held(id, seen[id]);
    const v = labelP.copy(labelPoint(id)).project(state.camera);
    spots.push({
      el,
      x: ((v.x + 1) / 2) * width,
      y: ((1 - v.y) / 2) * height,
      // a thing behind the camera or off the screen (Kit on a long flight) has no label
      opacity: v.z > 1 || Math.abs(v.x) > 1.02 || Math.abs(v.y) > 1.02 ? 0 : o,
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
        color="#1d3040"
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
    // the room is built while the components mount; wait for the first frame on screen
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
      <RoomStage />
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
      camera={{ fov: 34, near: 0.05, far: 900, position: KEYS.hero.pos }}
      aria-hidden
    >
      <color attach="background" args={["#cdeafb"]} />
      <Suspense fallback={null}>
        <Stage onReady={onReady} mobile={mobile} />
        <Effects mobile={mobile} />
      </Suspense>
    </Canvas>
  );
}
