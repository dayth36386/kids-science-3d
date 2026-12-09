// Everything on the stage, built once when it starts: the stars all round, the Sun burning in the middle, each
// planet on its ring (Earth with its clouds, its air and the Moon; Saturn with its rings), the asteroid belt, Pluto
// on its tilted path, and a comet with its tails streaming away from the Sun. When the story asks, the planets go
// round the Sun, the near ones fast and the far ones slow, then glide back to their places for the close-ups.
import * as THREE from "three";
import * as sound from "@/planets/lib/audio";
import { KEYS, type KeyName, type LabelId } from "@/planets/lib/keys";
import {
  BELT,
  BODY,
  COMET,
  HOME,
  MOON,
  onOrbit,
  orbitSpeed,
  PLANETS,
  PLUTO,
  PLUTO_HOME,
  SUN_R,
  type Planet,
  type V3,
} from "@/planets/lib/room";
import { play } from "@/planets/lib/timeline";
import { guidePart } from "./guide";
import {
  anchor,
  at,
  ball,
  Flow,
  glow,
  mesh,
  std,
  type Frame,
  type Part,
} from "./parts";
import {
  cloudTexture,
  earthTexture,
  jupiterTexture,
  marsTexture,
  mercuryTexture,
  moonTexture,
  neptuneTexture,
  OLYMPUS,
  plutoTexture,
  RED_SPOT,
  ringTexture,
  saturnTexture,
  THAILAND,
  uranusTexture,
  venusTexture,
} from "./textures";
import { live, picks, rng, seen, since, storyName } from "./world";

/* ------------------------------------------------------------------ helpers */

const vec = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const rad = (d: number) => (d * Math.PI) / 180;
const smoothstep = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
const wrapPi = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));

/** Marks a thing and everything on it as something a tap can land on. */
function pickable(o: THREE.Object3D, id: string) {
  o.traverse((m) => m instanceof THREE.Mesh && picks.set(m, id));
}

/** The point on a ball of radius `r` at longitude `lon` and latitude `lat`, the way a sphere's map wraps round it. */
function onBall(lon: number, lat: number, r: number) {
  const phi = rad(lon + 180);
  const theta = rad(90 - lat);
  return vec(
    -Math.cos(phi) * Math.sin(theta) * r,
    Math.cos(theta) * r,
    Math.sin(phi) * Math.sin(theta) * r,
  );
}

/** A soft rim of air round a planet: bright at the edge, brighter on the sunny side. */
function airMaterial(color: string, strength = 1) {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: {
      color: { value: new THREE.Color(color) },
      strength: { value: strength },
    },
    vertexShader: /* glsl */ `
      varying vec3 vNormal;
      varying vec3 vView;
      varying vec3 vWorld;
      void main() {
        vec4 w = modelMatrix * vec4(position, 1.0);
        vWorld = w.xyz;
        vNormal = normalize(mat3(modelMatrix) * normal);
        vView = normalize(cameraPosition - w.xyz);
        gl_Position = projectionMatrix * viewMatrix * w;
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 color;
      uniform float strength;
      varying vec3 vNormal;
      varying vec3 vView;
      varying vec3 vWorld;
      void main() {
        float rim = pow(1.0 - max(dot(normalize(vNormal), vView), 0.0), 2.6);
        float sun = dot(normalize(vNormal), normalize(-vWorld)) * 0.5 + 0.5;
        float a = rim * (0.15 + 0.85 * sun) * strength;
        gl_FragColor = vec4(color * a, a);
      }`,
  });
}

/* ------------------------------------------------------------------ the stars */

function starsPart(): Part {
  const group = new THREE.Group();
  const r = rng(7);
  const N = 3200;
  const pos = new Float32Array(N * 3);
  const col = new Float32Array(N * 3);
  const c = new THREE.Color();
  // a band of extra stars, like the Milky Way, leaning across the sky
  const band = new THREE.Vector3(0.2, 1, 0.35).normalize();
  for (let i = 0; i < N; i++) {
    const v = vec(r() * 2 - 1, r() * 2 - 1, r() * 2 - 1);
    if (v.lengthSq() < 0.01) v.set(0, 0, 1);
    v.normalize();
    if (i % 3 === 0) {
      // squash a third of the stars towards the band
      v.addScaledVector(band, -v.dot(band) * 0.85).normalize();
    }
    v.multiplyScalar(420 + r() * 60);
    pos.set([v.x, v.y, v.z], i * 3);
    const t = r();
    c.set(t < 0.15 ? "#ffd7a8" : t < 0.3 ? "#a9c4ff" : "#ffffff");
    c.multiplyScalar(0.35 + Math.pow(r(), 3) * 0.9);
    col.set([c.r, c.g, c.b], i * 3);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  geo.setAttribute("color", new THREE.BufferAttribute(col, 3));
  const stars = new THREE.Points(
    geo,
    new THREE.PointsMaterial({
      size: 2.2,
      sizeAttenuation: false,
      vertexColors: true,
      transparent: true,
      depthWrite: false,
    }),
  );
  stars.frustumCulled = false;
  group.add(stars);
  return {
    group,
    // the sky follows the camera, so it never comes closer
    update: () => group.position.copy(live.eye),
  };
}

/* ------------------------------------------------------------------ the Sun */

function sunMaterial() {
  return new THREE.ShaderMaterial({
    toneMapped: false,
    uniforms: { time: { value: 0 } },
    vertexShader: /* glsl */ `
      varying vec3 vPos;
      varying vec3 vNormal;
      varying vec3 vView;
      void main() {
        vPos = position;
        vec4 w = modelMatrix * vec4(position, 1.0);
        vNormal = normalize(mat3(modelMatrix) * normal);
        vView = normalize(cameraPosition - w.xyz);
        gl_Position = projectionMatrix * viewMatrix * w;
      }`,
    fragmentShader: /* glsl */ `
      uniform float time;
      varying vec3 vPos;
      varying vec3 vNormal;
      varying vec3 vView;
      float hash(vec3 p) {
        p = fract(p * 0.3183099 + 0.1);
        p *= 17.0;
        return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
      }
      float noise(vec3 x) {
        vec3 i = floor(x);
        vec3 f = fract(x);
        f = f * f * (3.0 - 2.0 * f);
        return mix(mix(mix(hash(i), hash(i + vec3(1,0,0)), f.x),
                       mix(hash(i + vec3(0,1,0)), hash(i + vec3(1,1,0)), f.x), f.y),
                   mix(mix(hash(i + vec3(0,0,1)), hash(i + vec3(1,0,1)), f.x),
                       mix(hash(i + vec3(0,1,1)), hash(i + vec3(1,1,1)), f.x), f.y), f.z);
      }
      void main() {
        vec3 p = normalize(vPos) * 3.0;
        // boiling cells, slowly churning
        float n = noise(p * 2.2 + vec3(0.0, time * 0.15, 0.0)) * 0.5
                + noise(p * 5.0 - vec3(time * 0.1)) * 0.3
                + noise(p * 11.0 + vec3(time * 0.2, 0.0, 0.0)) * 0.2;
        vec3 deep = vec3(0.95, 0.28, 0.03);
        vec3 hot = vec3(1.0, 0.7, 0.25);
        vec3 col = mix(deep, hot, smoothstep(0.3, 0.75, n));
        // the middle shines brighter than the edge (limb darkening)
        float mu = max(dot(normalize(vNormal), vView), 0.0);
        col *= 0.55 + 0.75 * pow(mu, 0.45);
        gl_FragColor = vec4(col * 1.25, 1.0);
      }`,
  });
}

function sunPart(): Part {
  const group = new THREE.Group();
  const mat = sunMaterial();
  const sun = mesh(ball(SUN_R, 64, 48), mat, group);
  pickable(sun, "sun");
  const halos = [
    glow("#ff9a2e", SUN_R * 3.6),
    glow("#ff6a10", SUN_R * 5.5),
    glow("#ffc35a", SUN_R * 2.5),
  ];
  for (const h of halos) group.add(h);
  // sunlight going out in every direction: arrows that stream away from the Sun
  const yellow = new THREE.Color("#ffd166");
  const rays = [-62, -30, 0, 28, 56, 84, 116].map(
    (a) =>
      new Flow(
        group,
        new THREE.LineCurve3(
          vec(
            Math.cos(rad(a)) * (SUN_R + 0.6),
            0.4,
            Math.sin(rad(a)) * (SUN_R + 0.6),
          ),
          vec(
            Math.cos(rad(a)) * (SUN_R + 5.2),
            0.4,
            Math.sin(rad(a)) * (SUN_R + 5.2),
          ),
        ),
        3,
        0.34,
        (_u, c) => c.copy(yellow),
      ),
  );
  return {
    group,
    update: ({ t, dt, still }) => {
      mat.uniforms.time.value = t * (still || 0.1);
      const pulse = 1 + 0.03 * Math.sin(t * 1.3) * still;
      halos[0].scale.setScalar(SUN_R * 3.6 * pulse);
      const tap = since("sun");
      const flare = tap < 1.5 ? Math.sin((tap / 1.5) * Math.PI) : 0;
      halos[1].scale.setScalar(SUN_R * (5.5 + 3 * flare));
      const k = live.key.lab.light;
      for (const r of rays) r.update(dt, 2.2, k);
      at("sun", [0, SUN_R + 0.5, 0], [0, 0, 0]);
      at("star", [-SUN_R * 0.45, SUN_R * 0.75, SUN_R * 0.5], [0, 0, 0]);
      at("light", onOrbit(SUN_R + 3.6, 40, 0.4), [0, 0.2, 0]);
    },
  };
}

/* ------------------------------------------------------------------ the planets and their orbits */

/** A flat ring along an orbit, with dashes that run round the way the planet goes. */
function orbitMaterial(speed: number) {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    uniforms: {
      run: { value: 0 },
      strength: { value: 0 },
      base: { value: 0.16 },
      speed: { value: speed },
    },
    vertexShader: /* glsl */ `
      varying vec3 vLocal;
      void main() {
        vLocal = position;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }`,
    fragmentShader: /* glsl */ `
      uniform float run;
      uniform float strength;
      uniform float base;
      varying vec3 vLocal;
      void main() {
        // the ring lies flat before it is laid down, in x and y
        float a = atan(vLocal.y, vLocal.x) / 6.2831853;
        float dash = smoothstep(0.55, 0.75, fract(a * 48.0 + run));
        float alpha = base + strength * 0.55 * dash;
        gl_FragColor = vec4(vec3(0.72, 0.82, 1.0), alpha);
      }`,
  });
}

function ringGeo(r: number) {
  const w = 0.025 + r * 0.0014;
  return new THREE.RingGeometry(r - w, r + w, 360, 1);
}

/** Bends a ring's map so it runs from the inside edge (u = 0) to the outside edge (u = 1). */
function radialUv(geo: THREE.RingGeometry, inner: number, outer: number) {
  const p = geo.attributes.position;
  const uv = geo.attributes.uv;
  for (let i = 0; i < p.count; i++) {
    const l = Math.hypot(p.getX(i), p.getY(i));
    uv.setXY(i, (l - inner) / (outer - inner), 0.5);
  }
  return geo;
}

type Built = {
  /** moves round the Sun */
  carrier: THREE.Group;
  /** leans the spin axis */
  tilt: THREE.Group;
  /** spins */
  ball: THREE.Mesh;
  /** how far round its orbit it has gone from its place */
  off: number;
  rot: number;
};

const MAPS: Record<Planet, () => THREE.Texture> = {
  mercury: mercuryTexture,
  venus: venusTexture,
  earth: earthTexture,
  mars: marsTexture,
  jupiter: jupiterTexture,
  saturn: saturnTexture,
  uranus: uranusTexture,
  neptune: neptuneTexture,
};

/** Each planet's air, if it has any to speak of. */
const AIR: Partial<Record<Planet, [string, number]>> = {
  venus: ["#ffd9a0", 0.9],
  earth: ["#6fb6ff", 1.3],
  mars: ["#ff9e7a", 0.45],
  jupiter: ["#f3dcc0", 0.35],
  saturn: ["#f5e2b0", 0.35],
  uranus: ["#bff4ff", 0.7],
  neptune: ["#7fa6ff", 0.8],
};

/** Turns a planet so the point at `lon`, `lat` on it faces `towards` (ignoring how its axis leans). */
function facing(lon: number, lat: number, from: V3, towards: V3) {
  const p = onBall(lon, lat, 1);
  const want = Math.atan2(towards[0] - from[0], towards[2] - from[2]);
  return want - Math.atan2(p.x, p.z);
}

function planetsPart(): Part {
  const group = new THREE.Group();
  const built = {} as Record<Planet, Built>;
  const orbits: THREE.ShaderMaterial[] = [];

  for (const p of PLANETS) {
    const b = BODY[p];
    const carrier = new THREE.Group();
    carrier.position.set(...HOME[p]);
    group.add(carrier);
    const tilt = new THREE.Group();
    // Saturn leans towards the reader, so its rings open up; the rest lean sideways
    if (p === "saturn") tilt.rotation.x = rad(b.tilt);
    else tilt.rotation.z = -rad(b.tilt);
    carrier.add(tilt);
    const gas =
      p === "jupiter" || p === "saturn" || p === "uranus" || p === "neptune";
    const sphere = mesh(
      ball(b.r, 64, 40),
      new THREE.MeshStandardMaterial({
        map: MAPS[p](),
        roughness: gas ? 1 : 0.92,
        metalness: 0,
      }),
      tilt,
    );
    pickable(sphere, p);
    const air = AIR[p];
    if (air)
      mesh(ball(b.r * 1.045, 48, 32), airMaterial(...air), tilt).renderOrder =
        2;
    built[p] = { carrier, tilt, ball: sphere, off: 0, rot: 0 };

    // its orbit
    const om = orbitMaterial(orbitSpeed(b.orbit));
    orbits.push(om);
    const ring = mesh(ringGeo(b.orbit), om, group);
    ring.rotation.x = -Math.PI / 2;
    ring.renderOrder = 1;
  }

  // Earth's clouds and the Moon; a pin on Thailand; the axis it spins round, with arrows going round it
  const earth = built.earth;
  const clouds = mesh(
    ball(BODY.earth.r * 1.012, 64, 40),
    new THREE.MeshStandardMaterial({
      map: cloudTexture(),
      transparent: true,
      depthWrite: false,
      roughness: 1,
    }),
    earth.tilt,
  );
  const moonPivot = new THREE.Group();
  earth.carrier.add(moonPivot);
  const moon = mesh(
    ball(MOON.r, 32, 24),
    new THREE.MeshStandardMaterial({ map: moonTexture(), roughness: 1 }),
    moonPivot,
    MOON.orbit,
    0.05,
    0,
  );
  pickable(moon, "moon");
  const pinAt = onBall(THAILAND[0], THAILAND[1], BODY.earth.r);
  const pin = mesh(
    ball(0.035, 12, 8),
    new THREE.MeshBasicMaterial({
      color: new THREE.Color("#ffd23f").multiplyScalar(1.6),
      toneMapped: false,
    }),
    earth.ball,
  );
  pin.position.copy(pinAt.clone().multiplyScalar(1.02));
  const axis = mesh(
    new THREE.CylinderGeometry(0.012, 0.012, BODY.earth.r * 3, 8),
    new THREE.MeshBasicMaterial({
      color: "#dfe8ff",
      transparent: true,
      opacity: 0.8,
    }),
    earth.tilt,
  );
  const spinRing = new THREE.EllipseCurve(
    0,
    0,
    BODY.earth.r * 1.25,
    BODY.earth.r * 1.25,
    0,
    Math.PI * 2,
    false,
    0,
  );
  const spinPath = new THREE.CatmullRomCurve3(
    spinRing.getPoints(48).map((q) => vec(q.x, 0.02, -q.y)),
    true,
  );
  const spinArrows = new Flow(
    earth.tilt,
    spinPath,
    10,
    0.07,
    (_u, c) => c.set("#ffe08a"),
    true,
  );

  // Saturn's rings, and the faint ones round Uranus
  const ringIn = BODY.saturn.r * 1.24;
  const ringOut = BODY.saturn.r * 2.35;
  const rings = mesh(
    radialUv(new THREE.RingGeometry(ringIn, ringOut, 160, 1), ringIn, ringOut),
    new THREE.MeshStandardMaterial({
      map: ringTexture(),
      transparent: true,
      side: THREE.DoubleSide,
      roughness: 1,
      depthWrite: false,
    }),
    built.saturn.tilt,
  );
  rings.rotation.x = -Math.PI / 2;
  rings.renderOrder = 3;
  pickable(rings, "saturn");
  const uIn = BODY.uranus.r * 1.5;
  const uOut = BODY.uranus.r * 1.62;
  const uRings = mesh(
    new THREE.RingGeometry(uIn, uOut, 120, 1),
    new THREE.MeshBasicMaterial({
      color: "#9fb7c4",
      transparent: true,
      opacity: 0.35,
      side: THREE.DoubleSide,
      depthWrite: false,
    }),
    built.uranus.tilt,
  );
  uRings.rotation.x = -Math.PI / 2;

  // the features the close-ups point at, riding on the spinning planets
  const volcano = new THREE.Object3D();
  volcano.position.copy(onBall(OLYMPUS[0], OLYMPUS[1], BODY.mars.r));
  built.mars.ball.add(volcano);
  const spot = new THREE.Object3D();
  spot.position.copy(onBall(RED_SPOT[0], RED_SPOT[1], BODY.jupiter.r));
  built.jupiter.ball.add(spot);

  // the planets turn to show their features when the story is looking at them
  const SHOW: Partial<Record<Planet, [KeyName, [number, number]]>> = {
    mars: ["mars", OLYMPUS],
    jupiter: ["jupiter", RED_SPOT],
  };
  const face = Object.fromEntries(
    Object.entries(SHOW).map(([p, [k, [lon, lat]]]) => [
      p,
      facing(lon, lat, HOME[p as Planet], KEYS[k].pos),
    ]),
  ) as Partial<Record<Planet, number>>;

  const w = new THREE.Vector3();
  const eye = new THREE.Vector3();
  const sunward = new THREE.Vector3();
  const tmp = new THREE.Vector3();
  let run = 0;
  return {
    group,
    update: ({ t, dt, still }) => {
      const key = live.key;
      const k = key.orbit * still;
      run += dt * still;
      for (const [i, p] of PLANETS.entries()) {
        const b = BODY[p];
        const s = built[p];
        // going round the Sun, or gliding back to its place
        s.off += orbitSpeed(b.orbit) * dt * k;
        s.off = wrapPi(s.off);
        s.off -= s.off * (1 - key.orbit) * (1 - Math.exp(-1.6 * dt));
        if (!still) s.off = 0;
        const a = rad(b.angle) + s.off;
        s.carrier.position.set(b.orbit * Math.cos(a), 0, b.orbit * Math.sin(a));
        // spinning, unless the story wants a feature turned to the reader
        const hold =
          p === "mars"
            ? key.lab.volcano
            : p === "jupiter"
              ? key.lab.redSpot
              : 0;
        const spin = p === "earth" ? b.spin + key.spin * 0.9 : b.spin;
        s.rot += spin * dt * still * (1 - hold);
        const f = face[p];
        if (f !== undefined && hold > 0.01) {
          const d = wrapPi(f - s.rot);
          s.rot += d * (1 - Math.exp(-3 * dt)) * hold;
          if (!live.started || !still) s.rot = f;
        }
        s.ball.rotation.y = s.rot;
        orbits[i].uniforms.run.value = -run * orbitSpeed(b.orbit) * 7.6;
        orbits[i].uniforms.strength.value =
          key.lab.orbit * 0.6 + key.orbit * 0.4;
        s.carrier.getWorldPosition(w);
        at(p as LabelId, w, [0, b.r + 0.32, 0]);
      }
      clouds.rotation.y = earth.rot * 1.08 + t * 0.01 * still;
      moonPivot.rotation.y = t * 0.3 * still + 2.2;
      axis.visible = key.spin > 0.02;
      spinArrows.update(dt, 0.25, key.spin);

      // labels that point at parts of a planet
      eye.copy(live.eye);
      const e = built.earth.carrier.position;
      const er = BODY.earth.r;
      sunward.copy(e).negate().normalize();
      at("day", tmp.copy(e).addScaledVector(sunward, er * 0.8), [
        0,
        er * 0.35,
        0,
      ]);
      at("night", tmp.copy(e).addScaledVector(sunward, -er * 0.8), [
        0,
        er * 0.35,
        0,
      ]);
      at("air", e, [0, er * 1.06, 0]);
      tmp.copy(eye).sub(e).normalize();
      at("ocean", e.clone().addScaledVector(tmp, er), [0, -er * 0.45, 0]);
      at("moon", moon.getWorldPosition(w), [0, MOON.r + 0.12, 0]);
      at("axis", earth.tilt.localToWorld(w.set(0, er * 1.5, 0)), [0, 0, 0]);
      pin.getWorldPosition(w);
      at("thailand", w, [0, 0, 0]);
      // a point shows only while it faces the reader
      const facingEye = (o: THREE.Object3D, centre: THREE.Vector3) => {
        o.getWorldPosition(w);
        const n = tmp.copy(w).sub(centre).normalize();
        return smoothstep(0.05, 0.35, n.dot(eye.clone().sub(w).normalize()));
      };
      seen.thailand = facingEye(pin, e);
      pin.scale.setScalar(0.5 + key.spin);

      const m = built.mercury.carrier.position;
      const mr = BODY.mercury.r;
      sunward.copy(m).negate().normalize();
      at("hotSide", tmp.copy(m).addScaledVector(sunward, mr * 0.9), [
        0,
        mr * 0.2,
        0,
      ]);
      at("coldSide", tmp.copy(m).addScaledVector(sunward, -mr * 0.9), [
        0,
        mr * 0.2,
        0,
      ]);
      at("craters", m, [mr * 0.1, mr * 0.75, mr * 0.55]);

      const v = built.venus.carrier.position;
      at("clouds", v, [0, BODY.venus.r * 0.8, BODY.venus.r * 0.4]);

      const ma = built.mars.carrier.position;
      at("volcano", volcano.getWorldPosition(w), [0, 0, 0]);
      seen.volcano = facingEye(volcano, ma);
      at(
        "iceCap",
        built.mars.tilt.localToWorld(w.set(0, BODY.mars.r, 0)),
        [0, 0, 0],
      );
      tmp.copy(eye).sub(ma).normalize();
      at("rust", ma.clone().addScaledVector(tmp, BODY.mars.r * 0.9), [
        0,
        -BODY.mars.r * 0.4,
        0,
      ]);

      const j = built.jupiter.carrier.position;
      at("redSpot", spot.getWorldPosition(w), [0, 0, 0]);
      seen.redSpot = facingEye(spot, j);
      at("stripes", j, [
        -BODY.jupiter.r * 0.3,
        BODY.jupiter.r * 0.6,
        BODY.jupiter.r * 0.55,
      ]);
      at(
        "rings",
        built.saturn.tilt.localToWorld(
          w.set(-ringOut * 0.55, 0, ringOut * 0.72),
        ),
        [0, 0, 0],
      );
      at("sideways", built.uranus.carrier.position, [
        0,
        BODY.uranus.r + 0.35,
        0,
      ]);
      at("wind", built.neptune.carrier.position, [0, -BODY.neptune.r - 0.3, 0]);
      at("orbit", onOrbit(BODY.earth.orbit, 70), [0, 0.1, 0]);
      const chosen = play.planet;
      if (chosen && storyName() === "play")
        at("here", built[chosen].carrier.position, [
          0,
          BODY[chosen].r + 0.35,
          0,
        ]);
      seen.here = chosen ? 1 : 0;
    },
  };
}

/* ------------------------------------------------------------------ the asteroid belt */

function beltPart(mobile: boolean): Part {
  const group = new THREE.Group();
  const N = mobile ? 700 : 1300;
  const geo = new THREE.IcosahedronGeometry(1, 0);
  // knock the rocks out of shape a little
  const p = geo.attributes.position;
  const r = rng(17);
  for (let i = 0; i < p.count; i++)
    p.setXYZ(
      i,
      p.getX(i) * (0.8 + r() * 0.4),
      p.getY(i) * (0.7 + r() * 0.3),
      p.getZ(i) * (0.8 + r() * 0.4),
    );
  geo.computeVertexNormals();
  const rocks = new THREE.InstancedMesh(
    geo,
    std("#8e8378", { roughness: 1, flatShading: true }),
    N,
  );
  const m = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const e = new THREE.Euler();
  const s = new THREE.Vector3();
  const c = new THREE.Color();
  for (let i = 0; i < N; i++) {
    const a = r() * Math.PI * 2;
    const d =
      BELT.inner +
      (BELT.outer - BELT.inner) * (0.5 + (r() + r() + r() - 1.5) / 1.5);
    const y = (r() + r() - 1) * 0.35;
    e.set(r() * 6, r() * 6, r() * 6);
    q.setFromEuler(e);
    const size = 0.02 + Math.pow(r(), 4) * 0.11;
    s.setScalar(size);
    m.compose(vec(Math.cos(a) * d, y, Math.sin(a) * d), q, s);
    rocks.setMatrixAt(i, m);
    rocks.setColorAt(i, c.setHSL(0.07, 0.12 + r() * 0.12, 0.38 + r() * 0.22));
  }
  group.add(rocks);
  pickable(group, "belt");
  return {
    group,
    update: ({ dt, still }) => {
      group.rotation.y -= dt * still * (0.006 + 0.03 * live.key.orbit);
      at(
        "asteroids",
        onOrbit((BELT.inner + BELT.outer) / 2, 22, 0.2),
        [0, 0.25, 0],
      );
    },
  };
}

/* ------------------------------------------------------------------ Pluto, and a comet */

function plutoPart(): Part {
  const group = new THREE.Group();
  // its orbit leans out of the plane the planets share
  const tilt = new THREE.Group();
  tilt.rotation.x = -rad(PLUTO.incline);
  tilt.position.y = 0.6;
  group.add(tilt);
  const om = orbitMaterial(orbitSpeed(PLUTO.orbit));
  om.uniforms.base.value = 0.12;
  const ring = mesh(ringGeo(PLUTO.orbit), om, tilt);
  ring.rotation.x = -Math.PI / 2;
  const pluto = mesh(
    ball(PLUTO.r, 32, 24),
    new THREE.MeshStandardMaterial({ map: plutoTexture(), roughness: 1 }),
    group,
  );
  pluto.position.set(...PLUTO_HOME);
  // turn its heart (painted on the far side of its map) to the reader
  pluto.rotation.y = Math.PI - 0.25;
  pickable(pluto, "pluto");
  return {
    group,
    update: () => {
      om.uniforms.strength.value = live.key.orbit * 0.4;
      at("pluto", PLUTO_HOME, [0, PLUTO.r + 0.3, 0]);
      at("heart", PLUTO_HOME, [0, 0, PLUTO.r]);
    },
  };
}

/** A tail: a long cone from the comet's head, bright near it and fading away, glowing over whatever is behind. */
function tailMaterial(color: string, length: number) {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    toneMapped: false,
    uniforms: {
      color: { value: new THREE.Color(color) },
      length: { value: length },
      time: { value: 0 },
    },
    vertexShader: /* glsl */ `
      varying float vK;
      varying float vA;
      uniform float length;
      void main() {
        vK = -position.y / length;
        vA = atan(position.z, position.x);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 color;
      uniform float time;
      varying float vK;
      varying float vA;
      void main() {
        float streak = 0.75 + 0.25 * sin(vA * 7.0 + vK * 9.0 - time * 3.0);
        float a = pow(1.0 - clamp(vK, 0.0, 1.0), 2.0) * smoothstep(0.0, 0.04, vK) * streak * 0.55;
        gl_FragColor = vec4(color * a, a);
      }`,
  });
}

function cometPart(): Part {
  const group = new THREE.Group();
  group.position.set(...COMET);
  const head = mesh(
    new THREE.IcosahedronGeometry(0.14, 1),
    std("#d8dde6", { roughness: 0.9, flatShading: true }),
    group,
  );
  const coma = glow("#bfe3ff", 1.1);
  group.add(coma);
  const away = vec(...COMET).normalize();
  const tails: THREE.ShaderMaterial[] = [];
  const make = (color: string, len: number, width: number, bend: number) => {
    const geo = new THREE.ConeGeometry(width, len, 32, 1, true);
    geo.translate(0, -len / 2, 0);
    const mat = tailMaterial(color, len);
    tails.push(mat);
    const t = mesh(geo, mat, group);
    // the cone's tip is at the head and it opens along -y: turn -y to point away from the Sun
    t.quaternion.setFromUnitVectors(
      vec(0, -1, 0),
      away
        .clone()
        .applyAxisAngle(vec(0, 1, 0), bend)
        .normalize(),
    );
    t.renderOrder = 5;
    return t;
  };
  // a straight blue tail of gas, and a broader, curving tail of dust
  make("#5fb4ff", 5.5, 0.38, 0);
  make("#d9c7a4", 4, 0.6, 0.25);
  pickable(head, "comet");
  return {
    group,
    update: ({ t, still }) => {
      for (const m of tails) m.uniforms.time.value = t * (still || 0.1);
      coma.scale.setScalar(1.1 + 0.08 * Math.sin(t * 2) * still);
      head.rotation.y = t * 0.2 * still;
      at("comet", COMET, [0, 0.45, 0]);
      at("tail", vec(...COMET).addScaledVector(away, 3), [0, 0.35, 0]);
    },
  };
}

/* ------------------------------------------------------------------ the whole Solar System */

export type Room = { root: THREE.Group; update: (f: Frame) => void };

export function buildRoom(mobile = false): Room {
  const root = new THREE.Group();
  const parts: Part[] = [
    starsPart(),
    sunPart(),
    planetsPart(),
    beltPart(mobile),
    plutoPart(),
    cometPart(),
  ];
  const guide = guidePart();
  pickable(guide.group, "nova");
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

/** A bell for each planet: high for the small near ones, low for the big far ones. */
const BELL: Record<string, number> = {
  mercury: 1047,
  venus: 880,
  earth: 784,
  moon: 1175,
  mars: 659,
  jupiter: 262,
  saturn: 294,
  uranus: 392,
  neptune: 349,
  pluto: 1319,
};

/** Makes the sound of the thing the reader tapped. Only ever called from a tap, so the browser lets it play. */
export function sing(id: string) {
  if (id === "sun") sound.hum();
  else if (id === "nova") sound.whoosh();
  else if (id === "belt") sound.rocks();
  else if (id === "comet") sound.sparkle();
  else if (id === "neptune") {
    sound.gust();
    sound.chime(BELL.neptune);
  } else if (BELL[id]) sound.chime(BELL[id]);
  else sound.knock();
}
