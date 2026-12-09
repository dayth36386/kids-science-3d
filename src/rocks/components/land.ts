// The block of land itself: the ground on top (grass, granite mountains, the volcano, the striped cliff, the lake
// bed), the cut face at the front with its picture of what lies underneath, the plain rock of the other sides, the
// lake and the river, a few trees, the wooden stand the block rests on, and the sky all round.
import * as THREE from "three";
import {
  BOTTOM,
  DELTA,
  DIG,
  groundY,
  MESA_H_TOP,
  mountainAt,
  QUARRY,
  ramp,
  RIVER,
  riverDist,
  TOP,
  VOLCANO,
  volcanoH,
  WATER,
  X0,
  X1,
  Z0,
  Z1,
  type V3,
} from "@/rocks/lib/room";
import { mesh, std, type Part } from "./parts";
import {
  grainTexture,
  puffTexture,
  riverTexture,
  sectionGlowTexture,
  sectionTexture,
  sideTexture,
} from "./textures";
import { picks, rng } from "./world";

const C = (h: string) => new THREE.Color(h);
const COL = {
  grass: C("#8ab85e"),
  grass2: C("#6c9a48"),
  granite: C("#b4a199"),
  graniteTop: C("#d9ccc4"),
  volcano: C("#5e524d"),
  crater: C("#7c3b2a"),
  basalt: C("#2f2c2d"),
  sand: C("#dcc590"),
  mud: C("#9d8a69"),
  bed: C("#8f8a7e"),
  quarry: C("#ebe7e0"),
  dig: C("#e3cd9c"),
  mesaTop: C("#a99059"),
};
/** The sandstone cliff's stripes, bottom to top. */
const STRATA = [
  "#b95a37",
  "#e0a35f",
  "#c8693f",
  "#efcf94",
  "#a14b33",
  "#d98a52",
  "#e8c084",
  "#b3573a",
].map(C);
/** Where the old lava has cooled into a black field. */
export const BASALT_FIELD: V3 = [-5.4, 0, 2.1];

const tmp = new THREE.Color();
function groundColor(x: number, z: number, y: number, out: THREE.Color) {
  out
    .copy(COL.grass)
    .lerp(
      COL.grass2,
      0.5 + 0.5 * Math.sin(x * 1.3 + z * 0.7) * Math.sin(z * 1.1 - x * 0.4),
    );
  // granite mountains, paler near their tops
  const m = mountainAt(x, z);
  out.lerp(
    tmp.copy(COL.granite).lerp(COL.graniteTop, ramp(2, 4, m)),
    ramp(0.55, 1.3, m),
  );
  // the volcano: grey-brown slopes, reddish round the crater, and the black field where the old lava cooled
  const v = volcanoH(x, z);
  if (v > 0.02 && v >= m) {
    out.lerp(COL.volcano, ramp(0.02, 0.5, v));
    const r = Math.hypot(x - VOLCANO[0], z - VOLCANO[2]);
    out.lerp(COL.crater, 1 - ramp(0.9, 2, r));
  }
  const b = Math.hypot(
    (x - BASALT_FIELD[0]) / 1.9,
    (z - BASALT_FIELD[2]) / 1.3,
  );
  out.lerp(COL.basalt, 1 - ramp(0.7, 1.05, b));
  // the cliff: stripes of sandstone, with a dry grassy top
  const mesa = ramp(7, 8.7, x) * ramp(-7.7, -8.9, z);
  if (mesa > 0.01) {
    const band = STRATA[Math.floor(Math.max(0, y) / 0.55) % STRATA.length];
    tmp
      .copy(band)
      .lerp(COL.mesaTop, ramp(MESA_H_TOP - 0.25, MESA_H_TOP - 0.05, y));
    out.lerp(tmp, ramp(0.02, 0.15, mesa));
  }
  // the lake's shore and bed
  out.lerp(COL.sand, ramp(-0.12, -0.4, y) * ramp(5, 7.5, x));
  out.lerp(COL.mud, ramp(-0.8, -1.6, y));
  // the sand fan where the river drops its load
  const d = Math.hypot(x - DELTA[0], (z - DELTA[2]) * 1.2);
  out.lerp(COL.sand, 1 - ramp(1.4, 2.4, d));
  // the river's pebbly bed
  out.lerp(COL.bed, 1 - ramp(0.45, 0.75, riverDist(x, z)));
  // the quarry and the dig
  const q = Math.hypot(x - QUARRY[0], (z - QUARRY[2]) * 1.3);
  out.lerp(COL.quarry, 1 - ramp(1.5, 1.9, q));
  const g = Math.hypot(x - DIG[0], (z - DIG[2]) * 1.3);
  out.lerp(COL.dig, 1 - ramp(1.5, 2, g));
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
 * A wall of the block, from the bottom up to the ground along the edge from `a` to `b`, facing `out`. `top` gives
 * the height of the wall's top edge at each point (the ground by default).
 */
function wall(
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
  const p0 = new THREE.Vector3(pos[0], pos[1], pos[2]);
  const e1 = new THREE.Vector3(pos[6], pos[7], pos[8]).sub(p0);
  const e2 = new THREE.Vector3(pos[3], pos[4], pos[5]).sub(p0);
  if (e1.cross(e2).dot(out) < 0)
    for (let i = 0; i < idx.length; i += 3)
      [idx[i + 1], idx[i + 2]] = [idx[i + 2], idx[i + 1]];
  geo.setIndex(idx);
  geo.computeVertexNormals();
  return geo;
}

/** A low tree: a trunk and a rounded crown. */
function tree(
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
const LEAF2 = std("#4c8037", { roughness: 0.85, flatShading: true });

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
    const w = 0.32 + 0.3 * t;
    const y = groundY(p.x, p.z) + 0.17;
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
  map.repeat.set(1, 1);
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

/** The sky all round: pale blue overhead, warm near the horizon. */
function sky() {
  return new THREE.Mesh(
    new THREE.SphereGeometry(320, 32, 16),
    new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      uniforms: {
        top: { value: C("#9fc6e6") },
        mid: { value: C("#f3e8da") },
        low: { value: C("#e6d8c8") },
      },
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
        varying vec3 vDir;
        void main() {
          float h = vDir.y;
          vec3 c = h > 0.0 ? mix(mid, top, pow(smoothstep(0.0, 0.7, h), 0.8)) : mix(mid, low, smoothstep(0.0, -0.4, h));
          gl_FragColor = vec4(c, 1.0);
        }`,
    }),
  );
}

export const land = {
  /** the cut face's glow, so the magma can pulse */
  face: null as THREE.MeshStandardMaterial | null,
  river: null as THREE.CatmullRomCurve3 | null,
};

export function landPart(): Part {
  const group = new THREE.Group();
  group.add(ground());

  // the cut face, with its picture of the underground
  const faceMat = new THREE.MeshStandardMaterial({
    map: sectionTexture(),
    emissiveMap: sectionGlowTexture(),
    emissive: C("#ffffff"),
    emissiveIntensity: 1.3,
    roughness: 0.95,
  });
  land.face = faceMat;
  const span = TOP - BOTTOM;
  const front = new THREE.Mesh(
    wall([X0, Z1], [X1, Z1], new THREE.Vector3(0, 0, 1), (x, y) => [
      (x - X0) / (X1 - X0),
      (y - BOTTOM) / span,
    ]),
    faceMat,
  );
  group.add(front);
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

  // the lake: its surface, and the water seen in the cut and on the right-hand side
  const waterMat = new THREE.MeshStandardMaterial({
    color: "#4b9cc4",
    transparent: true,
    opacity: 0.72,
    roughness: 0.1,
    metalness: 0.05,
  });
  const lake = mesh(
    new THREE.PlaneGeometry(9.4, 9.6),
    waterMat,
    group,
    11.3,
    WATER,
    -0.8,
  );
  lake.rotation.x = -Math.PI / 2;
  lake.userData.noShadow = true;
  const sideWater = new THREE.MeshStandardMaterial({
    color: "#3f8db8",
    transparent: true,
    opacity: 0.6,
    roughness: 0.2,
  });
  const below = (x: number, z: number) => Math.min(groundY(x, z), WATER);
  const waterTop = () => WATER;
  const noUv = (): [number, number] => [0, 0];
  for (const m of [
    new THREE.Mesh(
      wall(
        [6.6, Z1],
        [X1, Z1],
        new THREE.Vector3(0, 0, 1),
        noUv,
        waterTop,
        below,
        120,
      ),
      sideWater,
    ),
    new THREE.Mesh(
      wall(
        [X1, -5.6],
        [X1, Z1],
        new THREE.Vector3(1, 0, 0),
        noUv,
        waterTop,
        below,
        120,
      ),
      sideWater,
    ),
  ]) {
    m.userData.noShadow = true;
    group.add(m);
  }

  const flow = river(group);
  land.river = flow.curve;

  // a few trees on the plains and the lower slopes, kept clear of everything the lesson looks at
  const r = rng(61);
  const clear: [number, number, number][] = [
    [2.6, 2.4, 1.6],
    [5.6, 2.6, 1.8],
    [4.4, -3.2, 1.6],
    [QUARRY[0], QUARRY[2], 2.2],
    [DIG[0], DIG[2], 2.6],
    [-5, 1.6, 2.4],
  ];
  let placed = 0;
  for (let i = 0; i < 400 && placed < 46; i++) {
    const x = X0 + 0.8 + r() * (X1 - X0 - 1.6);
    const z = Z0 + 0.8 + r() * (Z1 - Z0 - 1.6);
    const y = groundY(x, z);
    if (y < 0 || y > 2.4 || riverDist(x, z) < 0.9) continue;
    if (volcanoH(x, z) > 0.3 || x > 6.6) continue;
    if (clear.some(([cx, cz, cr]) => Math.hypot(x - cx, z - cz) < cr)) continue;
    tree(group, x, z, 0.75 + r() * 0.6, r);
    placed++;
  }
  // and a few on top of the cliff
  for (let i = 0; i < 7; i++)
    tree(group, 9.5 + r() * 5.8, -9.6 - r() * 3.6, 0.6 + r() * 0.3, r);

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

  group.add(sky());

  // a few soft clouds drifting overhead
  const clouds: THREE.Sprite[] = [];
  for (let i = 0; i < 6; i++) {
    const s = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: puffTexture(70 + i),
        transparent: true,
        depthWrite: false,
        opacity: 0.85,
      }),
    );
    s.scale.set(9 + r() * 6, 4 + r() * 2, 1);
    s.position.set(-30 + i * 12 + r() * 4, 13 + r() * 4, -30 - r() * 14);
    s.userData.noShadow = true;
    group.add(s);
    clouds.push(s);
  }

  return {
    group,
    update: ({ t, dt, still }) => {
      flow.map.offset.x -= dt * 0.35 * still;
      // the magma glows a little brighter, then dimmer, like something alive
      faceMat.emissiveIntensity = 1.25 + 0.2 * Math.sin(t * 1.4) * still;
      for (const [i, c] of clouds.entries())
        c.position.x =
          ((((c.position.x + 40 + dt * 0.3 * still * (1 + i * 0.1)) % 80) +
            80) %
            80) -
          40;
    },
  };
}
