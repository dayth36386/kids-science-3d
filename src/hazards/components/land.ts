// The block of land itself: the ground on top (the wooded hill and its bare slope, the plain, the beach, the sea
// floor and the headland), the cut face at the front with its picture of what lies underneath, the plain rock of the
// other sides, the river, the forest, the wooden stand the block rests on, and the sky all round, which clouds over,
// darkens and rains as the weather turns.
import * as THREE from "three";
import {
  BOTTOM,
  FIELD,
  groundY,
  hillAt,
  HOUSES,
  ramp,
  RIVER,
  riverDist,
  scar,
  SCHOOL,
  SEA,
  shore,
  slideUV,
  TOP,
  X0,
  X1,
  Z0,
  Z1,
} from "@/hazards/lib/room";
import { mesh, std, type Part } from "./parts";
import {
  grainTexture,
  puffTexture,
  riverTexture,
  sectionTexture,
  sideTexture,
} from "./textures";
import { picks, rng, weather } from "./world";

const C = (h: string) => new THREE.Color(h);
const COL = {
  grass: C("#8cbf5f"),
  grass2: C("#76a94e"),
  forest: C("#4f7f37"),
  farm: C("#b9c36c"),
  bare: C("#9b7450"),
  sand: C("#e8d6a4"),
  wetSand: C("#cdb98a"),
  seabed: C("#b9a77f"),
  bed: C("#8c8a80"),
  field: C("#9fd06a"),
  yard: C("#d4ccbe"),
  top: C("#a7c873"),
};

/** The cleared farmland round the bare slope: where the trees were cut. */
export const cleared = (x: number, z: number) => {
  const [u, v] = slideUV(x, z);
  return (
    ramp(-0.35, -0.1, u) * ramp(1.25, 1.0, u) * ramp(2.1, 1.6, Math.abs(v))
  );
};

function groundColor(x: number, z: number, y: number, out: THREE.Color) {
  out
    .copy(COL.grass)
    .lerp(
      COL.grass2,
      0.5 + 0.5 * Math.sin(x * 1.3 + z * 0.7) * Math.sin(z * 1.1 - x * 0.4),
    );
  // the wooded hill, and the farmland cleared on its slope, bare where the soil will slide
  const h = hillAt(x, z);
  out.lerp(COL.forest, ramp(0.25, 1.2, h));
  out.lerp(COL.farm, cleared(x, z) * ramp(0.1, 0.6, h));
  out.lerp(COL.bare, ramp(0.02, 0.12, scar(x, z)));
  // the headland's grassy top
  out.lerp(COL.top, ramp(1.5, 2.8, y) * ramp(5, 7, x));
  // the beach, wet near the water, and the sea floor
  const d = x - shore(z);
  out.lerp(COL.sand, ramp(-2.1, -1.6, d) * ramp(1.2, 0.6, y));
  out.lerp(COL.wetSand, ramp(-0.4, 0.1, d) * ramp(1.2, 0.6, y));
  out.lerp(COL.seabed, ramp(SEA, SEA - 0.4, y));
  // the river's pebbly bed
  out.lerp(COL.bed, 1 - ramp(0.4, 0.7, riverDist(x, z)));
  // the school's yard and its field
  const yard =
    ramp(2.3, 2.1, Math.abs(x - SCHOOL[0])) *
    ramp(1.4, 1.2, Math.abs(z - SCHOOL[2] + 0.2));
  out.lerp(COL.yard, yard);
  const f = Math.hypot((x - FIELD[0]) / 2.2, (z - FIELD[2]) / 1.4);
  out.lerp(COL.field, 1 - ramp(0.85, 1, f));
  return out;
}

/** The ground on top of the block. */
function ground() {
  const geo = new THREE.PlaneGeometry(X1 - X0, Z1 - Z0, 256, 144);
  geo.rotateX(-Math.PI / 2);
  geo.translate((X0 + X1) / 2, 0, (Z0 + Z1) / 2);
  const p = geo.attributes.position;
  const colors = new Float32Array(p.count * 3);
  const c = new THREE.Color();
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i);
    const z = p.getZ(i);
    const y = groundY(x, z);
    p.setY(i, y);
    groundColor(x, z, y, c);
    colors.set([c.r, c.g, c.b], i * 3);
  }
  geo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
  geo.computeVertexNormals();
  return new THREE.Mesh(
    geo,
    new THREE.MeshStandardMaterial({
      vertexColors: true,
      map: grainTexture([24, 14]),
      roughness: 0.93,
    }),
  );
}

/**
 * A wall of the block, from `bottom` up to `top` along the edge from `a` to `b`, facing `out`. Walls of water pass
 * `live` so their top and bottom can be moved every frame with `refresh`.
 */
export function wall(
  a: [number, number],
  b: [number, number],
  out: THREE.Vector3,
  uv: (x: number, y: number, z: number, s: number) => [number, number],
  top = (x: number, z: number) => groundY(x, z),
  bottom: (x: number, z: number) => number = () => BOTTOM,
  n = 400,
) {
  const pos: number[] = [];
  const uvs: number[] = [];
  const idx: number[] = [];
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const x = a[0] + (b[0] - a[0]) * t;
    const z = a[1] + (b[1] - a[1]) * t;
    const lo = bottom(x, z);
    const hi = Math.max(lo, top(x, z));
    pos.push(x, lo, z, x, hi, z);
    uvs.push(...uv(x, lo, z, t * len), ...uv(x, hi, z, t * len));
    if (i < n) {
      const k = i * 2;
      idx.push(k, k + 2, k + 1, k + 1, k + 2, k + 3);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  // wind the triangles so the wall faces outwards
  // (worked out from the edge's direction, since a wall may start with no height at all)
  const e1 = new THREE.Vector3(b[0] - a[0], 0, b[1] - a[1]);
  const e2 = new THREE.Vector3(0, 1, 0);
  if (e1.cross(e2).dot(out) < 0)
    for (let i = 0; i < idx.length; i += 3)
      [idx[i + 1], idx[i + 2]] = [idx[i + 2], idx[i + 1]];
  geo.setIndex(idx);
  // a wall is flat, so every normal points straight out (working them out would fail where a wall has no height)
  const normals = new Float32Array(pos.length);
  const n0 = out.clone().normalize();
  for (let i = 0; i < normals.length; i += 3)
    normals.set([n0.x, n0.y, n0.z], i);
  geo.setAttribute("normal", new THREE.BufferAttribute(normals, 3));
  return geo;
}

/** Moves a wall's top and bottom to new heights, keeping its ends where they are. */
export function refreshWall(
  geo: THREE.BufferGeometry,
  top: (x: number, z: number) => number,
  bottom: (x: number, z: number) => number,
) {
  const p = geo.attributes.position;
  for (let i = 0; i < p.count; i += 2) {
    const x = p.getX(i);
    const z = p.getZ(i);
    const lo = bottom(x, z);
    p.setY(i, lo);
    p.setY(i + 1, Math.max(lo, top(x, z)));
  }
  p.needsUpdate = true;
}

/** A low tree: a trunk and a rounded crown. */
export function tree(
  parent: THREE.Object3D,
  x: number,
  z: number,
  s: number,
  r: () => number,
) {
  const g = new THREE.Group();
  g.position.set(x, groundY(x, z) - 0.03, z);
  g.scale.setScalar(s);
  g.rotation.y = r() * 6.28;
  parent.add(g);
  mesh(new THREE.CylinderGeometry(0.05, 0.08, 0.5, 6), BARK, g, 0, 0.25, 0);
  const crown = mesh(
    new THREE.IcosahedronGeometry(0.36, 1),
    r() < 0.5 ? LEAF : LEAF2,
    g,
    0,
    0.68,
    0,
  );
  crown.scale.set(1, 0.85 + r() * 0.3, 1);
  return g;
}
const BARK = std("#6b4b32", { roughness: 0.9 });
const LEAF = std("#5d9440", { roughness: 0.85, flatShading: true });
const LEAF2 = std("#467a33", { roughness: 0.85, flatShading: true });

/** The river: a ribbon of running water down its channel. */
function river(parent: THREE.Object3D) {
  const c = new THREE.CatmullRomCurve3(
    RIVER.map(([x, z]) => new THREE.Vector3(x, 0, z)),
    false,
    "centripetal",
  );
  const n = 160;
  const pos: number[] = [];
  const uvs: number[] = [];
  const idx: number[] = [];
  const p = new THREE.Vector3();
  const d = new THREE.Vector3();
  const len = c.getLength();
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    c.getPointAt(t, p);
    c.getTangentAt(t, d);
    const w = 0.42;
    const y = groundY(p.x, p.z) + 0.2;
    const sx = -d.z * w;
    const sz = d.x * w;
    pos.push(p.x + sx, y, p.z + sz, p.x - sx, y, p.z - sz);
    uvs.push((t * len) / 3, 0, (t * len) / 3, 1);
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
  const map = riverTexture();
  const water = new THREE.Mesh(
    geo,
    new THREE.MeshStandardMaterial({
      map,
      transparent: true,
      opacity: 0.92,
      roughness: 0.12,
      metalness: 0.05,
      side: THREE.DoubleSide,
    }),
  );
  water.userData.noShadow = true;
  parent.add(water);
  picks.set(water, "river");
  return { water, map, curve: c };
}

/** The sky all round: pale blue overhead, warm near the horizon, slate grey in a storm. */
function sky() {
  const uniforms = {
    top: { value: C("#9fc6e6") },
    mid: { value: C("#eef1f4") },
    low: { value: C("#dfe4e8") },
    storm: { value: 0 },
    flash: { value: 0 },
  };
  const m = new THREE.Mesh(
    new THREE.SphereGeometry(320, 32, 16),
    new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      uniforms,
      vertexShader: /* glsl */ `
        varying vec3 vDir;
        void main() {
          vDir = normalize(position);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }`,
      fragmentShader: /* glsl */ `
        uniform vec3 top;
        uniform vec3 mid;
        uniform vec3 low;
        uniform float storm;
        uniform float flash;
        varying vec3 vDir;
        void main() {
          float h = vDir.y;
          vec3 c = h > 0.0 ? mix(mid, top, pow(smoothstep(0.0, 0.7, h), 0.8)) : mix(mid, low, smoothstep(0.0, -0.4, h));
          vec3 s = h > 0.0 ? mix(vec3(0.58, 0.61, 0.66), vec3(0.33, 0.36, 0.42), smoothstep(0.0, 0.6, h)) : vec3(0.52, 0.54, 0.58);
          c = mix(c, s, storm);
          c = mix(c, vec3(0.93, 0.94, 1.0), flash * 0.8);
          gl_FragColor = vec4(c, 1.0);
        }`,
    }),
  );
  return { mesh: m, uniforms };
}

/** Rain: thin streaks falling all over the block, leaning with the wind. */
function rainPart(parent: THREE.Object3D) {
  const N = 1400;
  const geo = new THREE.BoxGeometry(0.012, 0.42, 0.012);
  const mat = new THREE.MeshBasicMaterial({
    color: "#dfe9f2",
    transparent: true,
    opacity: 0.55,
    depthWrite: false,
  });
  const drops = new THREE.InstancedMesh(geo, mat, N);
  drops.frustumCulled = false;
  drops.userData.noShadow = true;
  parent.add(drops);
  const r = rng(91);
  const seeds = Array.from({ length: N }, () => [
    X0 + r() * (X1 - X0),
    Z0 + r() * (Z1 - Z0 + 1.5),
    r(),
  ]);
  const m = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const e = new THREE.Euler();
  const p = new THREE.Vector3();
  const s = new THREE.Vector3(1, 1, 1);
  let run = 0;
  return (dt: number, still: number) => {
    const amount = weather.rain;
    drops.visible = amount > 0.02;
    if (!drops.visible) return;
    run += dt * (0.25 + 0.75 * still);
    drops.count = Math.floor(N * amount);
    const lean = 0.25 + 0.5 * weather.wind;
    e.set(0, 0, lean);
    q.setFromEuler(e);
    for (let i = 0; i < drops.count; i++) {
      const [x, z, k] = seeds[i];
      const h = 13 - ((((k + run * 0.7) % 1) + 1) % 1) * 15;
      const floor = groundY(Math.min(X1, Math.max(X0, x)), Math.min(Z1, z));
      if (h < floor || z > Z1) p.set(0, -50, 0);
      else p.set(x - h * Math.tan(lean) * 0.4, h, z);
      m.compose(p, q, s);
      drops.setMatrixAt(i, m);
    }
    drops.instanceMatrix.needsUpdate = true;
  };
}

export const land = {
  river: null as THREE.CatmullRomCurve3 | null,
};

/** Spots kept clear of trees: the stations, the slide's path, the river. */
const CLEAR: [number, number, number][] = [
  ...HOUSES.map(([x, z]): [number, number, number] => [x, z, 1.1]),
  [-0.35, -0.9, 1.2],
  [SCHOOL[0], SCHOOL[2], 2.6],
  [FIELD[0], FIELD[2], 2.6],
  [-1.6, 3.0, 1.2],
  [-5.3, 2.1, 1.6],
  [3.5, -2.4, 1.2],
];

export function landPart(): Part {
  const group = new THREE.Group();
  group.add(ground());

  // the cut face, with its picture of the underground
  const span = TOP - BOTTOM;
  const front = new THREE.Mesh(
    wall([X0, Z1], [X1, Z1], new THREE.Vector3(0, 0, 1), (x, y) => [
      (x - X0) / (X1 - X0),
      (y - BOTTOM) / span,
    ]),
    new THREE.MeshStandardMaterial({ map: sectionTexture(), roughness: 0.95 }),
  );
  group.add(front);
  picks.set(front, "cut");
  const sideMat = new THREE.MeshStandardMaterial({
    map: sideTexture(),
    roughness: 0.95,
  });
  const sideUv = (
    _x: number,
    y: number,
    _z: number,
    s: number,
  ): [number, number] => [s / 10, (y - BOTTOM) / span];
  group.add(
    new THREE.Mesh(
      wall([X0, Z1], [X0, Z0], new THREE.Vector3(-1, 0, 0), sideUv),
      sideMat,
    ),
    new THREE.Mesh(
      wall([X1, Z0], [X1, Z1], new THREE.Vector3(1, 0, 0), sideUv),
      sideMat,
    ),
    new THREE.Mesh(
      wall([X0, Z0], [X1, Z0], new THREE.Vector3(0, 0, -1), sideUv),
      sideMat,
    ),
  );

  const flow = river(group);
  land.river = flow.curve;

  // the forest on the hill, thick everywhere but the cleared farmland, and a few trees round the village
  const r = rng(61);
  let placed = 0;
  for (let i = 0; i < 1400 && placed < 120; i++) {
    const x = X0 + 0.5 + r() * (X1 - X0 - 1);
    const z = Z0 + 0.5 + r() * (Z1 - Z0 - 0.9);
    const h = hillAt(x, z);
    const y = groundY(x, z);
    if (x > shore(z) - 2.4 || riverDist(x, z) < 0.9) continue;
    if (cleared(x, z) > 0.05) continue;
    const onHill = h > 0.35;
    // the plain gets only a few
    if (!onHill && r() > 0.12) continue;
    if (y > 2.8 && x > 5) continue;
    if (CLEAR.some(([cx, cz, cr]) => Math.hypot(x - cx, z - cz) < cr)) continue;
    tree(group, x, z, onHill ? 0.7 + r() * 0.45 : 0.8 + r() * 0.5, r);
    placed++;
  }

  // the wooden stand the block rests on
  const wood = std("#5a3d2b", { roughness: 0.55 });
  const stand = mesh(
    new THREE.BoxGeometry(X1 - X0 + 2.4, 0.9, Z1 - Z0 + 2.4),
    wood,
    group,
    0,
    BOTTOM - 0.45,
    (Z0 + Z1) / 2,
  );
  stand.receiveShadow = true;
  mesh(
    new THREE.BoxGeometry(X1 - X0 + 1.6, 3.4, Z1 - Z0 + 1.6),
    std("#3f2b20", { roughness: 0.7 }),
    group,
    0,
    BOTTOM - 2.6,
    (Z0 + Z1) / 2,
  );

  const heavens = sky();
  group.add(heavens.mesh);

  // clouds: a few soft ones drifting high up, which sink, thicken and darken as a storm comes in
  const clouds: { s: THREE.Sprite; hi: THREE.Vector3; lo: THREE.Vector3 }[] =
    [];
  const white = C("#ffffff");
  const grey = C("#5d6470");
  for (let i = 0; i < 14; i++) {
    const s = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: puffTexture(70 + i),
        transparent: true,
        depthWrite: false,
        opacity: 0.85,
      }),
    );
    const k = i / 13;
    const hi = new THREE.Vector3(
      -34 + k * 68 + r() * 4,
      13 + r() * 4,
      -30 - r() * 14,
    );
    const lo = new THREE.Vector3(
      -15 + k * 30 + r() * 2,
      8.5 + r() * 2,
      -12 + r() * 8,
    );
    s.scale.set(9 + r() * 6, 4 + r() * 2, 1);
    s.userData.noShadow = true;
    s.userData.size = s.scale.clone();
    group.add(s);
    clouds.push({ s, hi, lo });
  }
  const rainNow = rainPart(group);
  let drift = 0;

  return {
    group,
    update: ({ dt, still }) => {
      flow.map.offset.x -= dt * (0.35 + 0.6 * weather.flood) * still;
      heavens.uniforms.storm.value = weather.dark;
      heavens.uniforms.flash.value = weather.flash;
      drift += dt * still * (0.3 + 1.2 * weather.wind);
      for (const [i, c] of clouds.entries()) {
        const k = weather.dark;
        const x =
          ((((c.hi.x + 40 + drift * (1 + i * 0.05)) % 80) + 80) % 80) - 40;
        c.s.position.set(
          x + (c.lo.x - x) * k,
          c.hi.y + (c.lo.y - c.hi.y) * k,
          c.hi.z + (c.lo.z - c.hi.z) * k,
        );
        const big = 1 + 0.6 * k;
        c.s.scale.set(c.s.userData.size.x * big, c.s.userData.size.y * big, 1);
        const mat = c.s.material as THREE.SpriteMaterial;
        mat.color.copy(white).lerp(grey, k);
        mat.color.lerp(white, weather.flash * 0.7);
        mat.opacity = 0.85 + 0.15 * k;
      }
      rainNow(dt, still);
    },
  };
}
