"use client";

import { Canvas, useFrame, useThree, type RootState } from "@react-three/fiber";
import { Stars, useGLTF } from "@react-three/drei";
import {
  Bloom,
  EffectComposer,
  ToneMapping,
  Vignette,
} from "@react-three/postprocessing";
import { ToneMappingMode } from "postprocessing";
import { Suspense, useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { blankKey, KEYS, mixKeys, type Key } from "@/sky/lib/keys";
import { labelEls, type LabelId } from "./labels";
import {
  EARTH_R,
  moonAt,
  MOON_R,
  SUN,
  SUN_DRAWN_R,
  SHOWN_TILT,
  SUN_LIGHT_R,
  THAILAND,
} from "@/sky/lib/space";
import {
  centreView,
  fitLabels,
  isSide,
  measureView,
  pullBackFor,
  type LabelSpot,
} from "@/lib/stage";
import { play, timeline } from "@/sky/lib/timeline";
import {
  atmosphereMaterial,
  coneGeometry,
  coneMaterial,
  shadowUniforms,
  SKY_FRAGMENT,
  SKY_VERTEX,
  sunMaterial,
  withEclipseShadow,
} from "./shaders";
import {
  cloudTexture,
  earthTexture,
  glowTexture,
  moonTexture,
} from "./textures";

/** Page colour #0e0b2b, pre-compensated for the neutral tone mapping so the stage and page meet without a seam. */
const SPACE = new THREE.Color().setRGB(
  0.0241,
  0.023,
  0.0439,
  THREE.LinearSRGBColorSpace,
);
const SUN_V = new THREE.Vector3(...SUN);

const smooth = (t: number) => t * t * (3 - 2 * t);
const clamp01 = (t: number) => Math.min(Math.max(t, 0), 1);
const TAU = Math.PI * 2;

/* ------------------------------------------------------------------ state shared by the render loop */
const live = {
  key: blankKey(),
  target: blankKey(),
  scratch: blankKey(),
  moon: new THREE.Vector3(),
  theta: 0,
  incl: 0,
  nodes: 0,
  spin: 0,
  playNodes: 0,
  /** the slider's Moon, eased so button presses glide instead of jump */
  userTheta: 2.2,
  started: false,
};

function keyAtScroll(y: number, out: Key) {
  const A = timeline.anchors;
  let i = 0;
  while (i < A.length - 1 && y >= A[i + 1].y) i++;
  const from = KEYS[A[i].key];
  if (i >= A.length - 1) return mixKeys(from, from, 0, out);
  const to = KEYS[A[i + 1].key];
  const span = Math.max(A[i + 1].y - A[i].y, 1);
  return mixKeys(from, to, smooth(clamp01((y - A[i].y) / span)), out);
}

/** Works out where everything is this frame. Runs before every other frame callback. */
function Director() {
  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.1);
    const t = state.clock.elapsedTime;
    const target = timeline.pinned
      ? mixKeys(KEYS[timeline.pinned], KEYS[timeline.pinned], 0, live.target)
      : keyAtScroll(timeline.scrollY, live.target);

    const k =
      !live.started || timeline.reducedMotion ? 1 : 1 - Math.exp(-dt * 3.4);
    live.started = true;
    mixKeys(live.key, target, k, live.key);
    const key = live.key;

    // the playground's tilt swings smoothly between "ordinary month" and "eclipse season"
    const nodesGoal = play.aligned ? 0 : Math.PI / 2;
    live.playNodes +=
      (nodesGoal - live.playNodes) *
      (timeline.reducedMotion ? 1 : 1 - Math.exp(-dt * 4));

    // ease towards the slider, the short way round
    const goal =
      play.theta + TAU * Math.round((live.userTheta - play.theta) / TAU);
    live.userTheta +=
      (goal - live.userTheta) *
      (timeline.reducedMotion ? 1 : 1 - Math.exp(-dt * 6));
    // and blend in from the story's Moon, also the short way round
    const userTheta =
      live.userTheta + TAU * Math.round((key.moon - live.userTheta) / TAU);
    const idle = timeline.reducedMotion ? 0 : key.idle;
    live.theta =
      key.moon +
      (userTheta - key.moon) * key.user +
      Math.sin(t * 0.11) * 0.28 * idle;
    live.incl = key.incl + (SHOWN_TILT - key.incl) * key.user;
    live.nodes = key.nodes + (live.playNodes - key.nodes) * key.user;
    live.spin = key.spin + Math.sin(t * 0.045) * 0.9 * idle;
    const m = moonAt(live.theta, live.incl, live.nodes);
    live.moon.set(m[0], m[1], m[2]);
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
  size: new THREE.Vector2(),
};

function aim(state: RootState, dt: number) {
  const camera = state.camera as THREE.PerspectiveCamera;
  const { width, height } = state.size;
  const aspect = width / height;
  const key = live.key;
  const pos = tmp.pos.fromArray(key.pos);
  const look = tmp.look.fromArray(key.look);
  const side = isSide(width, height);
  measureView(height, side, dt);

  // upright screens: aim at the subject itself, since there is no text beside it to make room for
  if (!side) {
    const d = tmp.a.fromArray(key.focus).sub(look);
    pos.add(d);
    look.add(d);
  }

  // step back so the subject fits the room the text leaves
  const pullBack = pullBackFor(width, height, side);
  pos.sub(look).multiplyScalar(pullBack).add(look);

  // wide screens: slide the subject right, clear of the text
  if (side) {
    tmp.right.subVectors(look, pos).cross(tmp.up).normalize();
    const pan = key.shift * Math.min(1, aspect / 1.6);
    pos.addScaledVector(tmp.right, -pan);
    look.addScaledVector(tmp.right, -pan);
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
  useFrame((state, delta) => aim(state, Math.min(delta, 0.1)), -1);
  return null;
}

/* ------------------------------------------------------------------ the Sun */
function Sun() {
  const surface = useRef<THREE.Mesh>(null);
  const mat = useMemo(() => sunMaterial(), []);
  const glow = useMemo(
    () => glowTexture("rgba(255,214,120,0.9)", "rgba(255,120,40,0.22)"),
    [],
  );
  const halo = useMemo(
    () => glowTexture("rgba(255,170,80,0.35)", "rgba(255,90,40,0.06)"),
    [],
  );
  useFrame((s) => {
    const m = surface.current?.material as THREE.ShaderMaterial | undefined;
    if (m) m.uniforms.uTime.value = s.clock.elapsedTime;
  });
  return (
    <group position={SUN}>
      <mesh ref={surface} material={mat}>
        <sphereGeometry args={[SUN_DRAWN_R, 96, 64]} />
      </mesh>
      <sprite scale={[SUN_DRAWN_R * 4.2, SUN_DRAWN_R * 4.2, 1]}>
        <spriteMaterial
          map={glow}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          transparent
        />
      </sprite>
      <sprite scale={[SUN_DRAWN_R * 11, SUN_DRAWN_R * 11, 1]}>
        <spriteMaterial
          map={halo}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          transparent
        />
      </sprite>
      <pointLight intensity={3.3} decay={0} color="#fff3df" />
    </group>
  );
}

/* ------------------------------------------------------------------ Earth */
function latLon(lat: number, lon: number, r: number) {
  const phi = ((lon + 180) * Math.PI) / 180;
  const theta = ((90 - lat) * Math.PI) / 180;
  return new THREE.Vector3(
    -Math.cos(phi) * Math.sin(theta) * r,
    Math.cos(theta) * r,
    Math.sin(phi) * Math.sin(theta) * r,
  );
}

const THAI_LOCAL = latLon(THAILAND.lat, THAILAND.lon, 1.005);

function Earth() {
  const spin = useRef<THREE.Group>(null);
  const clouds = useRef<THREE.Mesh>(null);
  const pin = useRef<THREE.Mesh>(null);
  const { surface, cloudMat, air } = useMemo(() => {
    const uniforms = shadowUniforms(SUN_V, SUN_LIGHT_R, live.moon, MOON_R);
    const surface = withEclipseShadow(
      new THREE.MeshStandardMaterial({
        map: earthTexture(),
        roughness: 0.7,
        metalness: 0,
      }),
      uniforms,
    );
    const cloudMat = withEclipseShadow(
      new THREE.MeshStandardMaterial({
        map: cloudTexture(),
        transparent: true,
        depthWrite: false,
        roughness: 1,
      }),
      uniforms,
    );
    return { surface, cloudMat, air: atmosphereMaterial(SUN_V) };
  }, []);

  useFrame((s) => {
    if (spin.current) spin.current.rotation.y = live.spin;
    if (clouds.current) clouds.current.rotation.y = s.clock.elapsedTime * 0.006;
    if (pin.current) {
      const pulse = 1 + Math.sin(s.clock.elapsedTime * 3) * 0.18;
      pin.current.scale.setScalar(live.key.thai * pulse + 1e-3);
    }
  });

  return (
    <group>
      <group ref={spin}>
        <mesh material={surface}>
          <sphereGeometry args={[EARTH_R, 128, 96]} />
        </mesh>
        <mesh ref={clouds} material={cloudMat}>
          <sphereGeometry args={[EARTH_R * 1.012, 96, 64]} />
        </mesh>
        <mesh ref={pin} position={THAI_LOCAL}>
          <sphereGeometry args={[0.028, 20, 14]} />
          <meshBasicMaterial color={[4, 1.2, 0.5]} toneMapped={false} />
        </mesh>
      </group>
      <mesh material={air} scale={1.045}>
        <sphereGeometry args={[EARTH_R, 64, 48]} />
      </mesh>
    </group>
  );
}

/* ------------------------------------------------------------------ the Moon */
function Moon() {
  const body = useRef<THREE.Group>(null);
  const mesh = useRef<THREE.Mesh>(null);
  const mat = useMemo(() => {
    const uniforms = shadowUniforms(
      SUN_V,
      SUN_LIGHT_R,
      new THREE.Vector3(0, 0, 0),
      EARTH_R,
    );
    uniforms.uBlood.value = 1;
    return withEclipseShadow(
      new THREE.MeshStandardMaterial({
        map: moonTexture(),
        roughness: 0.95,
        metalness: 0,
      }),
      uniforms,
      true,
    );
  }, []);
  useFrame(() => {
    if (body.current) body.current.position.copy(live.moon);
    // the same face always points at Earth
    if (mesh.current) mesh.current.rotation.y = -live.theta;
  });
  return (
    <group ref={body}>
      <mesh ref={mesh} material={mat}>
        <sphereGeometry args={[MOON_R, 96, 64]} />
      </mesh>
    </group>
  );
}

/* ------------------------------------------------------------------ the Moon's path */
function Orbit() {
  const line = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute(
      "position",
      new THREE.BufferAttribute(new Float32Array(257 * 3), 3),
    );
    const mat = new THREE.LineDashedMaterial({
      color: "#cfc8ff",
      dashSize: 0.14,
      gapSize: 0.1,
      transparent: true,
      opacity: 0.4,
      depthWrite: false,
    });
    return new THREE.Line(geo, mat);
  }, []);
  const ref = useRef<THREE.Line>(null);
  const last = useRef({ incl: NaN, nodes: NaN });

  useFrame(() => {
    const line = ref.current;
    if (!line) return;
    const { incl, nodes } = live;
    const mat = line.material as THREE.LineDashedMaterial;
    mat.opacity =
      live.key.orbit *
      0.55 *
      (1 - Math.max(live.key.solarSky, live.key.lunarSky));
    line.visible = mat.opacity > 0.005;
    if (
      Math.abs(incl - last.current.incl) < 1e-4 &&
      Math.abs(nodes - last.current.nodes) < 1e-4
    )
      return;
    last.current = { incl, nodes };
    const attr = line.geometry.getAttribute(
      "position",
    ) as THREE.BufferAttribute;
    const p: [number, number, number] = [0, 0, 0];
    for (let i = 0; i <= 256; i++) {
      moonAt((i / 256) * TAU, incl, nodes, p);
      attr.setXYZ(i, p[0], p[1], p[2]);
    }
    attr.needsUpdate = true;
    line.geometry.computeBoundingSphere();
    line.computeLineDistances();
  });
  return <primitive ref={ref} object={line} />;
}

/* ------------------------------------------------------------------ shadow cones */
type Cone = { mesh: THREE.Mesh; mat: THREE.ShaderMaterial };

function useCone(color: string, rim: string, order: number): Cone {
  return useMemo(() => {
    const mat = coneMaterial(color, rim);
    const mesh = new THREE.Mesh(coneGeometry(), mat);
    mesh.renderOrder = order;
    mesh.frustumCulled = false;
    return { mesh, mat };
  }, [color, rim, order]);
}

const Y = new THREE.Vector3(0, 1, 0);

function placeCones(
  centre: THREE.Vector3,
  r: number,
  umbra: Cone,
  pen: Cone,
  umbraOpacity: number,
  penOpacity: number,
  maxLen: number,
) {
  const axis = tmp.a.subVectors(centre, SUN_V);
  const d = axis.length();
  axis.divideScalar(d);
  for (const c of [umbra, pen]) {
    c.mesh.position.copy(centre);
    c.mesh.quaternion.setFromUnitVectors(Y, axis);
  }
  // umbra narrows to a point where the Sun is just covered
  const apex = SUN_LIGHT_R > r ? (r * d) / (SUN_LIGHT_R - r) : Infinity;
  const uLen = Math.min(apex, maxLen);
  umbra.mat.uniforms.uR0.value = r * 0.999;
  umbra.mat.uniforms.uR1.value = Math.max(r * (1 - uLen / apex), 0.001);
  umbra.mat.uniforms.uLen.value = uLen;
  umbra.mat.uniforms.uOpacity.value = umbraOpacity;
  umbra.mesh.visible = umbraOpacity > 0.005;
  // penumbra widens: some of the Sun is hidden
  pen.mat.uniforms.uR0.value = r;
  pen.mat.uniforms.uR1.value = r + (maxLen * (SUN_LIGHT_R + r)) / d;
  pen.mat.uniforms.uLen.value = maxLen;
  pen.mat.uniforms.uOpacity.value = penOpacity;
  pen.mesh.visible = penOpacity > 0.005;
}

function Shadows() {
  const eU = useCone("#05040f", "#3b356e", 3);
  const eP = useCone("#2a2457", "#8f87d6", 2);
  const mU = useCone("#05040f", "#3b356e", 3);
  const mP = useCone("#2a2457", "#8f87d6", 2);
  const origin = useMemo(() => new THREE.Vector3(), []);

  useFrame(() => {
    const k = live.key;
    const sky = 1 - Math.max(k.solarSky, k.lunarSky);
    placeCones(
      origin,
      EARTH_R,
      eU,
      eP,
      k.earthUmbra * 0.85 * sky,
      k.earthPen * 0.32 * sky,
      7,
    );
    placeCones(
      live.moon,
      MOON_R,
      mU,
      mP,
      k.moonUmbra * 0.85 * sky,
      k.moonPen * 0.32 * sky,
      4.8,
    );
  });

  return (
    <>
      <primitive object={eP.mesh} />
      <primitive object={eU.mesh} />
      <primitive object={mP.mesh} />
      <primitive object={mU.mesh} />
    </>
  );
}

/* ------------------------------------------------------------------ the Hyper3D mascot */
/** Where the mascot floats: above and to the sunny side of Earth, a little towards the camera. */
const MASCOT_AT = new THREE.Vector3(-0.95, 1.3, -1.6);
const MASCOT_SIZE = 0.95;

function Mascot({ url }: { url: string }) {
  const { scene } = useGLTF(url);
  const group = useRef<THREE.Group>(null);
  const model = useMemo(() => {
    const m = scene.clone(true);
    // models arrive at any scale: fit the largest side to MASCOT_SIZE and centre it
    const box = new THREE.Box3().setFromObject(m);
    const size = box.getSize(new THREE.Vector3());
    const s = MASCOT_SIZE / Math.max(size.x, size.y, size.z, 1e-6);
    m.scale.setScalar(s);
    m.position.copy(box.getCenter(new THREE.Vector3()).multiplyScalar(-s));
    // the Sun lights it from behind, so let its own colours glow a little on the side we see
    m.traverse((o) => {
      const mesh = o as THREE.Mesh;
      if (!mesh.isMesh) return;
      const glow = (mat: THREE.Material) => {
        const c = (mat as THREE.MeshStandardMaterial).clone();
        if (c.map) {
          c.emissiveMap = c.map;
          c.emissive = new THREE.Color(0.32, 0.32, 0.36);
        } else if (c.color) c.emissive = c.color.clone().multiplyScalar(0.3);
        return c;
      };
      mesh.material = Array.isArray(mesh.material)
        ? mesh.material.map(glow)
        : glow(mesh.material);
    });
    const holder = new THREE.Group();
    holder.add(m);
    return holder;
  }, [scene]);

  useFrame((s) => {
    const g = group.current;
    if (!g) return;
    const k = live.key;
    const amount = k.mascot * (1 - Math.max(k.solarSky, k.lunarSky));
    g.visible = amount > 0.01;
    if (!g.visible) return;
    const t = timeline.reducedMotion ? 0 : s.clock.elapsedTime;
    g.scale.setScalar(THREE.MathUtils.smoothstep(amount, 0, 1));
    g.position.copy(MASCOT_AT);
    g.position.y += Math.sin(t * 1.3) * 0.06;
    // turn to face whoever is watching, with a gentle sway
    g.lookAt(s.camera.position);
    g.rotateY(Math.sin(t * 0.6) * 0.3);
  });

  return (
    <group ref={group}>
      <primitive object={model} />
    </group>
  );
}

/* ------------------------------------------------------------------ labels */
/** Where the Moon's shadow axis meets Earth's surface. */
function shadowSpot(v: THREE.Vector3) {
  const dir = tmp.b.subVectors(live.moon, SUN_V).normalize();
  const m = live.moon;
  const bq = m.dot(dir);
  const disc = bq * bq - (m.lengthSq() - 1);
  const tHit = disc > 0 ? -bq - Math.sqrt(disc) : -bq;
  return v.copy(m).addScaledVector(dir, tHit);
}

const label = {
  p: new THREE.Vector3(),
  n: new THREE.Vector3(),
  up: new THREE.Vector3(0, 1, 0),
};
const spots: LabelSpot[] = [];

/** Puts a label on the point `label.p` this frame, as much as `opacity` says. */
function spot(
  id: LabelId,
  camera: THREE.Camera,
  width: number,
  height: number,
  opacity: number,
) {
  const el = labelEls.get(id);
  if (!el) return;
  const v = label.p.project(camera);
  spots.push({
    el,
    x: ((v.x + 1) / 2) * width,
    y: ((1 - v.y) / 2) * height,
    opacity: v.z > 1 ? 0 : opacity,
  });
}

/** Puts each label where it belongs this frame, the shadows' names first: the plain DOM elements sit over the canvas. */
function placeLabels(
  camera: THREE.Camera,
  width: number,
  height: number,
  dt: number,
) {
  const k = live.key;
  const sky = 1 - Math.max(k.solarSky, k.lunarSky);
  // the words for the shadow sit on the Moon's shadow on Earth, or alongside Earth's own shadow
  const onMoonShadow = k.moonUmbra >= k.earthUmbra;
  const { p, n } = label;
  spots.length = 0;

  if (onMoonShadow) {
    shadowSpot(p)
      .add(tmp.b.set(0, -0.36, 0))
      .normalize()
      .multiplyScalar(1.05);
  } else p.set(2.1, -0.15, 0);
  spot("umbra", camera, width, height, k.umbraLabel * sky);
  if (onMoonShadow) {
    shadowSpot(p)
      .add(tmp.b.set(0, 0.66, 0))
      .normalize()
      .multiplyScalar(1.05);
  } else p.set(3.6, 1.5, 0);
  spot("penumbra", camera, width, height, k.penLabel * sky);

  // Thailand turns with Earth; hide its name once it rolls round to the far side
  p.copy(THAI_LOCAL).applyAxisAngle(label.up, live.spin);
  n.copy(p).normalize();
  const toCam = tmp.a.subVectors(camera.position, p).normalize();
  const facing = THREE.MathUtils.smoothstep(n.dot(toCam), 0.05, 0.3);
  spot("thai", camera, width, height, k.thai * sky * facing);

  p.copy(live.moon).y -= 0.62;
  spot("moon", camera, width, height, k.names * sky);
  p.set(0, -1.45, 0);
  spot("earth", camera, width, height, k.names * sky);
  p.set(SUN[0] + SUN_DRAWN_R + 1.1, 1.3, 0);
  spot("sun", camera, width, height, k.names * sky);

  fitLabels(spots, width, height, dt);
}

function LabelDriver() {
  useFrame((state, delta) =>
    placeLabels(
      state.camera,
      state.size.width,
      state.size.height,
      Math.min(delta, 0.1),
    ),
  );
  return null;
}

/* ------------------------------------------------------------------ the sky from the ground */
function Sky() {
  const gl = useThree((s) => s.gl);
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: SKY_VERTEX,
        fragmentShader: SKY_FRAGMENT,
        transparent: true,
        depthTest: false,
        depthWrite: false,
        uniforms: {
          uRes: { value: new THREE.Vector2(1, 1) },
          uCenter: { value: new THREE.Vector2() },
          uR: { value: 100 },
          uSolar: { value: 0 },
          uLunar: { value: 0 },
          uCover: { value: 0 },
          uAnnular: { value: 0 },
          uTime: { value: 0 },
          uDayTop: { value: new THREE.Color("#3f8ee8") },
          uDayLow: { value: new THREE.Color("#b4e2ff") },
          uNightTop: { value: new THREE.Color("#070a2c") },
          uNightLow: { value: new THREE.Color("#1d2468") },
          uGlow: { value: new THREE.Color("#ff8a4c") },
          uHillFar: { value: new THREE.Color("#4f9e86") },
          uHillNear: { value: new THREE.Color("#2f7a4c") },
        },
      }),
    [],
  );
  const mesh = useRef<THREE.Mesh>(null);

  useFrame((s) => {
    const k = live.key;
    const amount = Math.max(k.solarSky, k.lunarSky);
    if (!mesh.current) return;
    mesh.current.visible = amount > 0.002;
    if (amount <= 0.002) return;
    const size = gl.getDrawingBufferSize(tmp.size);
    const W = size.x,
      H = size.y;
    const aspect = W / H;
    const u = (mesh.current.material as THREE.ShaderMaterial).uniforms;
    u.uRes.value.set(W, H);
    if (aspect >= 1) {
      u.uCenter.value.set(
        W * (0.5 + 0.17 * Math.min(1, aspect / 1.6)),
        H * 0.57,
      );
      u.uR.value = Math.min(H * 0.15, W * 0.085);
    } else {
      u.uCenter.value.set(W * 0.5, H * 0.74);
      u.uR.value = Math.min(W * 0.2, H * 0.1);
    }
    u.uSolar.value = k.solarSky;
    u.uLunar.value = k.lunarSky;
    u.uCover.value = k.cover;
    u.uAnnular.value = k.annular;
    u.uTime.value = s.clock.elapsedTime;
  });

  return (
    <mesh ref={mesh} material={mat} frustumCulled={false} renderOrder={50}>
      <planeGeometry args={[2, 2]} />
    </mesh>
  );
}

/* ------------------------------------------------------------------ canvas */
function Stage({
  onReady,
  mascot,
}: {
  onReady: () => void;
  mascot: string | null;
}) {
  useEffect(() => {
    // textures are painted while the components mount; wait for the first frame on screen
    let id = requestAnimationFrame(() => {
      id = requestAnimationFrame(onReady);
    });
    return () => cancelAnimationFrame(id);
  }, [onReady]);
  return (
    <>
      <Director />
      <CameraRig />
      <ambientLight intensity={0.11} color="#8f9cff" />
      <Stars
        radius={70}
        depth={40}
        count={3800}
        factor={3.2}
        saturation={0.35}
        fade
        speed={0.5}
      />
      <Sun />
      <Earth />
      <Moon />
      <Orbit />
      <Shadows />
      <LabelDriver />
      {mascot && <Mascot url={mascot} />}
      <Sky />
    </>
  );
}

export default function Scene({
  onReady,
  mobile,
  mascot,
}: {
  onReady: () => void;
  mobile: boolean;
  mascot: string | null;
}) {
  return (
    <Canvas
      dpr={[1, mobile ? 1.5 : 1.75]}
      gl={{ antialias: false, powerPreference: "high-performance" }}
      camera={{ fov: 36, near: 0.05, far: 300, position: [-1.3, 1.9, -7.6] }}
      aria-hidden
    >
      <color attach="background" args={[SPACE]} />
      <Suspense fallback={null}>
        <Stage onReady={onReady} mascot={mascot} />
        <EffectComposer multisampling={mobile ? 0 : 4}>
          <Bloom
            mipmapBlur
            luminanceThreshold={0.95}
            luminanceSmoothing={0.2}
            intensity={0.85}
          />
          <ToneMapping mode={ToneMappingMode.NEUTRAL} />
          <Vignette offset={0.3} darkness={0.5} />
        </EffectComposer>
      </Suspense>
    </Canvas>
  );
}
