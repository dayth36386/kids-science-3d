// The beach itself, around the stations: the sky and its colours through the day, the Sun, the Moon and the stars,
// the sea with its waves and foam, the sand and the grass, coconut palms, the village's stilt houses, clouds that
// drift with the wind, the morning fog, and the monsoon's rain clouds. Everything here follows the hour in `air`.
import * as THREE from "three";
import { GRASS_X, groundY } from "@/wind/lib/room";
import { air, rng } from "./world";
import {
  at,
  ball,
  curve,
  glow,
  mesh,
  std,
  taperTube,
  type Part,
} from "./parts";
import {
  frondTexture,
  grainTexture,
  plankTexture,
  puffTexture,
} from "./textures";

/* ------------------------------------------------------------------ the colours of the day */

const hex = (h: string) => new THREE.Color(h);
const PAL = {
  dayTop: hex("#3d8fe0"),
  dayHorizon: hex("#cdeafb"),
  duskTop: hex("#4d5c9e"),
  duskHorizon: hex("#ffb07a"),
  nightTop: hex("#081230"),
  nightHorizon: hex("#1f2d5a"),
  sunDay: hex("#fff2dc"),
  sunLow: hex("#ff9a52"),
  hemiDay: hex("#d6ebff"),
  hemiDusk: hex("#ffcfaa"),
  hemiNight: hex("#4a5d9a"),
  groundDay: hex("#c8a77a"),
  groundNight: hex("#2a2a3a"),
  fogDawn: hex("#dfe6ee"),
};

const smoothstep = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

/** The light and colour of the sky this frame, worked out from where the Sun is. */
export const tone = {
  top: new THREE.Color(),
  horizon: new THREE.Color(),
  glow: new THREE.Color(),
  sunColor: new THREE.Color(),
  sunPower: 1,
  moonPower: 0,
  hemiSky: new THREE.Color(),
  hemiGround: new THREE.Color(),
  hemiPower: 0.7,
  /** 1 deep at night, 0 by day */
  night: 0,
  /** 1 at sunrise and sunset */
  dusk: 0,
  fogColor: new THREE.Color(),
};

export function updateTone() {
  const e = air.sun.y;
  const night = 1 - smoothstep(-0.22, 0.04, e);
  const dusk = smoothstep(-0.22, 0.0, e) * (1 - smoothstep(0.04, 0.34, e));
  tone.night = night;
  tone.dusk = dusk;
  tone.top
    .copy(PAL.dayTop)
    .lerp(PAL.duskTop, dusk * 0.7)
    .lerp(PAL.nightTop, night);
  tone.horizon
    .copy(PAL.dayHorizon)
    .lerp(PAL.duskHorizon, dusk)
    .lerp(PAL.nightHorizon, night);
  // the monsoon's rain clouds grey the whole sky a little
  const grey = Math.max(0, air.monsoon) * 0.45;
  tone.top.lerp(hex("#8796a8"), grey);
  tone.horizon.lerp(hex("#b7c0c9"), grey);
  tone.glow.copy(PAL.sunDay).lerp(PAL.sunLow, dusk);
  tone.sunColor.copy(PAL.sunDay).lerp(PAL.sunLow, smoothstep(0.45, 0.05, e));
  tone.sunPower = 2.5 * smoothstep(-0.03, 0.22, e) * (1 - grey * 0.6);
  tone.moonPower = 0.9 * night;
  tone.hemiSky
    .copy(PAL.hemiDay)
    .lerp(PAL.hemiDusk, dusk)
    .lerp(PAL.hemiNight, night);
  tone.hemiGround.copy(PAL.groundDay).lerp(PAL.groundNight, night);
  tone.hemiPower = 0.8 - 0.2 * night;
  tone.fogColor.copy(tone.horizon).lerp(PAL.fogDawn, air.fog * 0.7);
}

/** The Moon hangs high in the west-southwest all night. */
export const MOON_DIR = new THREE.Vector3(-0.45, 0.72, 0.4).normalize();

/* ------------------------------------------------------------------ glsl */

const NOISE = /* glsl */ `
float hash2(vec2 p) {
  uvec2 q = uvec2(ivec2(floor(p)) + 4096);
  uint h = (q.x * 2654435761u) ^ (q.y * 2246822519u);
  h ^= h >> 15u;
  h *= 3266489917u;
  h ^= h >> 13u;
  return float(h & 0xffffffu) / 16777215.0;
}
float vnoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash2(i), hash2(i + vec2(1, 0)), u.x), mix(hash2(i + vec2(0, 1)), hash2(i + vec2(1, 1)), u.x), u.y);
}
float fbm2(vec2 p) {
  float s = 0.0;
  float a = 0.5;
  for (int i = 0; i < 4; i++) {
    s += a * vnoise(p);
    p = p * 2.03 + vec2(1.7, 9.2);
    a *= 0.5;
  }
  return s;
}
`;

const sky = {
  uTop: { value: tone.top },
  uHorizon: { value: tone.horizon },
  uGlow: { value: tone.glow },
  uSun: { value: air.sun },
  uMoon: { value: MOON_DIR },
  uNight: { value: 0 },
  uDusk: { value: 0 },
  uTime: { value: 0 },
};

/** A big dome behind everything: the sky's colour from the horizon up, a glow round the Sun, the Moon and stars. */
function skyMaterial() {
  return new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: sky,
    vertexShader: /* glsl */ `
      varying vec3 vDir;
      void main() {
        vDir = normalize(position);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uTop;
      uniform vec3 uHorizon;
      uniform vec3 uGlow;
      uniform vec3 uSun;
      uniform vec3 uMoon;
      uniform float uNight;
      uniform float uDusk;
      uniform float uTime;
      varying vec3 vDir;
      ${NOISE}
      void main() {
        vec3 d = normalize(vDir);
        float y = d.y;
        vec3 col = mix(uHorizon, uTop, pow(clamp(y * 1.5, 0.0, 1.0), 0.65));
        if (y < 0.0) col = uHorizon * mix(1.0, 0.92, clamp(-y * 4.0, 0.0, 1.0));
        // a wide glow round the Sun, stronger and redder as it sets
        float s = max(dot(d, uSun), 0.0);
        col += uGlow * (pow(s, 6.0) * (0.25 + 0.6 * uDusk) + pow(s, 64.0) * 0.6) * (1.0 - uNight * 0.9);
        // the Sun's disc, bright enough to bloom
        col += uGlow * smoothstep(0.9993, 0.9997, s) * 6.0 * step(-0.02, uSun.y);
        // the Moon and the stars, at night
        float m = dot(d, uMoon);
        col = mix(col, vec3(1.6, 1.58, 1.45), smoothstep(0.99955, 0.9997, m) * uNight);
        col += vec3(0.5, 0.6, 0.9) * pow(max(m, 0.0), 300.0) * 0.4 * uNight;
        vec2 sp = vec2(atan(d.z, d.x) * 120.0, d.y * 190.0);
        float star = step(0.9965, hash2(sp)) * smoothstep(0.02, 0.25, y);
        float twinkle = 0.6 + 0.4 * sin(uTime * 3.0 + hash2(sp + 7.0) * 40.0);
        col += vec3(1.0) * star * twinkle * uNight * 1.4;
        gl_FragColor = vec4(col, 1.0);
      }`,
  });
}

const seaU = {
  uTime: { value: 0 },
  uSun: { value: air.sun },
  uMoon: { value: MOON_DIR },
  uTop: { value: tone.top },
  uHorizon: { value: tone.horizon },
  uGlow: { value: tone.glow },
  uNight: { value: 0 },
  uDay: { value: 1 },
  uRough: { value: 0 },
  uWind: { value: new THREE.Vector2() },
  uFogColor: { value: tone.fogColor },
  uFogNear: { value: 80 },
  uFogFar: { value: 300 },
};

/**
 * The sea: turquoise over the sand, deep blue further out, darker at night. Small waves drift with the wind, the
 * sky shows in the water at a glancing angle, the Sun (or the Moon) leaves a glittering path, and foam washes up the
 * sand in bands. The monsoon makes it rougher, with white caps.
 */
function seaMaterial() {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: seaU,
    vertexShader: /* glsl */ `
      varying vec3 vWorld;
      void main() {
        vec4 w = modelMatrix * vec4(position, 1.0);
        vWorld = w.xyz;
        gl_Position = projectionMatrix * viewMatrix * w;
      }`,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform vec3 uSun;
      uniform vec3 uMoon;
      uniform vec3 uTop;
      uniform vec3 uHorizon;
      uniform vec3 uGlow;
      uniform float uNight;
      uniform float uDay;
      uniform float uRough;
      uniform vec2 uWind;
      uniform vec3 uFogColor;
      uniform float uFogNear;
      uniform float uFogFar;
      varying vec3 vWorld;
      ${NOISE}
      float ground(float x) { return max(-2.2, x * 0.16 - x * x * 0.004); }
      void main() {
        vec2 xz = vWorld.xz;
        float depth = -ground(xz.x);
        if (xz.x > 0.05) discard;
        vec2 drift = uWind * uTime * 0.25;
        vec2 p = xz * 1.6 - drift;
        float e = 0.06;
        float amp = 1.6 + 2.4 * uRough;
        float w0 = fbm2(p + vec2(uTime * 0.12, 0.0)) + fbm2(p * 2.3 - vec2(0.0, uTime * 0.2));
        float wx = fbm2(p + vec2(e, 0) + vec2(uTime * 0.12, 0.0)) + fbm2((p + vec2(e, 0)) * 2.3 - vec2(0.0, uTime * 0.2));
        float wz = fbm2(p + vec2(0, e) + vec2(uTime * 0.12, 0.0)) + fbm2((p + vec2(0, e)) * 2.3 - vec2(0.0, uTime * 0.2));
        vec3 n = normalize(vec3((w0 - wx) * amp, 1.0, (w0 - wz) * amp));
        vec3 v = normalize(cameraPosition - vWorld);

        vec3 shallow = vec3(0.32, 0.86, 0.80);
        vec3 mid = vec3(0.05, 0.52, 0.62);
        vec3 deep = vec3(0.02, 0.17, 0.38);
        vec3 col = mix(shallow, mid, smoothstep(0.0, 0.5, depth));
        col = mix(col, deep, smoothstep(0.6, 2.1, depth));
        // greyer under the monsoon's clouds, and dark at night
        col = mix(col, vec3(0.2, 0.32, 0.36), uRough * 0.45);
        col *= mix(0.12, 1.0, uDay) * (0.8 + 0.3 * max(dot(n, normalize(uSun + vec3(0, 0.3, 0))), 0.0));
        // the sky, reflected at a glancing angle
        float fres = pow(clamp(1.0 - dot(n, v), 0.0, 1.0), 3.0);
        vec3 r = reflect(-v, n);
        vec3 skyCol = mix(uHorizon, uTop, clamp(r.y * 1.5, 0.0, 1.0));
        col = mix(col, skyCol, 0.15 + fres * 0.6);
        // glitter on the path of sunlight, or moonlight at night
        vec3 hs = normalize(uSun + v);
        col += uGlow * pow(max(dot(n, hs), 0.0), 300.0) * 5.0 * step(-0.02, uSun.y) * (1.0 - uRough * 0.7);
        vec3 hm = normalize(uMoon + v);
        col += vec3(0.85, 0.9, 1.0) * pow(max(dot(n, hm), 0.0), 260.0) * 2.5 * uNight;
        // white caps when the monsoon blows
        float caps = smoothstep(0.78, 0.95, w0 * 0.5 + vnoise(p * 3.0 + uTime * 0.6) * 0.25) * uRough;
        col = mix(col, vec3(0.92, 0.95, 0.97) * mix(0.25, 1.0, uDay), caps * 0.8);
        // foam where the waves wash up the sand, in bands that roll in
        float shore = 1.0 - smoothstep(0.0, 0.16 + 0.1 * uRough, depth);
        float bands = smoothstep(0.55, 0.85, sin(xz.x * 9.0 + uTime * 1.6 + vnoise(xz * 1.3) * 5.0) * 0.5 + 0.5);
        float foam = shore * mix(0.5, 1.0, bands);
        col = mix(col, vec3(0.97, 0.98, 1.0) * mix(0.22, 1.0, uDay), foam * 0.85);
        float alpha = mix(0.45, 0.97, smoothstep(0.0, 0.45, depth));
        // the haze far off, matching the fog of the land
        float dist = length(cameraPosition - vWorld);
        col = mix(col, uFogColor, smoothstep(uFogNear, uFogFar, dist));
        gl_FragColor = vec4(col, max(alpha, foam * 0.9));
      }`,
  });
}

/* ------------------------------------------------------------------ the land */

/** The ground: wet sand at the water's edge, pale dry sand, then grass and low green hills to the east. */
function groundMesh() {
  const W = 120;
  const D = 150;
  const geo = new THREE.PlaneGeometry(W, D, 240, 150);
  geo.rotateX(-Math.PI / 2);
  geo.translate(W / 2 - 22, 0, -20);
  const p = geo.attributes.position;
  const colors = new Float32Array(p.count * 3);
  const wet = hex("#b49a6e");
  const dry = hex("#ecd7a8");
  const grass = hex("#7ea24a");
  const hill = hex("#4f7d38");
  const under = hex("#c9b38a");
  const c = new THREE.Color();
  const r = rng(2);
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i);
    const z = p.getZ(i);
    p.setY(i, groundY(x, z) + (x > GRASS_X ? (r() - 0.5) * 0.02 : 0));
    if (x < -0.05) c.copy(under).lerp(wet, smoothstep(-1.5, -0.05, x));
    else if (x < 1.1) c.copy(wet).lerp(dry, smoothstep(0.1, 1.1, x));
    else c.copy(dry);
    // grass takes over in a ragged line
    const edge = GRASS_X + Math.sin(z * 0.7) * 0.5 + Math.sin(z * 2.3) * 0.2;
    c.lerp(grass, smoothstep(edge - 0.6, edge + 0.8, x));
    c.lerp(hill, smoothstep(20, 34, x));
    colors[i * 3] = c.r;
    colors[i * 3 + 1] = c.g;
    colors[i * 3 + 2] = c.b;
  }
  geo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
  geo.computeVertexNormals();
  const m = new THREE.Mesh(
    geo,
    new THREE.MeshStandardMaterial({
      vertexColors: true,
      map: grainTexture([60, 75]),
      roughness: 0.95,
    }),
  );
  m.userData.noShadow = true;
  return m;
}

/* ------------------------------------------------------------------ palms */

let frondMap: THREE.Texture | null = null;

/**
 * A coconut palm: a leaning, ringed trunk and a crown of drooping fronds with a few coconuts. Its fronds lean and
 * toss with the wind.
 */
export function palm(seed: number, height: number) {
  const r = rng(seed);
  const group = new THREE.Group();
  const lean = new THREE.Vector3((r() - 0.5) * 0.5, 1, (r() - 0.5) * 0.5);
  const top = new THREE.Vector3(
    lean.x * height * 0.35,
    height,
    lean.z * height * 0.35,
  );
  const trunk = curve([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(top.x * 0.2, height * 0.35, top.z * 0.2),
    new THREE.Vector3(top.x * 0.6, height * 0.7, top.z * 0.6),
    top,
  ]);
  mesh(
    taperTube(trunk, 16, 0.16, 0.1, 8),
    std("#8b7658", { roughness: 0.9 }),
    group,
  );
  // rings round the trunk
  const ringMat = std("#6e5a40", { roughness: 0.9 });
  for (let i = 1; i < 12; i++) {
    const u = i / 12;
    const pt = trunk.getPointAt(u);
    const ring = mesh(
      new THREE.TorusGeometry(0.16 - 0.06 * u, 0.018, 4, 12),
      ringMat,
      group,
      pt.x,
      pt.y,
      pt.z,
    );
    ring.rotation.x = Math.PI / 2;
  }
  const crown = new THREE.Group();
  crown.position.copy(top);
  group.add(crown);
  frondMap ??= frondTexture();
  const frondMat = new THREE.MeshStandardMaterial({
    map: frondMap,
    alphaTest: 0.5,
    side: THREE.DoubleSide,
    roughness: 0.8,
  });
  const fronds: THREE.Group[] = [];
  const n = 9;
  for (let i = 0; i < n; i++) {
    const hinge = new THREE.Group();
    hinge.rotation.y = (i / n) * Math.PI * 2 + r() * 0.3;
    crown.add(hinge);
    const len = 2.1 + r() * 0.6;
    const geo = new THREE.PlaneGeometry(0.7, len, 1, 10);
    geo.translate(0, -len / 2, 0);
    geo.rotateX(Math.PI / 2);
    // droop: the further out, the lower
    const gp = geo.attributes.position;
    for (let k = 0; k < gp.count; k++) {
      const z = gp.getZ(k);
      gp.setY(k, -0.35 * z - 0.2 * z * z);
    }
    geo.computeVertexNormals();
    hinge.add(new THREE.Mesh(geo, frondMat));
    fronds.push(hinge);
  }
  const nut = std("#6b8a2e", { roughness: 0.6 });
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + 0.4;
    mesh(
      ball(0.09, 10, 8),
      nut,
      crown,
      Math.cos(a) * 0.12,
      -0.12,
      Math.sin(a) * 0.12,
    );
  }
  const phase = r() * 10;
  return {
    group,
    update(t: number, still: number) {
      const gust = air.gust;
      for (const [i, f] of fronds.entries()) {
        const toss = still
          ? Math.sin(t * (1.4 + gust) + phase + i * 0.9) * (0.04 + 0.1 * gust)
          : 0;
        // fronds facing downwind lift and stream; the crown leans
        const dir =
          Math.cos(f.rotation.y) * air.windZ +
          Math.sin(f.rotation.y) * air.windX;
        f.children[0].rotation.x = -0.25 + toss - dir * 0.18;
      }
      crown.rotation.z = -air.windX * 0.05;
      crown.rotation.x = air.windZ * 0.05;
    },
  };
}

/* ------------------------------------------------------------------ the village */

/** A Thai stilt house: a wooden room up on posts, a steep roof, steps, and windows that glow at night. */
function stiltHouse(seed: number) {
  const r = rng(seed);
  const g = new THREE.Group();
  const w = 3 + r() * 1.2;
  const d = 2.6 + r() * 0.8;
  const lift = 1.1 + r() * 0.3;
  const wood = std(r() < 0.5 ? "#8a5a36" : "#a06a40", {
    map: plankTexture([2, 2]),
    roughness: 0.85,
  });
  const post = std("#5e3e24");
  for (const sx of [-1, 1])
    for (const sz of [-1, 1])
      mesh(
        new THREE.CylinderGeometry(0.08, 0.09, lift, 6),
        post,
        g,
        (sx * w) / 2.2,
        lift / 2,
        (sz * d) / 2.2,
      );
  mesh(new THREE.BoxGeometry(w, 1.7, d), wood, g, 0, lift + 0.85, 0);
  // the roof: two steep slopes of old red tiles
  const roof = std(r() < 0.5 ? "#9c3b2a" : "#7a5236", { roughness: 0.8 });
  for (const s of [-1, 1]) {
    const slope = mesh(
      new THREE.BoxGeometry(w + 0.7, 0.08, d * 0.72),
      roof,
      g,
      0,
      0,
      0,
    );
    slope.position.set(0, lift + 1.7 + 0.55, (s * d) / 4.2);
    slope.rotation.x = s * 0.72;
  }
  // gable ends
  const tri = new THREE.Shape();
  tri.moveTo(-d / 2, 0);
  tri.lineTo(d / 2, 0);
  tri.lineTo(0, 1.05);
  tri.closePath();
  for (const s of [-1, 1]) {
    const gable = mesh(
      new THREE.ShapeGeometry(tri),
      wood,
      g,
      (s * w) / 2,
      lift + 1.7,
      0,
    );
    gable.rotation.y = (s * Math.PI) / 2;
  }
  // windows: dark by day, warm lamplight at night
  const win = new THREE.MeshStandardMaterial({
    color: "#2b2118",
    emissive: "#ffb45a",
    emissiveIntensity: 0,
    roughness: 0.5,
  });
  for (const x of [-w / 4, w / 4])
    mesh(
      new THREE.BoxGeometry(0.55, 0.55, 0.05),
      win,
      g,
      x,
      lift + 0.95,
      d / 2 + 0.01,
    );
  // steps up to the door
  const steps = mesh(
    new THREE.BoxGeometry(0.6, 0.06, 1.4),
    post,
    g,
    w / 2 + 0.35,
    lift / 2,
    0.2,
  );
  steps.rotation.z = 0.75;
  return { group: g, windows: win };
}

/* ------------------------------------------------------------------ clouds, fog and rain */

let puffMaps: THREE.Texture[] | null = null;
const puffMap = (i: number) => {
  puffMaps ??= [1, 2, 3, 4].map((s) => puffTexture(s * 17));
  return puffMaps[i % puffMaps.length];
};

function puff(i: number, size: number, opacity: number) {
  const s = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: puffMap(i),
      transparent: true,
      depthWrite: false,
      opacity,
      fog: true,
    }),
  );
  s.scale.set(size, size * 0.6, 1);
  s.userData.noShadow = true;
  return s;
}

/* ------------------------------------------------------------------ the whole beach */

export type Village = { windows: THREE.MeshStandardMaterial[] };

const HOUSES: [number, number, number][] = [
  [13.5, -2, 0.3],
  [16.5, 6, -0.4],
  [14, -15, 0.2],
  [17.5, -22, -0.2],
  [15.5, -38, 0.5],
  [19, -46, 0],
  [21, -8, 0.6],
];

const PALMS: [number, number, number][] = [
  [3.6, 10.8, 5.2],
  [10.8, 7.6, 6],
  [12.2, 4.6, 5.6],
  [7.4, -1, 5.4],
  [9.6, -9.5, 6.2],
  [6.2, -17.5, 5.8],
  [8.6, -21, 6.4],
  [5.8, -28, 5.2],
  [7.2, -35, 6],
  [11.8, -42, 5.6],
  [6.4, -47, 6.2],
  [13.2, 10, 6],
  [9.2, 13, 5.4],
];

export function beachPart(): Part {
  const group = new THREE.Group();

  const dome = new THREE.Mesh(
    new THREE.SphereGeometry(400, 48, 24),
    skyMaterial(),
  );
  dome.frustumCulled = false;
  dome.renderOrder = -10;
  dome.userData.noShadow = true;
  group.add(dome);

  const sea = new THREE.Mesh(new THREE.PlaneGeometry(500, 500), seaMaterial());
  sea.rotation.x = -Math.PI / 2;
  sea.position.set(-245, 0, -40);
  sea.renderOrder = 2;
  sea.userData.noShadow = true;
  group.add(sea);

  group.add(groundMesh());

  const palms = PALMS.map(([x, z, h], i) => {
    const p = palm(i * 7 + 3, h);
    p.group.position.set(x, groundY(x, z) - 0.05, z);
    group.add(p.group);
    return p;
  });

  const windows: THREE.MeshStandardMaterial[] = [];
  for (const [i, [x, z, ry]] of HOUSES.entries()) {
    const h = stiltHouse(i + 11);
    h.group.position.set(x, groundY(x, z), z);
    h.group.rotation.y = ry - Math.PI / 2;
    group.add(h.group);
    windows.push(h.windows);
  }

  // bushes along the top of the beach
  const r = rng(77);
  const bushMat = std("#4f7a33", { roughness: 0.9, flatShading: true });
  for (let i = 0; i < 26; i++) {
    const x = 7.6 + r() * 6;
    const z = 14 - r() * 64;
    // keep the sand round the windsock, the pinwheel and the ball clear
    if (Math.hypot(x - 7, z - 4.6) < 3.2) continue;
    const b = mesh(
      new THREE.IcosahedronGeometry(0.4 + r() * 0.5, 1),
      bushMat,
      group,
      x,
      groundY(x, z) + 0.2,
      z,
    );
    b.scale.y = 0.65;
  }

  // the sun's and moon's soft halos, far off along their directions
  const sunGlow = glow("#ffe2b0", 90);
  sunGlow.material.fog = false;
  group.add(sunGlow);

  // clouds high over the sea and the land, drifting with the wind
  const clouds: THREE.Sprite[] = [];
  for (let i = 0; i < 22; i++) {
    const c = puff(i, 14 + r() * 16, 0.85);
    c.position.set(-90 + r() * 150, 24 + r() * 14, -110 + r() * 120);
    c.material.fog = false;
    group.add(c);
    clouds.push(c);
  }

  // the morning fog: big soft puffs lying low over the grass and the low ground, and a thin veil over the water
  const fog: {
    s: THREE.Sprite;
    x: number;
    y: number;
    z: number;
    base: number;
  }[] = [];
  for (let i = 0; i < 34; i++) {
    const inland = i < 24;
    const x = inland ? 6 + r() * 26 : -14 + r() * 13;
    const z = inland ? -52 + r() * 40 : -45 + r() * 50;
    const y = (inland ? groundY(x, z) : 0) + 0.3 + r() * 1.1;
    const size = inland ? 7 + r() * 6 : 9 + r() * 8;
    const s = puff(i, size, 0);
    s.position.set(x, y, z);
    group.add(s);
    fog.push({ s, x, y, z, base: 0.55 + r() * 0.35 });
  }

  // the monsoon's rain clouds: a dark bank over the sea, with grey curtains of rain under it
  const bank = new THREE.Group();
  group.add(bank);
  const bankPuffs: THREE.Sprite[] = [];
  for (let i = 0; i < 18; i++) {
    const c = puff(i, 16 + r() * 12, 0);
    c.position.set(-9 + r() * 16, 7.5 + r() * 4, -58 + r() * 14);
    c.material.color.set("#6f7b88");
    bank.add(c);
    bankPuffs.push(c);
  }
  const rainGeo = new THREE.BufferGeometry();
  const N = 900;
  const rainPos = new Float32Array(N * 6);
  const rainSeed = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) {
    rainSeed[i * 3] = -9 + r() * 15;
    rainSeed[i * 3 + 1] = r();
    rainSeed[i * 3 + 2] = -58 + r() * 14;
  }
  rainGeo.setAttribute("position", new THREE.BufferAttribute(rainPos, 3));
  const rainMat = new THREE.LineBasicMaterial({
    color: "#c5d2de",
    transparent: true,
    opacity: 0,
    depthWrite: false,
  });
  const rain = new THREE.LineSegments(rainGeo, rainMat);
  rain.frustumCulled = false;
  bank.add(rain);
  at("rainCloud", [-1, 8.5, -50], [0, 0, 0]);

  const fogP = new THREE.Vector3();
  return {
    group,
    update: ({ t, dt, still }) => {
      sky.uNight.value = tone.night;
      sky.uDusk.value = tone.dusk;
      sky.uTime.value = t;
      seaU.uTime.value = still ? t : 4;
      seaU.uNight.value = tone.night;
      seaU.uDay.value = Math.max(0.3, 1 - tone.night);
      seaU.uRough.value = Math.max(0, air.monsoon);
      seaU.uWind.value.set(air.windX, air.windZ);

      sunGlow.position.copy(air.sun).multiplyScalar(300);
      sunGlow.material.color
        .copy(tone.glow)
        .multiplyScalar(0.5 * (1 - tone.night));
      sunGlow.visible = air.sun.y > -0.1;

      for (const p of palms) p.update(t, still);
      for (const w of windows) w.emissiveIntensity = 2.2 * tone.night;

      const day = 1 - tone.night;
      for (const [i, c] of clouds.entries()) {
        c.position.x += air.windX * dt * 0.8 * still;
        c.position.z += air.windZ * dt * 0.8 * still;
        if (c.position.x > 70) c.position.x -= 160;
        if (c.position.x < -90) c.position.x += 160;
        c.material.color
          .copy(tone.horizon)
          .lerp(new THREE.Color("#ffffff"), 0.55 * day)
          .multiplyScalar(0.35 + 0.65 * day);
        c.material.opacity = 0.85 - 0.4 * tone.night - (i % 3 === 0 ? 0.2 : 0);
      }

      // fog: thick at dawn, gone by mid-morning, sliding slowly downwind
      for (const [i, f] of fog.entries()) {
        const sway = still ? Math.sin(t * 0.05 + i) * 1.5 : 0;
        fogP.set(f.x + sway + air.windX * 2, f.y, f.z);
        f.s.position.copy(fogP);
        f.s.material.opacity = f.base * air.fog;
        f.s.material.color
          .copy(tone.fogColor)
          .lerp(new THREE.Color("#ffffff"), 0.4);
        f.s.visible = air.fog > 0.01;
      }

      // the monsoon's rain: only with the southwest wind
      const wet = Math.max(0, air.monsoon);
      bank.visible = wet > 0.01;
      if (bank.visible) {
        for (const c of bankPuffs) c.material.opacity = 0.92 * wet;
        rainMat.opacity = 0.55 * wet;
        const tt = still ? t : 1;
        for (let i = 0; i < N; i++) {
          const u = (rainSeed[i * 3 + 1] + tt * 0.9) % 1;
          const y = 8 - u * 8;
          const x = rainSeed[i * 3] + (1 - u) * 1.8;
          const z = rainSeed[i * 3 + 2];
          rainPos.set([x, y, z, x - 0.25, y + 0.9, z], i * 6);
        }
        rainGeo.attributes.position.needsUpdate = true;
      }
    },
  };
}

/** The same soft cloud, for the stations: the warm air shimmering over hot sand. */
export { puff };
