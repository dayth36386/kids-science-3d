// The temple fair round the stalls, built once: a late-afternoon sky, the grounds and the earth walk, striped tents
// over the stalls, strings of lights, the Ferris wheel and the temple's golden chedi behind, and rain trees.
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { COMPASS, FILINGS, FRIDGE, POLES, POOL, TRAY } from "@/magnet/lib/fair";
import { box, mesh, rod, std, type Part } from "./parts";
import { earthTexture, grassTexture, stripeTexture } from "./textures";
import { rng } from "./world";

/** The sky: warm and pale at the horizon, a clear blue overhead. */
const SKY_VERT = /* glsl */ `
varying vec3 vDir;
void main() {
  vDir = normalize(position);
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`;
const SKY_FRAG = /* glsl */ `
uniform vec3 low;
uniform vec3 high;
varying vec3 vDir;
void main() {
  float h = clamp(vDir.y * 2.2, 0.0, 1.0);
  gl_FragColor = vec4(mix(low, high, pow(h, 0.7)), 1.0);
}`;
export const HORIZON = "#f7d9c4";

function sky(parent: THREE.Object3D) {
  const m = mesh(
    new THREE.SphereGeometry(170, 32, 16),
    new THREE.ShaderMaterial({
      vertexShader: SKY_VERT,
      fragmentShader: SKY_FRAG,
      uniforms: {
        low: { value: new THREE.Color(HORIZON) },
        high: { value: new THREE.Color("#8fb8e6") },
      },
      side: THREE.BackSide,
      depthWrite: false,
      fog: false,
    }),
    parent,
  );
  m.renderOrder = -1;
  m.userData.noShadow = true;
}

/** A rain tree: a short trunk and a wide, flat crown like an umbrella, the shade tree of Thai temple grounds. */
function rainTree(
  parent: THREE.Object3D,
  x: number,
  z: number,
  s: number,
  seed: number,
) {
  const r = rng(seed);
  const trunk = std("#6b4a32", { roughness: 0.9 });
  const leaf = std(r() > 0.5 ? "#4f8f3a" : "#5a9c42", {
    roughness: 0.85,
    flatShading: true,
  });
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  g.scale.setScalar(s);
  parent.add(g);
  mesh(new THREE.CylinderGeometry(0.16, 0.24, 2.2, 8), trunk, g, 0, 1.1, 0);
  for (const sx of [-1, 1])
    rod([0, 1.8, 0], [sx * 0.9, 2.7, 0.2], 0.09, trunk, g, 6);
  const puffs: THREE.BufferGeometry[] = [];
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2 + r();
    const d = i === 0 ? 0 : 1.2 + r() * 0.5;
    const b = new THREE.IcosahedronGeometry(1.1 + r() * 0.4, 1);
    b.scale(1, 0.55, 1);
    b.translate(Math.cos(a) * d, 3.1 + r() * 0.3, Math.sin(a) * d);
    puffs.push(b);
  }
  mesh(mergeGeometries(puffs), leaf, g);
}

/** A stall's tent: four poles and a striped pyramid roof with a scalloped edge hanging round it. */
function tent(
  parent: THREE.Object3D,
  x: number,
  z: number,
  w: number,
  d: number,
  stripe: [string, string],
  poles: THREE.Material,
) {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  parent.add(g);
  const EAVE = 2.45;
  for (const sx of [-1, 1])
    for (const sz of [-1, 1])
      mesh(
        new THREE.CylinderGeometry(0.035, 0.04, EAVE, 8),
        poles,
        g,
        (sx * w) / 2,
        EAVE / 2,
        (sz * d) / 2,
      );
  const roofMat = std("#ffffff", {
    map: stripeTexture(stripe[0], stripe[1], 16),
    roughness: 0.8,
    side: THREE.DoubleSide,
  });
  const roof = mesh(
    new THREE.ConeGeometry(Math.SQRT1_2, 1, 4, 1, true),
    roofMat,
    g,
    0,
    EAVE + 0.38,
    0,
  );
  roof.rotation.y = Math.PI / 4;
  roof.scale.set(w, 0.76, d);
  // the hanging edge, in the roof's second colour
  const edge = std(stripe[1], { roughness: 0.8, side: THREE.DoubleSide });
  const SC = 0.16;
  const scallop = (len: number) => {
    const s = new THREE.Shape();
    const n = Math.max(2, Math.round(len / 0.22));
    s.moveTo(-len / 2, 0);
    for (let i = 0; i < n; i++) {
      const x0 = -len / 2 + (i * len) / n;
      s.quadraticCurveTo(x0 + len / n / 2, -SC * 1.5, x0 + len / n, 0);
    }
    s.lineTo(len / 2, 0.08);
    s.lineTo(-len / 2, 0.08);
    s.closePath();
    return new THREE.ShapeGeometry(s);
  };
  for (const sz of [-1, 1]) {
    const f = mesh(scallop(w), edge, g, 0, EAVE, (sz * d) / 2);
    f.userData.noShadow = true;
  }
  for (const sx of [-1, 1]) {
    const f = mesh(scallop(d), edge, g, (sx * w) / 2, EAVE, 0);
    f.rotation.y = Math.PI / 2;
    f.userData.noShadow = true;
  }
  return { x, z, w, d, eave: EAVE };
}

/** A stall's table: a top under a checked cloth, on four legs. */
export function table(
  parent: THREE.Object3D,
  x: number,
  z: number,
  w: number,
  d: number,
  h: number,
  cloth: THREE.Material,
) {
  const legs = std("#7a5634", { roughness: 0.8 });
  mesh(box(w, 0.05, d, 0.01), cloth, parent, x, h - 0.025, z);
  // the cloth hangs down a little at the front and the sides
  mesh(box(w + 0.02, 0.16, 0.012, 0.004), cloth, parent, x, h - 0.1, z + d / 2);
  for (const sx of [-1, 1])
    for (const sz of [-1, 1])
      mesh(
        box(0.045, h - 0.05, 0.045, 0.01),
        legs,
        parent,
        x + sx * (w / 2 - 0.06),
        (h - 0.05) / 2,
        z + sz * (d / 2 - 0.06),
      );
}

/** Strings of warm bulbs that sag between two points. */
function lights(
  points: [THREE.Vector3, THREE.Vector3][],
  parent: THREE.Object3D,
) {
  const wire = std("#3a3230", { roughness: 0.7 });
  const spots: THREE.Vector3[] = [];
  for (const [a, b] of points) {
    const n = Math.max(4, Math.round(a.distanceTo(b) / 0.35));
    const sag = 0.08 + a.distanceTo(b) * 0.04;
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n;
      const p = a.clone().lerp(b, u);
      p.y -= Math.sin(u * Math.PI) * sag;
      pts.push(p);
      if (i > 0 && i < n) spots.push(p.clone().setY(p.y - 0.035));
    }
    const t = mesh(
      new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), n * 3, 0.006, 4),
      wire,
      parent,
    );
    t.userData.noShadow = true;
  }
  const colors = ["#ffd27a", "#ff8f6b", "#fff1b8", "#9fe0ff", "#ffb3d9"];
  const bulbs = new THREE.InstancedMesh(
    new THREE.SphereGeometry(0.03, 8, 6),
    new THREE.MeshBasicMaterial({ color: "#ffffff", toneMapped: false }),
    spots.length,
  );
  const m = new THREE.Matrix4();
  const c = new THREE.Color();
  spots.forEach((p, i) => {
    m.makeTranslation(p.x, p.y, p.z);
    bulbs.setMatrixAt(i, m);
    // bright enough to glow under the bloom
    bulbs.setColorAt(i, c.set(colors[i % colors.length]).multiplyScalar(2.2));
  });
  bulbs.userData.noShadow = true;
  parent.add(bulbs);
}

/** The Ferris wheel: a turning rim on spokes, coloured cars that stay upright, and lights round the rim. */
function ferrisWheel(parent: THREE.Object3D, x: number, z: number) {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  parent.add(g);
  const R = 6.5;
  const HUB = R + 1.2;
  const frame = std("#f3f1ec", { roughness: 0.5, metalness: 0.3 });
  for (const sx of [-1, 1])
    for (const sz of [-0.8, 0.8])
      rod([sx * 3.4, 0, sz], [0, HUB, sz * 0.6], 0.12, frame, g, 8);
  const wheel = new THREE.Group();
  wheel.position.y = HUB;
  g.add(wheel);
  const rimMat = std("#e8504a", { roughness: 0.5, metalness: 0.2 });
  for (const sz of [-0.55, 0.55]) {
    mesh(new THREE.TorusGeometry(R, 0.07, 8, 72), rimMat, wheel, 0, 0, sz);
    mesh(
      new THREE.TorusGeometry(R * 0.55, 0.05, 8, 48),
      rimMat,
      wheel,
      0,
      0,
      sz,
    );
  }
  const N = 16;
  const cars: THREE.Group[] = [];
  const carCols = ["#f2b134", "#3fa7d6", "#e8504a", "#59b36b", "#a46ad6"];
  const bulbGeo = new THREE.SphereGeometry(0.09, 8, 6);
  const bulb = new THREE.MeshBasicMaterial({
    color: new THREE.Color("#ffe1a0").multiplyScalar(2.4),
    toneMapped: false,
  });
  for (let i = 0; i < N; i++) {
    const a = (i / N) * Math.PI * 2;
    const ca = Math.cos(a);
    const sa = Math.sin(a);
    for (const sz of [-0.55, 0.55])
      rod([0, 0, sz], [ca * R, sa * R, sz], 0.03, frame, wheel, 5);
    const lamp = mesh(
      bulbGeo,
      bulb,
      wheel,
      ca * (R + 0.12),
      sa * (R + 0.12),
      0.6,
    );
    lamp.userData.noShadow = true;
    const hang = new THREE.Group();
    hang.position.set(ca * R, sa * R, 0);
    wheel.add(hang);
    const car = new THREE.Group();
    hang.add(car);
    mesh(
      box(0.9, 0.7, 0.85, 0.12),
      std(carCols[i % carCols.length], { roughness: 0.5 }),
      car,
      0,
      -0.75,
      0,
    );
    mesh(
      new THREE.ConeGeometry(0.6, 0.35, 4),
      std("#f3f1ec"),
      car,
      0,
      -0.2,
      0,
    ).rotation.y = Math.PI / 4;
    cars.push(hang);
  }
  return { wheel, cars };
}

/** The temple's chedi: a white stepped base, a golden bell and a tall golden spire. */
function chedi(parent: THREE.Object3D, x: number, z: number, s: number) {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  g.scale.setScalar(s);
  parent.add(g);
  const white = std("#f4efe6", { roughness: 0.8 });
  const gold = std("#e0b04a", { roughness: 0.35, metalness: 0.6 });
  for (let i = 0; i < 3; i++)
    mesh(
      box(6 - i * 1.4, 0.8, 6 - i * 1.4, 0.05),
      white,
      g,
      0,
      0.4 + i * 0.8,
      0,
    );
  const prof: THREE.Vector2[] = [];
  const bell = (y: number) =>
    2.1 * Math.pow(Math.sin(Math.min(1, y / 3.2) * Math.PI * 0.62 + 0.42), 1.6);
  for (let i = 0; i <= 20; i++) {
    const y = (i / 20) * 3.2;
    prof.push(new THREE.Vector2(Math.max(0.05, bell(y)), y));
  }
  mesh(new THREE.LatheGeometry(prof, 32), gold, g, 0, 2.4, 0);
  mesh(new THREE.CylinderGeometry(0.75, 0.85, 0.6, 24), gold, g, 0, 5.9, 0);
  const spire: THREE.Vector2[] = [];
  for (let i = 0; i <= 24; i++) {
    const u = i / 24;
    const ring = 0.08 * Math.max(0, Math.sin(u * Math.PI * 9));
    spire.push(
      new THREE.Vector2(
        Math.max(0.02, 0.6 * (1 - u) ** 1.4 + ring * (1 - u)),
        u * 6,
      ),
    );
  }
  mesh(new THREE.LatheGeometry(spire, 24), gold, g, 0, 6.2, 0);
}

/** Little triangle flags on a line, in bright colours. */
function bunting(
  parent: THREE.Object3D,
  a: THREE.Vector3,
  b: THREE.Vector3,
  seed: number,
) {
  const r = rng(seed);
  const n = Math.round(a.distanceTo(b) / 0.32);
  const geo = new THREE.BufferGeometry().setFromPoints([
    new THREE.Vector3(-0.1, 0, 0),
    new THREE.Vector3(0.1, 0, 0),
    new THREE.Vector3(0, -0.22, 0),
  ]);
  geo.computeVertexNormals();
  const cols = [
    "#e8504a",
    "#f2b134",
    "#3fa7d6",
    "#59b36b",
    "#ffffff",
    "#a46ad6",
  ];
  for (let i = 1; i < n; i++) {
    const u = i / n;
    const p = a.clone().lerp(b, u);
    p.y -= Math.sin(u * Math.PI) * 0.25;
    const f = mesh(
      geo,
      std(cols[Math.floor(r() * cols.length)], {
        side: THREE.DoubleSide,
        roughness: 0.8,
      }),
      parent,
      p.x,
      p.y,
      p.z,
    );
    f.rotation.y = Math.atan2(b.z - a.z, b.x - a.x) * -1;
    f.userData.noShadow = true;
  }
}

export function fairPart(): Part {
  const group = new THREE.Group();
  sky(group);
  const grass = mesh(
    new THREE.PlaneGeometry(200, 200),
    std("#ffffff", { map: grassTexture([50, 50]), roughness: 0.95 }),
    group,
  );
  grass.rotation.x = -Math.PI / 2;
  // the earth walk along the front of the stalls
  const walk = mesh(
    new THREE.PlaneGeometry(60, 4.2),
    std("#ffffff", { map: earthTexture([15, 1]), roughness: 0.95 }),
    group,
    9,
    0.004,
    0.9,
  );
  walk.rotation.x = -Math.PI / 2;

  // the stalls' tents
  const poleMat = std("#f4f1ea", { roughness: 0.6 });
  const tents = [
    tent(group, POOL[0], -0.2, 2.9, 2.9, ["#e8504a", "#ffffff"], poleMat),
    tent(group, TRAY[0], -0.15, 2.3, 1.9, ["#3fa7d6", "#ffffff"], poleMat),
    tent(group, POLES[0], -0.15, 2.3, 1.9, ["#f2b134", "#ffffff"], poleMat),
    tent(
      group,
      FILINGS[0] + 0.35,
      -0.15,
      2.3,
      1.9,
      ["#59b36b", "#ffffff"],
      poleMat,
    ),
    tent(
      group,
      (COMPASS[0] + 12.9) / 2 + 0.25,
      -0.3,
      2.9,
      2.3,
      ["#a46ad6", "#ffffff"],
      poleMat,
    ),
    tent(group, FRIDGE[0], -0.2, 2.3, 1.9, ["#e8504a", "#f2b134"], poleMat),
  ];
  // strings of lights from tent to tent along the front and the back
  const pairs: [THREE.Vector3, THREE.Vector3][] = [];
  for (let i = 0; i < tents.length - 1; i++) {
    const a = tents[i];
    const b = tents[i + 1];
    for (const sz of [-1, 1])
      pairs.push([
        new THREE.Vector3(a.x + a.w / 2, a.eave + 0.05, a.z + (sz * a.d) / 2),
        new THREE.Vector3(b.x - b.w / 2, b.eave + 0.05, b.z + (sz * b.d) / 2),
      ]);
  }
  // and round the front of each tent
  for (const t of tents)
    pairs.push([
      new THREE.Vector3(t.x - t.w / 2, t.eave + 0.02, t.z + t.d / 2 + 0.01),
      new THREE.Vector3(t.x + t.w / 2, t.eave + 0.02, t.z + t.d / 2 + 0.01),
    ]);
  lights(pairs, group);
  // bunting high over the walk on tall poles
  const tall = std("#b98a55", { roughness: 0.8 });
  for (const x of [-2.2, 8.0, 17.3])
    mesh(
      new THREE.CylinderGeometry(0.05, 0.06, 4.2, 8),
      tall,
      group,
      x,
      2.1,
      -2.2,
    );
  bunting(
    group,
    new THREE.Vector3(-2.2, 4.1, -2.2),
    new THREE.Vector3(8, 4.1, -2.2),
    3,
  );
  bunting(
    group,
    new THREE.Vector3(8, 4.1, -2.2),
    new THREE.Vector3(17.3, 4.1, -2.2),
    5,
  );

  const { wheel, cars } = ferrisWheel(group, 6, -19);
  chedi(group, -10, -30, 1.4);
  chedi(group, 30, -34, 1.0);

  const trees: [number, number, number][] = [
    [-7, -7, 0.95],
    [-4, -13, 0.9],
    [2, -9, 0.85],
    [14, -10, 0.95],
    [22, -8, 0.9],
    [26, -15, 0.95],
    [-14, -15, 0.9],
    [34, -9, 0.85],
  ];
  trees.forEach(([x, z, s], i) => rainTree(group, x, z, s, i + 1));

  return {
    group,
    update: ({ t, still }) => {
      // the wheel turns slowly, its cars hanging upright
      const a = t * 0.06 * still;
      wheel.rotation.z = a;
      for (const c of cars) c.rotation.z = -a;
    },
  };
}
