// The kitchen, built once when the stage starts: the counter and wall, one station per part of the lesson, and Pinch.
// Every station gets an update that reads the shared state in world.ts each frame and moves its own pieces.
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import {
  OUTCOME,
  type ItemId,
  type MethodId,
  type Verdict,
} from "@/matter/lib/content";
import {
  BAND,
  CANDLE,
  CHOC_PAN,
  COUNTER,
  CUP,
  DISH,
  EGG_PAN,
  FUNNEL,
  GLASS_H,
  GLASS_R,
  HOB,
  JAR,
  MAGNET,
  MOULD,
  OIL_GLASS,
  PAN_R,
  POT,
  POT_H,
  POT_R,
  SALT_GLASS,
  SAND_GLASS,
  SETTLE,
  SIEVE,
  SPATULA,
  SUGAR_GLASS,
  WALL_Z,
  WATER_H,
  type V3,
} from "@/matter/lib/kitchen";
import { KEYS, LABEL_IDS, type LabelId } from "@/matter/lib/keys";
import { timeline } from "@/matter/lib/timeline";
import {
  doorTexture,
  meshTexture,
  puffTexture,
  skyTexture,
  tileTexture,
  woodTexture,
} from "./textures";
import {
  CANON,
  clamp01,
  lerp,
  live,
  picks,
  pinch,
  range,
  rng,
  since,
  smooth,
  wobble,
} from "./world";

export type Frame = {
  t: number;
  dt: number;
  /** 0 when the reader prefers less motion: loops hold still */
  still: number;
};
type Part = { group: THREE.Group; update?: (f: Frame) => void };

/* ------------------------------------------------------------------ helpers */
const UP = new THREE.Vector3(0, 1, 0);
const v3 = (p: readonly number[]) => new THREE.Vector3(p[0], p[1], p[2]);

/** Where each label points, kept up to date by the parts that move. */
const anchor = Object.fromEntries(
  LABEL_IDS.map((id) => [id, new THREE.Vector3()]),
) as Record<LabelId, THREE.Vector3>;
const at = (id: LabelId, base: V3, off: V3) =>
  anchor[id].set(base[0] + off[0], base[1] + off[1], base[2] + off[2]);

function std(
  color: THREE.ColorRepresentation,
  o: THREE.MeshStandardMaterialParameters = {},
) {
  return new THREE.MeshStandardMaterial({ color, roughness: 0.6, ...o });
}

/** See-through glass or water: faint face-on, stronger at the edges, the way real glass looks. */
function glassy(
  color: THREE.ColorRepresentation,
  opacity: number,
  edge: number,
) {
  const m = new THREE.MeshStandardMaterial({
    color,
    roughness: 0.06,
    metalness: 0,
    transparent: true,
    opacity,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  m.onBeforeCompile = (s) => {
    s.fragmentShader = s.fragmentShader.replace(
      "#include <opaque_fragment>",
      `float fres = pow(1.0 - abs(dot(normalize(normal), normalize(vViewPosition))), 3.0);
       diffuseColor.a = clamp(diffuseColor.a + fres * ${edge.toFixed(3)}, 0.0, 1.0);
       #include <opaque_fragment>`,
    );
  };
  m.customProgramCacheKey = () => `glassy-${edge}`;
  return m;
}

function mesh(
  geo: THREE.BufferGeometry,
  mat: THREE.Material,
  parent: THREE.Object3D,
  x = 0,
  y = 0,
  z = 0,
) {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  parent.add(m);
  return m;
}

function lathe(points: [number, number][], seg = 40) {
  return new THREE.LatheGeometry(
    points.map(([r, y]) => new THREE.Vector2(r, y)),
    seg,
  );
}

/** A cup's wall: out along the bottom, up the outside, over the rim and back down the inside. */
const vessel = (
  rBottom: number,
  rTop: number,
  h: number,
  wall: number,
  base: number,
): [number, number][] => [
  [0, 0],
  [rBottom, 0],
  [rTop, h],
  [rTop - wall, h],
  [rBottom - wall, base],
  [0, base],
];

/** A rod from one point to another. */
function rod(
  from: V3,
  to: V3,
  r0: number,
  r1: number,
  mat: THREE.Material,
  parent: THREE.Object3D,
) {
  const a = v3(from);
  const b = v3(to);
  const m = mesh(
    new THREE.CylinderGeometry(r1, r0, a.distanceTo(b), 12),
    mat,
    parent,
  );
  m.position.copy(a).add(b).multiplyScalar(0.5);
  m.quaternion.setFromUnitVectors(UP, b.sub(a).normalize());
  return m;
}

/** A unit cylinder standing on y = 0, for water and layers that are scaled every frame. */
const column = (top = 1, bottom = 1, seg = 36) =>
  new THREE.CylinderGeometry(top, bottom, 1, seg).translate(0, 0.5, 0);

/** Gives a geometry one flat colour, so many can be merged into one mesh. */
function paint(geo: THREE.BufferGeometry, color: THREE.ColorRepresentation) {
  const g = geo.index ? geo.toNonIndexed() : geo;
  const c = new THREE.Color(color);
  const n = g.attributes.position.count;
  const arr = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) arr.set([c.r, c.g, c.b], i * 3);
  g.setAttribute("color", new THREE.BufferAttribute(arr, 3));
  if (!g.attributes.uv)
    g.setAttribute("uv", new THREE.BufferAttribute(new Float32Array(n * 2), 2));
  return g;
}

const CLEAR = new THREE.Color("#79c6ec");
/** How water looks with each thing stirred into it. */
const TINT: Record<ItemId, { color: THREE.Color; opacity: number }> = {
  salt: { color: CLEAR, opacity: 0.34 },
  sand: { color: new THREE.Color("#a07b4b"), opacity: 0.86 },
  iron: { color: new THREE.Color("#6a7077"), opacity: 0.72 },
  beans: { color: CLEAR, opacity: 0.34 },
};
const tmpColor = new THREE.Color();
/** Water with `item` in it, `clear` of the way to clean. */
function tint(mat: THREE.MeshStandardMaterial, item: ItemId, clear: number) {
  const t = TINT[item];
  mat.color.copy(tmpColor.copy(t.color).lerp(CLEAR, clear));
  mat.opacity = lerp(t.opacity, TINT.salt.opacity, clear);
}

/* ------------------------------------------------------------------ the things being separated */
const ITEM_COLOR: Record<ItemId, string> = {
  salt: "#ffffff",
  sand: "#d3a96a",
  iron: "#4c535b",
  beans: "#6fae43",
};

/** Bits of one kind of stuff (salt crystals, grains of sand, iron filings, beans), one set per item, one shown. */
class Bits {
  meshes: Partial<Record<ItemId, THREE.InstancedMesh>> = {};
  /** six random numbers per bit, fixed for good */
  u: Float32Array;
  cur: THREE.InstancedMesh;
  private m = new THREE.Matrix4();
  private q = new THREE.Quaternion();
  private e = new THREE.Euler();
  private p = new THREE.Vector3();
  private s = new THREE.Vector3();

  constructor(
    readonly n: number,
    seed: number,
    shapes: Partial<Record<ItemId, THREE.BufferGeometry>>,
    mats: Partial<Record<ItemId, THREE.Material>>,
    parent: THREE.Object3D,
  ) {
    const r = rng(seed);
    this.u = Float32Array.from({ length: n * 6 }, r);
    for (const id of Object.keys(shapes) as ItemId[]) {
      const im = new THREE.InstancedMesh(shapes[id], mats[id], n);
      im.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      im.frustumCulled = false;
      im.visible = false;
      parent.add(im);
      this.meshes[id] = im;
    }
    this.cur = Object.values(this.meshes)[0]!;
  }

  show(item: ItemId | null) {
    for (const id of Object.keys(this.meshes) as ItemId[])
      this.meshes[id]!.visible = id === item;
    if (item) this.cur = this.meshes[item]!;
  }

  r(i: number, k: number) {
    return this.u[i * 6 + k];
  }

  put(i: number, x: number, y: number, z: number, size: number, spin = 0) {
    this.e.set(
      this.r(i, 3) * 6.3 + spin,
      this.r(i, 4) * 6.3,
      this.r(i, 5) * 6.3 + spin * 0.5,
    );
    this.q.setFromEuler(this.e);
    this.m.compose(this.p.set(x, y, z), this.q, this.s.setScalar(size));
    this.cur.setMatrixAt(i, this.m);
  }

  done() {
    this.cur.instanceMatrix.needsUpdate = true;
  }
}

function bitParts() {
  const shapes: Record<ItemId, THREE.BufferGeometry> = {
    salt: new THREE.BoxGeometry(1, 1, 1),
    sand: new THREE.IcosahedronGeometry(0.6, 0),
    iron: new THREE.BoxGeometry(0.22, 0.22, 1.6),
    beans: new THREE.SphereGeometry(0.6, 10, 8).scale(1.3, 0.85, 0.85),
  };
  const mats: Record<ItemId, THREE.Material> = {
    salt: std(ITEM_COLOR.salt, {
      roughness: 0.15,
      emissive: "#dff3ff",
      emissiveIntensity: 0.25,
    }),
    sand: std(ITEM_COLOR.sand, { roughness: 0.9, flatShading: true }),
    iron: std(ITEM_COLOR.iron, { roughness: 0.35, metalness: 0.7 }),
    beans: std(ITEM_COLOR.beans, { roughness: 0.4 }),
  };
  return { shapes, mats };
}
/** How big one bit of each item is drawn. */
const BIT: Record<ItemId, number> = {
  salt: 0.04,
  sand: 0.045,
  iron: 0.045,
  beans: 0.07,
};

/** What a separating station is showing: the story's own example, or the playground's experiment. */
function stationState(m: MethodId): {
  item: ItemId;
  verdict: Verdict;
  p: number;
  play: boolean;
} {
  const r = live.run;
  if (live.key.user > 0.5 && r.n > 0 && r.method === m) {
    const verdict = OUTCOME[r.item][m].verdict;
    const dur = verdict === "slow" ? 10 : 4.5;
    const p = timeline.reducedMotion
      ? 1
      : clamp01((live.now - r.at - 0.5) / dur);
    return { item: r.item, verdict, p, play: true };
  }
  return { item: CANON[m], verdict: "yes", p: live.proc[m], play: false };
}

/* ------------------------------------------------------------------ the room */
function room(): Part {
  const g = new THREE.Group();
  const X0 = COUNTER.x0 - 1.0;
  const X1 = COUNTER.x1 + 1.0;
  const W = X1 - X0;
  const cx = (X0 + X1) / 2;
  const depth = COUNTER.z1 - WALL_Z;

  // the worktop, and its front edge
  mesh(
    new THREE.BoxGeometry(W, 0.16, depth),
    std("#ffffff", { map: woodTexture([W / 5, 1]), roughness: 0.62 }),
    g,
    cx,
    -0.08,
    WALL_Z + depth / 2,
  );
  // cupboards under it
  mesh(
    new THREE.PlaneGeometry(W, 8),
    std("#ffffff", { map: doorTexture([W / 2.2, 2]), roughness: 0.55 }),
    g,
    cx,
    -4.16,
    COUNTER.z1 - 0.14,
  );
  // the wall, tiles behind the counter, and a shelf above
  mesh(
    new THREE.PlaneGeometry(W + 30, 30),
    std("#ffd37f", { roughness: 0.95 }),
    g,
    cx,
    6,
    WALL_Z - 0.02,
  );
  mesh(
    new THREE.PlaneGeometry(W, 3.6),
    std("#ffffff", { map: tileTexture([W / 3, 3.6 / 3]), roughness: 0.3 }),
    g,
    cx,
    1.8,
    WALL_Z,
  );
  const wood = std("#d9a66d", { roughness: 0.7 });
  mesh(
    new THREE.BoxGeometry(W - 1, 0.14, 0.75),
    wood,
    g,
    cx,
    4.3,
    WALL_Z + 0.375,
  );
  for (const x of [X0 + 2, cx, X1 - 2])
    mesh(new THREE.BoxGeometry(0.12, 0.5, 0.5), wood, g, x, 4.0, WALL_Z + 0.25);
  g.add(shelfThings(X0 + 1.2, X1 - 1.2, 4.37, WALL_Z + 0.38));

  // a window over the separating tools, with the morning outside
  const wx = 9.7;
  const wy = 2.0;
  const ww = 3.6;
  const wh = 2.4;
  mesh(
    new THREE.PlaneGeometry(ww, wh),
    new THREE.MeshBasicMaterial({ map: skyTexture() }),
    g,
    wx,
    wy,
    WALL_Z + 0.012,
  );
  const frame = std("#fffdf7", { roughness: 0.4 });
  const bar = (w: number, h: number, x: number, y: number) =>
    mesh(new THREE.BoxGeometry(w, h, 0.12), frame, g, x, y, WALL_Z + 0.06);
  bar(ww + 0.24, 0.14, wx, wy + wh / 2 + 0.05);
  bar(ww + 0.24, 0.1, wx, wy - wh / 2 - 0.03);
  bar(0.12, wh + 0.1, wx - ww / 2 - 0.06, wy);
  bar(0.12, wh + 0.1, wx + ww / 2 + 0.06, wy);
  bar(0.07, wh, wx, wy);
  bar(ww, 0.07, wx, wy + 0.25);

  // a fridge at the left end and a tall cupboard at the right
  const fridge = std("#bfe6da", { roughness: 0.35 });
  const tall = new RoundedBoxGeometry(2.4, 16, depth + 0.4, 3, 0.12);
  mesh(tall, fridge, g, X0 - 1.25, -1, WALL_Z + depth / 2 + 0.2);
  mesh(
    new THREE.BoxGeometry(0.12, 2.2, 0.12),
    std("#f2f4f5", { metalness: 0.6, roughness: 0.3 }),
    g,
    X0 - 0.3,
    2.2,
    COUNTER.z1 + 0.28,
  );
  mesh(
    tall,
    std("#4b9e93", { roughness: 0.5 }),
    g,
    X1 + 1.25,
    -1,
    WALL_Z + depth / 2 + 0.2,
  );
  return { group: g };
}

/** Jars of rice, beans and chilli, bottles and pots of herbs along the shelf, merged into one mesh. */
function shelfThings(x0: number, x1: number, y: number, z: number) {
  const r = rng(11);
  const geos: THREE.BufferGeometry[] = [];
  const FILL = [
    "#f4eee0",
    "#6fae43",
    "#d9481c",
    "#e8a316",
    "#7a4a2a",
    "#f2d48b",
  ];
  const LID = ["#0f7c76", "#e2482c", "#c77700", "#fffdf7", "#3a2418"];
  for (let x = x0; x < x1; x += 0.95 + r() * 0.5) {
    const kind = r();
    const dz = (r() - 0.5) * 0.15;
    if (kind < 0.55) {
      const rad = 0.24 + r() * 0.1;
      const h = 0.6 + r() * 0.4;
      geos.push(
        paint(
          new THREE.CylinderGeometry(rad, rad, h, 20).translate(
            x,
            y + h / 2,
            z + dz,
          ),
          "#f8f4ec",
        ),
        paint(
          new THREE.CylinderGeometry(
            rad - 0.02,
            rad - 0.02,
            h * 0.75,
            20,
          ).translate(x, y + h * 0.4, z + dz),
          FILL[Math.floor(r() * FILL.length)],
        ),
        paint(
          new THREE.CylinderGeometry(rad + 0.02, rad + 0.02, 0.1, 20).translate(
            x,
            y + h + 0.05,
            z + dz,
          ),
          LID[Math.floor(r() * LID.length)],
        ),
      );
    } else if (kind < 0.8) {
      const h = 0.7 + r() * 0.3;
      const col = ["#2f8f3e", "#c77700", "#8fd0f2"][Math.floor(r() * 3)];
      geos.push(
        paint(
          new THREE.CylinderGeometry(0.17, 0.19, h, 16).translate(
            x,
            y + h / 2,
            z + dz,
          ),
          col,
        ),
        paint(
          new THREE.CylinderGeometry(0.06, 0.1, 0.32, 12).translate(
            x,
            y + h + 0.16,
            z + dz,
          ),
          col,
        ),
        paint(
          new THREE.CylinderGeometry(0.065, 0.065, 0.08, 12).translate(
            x,
            y + h + 0.36,
            z + dz,
          ),
          "#3a2418",
        ),
      );
    } else {
      geos.push(
        paint(
          new THREE.CylinderGeometry(0.3, 0.22, 0.42, 16).translate(
            x,
            y + 0.21,
            z + dz,
          ),
          "#d9774a",
        ),
      );
      for (let k = 0; k < 4; k++)
        geos.push(
          paint(
            new THREE.IcosahedronGeometry(0.2 + r() * 0.08, 0).translate(
              x + (r() - 0.5) * 0.35,
              y + 0.55 + r() * 0.25,
              z + dz + (r() - 0.5) * 0.25,
            ),
            k % 2 ? "#3f9a4c" : "#5cb85c",
          ),
        );
    }
  }
  const merged = mergeGeometries(geos)!;
  geos.forEach((g) => g.dispose());
  return new THREE.Mesh(
    merged,
    new THREE.MeshStandardMaterial({
      vertexColors: true,
      roughness: 0.6,
      flatShading: false,
    }),
  );
}

/* ------------------------------------------------------------------ what things are made of */
function potStation(puff: THREE.Texture): Part {
  const g = new THREE.Group();
  g.position.set(...POT);
  mesh(
    new THREE.CylinderGeometry(POT_R + 0.14, POT_R + 0.14, 0.05, 40),
    std("#c8986a", { roughness: 0.9 }),
    g,
    0,
    0.025,
    0,
  );
  const steel = std("#d6dbe0", { metalness: 1, roughness: 0.26 });
  const body = mesh(
    lathe(vessel(POT_R - 0.04, POT_R, POT_H, 0.035, 0.05)),
    steel,
    g,
    0,
    0.05,
    0,
  );
  picks.set(body, "pot");
  for (const s of [-1, 1]) {
    const h = mesh(
      new THREE.TorusGeometry(0.12, 0.03, 8, 16, Math.PI),
      steel,
      g,
      s * (POT_R + 0.02),
      POT_H - 0.12,
      0,
    );
    h.rotation.set(0, s > 0 ? 0 : Math.PI, -Math.PI / 2);
  }
  mesh(
    new THREE.CircleGeometry(POT_R - 0.04, 40).rotateX(-Math.PI / 2),
    std("#f0a13e", {
      roughness: 0.2,
      emissive: "#ff8a2a",
      emissiveIntensity: 0.08,
    }),
    g,
    0,
    POT_H - 0.1,
    0,
  );

  // a wooden spoon and a metal one, both standing in the hot soup
  const wood = std("#c98b52", { roughness: 0.75 });
  rod([0.26, POT_H - 0.2, 0.1], [0.78, 1.55, 0.37], 0.03, 0.04, wood, g);
  mesh(
    new THREE.SphereGeometry(0.12, 16, 10).scale(1, 0.35, 1.3),
    wood,
    g,
    0.24,
    POT_H - 0.22,
    0.09,
  );
  // the heat creeps up the metal handle: a glow drawn bright at the bottom, its edge slid up as it warms
  const c = document.createElement("canvas");
  c.width = 4;
  c.height = 128;
  const cx = c.getContext("2d")!;
  const grad = cx.createLinearGradient(0, 0, 0, 128);
  grad.addColorStop(0, "#000");
  grad.addColorStop(0.44, "#000");
  grad.addColorStop(0.6, "#7a7a7a");
  grad.addColorStop(1, "#fff");
  cx.fillStyle = grad;
  cx.fillRect(0, 0, 4, 128);
  const heat = new THREE.CanvasTexture(c);
  heat.colorSpace = THREE.NoColorSpace;
  const metal = std("#d9dde1", {
    metalness: 0.9,
    roughness: 0.22,
    emissive: "#ff5a1e",
    emissiveMap: heat,
    emissiveIntensity: 0,
  });
  rod([-0.22, POT_H - 0.2, 0.16], [-0.36, 1.6, 0.62], 0.026, 0.03, metal, g);
  mesh(
    new THREE.SphereGeometry(0.1, 16, 10).scale(1, 0.3, 1.3),
    metal,
    g,
    -0.22,
    POT_H - 0.22,
    0.15,
  );

  const steam = Array.from({ length: 7 }, () => {
    const s = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: puff,
        transparent: true,
        depthWrite: false,
        opacity: 0,
      }),
    );
    s.renderOrder = 3;
    g.add(s);
    return s;
  });
  at("wood", POT, [0.8, 1.62, 0.38]);
  at("metal", POT, [-0.37, 1.67, 0.63]);

  return {
    group: g,
    update: ({ t, still }) => {
      const k = live.key;
      heat.offset.y = 0.5 - (0.12 + 0.8 * live.heat);
      metal.emissiveIntensity = 1.1 * live.heat;
      const burst = clamp01(1.6 - since("pot"));
      const hot = Math.max(k.hot, burst);
      steam.forEach((s, i) => {
        const life = (t * 0.32 * (still || 0.2) + i / steam.length) % 1;
        s.position.set(
          Math.sin(i * 2.1 + t * 0.5) * 0.22 * life,
          POT_H + 0.02 + life * 1.3,
          Math.cos(i * 1.7) * 0.18,
        );
        s.scale.setScalar(0.35 + life * 0.6);
        (s.material as THREE.SpriteMaterial).opacity =
          hot * 0.45 * Math.sin(life * Math.PI);
      });
    },
  };
}

/** A rubber band round two pegs that slide apart in a groove: it stretches, then springs back. */
function bandStation(): Part {
  const g = new THREE.Group();
  g.position.set(...BAND);
  const board = mesh(
    new RoundedBoxGeometry(1.15, 0.06, 0.5, 2, 0.02),
    std("#e8bd85", { roughness: 0.75 }),
    g,
    0,
    0.03,
    0,
  );
  picks.set(board, "band");
  mesh(new THREE.BoxGeometry(1.0, 0.01, 0.05), std("#8a5a33"), g, 0, 0.062, 0);
  const pegMat = std("#3a2418", { roughness: 0.4 });
  const pegGeo = new THREE.CylinderGeometry(0.035, 0.035, 0.2, 12).translate(
    0,
    0.1,
    0,
  );
  const pegs = [mesh(pegGeo, pegMat, g), mesh(pegGeo, pegMat, g)];
  const rubber = std("#ff7a52", { roughness: 0.5 });
  const R = 0.06;
  const loopGeo = new THREE.TorusGeometry(R, 0.022, 10, 18, Math.PI).rotateX(
    -Math.PI / 2,
  );
  const left = mesh(loopGeo.clone().rotateY(Math.PI / 2), rubber, g);
  const right = mesh(loopGeo.clone().rotateY(-Math.PI / 2), rubber, g);
  loopGeo.dispose();
  const strand = new THREE.CylinderGeometry(0.022, 0.022, 1, 10).rotateZ(
    Math.PI / 2,
  );
  const strands = [mesh(strand, rubber, g), mesh(strand, rubber, g)];
  at("rubber", BAND, [0, 0.3, 0]);

  return {
    group: g,
    update: ({ t, still }) => {
      // pull slowly, let go: it snaps back with a little wobble
      const phase = (t % 2.8) / 2.8;
      const pull =
        phase < 0.55
          ? smooth(phase / 0.55)
          : Math.max(
              -0.2,
              Math.exp(-(phase - 0.55) * 14) * Math.cos((phase - 0.55) * 60),
            );
      const s = live.key.stretch * (still ? pull : 0.7) + wobble("band") * 0.5;
      const d = 0.16 + 0.24 * s;
      const thin = 1 - 0.3 * Math.max(0, s);
      const y = 0.15;
      pegs[0].position.x = -d;
      pegs[1].position.x = d;
      left.position.set(-d, y, 0);
      right.position.set(d, y, 0);
      left.scale.y = right.scale.y = thin;
      strands.forEach((m, i) => {
        m.position.set(0, y, i ? R : -R);
        m.scale.set(2 * d, thin, thin);
      });
    },
  };
}

/** A pot of cooking tools: decoration beside the band. */
function crock(): Part {
  const g = new THREE.Group();
  g.position.set(...SPATULA);
  mesh(
    lathe(vessel(0.26, 0.3, 0.62, 0.03, 0.04)),
    std("#2f8f88", { roughness: 0.35 }),
    g,
  );
  const wood = std("#c98b52", { roughness: 0.75 });
  rod([0, 0.1, 0], [-0.25, 1.25, 0.1], 0.025, 0.025, wood, g);
  const head = mesh(
    new RoundedBoxGeometry(0.2, 0.3, 0.035, 2, 0.015),
    std("#e2482c", { roughness: 0.5 }),
    g,
    -0.27,
    1.38,
    0.11,
  );
  head.rotation.z = 0.21;
  rod(
    [0, 0.1, 0],
    [0.22, 1.15, -0.08],
    0.022,
    0.022,
    std("#d6dbe0", { metalness: 1, roughness: 0.3 }),
    g,
  );
  const ladle = mesh(
    new THREE.SphereGeometry(
      0.13,
      16,
      10,
      0,
      Math.PI * 2,
      0,
      Math.PI / 2,
    ).rotateX(Math.PI),
    std("#d6dbe0", { metalness: 1, roughness: 0.3, side: THREE.DoubleSide }),
    g,
    0.25,
    1.26,
    -0.09,
  );
  ladle.rotation.z = -0.4;
  return { group: g };
}

/** A glass jar of sweets, and a plastic cup that hops and lands without breaking. */
function jarAndCup(glass: THREE.Material): Part {
  const g = new THREE.Group();
  const jar = new THREE.Group();
  jar.position.set(...JAR);
  g.add(jar);
  const jarBody = mesh(
    lathe(vessel(0.36, 0.36, 0.82, 0.025, 0.04)),
    glass,
    jar,
  );
  jarBody.renderOrder = 2;
  mesh(
    new THREE.CylinderGeometry(0.38, 0.38, 0.1, 32),
    std("#e2482c", { roughness: 0.4 }),
    jar,
    0,
    0.87,
    0,
  );
  const r = rng(5);
  const sweets = new THREE.InstancedMesh(
    new THREE.SphereGeometry(0.075, 12, 8),
    std("#ffffff", { roughness: 0.25 }),
    44,
  );
  const m = new THREE.Matrix4();
  const col = new THREE.Color();
  const COLS = [
    "#ff6b6b",
    "#ffd166",
    "#06d6a0",
    "#4dabf7",
    "#f783ac",
    "#ffa94d",
  ];
  for (let i = 0; i < 44; i++) {
    const a = r() * Math.PI * 2;
    const rad = Math.sqrt(r()) * 0.26;
    m.makeTranslation(
      Math.cos(a) * rad,
      0.11 + (i / 44) * 0.5 + r() * 0.05,
      Math.sin(a) * rad,
    );
    sweets.setMatrixAt(i, m);
    sweets.setColorAt(i, col.set(COLS[i % COLS.length]));
  }
  jar.add(sweets);
  at("glass", JAR, [0, 1.0, 0]);

  const cup = new THREE.Group();
  cup.position.set(...CUP);
  g.add(cup);
  const cupBody = mesh(
    lathe(vessel(0.22, 0.3, 0.62, 0.02, 0.03)),
    std("#ffb020", { roughness: 0.28 }),
    cup,
  );
  picks.set(cupBody, "cup");

  const hop = (u: number) => {
    // one big hop, then two small bounces, then a rest
    const legs: [number, number, number][] = [
      [0, 0.62, 0.8],
      [0.62, 0.3, 0.16],
      [0.92, 0.16, 0.04],
    ];
    for (const [s, d, h] of legs)
      if (u >= s && u < s + d) {
        const k = (u - s) / d;
        return {
          y: h * 4 * k * (1 - k),
          tip: s === 0 ? Math.sin(k * Math.PI * 2) * 0.35 : 0,
          land: 0,
        };
      }
    return { y: 0, tip: 0, land: u - 1.08 };
  };

  return {
    group: g,
    update: ({ t, still }) => {
      const w = live.key.bounce * still;
      const loop = hop(t % 2.4);
      const tap = since("cup") < 1.1 ? hop(since("cup")) : { y: 0, tip: 0 };
      const y = loop.y * w + tap.y;
      cup.position.y = y;
      cup.rotation.z = loop.tip * w + tap.tip;
      const squash =
        loop.land >= 0 && loop.land < 0.2
          ? Math.sin((loop.land / 0.2) * Math.PI) * 0.12 * w
          : 0;
      cup.scale.set(1 + squash * 0.5, 1 - squash, 1 + squash * 0.5);
      at("plastic", CUP, [0, 0.72 + y, 0]);
    },
  };
}

/* ------------------------------------------------------------------ melting and setting */
function heartShape(s: number) {
  const h = new THREE.Shape();
  h.moveTo(0, 0.3 * s);
  h.bezierCurveTo(0, 0.35 * s, -0.05 * s, 0.5 * s, -0.25 * s, 0.5 * s);
  h.bezierCurveTo(-0.55 * s, 0.5 * s, -0.55 * s, 0.15 * s, -0.55 * s, 0.15 * s);
  h.bezierCurveTo(-0.55 * s, -0.05 * s, -0.35 * s, -0.27 * s, 0, -0.5 * s);
  h.bezierCurveTo(0.35 * s, -0.27 * s, 0.55 * s, -0.05 * s, 0.55 * s, 0.15 * s);
  h.bezierCurveTo(0.55 * s, 0.15 * s, 0.55 * s, 0.5 * s, 0.25 * s, 0.5 * s);
  h.bezierCurveTo(0.1 * s, 0.5 * s, 0, 0.35 * s, 0, 0.3 * s);
  return h;
}

function stove(): Part {
  const g = new THREE.Group();
  const hob = new THREE.Group();
  hob.position.set(...HOB);
  g.add(hob);
  mesh(
    new RoundedBoxGeometry(2.5, 0.1, 1.3, 2, 0.04),
    std("#2b2b31", { roughness: 0.22 }),
    hob,
    0,
    0.05,
    0,
  );
  const ring = std("#4a4c52", { metalness: 0.7, roughness: 0.4 });
  const knob = std("#f6f2ea", { roughness: 0.4 });
  for (const p of [CHOC_PAN, EGG_PAN]) {
    const x = p[0] - HOB[0];
    mesh(
      new THREE.TorusGeometry(0.27, 0.03, 8, 32).rotateX(Math.PI / 2),
      ring,
      hob,
      x,
      0.12,
      0,
    );
    mesh(
      new THREE.CylinderGeometry(0.1, 0.12, 0.04, 20),
      ring,
      hob,
      x,
      0.12,
      0,
    );
    mesh(
      new THREE.CylinderGeometry(0.07, 0.07, 0.06, 16),
      knob,
      hob,
      x,
      0.13,
      0.55,
    );
  }
  // blue gas flames round each burner
  const N = 16;
  const flames = new THREE.InstancedMesh(
    new THREE.ConeGeometry(0.032, 0.12, 6).translate(0, 0.06, 0),
    new THREE.MeshBasicMaterial({
      color: new THREE.Color("#5aa7ff").multiplyScalar(2.6),
    }),
    N * 2,
  );
  flames.frustumCulled = false;
  hob.add(flames);
  const fl = {
    m: new THREE.Matrix4(),
    q: new THREE.Quaternion(),
    s: new THREE.Vector3(),
    p: new THREE.Vector3(),
    e: new THREE.Euler(),
  };

  // chocolate: pieces in a copper pan that melt into a pool
  const pan = new THREE.Group();
  pan.position.set(CHOC_PAN[0], 0.14, CHOC_PAN[2]);
  g.add(pan);
  const copper = std("#c9794a", { metalness: 0.85, roughness: 0.3 });
  mesh(lathe(vessel(PAN_R - 0.15, PAN_R, 0.3, 0.03, 0.03)), copper, pan);
  const handle = mesh(
    new RoundedBoxGeometry(0.85, 0.06, 0.1, 2, 0.025),
    std("#3a2418", { roughness: 0.5 }),
    pan,
    -0.85,
    0.24,
    -0.35,
  );
  handle.rotation.y = -0.4;
  const chocMat = std("#4a2312", { roughness: 0.55 });
  const r = rng(9);
  const pieces = Array.from({ length: 8 }, () => {
    const a = r() * Math.PI * 2;
    const rad = Math.sqrt(r()) * 0.32;
    const p = mesh(
      new RoundedBoxGeometry(0.16, 0.06, 0.12, 2, 0.02),
      chocMat,
      pan,
      Math.cos(a) * rad,
      0.06,
      Math.sin(a) * rad,
    );
    p.rotation.set((r() - 0.5) * 0.3, r() * 6, (r() - 0.5) * 0.3);
    return { m: p, d: r() * 0.4, y: 0.06 + r() * 0.04 };
  });
  const pool = mesh(
    column(),
    std("#5a2b14", { roughness: 0.14 }),
    pan,
    0,
    0.03,
    0,
  );
  at("liquid", CHOC_PAN, [0, 0.55, 0]);

  // the frying pan and its egg
  const fry = new THREE.Group();
  fry.position.set(EGG_PAN[0], 0.14, EGG_PAN[2]);
  g.add(fry);
  mesh(
    lathe(vessel(PAN_R - 0.08, PAN_R, 0.13, 0.03, 0.025)),
    std("#3b3b42", { roughness: 0.45, metalness: 0.3 }),
    fry,
  );
  const fh = mesh(
    new RoundedBoxGeometry(0.85, 0.06, 0.1, 2, 0.025),
    std("#22222a", { roughness: 0.5 }),
    fry,
    0.85,
    0.1,
    -0.3,
  );
  fh.rotation.y = 0.35;
  const blob = new THREE.SphereGeometry(1, 40, 12);
  const pos = blob.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const z = pos.getZ(i);
    const a = Math.atan2(z, x);
    const k = 1 + 0.1 * Math.sin(a * 3 + 1) + 0.06 * Math.sin(a * 5);
    pos.setXYZ(i, x * k * 0.36, pos.getY(i) * 0.035, z * k * 0.3);
  }
  blob.computeVertexNormals();
  const white = std("#f4efd2", {
    roughness: 0.05,
    transparent: true,
    opacity: 0.45,
  });
  mesh(blob, white, fry, 0.02, 0.045, 0.02);
  const yolkMat = std("#ffa514", { roughness: 0.1 });
  const yolk = mesh(
    new THREE.SphereGeometry(0.11, 24, 16),
    yolkMat,
    fry,
    -0.04,
    0.07,
    0.02,
  );
  at("egg", EGG_PAN, [0, 0.35, 0]);

  // the heart mould: runny chocolate fills it, then sets hard and pops up
  const mould = new THREE.Group();
  mould.position.set(...MOULD);
  g.add(mould);
  mesh(
    new RoundedBoxGeometry(1.4, 0.12, 0.62, 2, 0.04),
    std("#f2836f", { roughness: 0.6 }),
    mould,
    0,
    0.06,
    0,
  );
  const heart = heartShape(0.3);
  const holeMat = std("#c95a49", { roughness: 0.7 });
  const fillGeo = new THREE.ExtrudeGeometry(heart, {
    depth: 1,
    bevelEnabled: false,
    curveSegments: 10,
  }).rotateX(-Math.PI / 2);
  const fillMat = std("#4f2512", { roughness: 0.12 });
  const hearts = [-0.43, 0, 0.43].map((x) => {
    mesh(
      new THREE.ShapeGeometry(heart, 10).rotateX(-Math.PI / 2),
      holeMat,
      mould,
      x,
      0.122,
      0,
    );
    return mesh(fillGeo, fillMat, mould, x, 0.12, 0);
  });
  at("solid", MOULD, [0, 0.32, 0]);

  // the candle: lit, its wax runs down the side and sets
  const candle = new THREE.Group();
  candle.position.set(...CANDLE);
  g.add(candle);
  mesh(
    new THREE.CylinderGeometry(0.34, 0.3, 0.04, 32),
    std("#fbf8f1", { roughness: 0.35 }),
    candle,
    0,
    0.02,
    0,
  );
  const waxMat = std("#fff1d4", {
    roughness: 0.5,
    emissive: "#ffb65c",
    emissiveIntensity: 0,
  });
  const CH = 0.82;
  const stick = mesh(
    new THREE.CylinderGeometry(0.12, 0.12, CH, 24).translate(0, CH / 2, 0),
    waxMat,
    candle,
    0,
    0.04,
    0,
  );
  picks.set(stick, "candle");
  mesh(
    new THREE.CylinderGeometry(0.008, 0.008, 0.08, 6),
    std("#2a1a12"),
    candle,
    0,
    0.04 + CH + 0.03,
    0,
  );
  const flame = mesh(
    new THREE.SphereGeometry(1, 16, 12).translate(0, 1, 0),
    new THREE.MeshBasicMaterial({
      color: new THREE.Color("#ffb347").multiplyScalar(4),
    }),
    candle,
    0,
    0.04 + CH + 0.04,
    0,
  );
  const light = new THREE.PointLight("#ffb45e", 0, 4, 2);
  light.position.set(0, CH + 0.3, 0.1);
  candle.add(light);
  const dripMat = std("#fff4dc", { roughness: 0.35 });
  const drips = [0.35, 1.25, -0.55, 2.3].map((a) => {
    const d = mesh(
      new THREE.CapsuleGeometry(0.022, 1, 4, 8),
      dripMat,
      candle,
      Math.sin(a) * 0.125,
      0,
      Math.cos(a) * 0.125,
    );
    return d;
  });
  const waxPool = mesh(column(1, 1, 24), dripMat, candle, 0, 0.04, 0);
  at("wax", CANDLE, [0.14, 0.6, 0.14]);

  return {
    group: g,
    update: ({ t, still }) => {
      const k = live.key;
      const P = live.proc;
      // flames
      const fire = k.fire;
      flames.visible = fire > 0.01;
      if (flames.visible) {
        const { m, q, s, p, e } = fl;
        for (let b = 0; b < 2; b++) {
          const x = (b ? EGG_PAN[0] : CHOC_PAN[0]) - HOB[0];
          for (let i = 0; i < N; i++) {
            const a = (i / N) * Math.PI * 2;
            const jump =
              0.75 + 0.35 * Math.sin(t * 23 * still + i * 2.7 + b) * still;
            p.set(x + Math.cos(a) * 0.27, 0.12, Math.sin(a) * 0.27);
            e.set(Math.sin(a) * 0.35, 0, -Math.cos(a) * 0.35);
            q.setFromEuler(e);
            s.set(1, fire * jump, 1);
            flames.setMatrixAt(b * N + i, m.compose(p, q, s));
          }
        }
        flames.instanceMatrix.needsUpdate = true;
      }

      // chocolate melting in the pan
      const melt = P.melt;
      for (const c of pieces) {
        const left = 1 - range(melt, c.d * 0.6, 0.55 + c.d);
        c.m.visible = left > 0.02;
        c.m.scale.set(left, left * left, left);
        c.m.position.y = 0.03 + c.y * left;
      }
      pool.visible = melt > 0.01;
      const pr = (PAN_R - 0.06) * (0.3 + 0.7 * smooth(melt));
      pool.scale.set(pr, 0.005 + 0.055 * melt, pr);

      // the egg cooking: clear and runny, then white and firm
      const cook = range(P.cook, 0, 0.8);
      white.opacity = lerp(0.45, 1, cook);
      white.color.set("#f4efd2").lerp(tmpColor.set("#ffffff"), cook);
      white.roughness = lerp(0.05, 0.6, cook);
      white.depthWrite = cook > 0.9;
      yolkMat.color.set("#ffa514").lerp(tmpColor.set("#ffc23d"), cook);
      yolkMat.roughness = lerp(0.1, 0.55, cook);
      yolk.scale.set(1, lerp(0.75, 0.6, cook), 1);

      // the mould fills one heart after another, then they set and pop up
      const set = P.set;
      hearts.forEach((h, i) => {
        const f = range(P.pour, i * 0.25, i * 0.25 + 0.5);
        h.visible = f > 0.01;
        h.scale.y = 0.06 * f;
        const pop = range(set, 0.55 + i * 0.1, 0.85 + i * 0.05);
        h.position.y = 0.12 + 0.09 * pop;
        h.rotation.x = -0.25 * pop * (i === 1 ? -1 : 1);
      });
      fillMat.color.set("#4f2512").lerp(tmpColor.set("#6b3a22"), set);
      fillMat.roughness = lerp(0.12, 0.6, set);

      // the candle
      const lit = clamp01(k.wax + Math.max(0, 1 - since("candle")) * 0.5);
      flame.visible = lit > 0.02;
      const flick =
        1 + Math.sin(t * 17 * still) * 0.08 * still + wobble("candle") * 0.3;
      flame.scale.set(0.045 * lit, 0.07 * lit * flick, 0.045 * lit);
      light.intensity = 1.6 * lit;
      waxMat.emissiveIntensity = 0.12 * lit;
      const w = P.wax;
      const top = 0.04 + CH;
      drips.forEach((d, i) => {
        const len =
          0.03 + 0.3 * range(w, i * 0.15, i * 0.15 + 0.55) * (1 - i * 0.12);
        d.visible = w > 0.01;
        d.scale.set(1, len, 1);
        d.position.y = top - len / 2 - 0.01;
      });
      waxPool.visible = w > 0.4;
      const pw = 0.12 + 0.08 * range(w, 0.4, 1);
      waxPool.scale.set(pw, 0.012, pw);
    },
  };
}

/* ------------------------------------------------------------------ dissolving */
function glasses(
  glass: THREE.Material,
  bits: ReturnType<typeof bitParts>,
): Part {
  const g = new THREE.Group();
  const glassGeo = lathe(vessel(GLASS_R - 0.02, GLASS_R, GLASS_H, 0.025, 0.04));
  const make = (p: V3) => {
    const c = new THREE.Group();
    c.position.set(...p);
    g.add(c);
    const body = mesh(glassGeo, glass, c);
    body.renderOrder = 2;
    return c;
  };
  const water = (
    parent: THREE.Object3D,
    h: number,
    color = CLEAR,
    opacity = 0.34,
  ) => {
    const mat = glassy(color, opacity, 0.25);
    const w = mesh(column(), mat, parent, 0, 0.04, 0);
    w.scale.set(GLASS_R - 0.03, h, GLASS_R - 0.03);
    w.renderOrder = 1;
    return w;
  };

  // salt water: Pinch dives in and breaks into sparkles too small to see
  const salt = make(SALT_GLASS);
  water(salt, WATER_H - 0.04);
  const sparkle = new Bits(
    36,
    21,
    { salt: bits.shapes.salt },
    { salt: bits.mats.salt },
    salt,
  );
  sparkle.show("salt");
  at("solution", SALT_GLASS, [0.3, 0.74, 0.12]);

  // sugar: grains at the bottom, stirred with a teaspoon until they are gone
  const sugar = make(SUGAR_GLASS);
  water(sugar, WATER_H - 0.04);
  const grains = new Bits(
    26,
    22,
    { salt: bits.shapes.salt },
    { salt: bits.mats.salt },
    sugar,
  );
  grains.show("salt");
  const spoon = new THREE.Group();
  spoon.position.y = 0.04;
  sugar.add(spoon);
  const steel = std("#d6dbe0", { metalness: 1, roughness: 0.25 });
  rod([0.12, 0.06, 0], [0.2, 1.35, 0.12], 0.018, 0.022, steel, spoon);
  mesh(
    new THREE.SphereGeometry(0.06, 12, 8).scale(1, 0.35, 1.4),
    steel,
    spoon,
    0.12,
    0.06,
    0,
  );
  let spoonAngle = 0;
  at("sugar", SUGAR_GLASS, [0, 0.35, 0]);

  // sand: sinks to the bottom and stays there
  const sand = make(SAND_GLASS);
  water(sand, WATER_H - 0.04, new THREE.Color("#8fc3d6"), 0.4);
  mesh(
    new THREE.SphereGeometry(
      GLASS_R - 0.035,
      24,
      8,
      0,
      Math.PI * 2,
      0,
      Math.PI / 2,
    ).scale(1, 0.32, 1),
    std(ITEM_COLOR.sand, { roughness: 0.95 }),
    sand,
    0,
    0.04,
    0,
  );
  const falling = new Bits(
    10,
    23,
    { sand: bits.shapes.sand },
    { sand: bits.mats.sand },
    sand,
  );
  falling.show("sand");
  at("sand", SAND_GLASS, [0, 0.14, 0]);

  // oil: floats in a yellow layer on top of the water
  const oil = make(OIL_GLASS);
  water(oil, 0.5);
  const layer = mesh(column(), glassy("#f2c230", 0.72, 0.2), oil, 0, 0.54, 0);
  layer.scale.set(GLASS_R - 0.03, 0.2, GLASS_R - 0.03);
  layer.renderOrder = 1;
  const drops = new Bits(
    6,
    24,
    { beans: new THREE.SphereGeometry(1, 10, 8) },
    { beans: std("#f2c230", { roughness: 0.15 }) },
    oil,
  );
  drops.show("beans");
  at("oil", OIL_GLASS, [0, 0.74, 0]);

  const pc = new THREE.Vector3();
  return {
    group: g,
    update: ({ t, dt, still }) => {
      // Pinch's sparkles spread through the water and fade as Pinch dissolves
      const gone = live.proc.gone;
      pc.set(0, 0.3 + 0.2, 0);
      for (let i = 0; i < sparkle.n; i++) {
        const u = (k: number) => sparkle.r(i, k);
        const q = range(gone, u(0) * 0.3, u(0) * 0.3 + 0.55);
        const a = u(1) * Math.PI * 2 + t * 0.4 * still;
        const rad = Math.sqrt(u(2)) * (GLASS_R - 0.07);
        const ex = Math.cos(a) * rad;
        const ez = Math.sin(a) * rad;
        const ey = 0.08 + u(4) * (WATER_H - 0.14);
        const sx = pc.x + (u(3) - 0.5) * 0.2;
        const sy = pc.y + (u(4) - 0.5) * 0.2;
        const sz = pc.z + (u(5) - 0.5) * 0.2;
        const size =
          gone > 0.01 && gone < 0.999
            ? 0.05 * (1 - range(gone, 0.35 + u(0) * 0.3, 0.95))
            : 0;
        sparkle.put(
          i,
          lerp(sx, ex, q),
          lerp(sy, ey, q),
          lerp(sz, ez, q),
          size,
          t * still,
        );
      }
      sparkle.done();

      // sugar
      const stir = live.proc.stir;
      spoonAngle +=
        dt * 5.5 * live.key.stir * (1 - 0.75 * range(stir, 0.8, 1)) * still;
      spoon.rotation.y = spoonAngle;
      for (let i = 0; i < grains.n; i++) {
        const u = (k: number) => grains.r(i, k);
        const left = 1 - range(stir, u(0) * 0.5, u(0) * 0.5 + 0.45);
        const a = u(1) * Math.PI * 2 + spoonAngle * 0.6 * (1 - left * 0.5);
        const rad = Math.sqrt(u(2)) * 0.25;
        const lift = (1 - left) * 0.2 * u(3);
        grains.put(
          i,
          Math.cos(a) * rad,
          0.06 + u(4) * 0.04 + lift,
          Math.sin(a) * rad,
          0.032 * left,
        );
      }
      grains.done();

      // a few grains of sand drifting down
      for (let i = 0; i < falling.n; i++) {
        const u = (k: number) => falling.r(i, k);
        const life = (t * 0.18 * still + u(0)) % 1;
        const a = u(1) * Math.PI * 2;
        const rad = Math.sqrt(u(2)) * 0.25;
        falling.put(
          i,
          Math.cos(a) * rad,
          lerp(0.7, 0.12, life),
          Math.sin(a) * rad,
          0.03 * Math.sin(life * Math.PI),
          life * 3,
        );
      }
      falling.done();

      // and drops of oil rising to join the layer
      for (let i = 0; i < drops.n; i++) {
        const u = (k: number) => drops.r(i, k);
        const life = (t * 0.22 * still + u(0)) % 1;
        const a = u(1) * Math.PI * 2;
        const rad = Math.sqrt(u(2)) * 0.22;
        drops.put(
          i,
          Math.cos(a) * rad,
          lerp(0.12, 0.54, life),
          Math.sin(a) * rad,
          0.03 * Math.sin(life * Math.PI),
        );
      }
      drops.done();
    },
  };
}

/* ------------------------------------------------------------------ separating */
type Sep = {
  glass: THREE.Material;
  bits: ReturnType<typeof bitParts>;
  puff: THREE.Texture;
  ceramic: THREE.Material;
};

/** Falling drops from a sieve or funnel into the water below. */
function dripper(parent: THREE.Object3D, n: number) {
  const mat = std("#9fd8f5", {
    roughness: 0.1,
    transparent: true,
    opacity: 0.85,
  });
  const geo = new THREE.SphereGeometry(0.022, 8, 6).scale(1, 1.4, 1);
  const drops = Array.from({ length: n }, () => mesh(geo, mat, parent));
  return (
    t: number,
    on: number,
    x: number,
    z: number,
    spread: number,
    top: number,
    bottom: number,
  ) => {
    drops.forEach((d, i) => {
      const life = (t * 1.6 + i / n) % 1;
      d.visible = on > 0.02 && top > bottom;
      const a = i * 2.4;
      d.position.set(
        x + Math.cos(a) * spread * ((i % 3) / 3),
        lerp(top, bottom, life * life),
        z + Math.sin(a) * spread * ((i % 3) / 3),
      );
      d.scale.setScalar(on);
    });
  };
}

function sieveStation({ bits }: Sep): Part {
  const g = new THREE.Group();
  g.position.set(...SIEVE);
  mesh(
    lathe([
      [0, 0],
      [0.3, 0],
      [0.5, 0.12],
      [0.58, 0.36],
      [0.55, 0.36],
      [0.47, 0.14],
      [0.28, 0.035],
      [0, 0.035],
    ]),
    std("#bfe3ea", { roughness: 0.3 }),
    g,
  );
  const bowlWater = mesh(
    column(1, 0.62),
    glassy(CLEAR, 0.34, 0.25),
    g,
    0,
    0.035,
    0,
  );
  bowlWater.renderOrder = 1;

  const sieve = new THREE.Group();
  sieve.position.y = 0.66;
  g.add(sieve);
  const R = 0.42;
  const wire = std("#c9cfd4", {
    metalness: 0.9,
    roughness: 0.35,
    alphaMap: meshTexture(28),
    alphaTest: 0.5,
    side: THREE.DoubleSide,
  });
  mesh(
    new THREE.SphereGeometry(
      R,
      40,
      14,
      0,
      Math.PI * 2,
      Math.PI / 2,
      Math.PI / 2,
    ),
    wire,
    sieve,
  );
  const steel = std("#d6dbe0", { metalness: 1, roughness: 0.25 });
  mesh(
    new THREE.TorusGeometry(R, 0.02, 8, 48).rotateX(Math.PI / 2),
    steel,
    sieve,
  );
  const h = mesh(
    new RoundedBoxGeometry(0.75, 0.04, 0.07, 2, 0.015),
    steel,
    sieve,
    R + 0.36,
    0.08,
    0,
  );
  h.rotation.z = 0.2;
  // the water still in the sieve, shrinking towards the bottom as it drains
  const held = new THREE.Group();
  sieve.add(held);
  const heldMat = glassy(CLEAR, 0.34, 0.25);
  const cap = mesh(
    new THREE.SphereGeometry(
      1,
      32,
      10,
      0,
      Math.PI * 2,
      Math.PI / 2,
      Math.PI / 2,
    ),
    heldMat,
    held,
  );
  const lid = mesh(
    new THREE.CircleGeometry(1, 32).rotateX(-Math.PI / 2),
    heldMat,
    held,
  );
  cap.renderOrder = lid.renderOrder = 1;
  const drip = dripper(g, 6);
  const b = new Bits(28, 31, bits.shapes, bits.mats, g);
  at("sieve", SIEVE, [0, 0.8, 0]);

  return {
    group: g,
    update: ({ t, still }) => {
      const s = stationState("sieve");
      const q = range(s.p, 0, 0.85);
      const draining = s.p > 0.02 && s.p < 0.9 ? 1 : 0;
      sieve.rotation.z = Math.sin(t * 15) * 0.02 * draining * still;
      // water held in the sieve: a cap of the bowl-shaped mesh, from its bottom up to the level
      const bottom = -R + 0.02;
      const level = bottom + 0.3 * (1 - q);
      const depth = level - bottom;
      held.visible = depth > 0.008;
      const rc = Math.sqrt(Math.max(0, R * R - level * level)) - 0.01;
      held.position.y = level;
      held.scale.set(rc, depth, rc);
      tint(heldMat, s.item, 0);
      const bw = 0.03 + 0.2 * q;
      bowlWater.scale.set(0.3 + bw * 0.85, bw, 0.3 + bw * 0.85);
      tint(
        bowlWater.material as THREE.MeshStandardMaterial,
        s.item,
        s.verdict === "yes" ? 1 : 0,
      );
      drip(t * still, draining, 0, 0, 0.18, 0.66 + bottom, 0.035 + bw);

      b.show(s.item === "salt" ? null : s.item);
      if (s.item === "salt") return;
      for (let i = 0; i < b.n; i++) {
        const u = (k: number) => b.r(i, k);
        const a = u(0) * Math.PI * 2;
        const y0 = 0.66 + bottom + 0.04 + 0.2 * u(2);
        const max = Math.sqrt(Math.max(0, R * R - (0.66 - y0) ** 2)) * 0.75;
        const r0 = max * Math.sqrt(u(1));
        const qi = range(s.p, u(4) * 0.35, u(4) * 0.35 + 0.55);
        let x1, y1, z1;
        if (s.verdict === "no") {
          x1 = Math.cos(a) * r0 * 0.9;
          z1 = Math.sin(a) * r0 * 0.9;
          y1 = 0.05 + 0.03 * u(3);
        } else {
          const r1 = 0.22 * Math.sqrt(u(1));
          x1 = Math.cos(a) * r1;
          z1 = Math.sin(a) * r1;
          y1 = 0.66 - Math.sqrt(R * R - r1 * r1) + 0.035 + 0.04 * u(3);
        }
        const bob = Math.sin(t * 1.5 + u(5) * 6) * 0.012 * (1 - qi) * still;
        b.put(
          i,
          lerp(Math.cos(a) * r0, x1, qi),
          lerp(y0, y1, qi) + bob,
          lerp(Math.sin(a) * r0, z1, qi),
          BIT[s.item],
          (1 - qi) * t * 0.3 * still,
        );
      }
      b.done();
    },
  };
}

function filterStation({ glass, bits }: Sep): Part {
  const g = new THREE.Group();
  g.position.set(...FUNNEL);
  const jar = mesh(lathe(vessel(0.34, 0.34, 0.8, 0.025, 0.04)), glass, g);
  jar.renderOrder = 2;
  const jarWater = mesh(column(), glassy(CLEAR, 0.34, 0.25), g, 0, 0.04, 0);
  jarWater.renderOrder = 1;
  const funnel = mesh(
    lathe(
      [
        [0.045, 0.6],
        [0.045, 0.92],
        [0.47, 1.4],
        [0.5, 1.43],
      ],
      36,
    ),
    glassy("#cdeeee", 0.32, 0.55),
    g,
  );
  funnel.renderOrder = 2;
  // a folded paper cone, a little crumpled
  const paperGeo = lathe(
    [
      [0.02, 0.95],
      [0.25, 1.25],
      [0.44, 1.47],
    ],
    24,
  );
  const pp = paperGeo.attributes.position;
  for (let i = 0; i < pp.count; i++) {
    const a = Math.atan2(pp.getZ(i), pp.getX(i));
    const k = 1 + 0.05 * Math.sin(a * 8);
    pp.setX(i, pp.getX(i) * k);
    pp.setZ(i, pp.getZ(i) * k);
  }
  paperGeo.computeVertexNormals();
  const paper = mesh(
    paperGeo,
    std("#fffaf0", {
      roughness: 0.95,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.82,
      depthWrite: false,
    }),
    g,
  );
  paper.renderOrder = 2;
  const muddyMat = glassy(CLEAR, 0.34, 0.25);
  const muddy = mesh(
    new THREE.ConeGeometry(1, 1, 28, 1, false)
      .rotateX(Math.PI)
      .translate(0, 0.5, 0),
    muddyMat,
    g,
    0,
    0.96,
    0,
  );
  muddy.renderOrder = 1;
  const drip = dripper(g, 4);
  const b = new Bits(36, 32, bits.shapes, bits.mats, g);
  at("filter", FUNNEL, [0, 1.5, 0]);

  return {
    group: g,
    update: ({ t, still }) => {
      const s = stationState("filter");
      const q = range(s.p, 0, 0.9);
      const level = 0.96 + 0.42 * (1 - q);
      const rl = (level - 0.95) * 0.8;
      muddy.visible = level - 0.96 > 0.01;
      muddy.scale.set(rl, level - 0.96, rl);
      tint(muddyMat, s.item, 0);
      const jw = 0.02 + 0.5 * q;
      jarWater.scale.set(0.31, jw, 0.31);
      tint(
        jarWater.material as THREE.MeshStandardMaterial,
        s.item,
        s.verdict === "no" ? 0 : 1,
      );
      drip(
        t * still,
        s.p > 0.02 && s.p < 0.92 ? 1 : 0,
        0,
        0,
        0,
        0.6,
        0.04 + jw,
      );

      b.show(s.item === "salt" ? null : s.item);
      if (s.item === "salt") return;
      for (let i = 0; i < b.n; i++) {
        const u = (k: number) => b.r(i, k);
        const a = u(0) * Math.PI * 2;
        const y0 = 1.0 + 0.34 * u(2);
        const r0 = (y0 - 0.95) * 0.8 * 0.75 * Math.sqrt(u(1));
        const qi = range(s.p, u(4) * 0.3, u(4) * 0.3 + 0.55);
        let x1, y1, z1;
        if (s.verdict === "no") {
          const r1 = 0.25 * Math.sqrt(u(1));
          x1 = Math.cos(a) * r1;
          z1 = Math.sin(a) * r1;
          y1 = 0.06 + 0.03 * u(3);
        } else {
          y1 = 0.99 + 0.09 * u(2);
          const r1 = (y1 - 0.95) * 0.8 * 0.8 * Math.sqrt(u(1));
          x1 = Math.cos(a) * r1;
          z1 = Math.sin(a) * r1;
        }
        const bob = Math.sin(t * 1.3 + u(5) * 6) * 0.01 * (1 - qi) * still;
        b.put(
          i,
          lerp(Math.cos(a) * r0, x1, qi),
          lerp(y0, y1, qi) + bob,
          lerp(Math.sin(a) * r0, z1, qi),
          BIT[s.item],
        );
      }
      b.done();
    },
  };
}

function settleStation({ glass, bits }: Sep): Part {
  const g = new THREE.Group();
  g.position.set(...SETTLE);
  const body = mesh(
    lathe(vessel(GLASS_R - 0.02, GLASS_R, GLASS_H, 0.025, 0.04)),
    glass,
    g,
  );
  body.renderOrder = 2;
  const waterMat = glassy(CLEAR, 0.34, 0.25);
  const water = mesh(column(), waterMat, g, 0, 0.04, 0);
  water.scale.set(GLASS_R - 0.03, WATER_H - 0.04, GLASS_R - 0.03);
  water.renderOrder = 1;
  const layerMat = std(ITEM_COLOR.sand, { roughness: 0.95 });
  const layer = mesh(column(1, 1, 32), layerMat, g, 0, 0.04, 0);
  const b = new Bits(44, 33, bits.shapes, bits.mats, g);
  at("sediment", SETTLE, [0, 0.1, 0]);

  return {
    group: g,
    update: ({ t, still }) => {
      const s = stationState("settle");
      tint(waterMat, s.item, s.verdict === "no" ? 0 : range(s.p, 0.1, 0.95));
      const heap = s.item === "sand" || s.item === "iron";
      layer.visible = heap && s.p > 0.2;
      layer.scale.set(
        GLASS_R - 0.035,
        0.04 * range(s.p, 0.25, 1),
        GLASS_R - 0.035,
      );
      layerMat.color.set(ITEM_COLOR[s.item]);

      b.show(s.item === "salt" ? null : s.item);
      if (s.item === "salt") return;
      for (let i = 0; i < b.n; i++) {
        const u = (k: number) => b.r(i, k);
        const a = u(0) * Math.PI * 2 + t * 0.15 * still * (1 - s.p);
        const rad = Math.sqrt(u(1)) * 0.28;
        const y0 = 0.1 + 0.62 * u(2);
        const y1 =
          0.06 +
          0.04 * u(3) * (1 - rad / 0.3) +
          (heap ? 0.03 * range(s.p, 0.25, 1) : 0);
        const qi = range(s.p, 0, 0.3 + 0.65 * u(2));
        b.put(
          i,
          Math.cos(a) * rad,
          lerp(y0, y1, qi),
          Math.sin(a) * rad,
          BIT[s.item],
          (1 - qi) * t * 0.5 * still,
        );
      }
      b.done();
    },
  };
}

function magnetStation({ bits, ceramic }: Sep): Part {
  const g = new THREE.Group();
  g.position.set(...MAGNET);
  mesh(
    lathe([
      [0, 0],
      [0.42, 0],
      [0.6, 0.1],
      [0.57, 0.1],
      [0.4, 0.025],
      [0, 0.025],
    ]),
    ceramic,
    g,
  );
  const mound = mesh(
    new THREE.SphereGeometry(0.32, 24, 8, 0, Math.PI * 2, 0, Math.PI / 2).scale(
      1,
      0.3,
      1,
    ),
    std(ITEM_COLOR.sand, { roughness: 0.95 }),
    g,
    0,
    0.025,
    0,
  );
  const waterMat = glassy(CLEAR, 0.34, 0.25);
  const water = mesh(column(1, 0.75), waterMat, g, 0, 0.025, 0);
  water.scale.set(0.5, 0.06, 0.5);
  water.renderOrder = 1;

  // a horseshoe magnet: red, with silver ends
  const mag = new THREE.Group();
  g.add(mag);
  const pts: THREE.Vector3[] = [];
  const W = 0.17;
  for (let i = 0; i <= 4; i++)
    pts.push(new THREE.Vector3(-W, 0.05 + (i / 4) * 0.3, 0));
  for (let i = 1; i < 12; i++) {
    const a = Math.PI - (i / 12) * Math.PI;
    pts.push(new THREE.Vector3(Math.cos(a) * W, 0.35 + Math.sin(a) * W, 0));
  }
  for (let i = 4; i >= 0; i--)
    pts.push(new THREE.Vector3(W, 0.05 + (i / 4) * 0.3, 0));
  const tube = mesh(
    new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 48, 0.065, 12),
    std("#e2482c", { roughness: 0.35 }),
    mag,
  );
  picks.set(tube, "magnet");
  const tipMat = std("#e3e7ea", { metalness: 1, roughness: 0.25 });
  for (const x of [-W, W])
    mesh(
      new THREE.CylinderGeometry(0.068, 0.068, 0.1, 16),
      tipMat,
      mag,
      x,
      0.05,
      0,
    );
  const b = new Bits(40, 34, bits.shapes, bits.mats, g);

  return {
    group: g,
    update: ({ t, still }) => {
      const s = stationState("magnet");
      // down it comes, holds still while the iron jumps up, then lifts away
      const y =
        s.p < 0.25
          ? lerp(1.15, 0.3, range(s.p, 0, 0.25))
          : lerp(0.3, 0.95, range(s.p, 0.7, 1));
      mag.position.y = y + Math.sin(t * 1.2) * 0.02 * still;
      mag.rotation.z = wobble("magnet") * 0.25;
      at("magnet", MAGNET, [0.36, y + 0.42, 0]);
      mound.visible = !s.play;
      water.visible = s.play;
      if (s.play)
        tint(waterMat, s.item, s.item === "iron" ? range(s.p, 0.3, 0.7) : 0);

      b.show(s.item === "salt" ? null : s.item);
      if (s.item === "salt") return;
      for (let i = 0; i < b.n; i++) {
        const u = (k: number) => b.r(i, k);
        const a = u(0) * Math.PI * 2;
        let x0, y0, z0;
        if (s.play) {
          const rad = 0.38 * Math.sqrt(u(1));
          x0 = Math.cos(a) * rad;
          z0 = Math.sin(a) * rad;
          y0 = 0.035 + 0.04 * u(2);
        } else {
          const rad = 0.27 * Math.sqrt(u(1));
          x0 = Math.cos(a) * rad;
          z0 = Math.sin(a) * rad;
          y0 =
            0.025 +
            0.096 * Math.sqrt(Math.max(0, 1 - (rad / 0.32) ** 2)) +
            0.01;
        }
        if (s.verdict === "no") {
          b.put(i, x0, y0, z0, BIT[s.item]);
          continue;
        }
        const qi = range(s.p, 0.25 + u(4) * 0.25, 0.25 + u(4) * 0.25 + 0.2);
        const x1 = (i % 2 ? W : -W) + (u(1) - 0.5) * 0.13;
        const z1 = (u(2) - 0.5) * 0.13;
        const y1 = mag.position.y - 0.02 - 0.09 * u(3);
        const arc = Math.sin(qi * Math.PI) * 0.06;
        b.put(
          i,
          lerp(x0, x1, qi),
          lerp(y0, y1, qi) + arc,
          lerp(z0, z1, qi),
          BIT[s.item],
        );
      }
      b.done();
    },
  };
}

function dryStation({ bits, ceramic, puff }: Sep): Part {
  const g = new THREE.Group();
  g.position.set(...DISH);
  mesh(
    lathe([
      [0, 0],
      [0.2, 0],
      [0.45, 0.16],
      [0.5, 0.23],
      [0.47, 0.23],
      [0.42, 0.17],
      [0.19, 0.035],
      [0, 0.035],
    ]),
    ceramic,
    g,
  );
  const waterMat = glassy(CLEAR, 0.34, 0.25);
  const water = mesh(column(1, 0.5), waterMat, g, 0, 0.035, 0);
  water.renderOrder = 1;
  const vapour = Array.from({ length: 5 }, () => {
    const s = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: puff,
        transparent: true,
        depthWrite: false,
        opacity: 0,
      }),
    );
    s.renderOrder = 3;
    g.add(s);
    return s;
  });
  const b = new Bits(34, 35, bits.shapes, bits.mats, g);
  at("salt", DISH, [0.3, 0.12, 0.12]);

  return {
    group: g,
    update: ({ t, still }) => {
      const s = stationState("dry");
      const q = range(s.p, 0.03, 0.9);
      const h = 0.13 * (1 - q);
      water.visible = h > 0.004;
      const rt = 0.19 + 1.7 * h;
      water.scale.set(rt, h, rt);
      tint(waterMat, s.item, 0);
      const on = s.p > 0.02 && s.p < 0.95 ? Math.sin(s.p * Math.PI) : 0;
      vapour.forEach((v, i) => {
        const life = (t * 0.3 * (still || 0.2) + i / vapour.length) % 1;
        v.position.set(
          Math.cos(i * 2.3) * 0.2,
          0.15 + life * 0.8,
          Math.sin(i * 2.3) * 0.15,
        );
        v.scale.setScalar(0.2 + life * 0.35);
        (v.material as THREE.SpriteMaterial).opacity =
          on * 0.35 * Math.sin(life * Math.PI);
      });

      b.show(s.item);
      for (let i = 0; i < b.n; i++) {
        const u = (k: number) => b.r(i, k);
        const a = u(0) * Math.PI * 2;
        let rad, size;
        if (s.item === "salt") {
          // crystals come out of the water as it goes; the middle is left for Pinch
          rad = 0.16 + 0.2 * u(1);
          size =
            BIT.salt *
            (0.7 + 0.6 * u(2)) *
            range(q, 0.25 + u(4) * 0.4, 0.45 + u(4) * 0.4);
        } else {
          rad = 0.3 * Math.sqrt(u(1));
          size = BIT[s.item];
        }
        const y = 0.035 + 0.02 + Math.max(0, rad - 0.19) * 0.6;
        b.put(i, Math.cos(a) * rad, y, Math.sin(a) * rad, size);
      }
      b.done();
    },
  };
}

/* ------------------------------------------------------------------ Pinch */
/** Where Pinch can't just walk: the salt water glass and the drying dish, with the height of their rims. */
const CONTAINERS = [
  { x: SALT_GLASS[0], z: SALT_GLASS[2], r: GLASS_R + 0.05, rim: GLASS_H },
  { x: DISH[0], z: DISH[2], r: 0.5, rim: 0.24 },
];
/** Things Pinch can land on top of: [x0, x1, z0, z1, height]. */
const SURFACES = [
  [HOB[0] - 1.25, HOB[0] + 1.25, HOB[2] - 0.65, HOB[2] + 0.65, 0.1],
  [MOULD[0] - 0.7, MOULD[0] + 0.7, MOULD[2] - 0.31, MOULD[2] + 0.31, 0.12],
  [BAND[0] - 0.58, BAND[0] + 0.58, BAND[2] - 0.25, BAND[2] + 0.25, 0.06],
];
const rimAt = (x: number, z: number) => {
  for (const c of CONTAINERS)
    if (Math.hypot(x - c.x, z - c.z) < c.r) return c.rim;
  return 0;
};
const groundAt = (x: number, z: number) => {
  let h = 0;
  for (const [x0, x1, z0, z1, y] of SURFACES)
    if (x > x0 && x < x1 && z > z0 && z < z1) h = Math.max(h, y);
  return h;
};
const IN_GLASS = v3(KEYS.drop.pinch);
/** Pinch is standing in the salt water. */
export const pinchInGlass = () =>
  pinch.t >= 1 && pinch.pos.distanceTo(IN_GLASS) < 0.05;

const STATION: Record<MethodId, V3> = {
  sieve: SIEVE,
  filter: FUNNEL,
  settle: SETTLE,
  magnet: MAGNET,
  dry: DISH,
};
/** How high above the counter the playground's camera looks at each tool. */
const FOCUS_Y: Record<MethodId, number> = {
  sieve: 0.4,
  filter: 1.0,
  settle: 0.5,
  magnet: 0.6,
  dry: 0.3,
};
/** The point the playground's camera turns to when a tool is tried. */
export const stationFocus = (m: MethodId, out: THREE.Vector3) =>
  out.set(STATION[m][0], FOCUS_Y[m], STATION[m][2]);

/** The clear strip along the front of the counter, where Pinch travels between stations. */
const LANE = 1.5;

function startHop(goal: THREE.Vector3) {
  const P = pinch;
  P.from.copy(P.pos);
  const dx = goal.x - P.pos.x;
  const dz = goal.z - P.pos.z;
  const d = Math.hypot(dx, dz);
  if (Math.abs(dx) > 1.4) {
    // a long way to go: step out to the front of the counter, then hop along it, clear of every glass and pan
    if (Math.abs(P.pos.z - LANE) > 0.2)
      P.to.set(P.pos.x + Math.sign(dx) * 0.35, 0, LANE);
    else {
      const len = Math.min(Math.max(Math.abs(dx) * 0.45, 0.5), 1.9);
      P.to.set(
        P.pos.x + Math.sign(dx) * Math.min(len, Math.abs(dx) - 0.5),
        0,
        LANE,
      );
    }
    P.to.y = groundAt(P.to.x, P.to.z);
  } else {
    const into = rimAt(goal.x, goal.z) > 0;
    let len = Math.min(Math.max(d * 0.45, 0.5), 1.9);
    if (into && d > 0.8) len = Math.min(len, d - 0.62);
    const last = d <= len + 0.1 || (into && d <= 0.8) || d < 0.02;
    if (last) P.to.copy(goal);
    else {
      P.to.set(P.pos.x + (dx / d) * len, 0, P.pos.z + (dz / d) * len);
      P.to.y = groundAt(P.to.x, P.to.z);
    }
  }
  const hop = P.from.distanceTo(P.to);
  const rim = Math.max(rimAt(P.from.x, P.from.z), rimAt(P.to.x, P.to.z));
  P.peak = Math.max(
    0.18 + hop * 0.12,
    rim > 0 ? rim + 0.2 - (P.from.y + P.to.y) / 2 : 0,
  );
  P.dur = 0.26 + hop * 0.07 + (rim > 0 ? 0.2 : 0);
  P.t = 0;
}

const goal = new THREE.Vector3();
/** Pinch hops towards where the story wants Pinch, one hop at a time, and turns to face the reader when still. */
export function movePinch(dt: number, camera: THREE.Vector3, instant: boolean) {
  const k = live.key;
  const P = pinch;
  goal.fromArray(live.target.pinch);
  // in the playground Pinch goes and watches the tool being tried
  if (live.target.user > 0.5 && live.run.n > 0) {
    const s = STATION[live.run.method];
    goal.set(s[0] - 1.0, 0, LANE - 0.1);
  }
  P.scale = Math.max(
    k.shown * lerp(1, live.proc.dry, k.dry),
    1 - live.proc.gone,
  );
  // nobody sees Pinch travel while Pinch is hidden, or on the first frame after a reload
  if (P.scale < 0.02 || instant) {
    P.pos.copy(goal);
    P.t = 1;
  }
  if (P.t >= 1 && P.pos.distanceTo(goal) > 0.02) startHop(goal);
  if (P.t < 1) {
    P.t = Math.min(1, P.t + dt / P.dur);
    const u = P.t;
    P.pos.lerpVectors(P.from, P.to, u);
    P.pos.y += P.peak * 4 * u * (1 - u);
    if (P.t >= 1) {
      P.pos.copy(P.to);
      P.land = 0;
    }
  }
  P.land += dt;
  const tx = P.t < 1 ? P.to.x - P.from.x : camera.x - P.pos.x;
  const tz = P.t < 1 ? P.to.z - P.from.z : camera.z - P.pos.z;
  if (Math.abs(tx) + Math.abs(tz) > 1e-4) {
    let d = Math.atan2(tx, tz) - P.yaw;
    d = Math.atan2(Math.sin(d), Math.cos(d));
    P.yaw += d * (1 - Math.exp(-dt * 9));
  }
}

function pinchPart(): Part {
  const root = new THREE.Group();
  const body = new THREE.Group();
  root.add(body);
  const S = 0.4;
  const cube = mesh(
    new RoundedBoxGeometry(S, S, S, 4, 0.085),
    std("#fbfdff", {
      roughness: 0.22,
      emissive: "#e6f2ff",
      emissiveIntensity: 0.15,
    }),
    body,
  );
  picks.set(cube, "pinch");
  const dark = std("#2a1a12", { roughness: 0.2 });
  const shine = new THREE.MeshBasicMaterial({ color: "#ffffff" });
  const eyes = [-1, 1].map((s) => {
    const e = mesh(
      new THREE.SphereGeometry(0.034, 16, 12).scale(1, 1, 0.5),
      dark,
      body,
      s * 0.068,
      0.035,
      S / 2 + 0.002,
    );
    mesh(new THREE.SphereGeometry(0.011, 8, 6), shine, e, 0.012, 0.014, 0.03);
    return e;
  });
  const smile = mesh(
    new THREE.TorusGeometry(0.045, 0.011, 6, 16, Math.PI),
    dark,
    body,
    0,
    -0.035,
    S / 2 + 0.003,
  );
  smile.rotation.z = Math.PI;
  const blush = new THREE.MeshBasicMaterial({
    color: "#ff9aa8",
    transparent: true,
    opacity: 0.75,
  });
  for (const s of [-1, 1])
    mesh(
      new THREE.CircleGeometry(0.028, 16),
      blush,
      body,
      s * 0.112,
      -0.012,
      S / 2 + 0.002,
    );

  return {
    group: root,
    update: ({ t, still }) => {
      const P = pinch;
      const s = P.scale;
      root.visible = s > 0.005;
      // a hop when tapped, and bouncing for joy at the end
      const age = since("pinch");
      const tap = age < 0.6 ? Math.sin((age / 0.6) * Math.PI) * 0.32 : 0;
      const joy = live.key.happy * Math.abs(Math.sin(t * 3.4)) * 0.12 * still;
      root.position.copy(P.pos);
      root.position.y += tap + joy;
      root.rotation.y =
        P.yaw + (age < 0.6 ? smooth(age / 0.6) * Math.PI * 2 : 0);
      // squash on landing, stretch in the air, breathe while standing
      const squash =
        P.land < 0.22 ? Math.sin((P.land / 0.22) * Math.PI) * 0.16 : 0;
      const stretch = P.t < 1 ? Math.sin(P.t * Math.PI) * 0.1 : 0;
      const breathe = 1 + Math.sin(t * 2.2) * 0.015 * still;
      const sy = (1 - squash + stretch) * breathe;
      const sx = 1 + squash * 0.5 - stretch * 0.4;
      body.scale.set(s * sx, s * sy, s * sx);
      body.position.y = (S / 2) * s * sy;
      const blink = (t + 0.4) % 3.7 < 0.12 ? 0.15 : 1;
      eyes.forEach((e) => (e.scale.y = blink));
      anchor.pinch.copy(root.position).y += S * s * sy + 0.1;
    },
  };
}

/* ------------------------------------------------------------------ the whole kitchen */
export type Kitchen = {
  root: THREE.Group;
  update: (f: Frame) => void;
};

/** Where a label points this frame. */
export const labelPoint = (id: LabelId) => anchor[id];

export function buildKitchen(): Kitchen {
  const root = new THREE.Group();
  const puff = puffTexture();
  const glass = glassy("#eef9ff", 0.12, 0.6);
  const ceramic = std("#fbf8f1", { roughness: 0.35 });
  const bits = bitParts();
  const sep: Sep = { glass, bits, puff, ceramic };
  const parts = [
    room(),
    potStation(puff),
    bandStation(),
    crock(),
    jarAndCup(glass),
    stove(),
    glasses(glass, bits),
    sieveStation(sep),
    filterStation(sep),
    settleStation(sep),
    magnetStation(sep),
    dryStation(sep),
    pinchPart(),
  ];
  for (const p of parts) root.add(p.group);
  // everything solid casts a shadow; see-through things don't
  root.traverse((o) => {
    if (!(o instanceof THREE.Mesh)) return;
    const m = o.material as THREE.Material;
    o.castShadow =
      !m.transparent && !(o.material instanceof THREE.MeshBasicMaterial);
    o.receiveShadow = true;
  });
  return {
    root,
    update: (f) => {
      for (const p of parts) p.update?.(f);
    },
  };
}
