// Everything on the stage, built once when it starts. Overhead, the sky: its glow at dusk and dawn, thousands of
// stars in their real places as seen from Thailand, the Milky Way, constellation lines, star trails, shooting stars,
// and the Moon showing the shape it has that night. Underfoot, the hill: grass, a big old tree, sugar palms on the
// rice fields, village lights, the river where krathong float, a mat with a telescope, and a table with a lamp-and-
// ball model of the Sun, Earth and Moon.
import * as THREE from "three";
import * as sound from "@/night-sky/lib/audio";
import type { LabelId } from "@/night-sky/lib/keys";
import {
  BRANCH,
  BRIGHT,
  celestial,
  EYE,
  FIGURES,
  GALAXY_CENTRE,
  GALAXY_POLE,
  groundY,
  MODEL,
  modelMoon,
  MOON_SKY,
  RIVER,
  riverX,
  SCOPE,
  SKY_R,
  skyDir,
  skyMatrix,
  STARS,
  TABLE,
  TABLE_H,
  TREE,
  type Figure,
  type StarId,
  type V3,
} from "@/night-sky/lib/room";
import { guidePart } from "./guide";
import {
  anchor,
  at,
  ball,
  box,
  Flow,
  glow,
  mesh,
  std,
  type Frame,
  type Part,
} from "./parts";
import { earthTexture, moonTexture } from "./textures";
import { live, picks, rng, seen, since, tapPoint } from "./world";

const rad = (d: number) => (d * Math.PI) / 180;
const vec = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const fromV3 = (v: V3) => vec(v[0], v[1], v[2]);

function pickable(o: THREE.Object3D, id: string) {
  o.traverse((m) => m instanceof THREE.Mesh && picks.set(m, id));
}

/* ------------------------------------------------------------------ what the moment of the month looks like */

/** The moment of the month on screen: the key's, running on round when the story asks for it. */
function phaseNow(t: number) {
  const k = live.key;
  // a slow saw, which rests a moment at each end so the reader sees where it starts and where it gets to
  const saw = Math.min(1, ((t * 0.09) % 1) * 1.2);
  const run = k.phase + (k.phaseTo - k.phase) * saw * k.cycle;
  // the model's Moon going round and round for the month view
  const round = (t * 0.055) % 1;
  return { sky: run, model: run + (round - run) * k.orbit };
}
const litShare = (phase: number) => (1 - Math.cos(phase * Math.PI * 2)) / 2;

/* ------------------------------------------------------------------ glsl */

const NOISE = /* glsl */ `
  float hash3(vec3 p) {
    p = fract(p * 0.3183099 + vec3(0.71, 0.113, 0.419));
    p *= 17.0;
    return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
  }
  float noise3(vec3 x) {
    vec3 i = floor(x);
    vec3 f = fract(x);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(mix(hash3(i), hash3(i + vec3(1, 0, 0)), f.x),
          mix(hash3(i + vec3(0, 1, 0)), hash3(i + vec3(1, 1, 0)), f.x), f.y),
      mix(mix(hash3(i + vec3(0, 0, 1)), hash3(i + vec3(1, 0, 1)), f.x),
          mix(hash3(i + vec3(0, 1, 1)), hash3(i + vec3(1, 1, 1)), f.x), f.y),
      f.z);
  }
  float fbm3(vec3 p) {
    float a = 0.5;
    float s = 0.0;
    for (int i = 0; i < 5; i++) {
      s += a * noise3(p);
      p *= 2.03;
      a *= 0.5;
    }
    return s;
  }
`;

/* ------------------------------------------------------------------ the sky */

/** A star's colour, from blue-white to orange, for the few whose colour you can see with your own eyes. */
const TINT: Partial<Record<StarId, [number, number, number]>> = {
  betelgeuse: [1, 0.66, 0.46],
  antares: [1, 0.58, 0.42],
  aldebaran: [1, 0.76, 0.56],
  rigel: [0.78, 0.86, 1],
  sirius: [0.86, 0.92, 1],
  vega: [0.86, 0.92, 1],
  dubhe: [1, 0.86, 0.68],
  polaris: [1, 0.96, 0.86],
};

/** Thin flat strips along the sky between pairs of points on it, stopping short of the stars at each end. */
function ribbons(pairs: [THREE.Vector3, THREE.Vector3][], width: number) {
  const pos: number[] = [];
  const idx: number[] = [];
  const side = vec();
  const a = vec();
  const b = vec();
  for (const [p, q] of pairs) {
    const len = p.angleTo(q);
    const gap = Math.min(0.011, len * 0.22) / Math.max(len, 1e-6);
    a.copy(p).lerp(q, gap).normalize().multiplyScalar(0.996);
    b.copy(q).lerp(p, gap).normalize().multiplyScalar(0.996);
    side
      .copy(b)
      .sub(a)
      .cross(a)
      .normalize()
      .multiplyScalar(width / 2);
    const i = pos.length / 3;
    pos.push(
      a.x - side.x,
      a.y - side.y,
      a.z - side.z,
      a.x + side.x,
      a.y + side.y,
      a.z + side.z,
      b.x - side.x,
      b.y - side.y,
      b.z - side.z,
      b.x + side.x,
      b.y + side.y,
      b.z + side.z,
    );
    idx.push(i, i + 1, i + 2, i + 1, i + 3, i + 2);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  return g;
}

function skyPart(): Part {
  const group = new THREE.Group();
  const rand = rng(2604);

  // the sky itself: dark blue at night, bright and orange low in the west at dusk (or the east at dawn)
  const skyU = {
    uDusk: { value: 0 },
    uGlow: { value: 0 },
    uGlowDir: { value: new THREE.Vector2(0, 1) },
    uMoonDir: { value: vec(0, 1, 0) },
    uMoon: { value: 0 },
  };
  const backdrop = mesh(
    new THREE.SphereGeometry(SKY_R + 40, 48, 24),
    new THREE.ShaderMaterial({
      uniforms: skyU,
      side: THREE.BackSide,
      depthWrite: false,
      vertexShader: /* glsl */ `
        varying vec3 vDir;
        void main() {
          vDir = position;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }`,
      fragmentShader: /* glsl */ `
        uniform float uDusk, uGlow, uMoon;
        uniform vec2 uGlowDir;
        uniform vec3 uMoonDir;
        varying vec3 vDir;
        void main() {
          vec3 d = normalize(vDir);
          float alt = d.y;
          float h = clamp(alt, 0.0, 1.0);
          vec3 night = mix(vec3(0.05, 0.085, 0.16), vec3(0.012, 0.022, 0.065), pow(h, 0.45));
          vec3 day = mix(vec3(0.44, 0.42, 0.52), vec3(0.12, 0.21, 0.42), pow(h, 0.5));
          vec3 col = mix(night, day, uDusk);
          vec2 flat2 = normalize(d.xz + vec2(1e-5));
          float toward = max(dot(flat2, uGlowDir), 0.0);
          float g = uGlow * pow(toward, 2.5) * exp(-max(alt, 0.0) * 6.5);
          col += g * mix(vec3(0.92, 0.36, 0.14), vec3(1.0, 0.72, 0.4), toward * toward) * 0.9;
          col += uGlow * 0.05 * exp(-max(alt, 0.0) * 4.0) * vec3(0.55, 0.32, 0.45);
          float m = max(dot(d, uMoonDir), 0.0);
          col += uMoon * (pow(m, 90.0) * 0.22 + pow(m, 9.0) * 0.05) * vec3(0.7, 0.78, 1.0);
          col = mix(col, vec3(0.03, 0.045, 0.08), clamp(-alt * 6.0, 0.0, 1.0));
          gl_FragColor = vec4(col, 1.0);
        }`,
    }),
    group,
  );
  backdrop.renderOrder = -10;
  pickable(backdrop, "sky");

  // the stars, the Milky Way, the constellations and the trails all turn together, as the real sky does
  const turning = new THREE.Group();
  turning.matrixAutoUpdate = false;
  group.add(turning);

  // stars: the named ones, other bright landmarks, then thousands of faint ones, crowding towards the Milky Way
  const pos: number[] = [];
  const mag: number[] = [];
  const seed: number[] = [];
  const tint: number[] = [];
  const addStar = (v: V3, m: number, c: [number, number, number]) => {
    pos.push(...v);
    mag.push(m);
    seed.push(rand());
    tint.push(...c);
  };
  for (const [id, [ra, dec, m]] of Object.entries(STARS))
    addStar(celestial(ra, dec), m, TINT[id as StarId] ?? [0.92, 0.95, 1]);
  for (const [ra, dec, m] of BRIGHT)
    addStar(celestial(ra, dec), m, [0.92, 0.95, 1]);
  const pole = fromV3(GALAXY_POLE);
  const v = vec();
  for (let n = 0; n < 2600;) {
    v.set(rand() * 2 - 1, rand() * 2 - 1, rand() * 2 - 1);
    const l = v.length();
    if (l > 1 || l < 0.1) continue;
    v.divideScalar(l);
    const b = Math.asin(v.dot(pole));
    if (rand() > 0.3 + 0.7 * Math.exp(-((b / 0.3) ** 2))) continue;
    const m = 6.3 - 3.1 * Math.pow(rand(), 2.6);
    const warm = rand();
    addStar(
      [v.x, v.y, v.z],
      m,
      warm < 0.2
        ? [1, 0.85, 0.7]
        : warm > 0.8
          ? [0.8, 0.88, 1]
          : [0.95, 0.96, 1],
    );
    n++;
  }
  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  starGeo.setAttribute("aMag", new THREE.Float32BufferAttribute(mag, 1));
  starGeo.setAttribute("aSeed", new THREE.Float32BufferAttribute(seed, 1));
  starGeo.setAttribute("aTint", new THREE.Float32BufferAttribute(tint, 3));
  const starU = {
    uDusk: { value: 0 },
    uTwinkle: { value: 0 },
    uTime: { value: 0 },
    uPx: { value: 1 },
    uWash: { value: 0 },
  };
  const stars = new THREE.Points(
    starGeo,
    new THREE.ShaderMaterial({
      uniforms: starU,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      vertexShader: /* glsl */ `
        uniform float uDusk, uTwinkle, uTime, uPx, uWash;
        attribute float aMag;
        attribute float aSeed;
        attribute vec3 aTint;
        varying vec3 vCol;
        varying float vA;
        void main() {
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          // daylight and moonlight wash out the faint stars first
          float limit = mix(6.4, 0.9, uDusk) - uWash;
          float a = clamp((limit - aMag) / 1.1, 0.0, 1.0);
          float tw = 1.0 - uTwinkle * 0.55
            * (0.5 + 0.5 * sin(uTime * (3.0 + aSeed * 7.0) + aSeed * 40.0))
            * (0.5 + 0.5 * sin(uTime * (5.3 + aSeed * 3.0) + aSeed * 13.0));
          gl_PointSize = clamp(1.7 + (5.2 - aMag) * 1.25, 1.5, 10.0) * uPx * (0.8 + 0.2 * tw);
          vA = a * tw;
          vCol = aTint * (0.7 + 0.7 * clamp(1.8 - aMag, 0.0, 3.2));
        }`,
      fragmentShader: /* glsl */ `
        varying vec3 vCol;
        varying float vA;
        void main() {
          vec2 c = gl_PointCoord - 0.5;
          float r = length(c) * 2.0;
          float k = exp(-r * r * 6.0) + exp(-r * 3.5) * 0.25;
          if (k * vA < 0.003) discard;
          gl_FragColor = vec4(vCol * k, vA);
        }`,
    }),
  );
  stars.frustumCulled = false;
  turning.add(stars);

  // the Milky Way: a soft band, brightest and widest towards its middle, with a dark lane of dust down it
  const milkyU = {
    uPole: { value: pole.clone() },
    uCentre: { value: fromV3(GALAXY_CENTRE) },
    uAmount: { value: 0 },
  };
  const milky = mesh(
    new THREE.SphereGeometry(0.999, 96, 48),
    new THREE.ShaderMaterial({
      uniforms: milkyU,
      side: THREE.BackSide,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      vertexShader: /* glsl */ `
        varying vec3 vP;
        void main() {
          vP = position;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }`,
      fragmentShader:
        NOISE +
        /* glsl */ `
        uniform vec3 uPole, uCentre;
        uniform float uAmount;
        varying vec3 vP;
        void main() {
          vec3 n = normalize(vP);
          float b = asin(clamp(dot(n, uPole), -1.0, 1.0));
          float c = dot(n, uCentre);
          float nz = fbm3(n * 7.0);
          float band = exp(-pow(b / 0.16, 2.0));
          float bulge = exp(-pow(b / 0.3, 2.0)) * pow(max(c, 0.0), 4.0);
          float lum = band * (0.3 + 0.7 * nz) * (0.45 + 0.55 * max(c, 0.0)) + bulge * 0.9 * (0.5 + nz);
          float rift = exp(-pow((b - 0.015) / 0.04, 2.0)) * smoothstep(-0.3, 0.6, c) * smoothstep(0.4, 0.65, fbm3(n * 15.0 + 3.0));
          lum *= 1.0 - 0.8 * rift;
          vec3 col = mix(vec3(0.55, 0.62, 0.88), vec3(1.0, 0.86, 0.7), clamp(c * 0.7 + 0.3, 0.0, 1.0));
          gl_FragColor = vec4(col * lum * uAmount * 0.3, 1.0);
        }`,
    }),
    turning,
  );
  milky.frustumCulled = false;

  // the constellations, joined up in thin lines
  const star = (id: StarId) => fromV3(celestial(STARS[id][0], STARS[id][1]));
  const lines = {} as Record<Figure, THREE.Mesh>;
  for (const [f, pairs] of Object.entries(FIGURES) as [
    Figure,
    [StarId, StarId][],
  ][]) {
    const m = mesh(
      ribbons(
        pairs.map(([a, b]) => [star(a), star(b)]),
        f === "pleiades" ? 0.0012 : 0.0026,
      ),
      new THREE.MeshBasicMaterial({
        color: f === "pointers" ? "#ffd98a" : "#9cc6ff",
        transparent: true,
        opacity: 0,
        depthWrite: false,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
      }),
      turning,
    );
    m.frustumCulled = false;
    lines[f] = m;
  }

  // star trails: the arcs each northern star has drawn over the last three hours, fading behind it
  const trailPos: number[] = [];
  const trailCol: number[] = [];
  const trailIdx: number[] = [];
  const side = vec();
  const p0 = vec();
  const p1 = vec();
  for (let i = 0; i < mag.length; i++) {
    if (mag[i] > 4.4) continue;
    const x = pos[i * 3];
    const y = pos[i * 3 + 1];
    const z = pos[i * 3 + 2];
    if (z < -0.1) continue;
    const ra = (Math.atan2(y, x) / Math.PI) * 12;
    const dec = Math.asin(z) * (180 / Math.PI);
    const steps = 18;
    const w = 0.0016 * (1 + Math.max(0, 2.5 - mag[i]) * 0.3);
    for (let s = 0; s < steps; s++) {
      p0.fromArray(celestial(ra + (s / steps) * 3, dec)).multiplyScalar(0.997);
      p1.fromArray(celestial(ra + ((s + 1) / steps) * 3, dec)).multiplyScalar(
        0.997,
      );
      side
        .copy(p1)
        .sub(p0)
        .cross(p0)
        .normalize()
        .multiplyScalar(w / 2);
      const k = trailPos.length / 3;
      trailPos.push(
        p0.x - side.x,
        p0.y - side.y,
        p0.z - side.z,
        p0.x + side.x,
        p0.y + side.y,
        p0.z + side.z,
        p1.x - side.x,
        p1.y - side.y,
        p1.z - side.z,
        p1.x + side.x,
        p1.y + side.y,
        p1.z + side.z,
      );
      const fade = (u: number) =>
        Math.pow(1 - u, 1.6) * Math.min(1, 1.6 - mag[i] * 0.25);
      const a = fade(s / steps);
      const b = fade((s + 1) / steps);
      trailCol.push(
        a * 0.7,
        a * 0.8,
        a,
        a * 0.7,
        a * 0.8,
        a,
        b * 0.7,
        b * 0.8,
        b,
        b * 0.7,
        b * 0.8,
        b,
      );
      trailIdx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2);
    }
  }
  const trailGeo = new THREE.BufferGeometry();
  trailGeo.setAttribute(
    "position",
    new THREE.Float32BufferAttribute(trailPos, 3),
  );
  trailGeo.setAttribute("color", new THREE.Float32BufferAttribute(trailCol, 3));
  trailGeo.setIndex(trailIdx);
  const trailMat = new THREE.MeshBasicMaterial({
    vertexColors: true,
    transparent: true,
    opacity: 0,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
  });
  const trails = mesh(trailGeo, trailMat, turning);
  trails.frustumCulled = false;

  // the Moon: four times its real size, its lit side turned to where the Sun is for that night of the month
  const moonU = {
    map: { value: moonTexture() },
    uSun: { value: vec(1, 0, 0) },
    uShow: { value: 0 },
  };
  const moonGeo = new THREE.SphereGeometry(MOON_SKY.r, 64, 40);
  // turn the map so the side we always see faces the reader
  moonGeo.rotateY(-Math.PI / 2);
  const moon = mesh(
    moonGeo,
    new THREE.ShaderMaterial({
      uniforms: moonU,
      transparent: true,
      vertexShader: /* glsl */ `
        varying vec3 vN;
        varying vec2 vUv;
        void main() {
          vN = normal;
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }`,
      fragmentShader: /* glsl */ `
        uniform sampler2D map;
        uniform vec3 uSun;
        uniform float uShow;
        varying vec3 vN;
        varying vec2 vUv;
        void main() {
          float d = dot(normalize(vN), uSun);
          float lit = smoothstep(-0.03, 0.09, d) * (0.62 + 0.38 * clamp(d, 0.0, 1.0));
          vec3 tex = texture2D(map, vUv).rgb;
          // the dark part isn't quite black: Earth lights it faintly (earthshine)
          vec3 col = tex * (lit * 1.3 + 0.045 * vec3(0.7, 0.8, 1.0));
          gl_FragColor = vec4(col, uShow);
        }`,
    }),
    group,
  );
  pickable(moon, "moon");
  const halo = glow("#c9d6ff", MOON_SKY.r * 9);
  group.add(halo);

  // shooting stars: a few streaks at a time, far up, each lasting a moment
  const METEORS = 4;
  const meteors = Array.from({ length: METEORS }, () => {
    const g = new THREE.BufferGeometry();
    g.setAttribute(
      "position",
      new THREE.Float32BufferAttribute(new Float32Array(12), 3),
    );
    g.setAttribute("aK", new THREE.Float32BufferAttribute([0, 0, 1, 1], 1));
    g.setIndex([0, 1, 2, 1, 3, 2]);
    const mat = new THREE.ShaderMaterial({
      uniforms: { uLife: { value: 0 } },
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      vertexShader: /* glsl */ `
        attribute float aK;
        varying float vK;
        void main() {
          vK = aK;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }`,
      fragmentShader: /* glsl */ `
        uniform float uLife;
        varying float vK;
        void main() {
          float a = pow(vK, 2.2) * uLife;
          gl_FragColor = vec4(vec3(0.85, 0.92, 1.0) * 2.2 * a, a);
        }`,
    });
    const m = mesh(g, mat, group);
    m.frustumCulled = false;
    m.visible = false;
    return { mesh: m, mat, start: vec(), end: vec(), age: 99, life: 0.8 };
  });
  let nextMeteor = 1.5;
  const fwd = vec();
  const right = vec();
  const upv = vec();
  const spawn = (dir: THREE.Vector3) => {
    const m = meteors.find((x) => x.age > x.life) ?? meteors[0];
    m.start.copy(dir).normalize();
    // fall away down the sky, slanting one way or the other
    right.set(0, 1, 0).cross(m.start).normalize();
    upv.crossVectors(m.start, right).normalize();
    const slant = (rand() - 0.5) * 1.6;
    m.end
      .copy(m.start)
      .addScaledVector(upv, -0.2 - rand() * 0.12)
      .addScaledVector(right, slant * 0.18)
      .normalize();
    m.age = 0;
    m.life = 0.6 + rand() * 0.4;
    at(
      "meteor",
      m.end.clone().multiplyScalar(400).add(group.position),
      [0, 0, 0],
    );
  };
  at("meteor", fromV3(skyDir(190, 40)).multiplyScalar(400), [0, 0, 0]);

  // the moonlight and the faint glow of the night sky, which light the hill
  const moonlight = new THREE.DirectionalLight("#bccbff", 0);
  const target = new THREE.Object3D();
  const lightRoot = new THREE.Group();
  lightRoot.add(group, moonlight, target);
  moonlight.target = target;
  const skyLight = new THREE.HemisphereLight("#33487e", "#0b0f14", 0.5);
  lightRoot.add(skyLight);

  const M = new THREE.Matrix4();
  const S = new THREE.Matrix4();
  const tmpDir = vec();
  const moonPos = vec();
  const look = new THREE.Matrix4();
  const UP = vec(0, 1, 0);
  let spinOff = 0;
  const skyAt = (
    local: V3 | THREE.Vector3,
    dist: number,
    out: THREE.Vector3,
  ) => {
    out.set(
      ...((Array.isArray(local) ? local : [local.x, local.y, local.z]) as V3),
    );
    out.applyMatrix4(M).normalize();
    return out.multiplyScalar(dist).add(group.position);
  };
  const labelStar = (id: LabelId, local: V3, off: V3 = [0, 18, 0]) => {
    skyAt(local, 400, tmpDir);
    at(id, tmpDir, off);
    seen[id] = tmpDir.y - group.position.y > 4 ? 1 : 0;
  };
  const mid = (a: StarId, b: StarId): V3 => {
    const p = fromV3(celestial(STARS[a][0], STARS[a][1]));
    const q = fromV3(celestial(STARS[b][0], STARS[b][1]));
    const m = p.add(q).normalize();
    return [m.x, m.y, m.z];
  };
  const starV = (id: StarId): V3 => celestial(STARS[id][0], STARS[id][1]);

  return {
    group: lightRoot,
    update: ({ t, dt, still }: Frame) => {
      const k = live.key;
      group.position.copy(live.eye);

      // the sky turns: the time by the stars, run on faster when the story asks for a time-lapse
      if (k.spin > 0.01 && still) spinOff += k.spin * dt;
      else spinOff *= Math.exp(-dt * 1.5);
      const lst = k.lst + spinOff;
      const R = skyMatrix(lst);
      // the turn, then the sky's size, then where the camera is
      M.set(
        R[0],
        R[1],
        R[2],
        0,
        R[3],
        R[4],
        R[5],
        0,
        R[6],
        R[7],
        R[8],
        0,
        0,
        0,
        0,
        1,
      );
      S.makeScale(SKY_R, SKY_R, SKY_R);
      turning.matrix.copy(M).multiply(S).setPosition(group.position);
      turning.matrixWorldNeedsUpdate = true;

      // the Moon
      const phase = phaseNow(t).sky;
      const e = phase * Math.PI * 2;
      const tau = rad(k.moonTilt);
      moonU.uSun.value.set(
        Math.sin(e) * Math.cos(tau),
        -Math.sin(e) * Math.sin(tau),
        -Math.cos(e),
      );
      const share = litShare(phase);
      const show = k.moonShow;
      moonU.uShow.value = show;
      moon.visible = show > 0.01;
      tmpDir.fromArray(skyDir(k.moonAz, k.moonAlt));
      moonPos.copy(tmpDir).multiplyScalar(MOON_SKY.dist);
      moon.position.copy(moonPos);
      look.lookAt(moonPos, moonPos.clone().multiplyScalar(2), UP);
      moon.quaternion.setFromRotationMatrix(look);
      halo.position.copy(moonPos).multiplyScalar(1.02);
      (halo.material as THREE.SpriteMaterial).opacity = show * share * 0.32;
      halo.visible = show * share > 0.01;
      at("moon", moonPos.clone().add(group.position), [0, MOON_SKY.r * 2.4, 0]);
      at("here", moonPos.clone().add(group.position), [0, MOON_SKY.r * 2.4, 0]);
      at("waxing", moonPos.clone().add(group.position), [
        0,
        -MOON_SKY.r * 2.6,
        0,
      ]);
      at("waning", moonPos.clone().add(group.position), [
        0,
        -MOON_SKY.r * 2.6,
        0,
      ]);
      const moonUp = k.moonAlt > 0 && show > 0.5 ? 1 : 0;
      seen.moon = moonUp;
      seen.here = show > 0.5 && share > 0.02 ? 1 : 0;

      // moonlight on the hill: brighter the more of the Moon is lit
      const bright = show * share * Math.min(1, Math.max(0, k.moonAlt / 8));
      moonlight.position.copy(tmpDir).multiplyScalar(60);
      moonlight.intensity = 0.15 + 1.25 * bright;
      skyLight.intensity = 0.42 + 1.4 * k.dusk;

      // the sky's own colour, and how much the daylight and moonlight wash out the faint stars
      skyU.uDusk.value = k.dusk;
      skyU.uGlow.value = k.glow;
      skyU.uGlowDir.value.set(
        Math.sin(rad(k.glowAz)),
        -Math.cos(rad(k.glowAz)),
      );
      skyU.uMoonDir.value.copy(tmpDir);
      skyU.uMoon.value = bright;
      starU.uDusk.value = k.dusk;
      starU.uWash.value = bright * 1.3;
      starU.uTwinkle.value = k.twinkle * (still || 0);
      starU.uTime.value = t;
      starU.uPx.value = Math.min(2, window.devicePixelRatio || 1);
      milkyU.uAmount.value = k.milky * (1 - k.dusk) * (1 - 0.7 * bright);

      (lines.orion.material as THREE.MeshBasicMaterial).opacity =
        k.lineOrion * 0.55;
      (lines.belt.material as THREE.MeshBasicMaterial).opacity =
        k.lineBelt * 0.9;
      (lines.pleiades.material as THREE.MeshBasicMaterial).opacity =
        k.lineChicks * 0.55;
      (lines.dipper.material as THREE.MeshBasicMaterial).opacity =
        k.lineDipper * 0.6;
      (lines.pointers.material as THREE.MeshBasicMaterial).opacity =
        k.linePointer * 0.75;
      (lines.scorpius.material as THREE.MeshBasicMaterial).opacity =
        k.lineScorpius * 0.55;
      (lines.crux.material as THREE.MeshBasicMaterial).opacity = 0;
      for (const m of Object.values(lines))
        m.visible = (m.material as THREE.MeshBasicMaterial).opacity > 0.005;
      trailMat.opacity = k.trails * Math.min(1, spinOff / 1.2 + 0.25);
      trails.visible = trailMat.opacity > 0.005;

      // shooting stars: now and then while the story shows them, and whenever the reader taps the sky
      if (since("sky") < dt * 1.5 && still)
        spawn(tapPoint.clone().sub(group.position));
      if (k.meteors > 0.05 && still) {
        nextMeteor -= dt * k.meteors;
        if (nextMeteor < 0) {
          nextMeteor = 1.6 + rand() * 2.2;
          fwd.fromArray(k.look).sub(live.eye).normalize();
          right.set(0, 1, 0).cross(fwd).normalize();
          fwd
            .addScaledVector(right, (rand() - 0.5) * 0.9)
            .addScaledVector(vec(0, 1, 0), 0.12 + rand() * 0.3)
            .normalize();
          spawn(fwd);
        }
      }
      for (const m of meteors) {
        m.age += dt;
        const u = m.age / m.life;
        m.mesh.visible = u < 1;
        if (u >= 1) continue;
        const head = vec()
          .lerpVectors(m.start, m.end, Math.min(1, u * 1.3))
          .normalize();
        const tail = vec()
          .lerpVectors(m.start, m.end, Math.max(0, u * 1.3 - 0.45))
          .normalize();
        const w = 0.0035;
        side
          .copy(head)
          .sub(tail)
          .cross(head)
          .normalize()
          .multiplyScalar(w * 600);
        head.multiplyScalar(600);
        tail.multiplyScalar(600);
        const a = m.mesh.geometry.getAttribute(
          "position",
        ) as THREE.BufferAttribute;
        a.setXYZ(0, tail.x, tail.y, tail.z);
        a.setXYZ(1, tail.x, tail.y, tail.z);
        a.setXYZ(2, head.x - side.x, head.y - side.y, head.z - side.z);
        a.setXYZ(3, head.x + side.x, head.y + side.y, head.z + side.z);
        a.needsUpdate = true;
        m.mat.uniforms.uLife.value = Math.sin(Math.min(1, u) * Math.PI);
      }

      // where the sky's labels point
      labelStar("sirius", starV("sirius"));
      labelStar("firstStar", starV("altair"));
      labelStar("turtle", starV("betelgeuse"), [0, 22, 0]);
      labelStar("belt", starV("alnilam"), [0, -20, 0]);
      labelStar("chicks", starV("alcyone"));
      labelStar("dipper", mid("megrez", "alioth"), [0, 24, 0]);
      labelStar("polaris", starV("polaris"));
      labelStar("scorpion", starV("antares"), [0, 22, 0]);
      labelStar("milky", celestial(18.6, -16), [0, 0, 0]);
      for (const [id, az] of [
        ["north", 0],
        ["east", 90],
        ["south", 180],
        ["west", 270],
      ] as const) {
        tmpDir
          .fromArray(skyDir(az, 1.5))
          .multiplyScalar(250)
          .add(group.position);
        at(id, tmpDir, [0, 0, 0]);
      }
      tmpDir
        .fromArray(skyDir(k.glowAz, 7))
        .multiplyScalar(300)
        .add(group.position);
      at("afterglow", tmpDir, [0, 0, 0]);
    },
  };
}

/* ------------------------------------------------------------------ the hill */

/** A tree seen at night: a dark trunk and a few round clumps of leaves. */
function tree(
  parent: THREE.Object3D,
  x: number,
  z: number,
  h: number,
  seed: number,
) {
  const r = rng(seed);
  const g = new THREE.Group();
  g.position.set(x, groundY(x, z) - 0.1, z);
  parent.add(g);
  const bark = std("#2c2119", { roughness: 1 });
  const leaf = std(r() > 0.5 ? "#1e3424" : "#24392a", { roughness: 1 });
  mesh(
    new THREE.CylinderGeometry(h * 0.035, h * 0.06, h * 0.6, 8),
    bark,
    g,
    0,
    h * 0.3,
    0,
  );
  for (let i = 0; i < 6; i++) {
    const a = r() * Math.PI * 2;
    const d = r() * h * 0.18;
    const c = mesh(ball(h * (0.18 + r() * 0.1), 12, 9), leaf, g);
    c.position.set(Math.cos(a) * d, h * (0.62 + r() * 0.28), Math.sin(a) * d);
  }
  return g;
}

/** A sugar palm (ต้นตาล): a tall, thin trunk with a round crown of fan leaves, standing out against the sky. */
function palm(
  parent: THREE.Object3D,
  x: number,
  z: number,
  h: number,
  seed: number,
) {
  const r = rng(seed);
  const g = new THREE.Group();
  g.position.set(x, groundY(x, z) - 0.1, z);
  parent.add(g);
  const dark = std("#1b2620", { roughness: 1 });
  mesh(
    new THREE.CylinderGeometry(h * 0.018, h * 0.028, h, 7),
    dark,
    g,
    0,
    h / 2,
    0,
  );
  const crown = new THREE.Group();
  crown.position.y = h;
  g.add(crown);
  const frond = new THREE.ConeGeometry(h * 0.09, h * 0.2, 5, 1, true);
  frond.translate(0, h * 0.1, 0);
  for (let i = 0; i < 16; i++) {
    const f = mesh(frond, dark, crown);
    const a = (i / 16) * Math.PI * 2 + r() * 0.3;
    f.rotation.set(
      Math.cos(a) * (0.9 + r() * 0.6),
      0,
      Math.sin(a) * (0.9 + r() * 0.6),
    );
    f.scale.set(1, 1, 0.25);
  }
}

function hillPart(mobile: boolean): Part {
  const group = new THREE.Group();
  const r = rng(77);

  // the ground: grass on the hill, and the patchwork of rice fields on the plain below
  const SIZE = 240;
  const SEG = mobile ? 150 : 200;
  const geo = new THREE.PlaneGeometry(SIZE, SIZE, SEG, SEG);
  geo.rotateX(-Math.PI / 2);
  const p = geo.getAttribute("position") as THREE.BufferAttribute;
  const col: number[] = [];
  const grass = new THREE.Color("#2b3d27");
  const dry = new THREE.Color("#3d4026");
  const paddy = new THREE.Color("#263a2c");
  const bund = new THREE.Color("#3a3a2a");
  const c = new THREE.Color();
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i);
    const z = p.getZ(i);
    p.setY(i, groundY(x, z));
    const rr = Math.hypot(x, z);
    const fields = Math.min(1, Math.max(0, (rr - 22) / 10));
    const fx = Math.abs(((x / 11 + 0.5) % 1) - 0.5);
    const fz = Math.abs(((z / 8 + 0.5) % 1) - 0.5);
    const edge = Math.max(fx, fz) > 0.46 ? 1 : 0;
    c.copy(grass).lerp(dry, 0.5 + 0.5 * Math.sin(x * 0.3) * Math.cos(z * 0.23));
    const field = paddy.clone().lerp(bund, edge * 0.8);
    field.multiplyScalar(
      0.85 + (0.3 * ((Math.floor(x / 11) * 7 + Math.floor(z / 8) * 3) % 5)) / 5,
    );
    c.lerp(field, fields);
    col.push(c.r, c.g, c.b);
  }
  geo.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
  geo.computeVertexNormals();
  const land = mesh(
    geo,
    new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1 }),
    group,
  );
  pickable(land, "grass");
  // and beyond, flat dark fields out to the hills on the horizon
  const plain = mesh(
    new THREE.CircleGeometry(700, 64),
    new THREE.MeshStandardMaterial({ color: "#1b261f", roughness: 1 }),
    group,
  );
  plain.rotation.x = -Math.PI / 2;
  plain.position.y = -9.75;

  // far hills all round the horizon, as dark shapes against the sky
  const ring: number[] = [];
  const ringIdx: number[] = [];
  const N = 240;
  for (let i = 0; i <= N; i++) {
    const a = (i / N) * Math.PI * 2;
    const h =
      6 +
      9 * Math.max(0, Math.sin(a * 3 + 1.1)) +
      5 * Math.max(0, Math.sin(a * 7 + 2.3)) +
      2.5 * Math.sin(a * 23);
    const R = 290;
    ring.push(
      Math.cos(a) * R,
      -10,
      Math.sin(a) * R,
      Math.cos(a) * R,
      -10 + h,
      Math.sin(a) * R,
    );
    if (i < N) {
      const k = i * 2;
      ringIdx.push(k, k + 2, k + 1, k + 1, k + 2, k + 3);
    }
  }
  const ringGeo = new THREE.BufferGeometry();
  ringGeo.setAttribute("position", new THREE.Float32BufferAttribute(ring, 3));
  ringGeo.setIndex(ringIdx);
  mesh(
    ringGeo,
    new THREE.MeshBasicMaterial({ color: "#0b1222", side: THREE.DoubleSide }),
    group,
  );

  // the river, with the moonlight glittering on it
  const riv: number[] = [];
  const rivIdx: number[] = [];
  for (let i = 0; i <= 120; i++) {
    const z = -118 + i * 2;
    const x = riverX(z);
    riv.push(x - RIVER.width / 2, RIVER.y, z, x + RIVER.width / 2, RIVER.y, z);
    if (i < 120) {
      const k = i * 2;
      rivIdx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2);
    }
  }
  const rivGeo = new THREE.BufferGeometry();
  rivGeo.setAttribute("position", new THREE.Float32BufferAttribute(riv, 3));
  rivGeo.setIndex(rivIdx);
  rivGeo.computeVertexNormals();
  const river = mesh(
    rivGeo,
    std("#0f2236", {
      roughness: 0.18,
      metalness: 0.4,
      emissive: new THREE.Color("#0a1830"),
      emissiveIntensity: 0.6,
    }),
    group,
  );
  pickable(river, "river");
  const glints = Array.from({ length: 7 }, () => {
    const s = glow("#dfe8ff", 1);
    group.add(s);
    return s;
  });

  // krathong: little lotus boats of banana leaf, each with a candle, drifting down the river
  const KR = 12;
  const krathong = Array.from({ length: KR }, (_, i) => {
    const g = new THREE.Group();
    group.add(g);
    mesh(
      new THREE.CylinderGeometry(0.42, 0.34, 0.12, 12),
      std("#3f6b33", { roughness: 0.8 }),
      g,
      0,
      0.06,
      0,
    );
    const petal = std(i % 3 === 0 ? "#f2b8c8" : "#f3efe2", { roughness: 0.7 });
    for (let j = 0; j < 8; j++) {
      const pt = mesh(new THREE.ConeGeometry(0.11, 0.34, 5), petal, g);
      const a = (j / 8) * Math.PI * 2;
      pt.position.set(Math.cos(a) * 0.26, 0.24, Math.sin(a) * 0.26);
      pt.rotation.set(Math.sin(a) * 0.35, 0, -Math.cos(a) * 0.35);
    }
    mesh(
      new THREE.CylinderGeometry(0.025, 0.025, 0.22, 6),
      std("#fff3d6"),
      g,
      0,
      0.3,
      0,
    );
    const flame = glow("#ffb04a", 1.6);
    flame.position.y = 0.48;
    g.add(flame);
    pickable(g, "river");
    return {
      g,
      flame,
      z: -70 + (i / KR) * 140 + r() * 6,
      off: (r() - 0.5) * RIVER.width * 0.6,
      seed: r(),
    };
  });

  // village lights scattered over the plain
  const lp: number[] = [];
  for (let i = 0; i < 9; i++) {
    const a = r() * Math.PI * 2;
    const d = 55 + r() * 170;
    const cx = Math.cos(a) * d;
    const cz = Math.sin(a) * d;
    for (let j = 0; j < 6 + Math.floor(r() * 10); j++) {
      const x = cx + (r() - 0.5) * 14;
      const z = cz + (r() - 0.5) * 14;
      if (Math.abs(x - riverX(z)) < 8) continue;
      lp.push(x, -9.3, z);
    }
  }
  const lightGeo = new THREE.BufferGeometry();
  lightGeo.setAttribute("position", new THREE.Float32BufferAttribute(lp, 3));
  group.add(
    new THREE.Points(
      lightGeo,
      new THREE.PointsMaterial({
        color: new THREE.Color("#ffc47a").multiplyScalar(1.6),
        size: 2.2,
        sizeAttenuation: false,
        transparent: true,
        opacity: 0.85,
        depthWrite: false,
      }),
    ),
  );

  // the big old tree, whose low branch reaches out towards the top of the hill
  const big = tree(group, TREE[0], TREE[2], 6.2, 5);
  const bark = std("#2f241b", { roughness: 1 });
  const from = vec(TREE[0], TREE[1] + 2.1, TREE[2]);
  const to = fromV3(BRANCH).add(vec(0, -0.06, 0));
  const limb = mesh(
    new THREE.CylinderGeometry(0.06, 0.12, from.distanceTo(to) + 0.3, 8),
    bark,
    group,
  );
  limb.position.copy(from).lerp(to, 0.5);
  limb.quaternion.setFromUnitVectors(
    vec(0, 1, 0),
    to.clone().sub(from).normalize(),
  );
  pickable(big, "tree");
  pickable(limb, "tree");
  // more trees round the edge of the top, and sugar palms out on the fields
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * Math.PI * 2 + r() * 0.3;
    if (Math.abs(Math.atan2(Math.sin(a - 0.1), Math.cos(a - 0.1))) < 0.5)
      continue;
    const d = 13 + r() * 9;
    pickable(
      tree(group, Math.cos(a) * d, Math.sin(a) * d, 4 + r() * 3, 100 + i),
      "tree",
    );
  }
  for (let i = 0; i < 16; i++) {
    const a = r() * Math.PI * 2;
    const d = 30 + r() * 60;
    const x = Math.cos(a) * d;
    const z = Math.sin(a) * d;
    if (Math.abs(x - riverX(z)) < 7) continue;
    palm(group, x, z, 9 + r() * 5, 300 + i);
  }

  // the mat, the telescope on its tripod, and the low table
  const mat = mesh(
    box(2.2, 0.03, 1.5, 0.01),
    std("#6a3550", { roughness: 0.95 }),
    group,
  );
  mat.position.set(-0.5, groundY(-0.5, 1.3) + 0.02, 1.3);
  mat.rotation.y = 0.15;
  const scope = new THREE.Group();
  scope.position.set(SCOPE[0], SCOPE[1], SCOPE[2]);
  group.add(scope);
  const metal = std("#c8ccd2", { roughness: 0.35, metalness: 0.6 });
  const black = std("#1c1f26", { roughness: 0.5 });
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2;
    const leg = mesh(
      new THREE.CylinderGeometry(0.015, 0.02, 0.85, 6),
      black,
      scope,
    );
    leg.position.set(Math.cos(a) * 0.2, 0.38, Math.sin(a) * 0.2);
    leg.rotation.set(Math.sin(a) * 0.32, 0, -Math.cos(a) * 0.32);
  }
  const tube = new THREE.Group();
  tube.position.y = 0.8;
  tube.rotation.order = "YXZ";
  tube.rotation.y = rad(-120) + Math.PI;
  tube.rotation.x = rad(40) - Math.PI / 2;
  scope.add(tube);
  mesh(new THREE.CylinderGeometry(0.06, 0.05, 0.7, 18), metal, tube, 0, 0.1, 0);
  mesh(
    new THREE.CylinderGeometry(0.065, 0.065, 0.1, 18),
    black,
    tube,
    0,
    0.45,
    0,
  );
  pickable(scope, "scope");

  const table = new THREE.Group();
  table.position.set(TABLE[0], TABLE[1], TABLE[2]);
  group.add(table);
  const wood = std("#6b4a31", { roughness: 0.8 });
  mesh(box(1.6, 0.05, 0.85, 0.02), wood, table, 0, TABLE_H, 0);
  for (const [x, z] of [
    [-0.72, -0.36],
    [0.72, -0.36],
    [-0.72, 0.36],
    [0.72, 0.36],
  ])
    mesh(
      new THREE.CylinderGeometry(0.025, 0.025, TABLE_H, 6),
      wood,
      table,
      x,
      TABLE_H / 2,
      z,
    );

  return {
    group,
    update: ({ t, dt, still }: Frame) => {
      const k = live.key;
      // krathong drift slowly downstream, bobbing, their candles flickering
      const show = k.krathong;
      for (const kr of krathong) {
        kr.g.visible = show > 0.02;
        if (!kr.g.visible) continue;
        kr.z += dt * 0.6 * (still || 0);
        if (kr.z > 75) kr.z -= 150;
        const x = riverX(kr.z) + kr.off;
        kr.g.position.set(
          x,
          RIVER.y + Math.sin(t * 1.3 + kr.seed * 9) * 0.03,
          kr.z,
        );
        kr.g.rotation.y = t * 0.1 + kr.seed * 6;
        kr.g.scale.setScalar(Math.max(0.01, show) * 1.8);
        const f =
          0.85 +
          0.15 * Math.sin(t * 13 + kr.seed * 40) * Math.sin(t * 7 + kr.seed);
        kr.flame.scale.setScalar(1.6 * f);
      }
      const near = krathong.reduce((a, b) =>
        Math.abs(b.z - 4) < Math.abs(a.z - 4) ? b : a,
      );
      at("krathong", near.g.position, [0, 1.2, 0]);
      seen.krathong = show > 0.5 ? 1 : 0;

      // the Moon's glitter on the water, where the river crosses the Moon's direction
      const moonShare =
        k.moonShow * Math.max(0, Math.cos(k.phase * Math.PI * 2) * -0.5 + 0.5);
      const dir = skyDir(k.moonAz, k.moonAlt);
      const flat = Math.hypot(dir[0], dir[2]) || 1;
      const sx = dir[0] / flat;
      const sz = dir[2] / flat;
      const reach = sx > 0.3 ? (RIVER.x - EYE[0]) / sx : -1;
      for (let i = 0; i < glints.length; i++) {
        const g = glints[i];
        const on = reach > 0 && moonShare > 0.05 && k.moonAlt > 0;
        g.visible = on;
        if (!on) continue;
        const d = reach + (i - 3) * 1.1;
        const z = EYE[2] + sz * d;
        g.position.set(riverX(z) + (i - 3) * 0.55, RIVER.y + 0.05, z);
        const tw = 0.6 + 0.4 * Math.sin(t * (3 + i) + i * 2);
        g.scale.set(2.4 * tw, 0.5 * tw, 1);
        (g.material as THREE.SpriteMaterial).opacity = moonShare * 0.9;
      }
    },
  };
}

/* ------------------------------------------------------------------ the model on the table */

/** A surface lit only by the lamp on the table, so the model shows its own little day and night. */
function lampLit(
  lamp: THREE.Vector3,
  map: THREE.Texture | null,
  color: string,
) {
  return new THREE.ShaderMaterial({
    uniforms: {
      uLamp: { value: lamp },
      map: { value: map },
      uColor: { value: new THREE.Color(color) },
      uUseMap: { value: map ? 1 : 0 },
      uOpacity: { value: 1 },
    },
    transparent: true,
    vertexShader: /* glsl */ `
      varying vec3 vW;
      varying vec3 vN;
      varying vec2 vUv;
      void main() {
        vec4 w = modelMatrix * vec4(position, 1.0);
        vW = w.xyz;
        vN = normalize(mat3(modelMatrix) * normal);
        vUv = uv;
        gl_Position = projectionMatrix * viewMatrix * w;
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uLamp;
      uniform sampler2D map;
      uniform vec3 uColor;
      uniform float uUseMap, uOpacity;
      varying vec3 vW;
      varying vec3 vN;
      varying vec2 vUv;
      void main() {
        vec3 albedo = uUseMap > 0.5 ? texture2D(map, vUv).rgb : uColor;
        float d = dot(normalize(vN), normalize(uLamp - vW));
        float lit = smoothstep(-0.05, 0.15, d) * (0.45 + 0.55 * max(d, 0.0));
        gl_FragColor = vec4(albedo * (0.035 + lit * 1.5), uOpacity);
      }`,
  });
}

function modelPart(): Part {
  const group = new THREE.Group();
  const lampAt = fromV3(MODEL.lamp);
  const top = TABLE[1] + TABLE_H + 0.025;

  // the lamp: a small base and stem, and a bright bulb that lights the model (and the table round it)
  const brass = std("#b98a45", { roughness: 0.4, metalness: 0.5 });
  mesh(
    new THREE.CylinderGeometry(0.07, 0.08, 0.025, 20),
    brass,
    group,
    lampAt.x,
    top + 0.012,
    lampAt.z,
  );
  mesh(
    new THREE.CylinderGeometry(0.012, 0.012, lampAt.y - top - 0.05, 8),
    brass,
    group,
    lampAt.x,
    (top + lampAt.y) / 2 - 0.02,
    lampAt.z,
  );
  const bulb = mesh(
    ball(0.055, 20, 14),
    new THREE.MeshBasicMaterial({
      color: new THREE.Color("#fff1c4").multiplyScalar(2.4),
      toneMapped: false,
    }),
    group,
    lampAt.x,
    lampAt.y,
    lampAt.z,
  );
  pickable(bulb, "lamp");
  const shine = glow("#ffcf7a", 0.75);
  shine.position.copy(lampAt);
  group.add(shine);
  const warm = new THREE.PointLight("#ffcf8a", 1.6, 3.2, 2);
  warm.position.copy(lampAt);
  group.add(warm);

  // Earth on its post, tilted and turning slowly
  const earthAt = fromV3(MODEL.earth);
  mesh(
    new THREE.CylinderGeometry(0.008, 0.008, earthAt.y - top, 8),
    brass,
    group,
    earthAt.x,
    (top + earthAt.y) / 2 - MODEL.earthR / 2,
    earthAt.z,
  );
  mesh(
    new THREE.CylinderGeometry(0.05, 0.06, 0.02, 16),
    brass,
    group,
    earthAt.x,
    top + 0.01,
    earthAt.z,
  );
  const tilt = new THREE.Group();
  tilt.position.copy(earthAt);
  tilt.rotation.z = rad(-23.4);
  group.add(tilt);
  const globe = mesh(
    ball(MODEL.earthR, 40, 28),
    lampLit(lampAt, earthTexture(), "#3a6fb0"),
    tilt,
  );
  pickable(globe, "lamp");

  // the Moon on its arm
  const arm = mesh(
    new THREE.CylinderGeometry(0.004, 0.004, MODEL.arm, 6),
    brass,
    group,
  );
  const moonMap = moonTexture();
  const moonBall = mesh(
    ball(MODEL.moonR, 32, 20),
    lampLit(lampAt, moonMap, "#bbbbbb"),
    group,
  );
  pickable(moonBall, "lamp");

  // the ring of eight moons, each lit on the side facing the lamp, and the path round
  const ghostMat = lampLit(lampAt, moonMap, "#bbbbbb");
  const ghosts = Array.from({ length: 8 }, (_, i) => {
    const g = mesh(ball(MODEL.moonR, 24, 16), ghostMat, group);
    g.position.fromArray(modelMoon(i / 8));
    return g;
  });
  const path = mesh(
    new THREE.TorusGeometry(MODEL.arm, 0.0025, 6, 96),
    new THREE.MeshBasicMaterial({
      color: "#a7b8dc",
      transparent: true,
      opacity: 0,
    }),
    group,
  );
  path.rotation.x = Math.PI / 2;
  path.position.copy(earthAt);

  // light streaming from the lamp to the Moon, and back from the Moon to Earth
  const moonQ = fromV3(modelMoon(0.25));
  const toMoon = new Flow(
    group,
    new THREE.LineCurve3(
      lampAt.clone().lerp(moonQ, 0.12),
      moonQ.clone().lerp(lampAt, 0.12),
    ),
    7,
    0.035,
    (_u, c) => c.set("#ffd36a"),
  );
  const toEarth = new Flow(
    group,
    new THREE.LineCurve3(
      moonQ.clone().lerp(earthAt, 0.2),
      earthAt.clone().lerp(moonQ, 0.3),
    ),
    4,
    0.03,
    (_u, c) => c.set("#dfe6ff"),
  );
  const tmp = vec();

  return {
    group,
    update: ({ t, dt, still }: Frame) => {
      const k = live.key;
      globe.rotation.y += dt * 0.25 * (still || 0);
      const p = phaseNow(t).model;
      const mp = fromV3(modelMoon(((p % 1) + 1) % 1));
      moonBall.position.copy(mp);
      moonBall.rotation.y = -((p % 1) * Math.PI * 2);
      arm.position.copy(earthAt).lerp(mp, 0.5);
      arm.quaternion.setFromUnitVectors(
        vec(0, 1, 0),
        tmp.copy(mp).sub(earthAt).normalize(),
      );
      ghostMat.uniforms.uOpacity.value = k.ring * 0.9;
      for (const g of ghosts) g.visible = k.ring > 0.02;
      (path.material as THREE.MeshBasicMaterial).opacity =
        Math.max(k.ring, k.orbit) * 0.5;
      toMoon.update(dt, 0.25 * (still || 0.0001), k.rays);
      toEarth.update(dt, 0.2 * (still || 0.0001), k.rays);
      shine.scale.setScalar(0.75 * (0.95 + 0.05 * Math.sin(t * 9)));

      at("lamp", lampAt, [0, 0.14, 0]);
      at("globe", earthAt, [0, MODEL.earthR + 0.07, 0]);
      at("ball", mp, [0, MODEL.moonR + 0.06, 0]);
      at("sunlight", lampAt.clone().lerp(moonQ, 0.5), [0, 0.06, 0]);
      at("lit", fromV3(modelMoon(0.25)), [-0.09, 0.06, 0]);
      const ring: [LabelId, number][] = [
        ["newMoon", 0],
        ["firstQ", 0.25],
        ["fullMoon", 0.5],
        ["lastQ", 0.75],
      ];
      for (const [id, ph] of ring) {
        const q = fromV3(modelMoon(ph));
        const out = q
          .clone()
          .sub(earthAt)
          .setY(0)
          .normalize()
          .multiplyScalar(0.11);
        at(id, q, [out.x, 0.05, out.z]);
      }
    },
  };
}

/* ------------------------------------------------------------------ the whole stage */

export type Room = { root: THREE.Group; update: (f: Frame) => void };

export function buildRoom(mobile = false): Room {
  const root = new THREE.Group();
  const parts: Part[] = [skyPart(), hillPart(mobile), modelPart()];
  const guide = guidePart();
  pickable(guide.group, "huk");
  parts.push(guide);
  for (const p of parts) root.add(p.group);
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
  if (id === "huk") sound.hoot();
  else if (id === "moon") sound.moonBell();
  else if (id === "sky") sound.streak();
  else if (id === "lamp") sound.click();
  else if (id === "scope") sound.twinkle(1568);
  else if (id === "river") sound.lap();
  else if (id === "grass" || id === "tree") sound.crickets();
  else sound.twinkle();
}
