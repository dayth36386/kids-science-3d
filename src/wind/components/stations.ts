// The stations on the beach, built once when the stage starts, each where room.ts puts it: the beach hut with its
// windsock, pinwheel, beach ball and wind chime; the patch of hot sand and the hot-air balloon; the big picture of
// air going round between the sea and the land, with a thermometer on each side and kites on the sand; the pier
// and the fishing boats; a garden bush that gathers dew; and the weather post with its compass. Each station reads
// the weather in world.ts every frame and moves its own things.
import * as THREE from "three";
import * as sound from "@/wind/lib/audio";
import type { KeyName, LabelId } from "@/wind/lib/keys";
import {
  AT_SEA_X,
  BALL,
  BALLOON,
  BREEZE,
  FOG,
  GARDEN,
  groundY,
  HOT,
  HUT,
  KITES,
  LAND_T,
  MOORED_X,
  PIER,
  PINWHEEL,
  POST,
  SEA_T,
  WINDSOCK,
  type V3,
} from "@/wind/lib/room";
import { beachPart, puff, tone } from "./beach";
import { guidePart, kit } from "./guide";
import {
  anchor,
  at,
  ball,
  box,
  curve,
  Flow,
  glow,
  mesh,
  std,
  taperTube,
  type Frame,
  type Part,
} from "./parts";
import {
  balloonTexture,
  compassTexture,
  plankTexture,
  sockTexture,
  thatchTexture,
} from "./textures";
import { air, ease, live, ORDER, picks, rng, since, storyName } from "./world";

/* ------------------------------------------------------------------ helpers */

const vec = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

/** Marks a thing and everything on it as something a tap can land on. */
function pickable(o: THREE.Object3D, id: string) {
  o.traverse((m) => m instanceof THREE.Mesh && picks.set(m, id));
}

const isAt = (...names: KeyName[]) => names.includes(storyName());
/** How far the story has got, as a place in ORDER. */
const storyAt = () => live.story;
const index = (name: KeyName) => ORDER.indexOf(name);

/** Sets a label's point only while the reader is at one of `names`, so stations that share a label don't fight. */
function mark(names: KeyName[], id: LabelId, p: THREE.Vector3, off: V3) {
  if (isAt(...names)) at(id, p, off);
}

/** A station's things, set at `origin`, with a helper for turning its own points into room points. */
function station(origin: V3) {
  const group = new THREE.Group();
  group.position.set(...origin);
  const o = new THREE.Vector3(...origin);
  const tmp = new THREE.Vector3();
  return { group, world: (p: THREE.Vector3) => tmp.copy(p).add(o) };
}

/** The colours of air in the pictures: cool blue, warm orange. */
const COOL = new THREE.Color("#4fb0ff");
const WARM = new THREE.Color("#ff7a2f");
const smoothstep = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

/* ------------------------------------------------------------------ a windsock */

/**
 * A windsock on a pole: a striped cloth tube that swings round to point the way the wind is going, and hangs down
 * limp when the wind drops.
 */
function windsock(height: number, len: number) {
  const group = new THREE.Group();
  const metal = std("#d9dde2", { metalness: 0.6, roughness: 0.35 });
  mesh(
    new THREE.CylinderGeometry(0.035, 0.05, height, 10),
    metal,
    group,
    0,
    height / 2,
    0,
  );
  mesh(ball(0.06, 10, 8), metal, group, 0, height + 0.03, 0);
  const pivot = new THREE.Group();
  pivot.position.set(0, height - 0.05, 0);
  group.add(pivot);
  const r0 = len * 0.2;
  const geo = new THREE.CylinderGeometry(r0 * 0.45, r0, len, 16, 8, true);
  geo.rotateZ(-Math.PI / 2);
  geo.translate(len / 2 + 0.06, 0, 0);
  const cloth = new THREE.MeshStandardMaterial({
    map: sockTexture(),
    side: THREE.DoubleSide,
    roughness: 0.8,
  });
  const sock = mesh(geo, cloth, pivot);
  const base = (geo.attributes.position.array as Float32Array).slice();
  // a stiff ring holds the mouth open
  const ring = mesh(
    new THREE.TorusGeometry(r0, 0.012, 6, 20),
    metal,
    pivot,
    0.06,
    0,
    0,
  );
  ring.rotation.y = Math.PI / 2;
  mesh(
    new THREE.CylinderGeometry(0.01, 0.01, 0.08, 6),
    metal,
    pivot,
    0.03,
    0,
    0,
  ).rotation.z = Math.PI / 2;
  let yaw = 0;
  return {
    group,
    sock,
    tip: () => sock.localToWorld(new THREE.Vector3(len * 0.7, 0, 0)),
    update(t: number, still: number, kick: number) {
      const g = Math.min(1, air.gust * 1.15 + kick);
      if (air.gust > 0.05)
        yaw += (Math.atan2(-air.windZ, air.windX) - yaw) * 0.05;
      const flap = still ? Math.sin(t * (5 + 7 * g)) * 0.06 * (0.3 + g) : 0;
      pivot.rotation.set(0, yaw + flap * 0.5, -(1 - g) * 1.25 + flap, "YXZ");
      // the cloth ripples along its length
      const p = sock.geometry.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < p.count; i++) {
        const x = base[i * 3];
        const u = x / len;
        const w = still
          ? Math.sin(t * (8 + 6 * g) - u * 7) * 0.035 * u * (0.4 + g)
          : 0;
        p.setXYZ(i, x, base[i * 3 + 1] + w, base[i * 3 + 2] + w * 0.6);
      }
      p.needsUpdate = true;
    },
  };
}

/* ------------------------------------------------------------------ the beach hut */

function hutStation(): Part {
  const { group } = station(HUT);
  const wood = std("#9a6b43", { map: plankTexture([1, 2]), roughness: 0.85 });
  const post = std("#6e4a2c", { roughness: 0.85 });
  // a raised floor on four posts, and a steep thatched roof
  const W = 2.4;
  const D = 2.0;
  for (const sx of [-1, 1])
    for (const sz of [-1, 1])
      mesh(
        new THREE.CylinderGeometry(0.06, 0.07, 2.3, 8),
        post,
        group,
        (sx * W) / 2,
        1.15,
        (sz * D) / 2,
      );
  mesh(box(W + 0.2, 0.1, D + 0.2, 0.02), wood, group, 0, 0.45, 0);
  const roof = new THREE.Mesh(
    new THREE.ConeGeometry(2.25, 1.4, 4, 1),
    new THREE.MeshStandardMaterial({
      map: thatchTexture([3, 2]),
      roughness: 0.95,
      side: THREE.DoubleSide,
    }),
  );
  roof.rotation.y = Math.PI / 4;
  roof.scale.set(1.12, 1, 0.95);
  roof.position.set(0, 2.95, 0);
  group.add(roof);
  // a bench along the back
  mesh(box(W - 0.3, 0.06, 0.4, 0.02), wood, group, 0, 0.9, -D / 2 + 0.3);
  for (const x of [-0.9, 0.9])
    mesh(box(0.06, 0.4, 0.06, 0.01), post, group, x, 0.7, -D / 2 + 0.3);

  // the wind chime, hanging from the front corner of the roof
  const chime = new THREE.Group();
  chime.position.set(-W / 2 - 0.05, 2.25, D / 2 + 0.05);
  group.add(chime);
  mesh(
    new THREE.CylinderGeometry(0.12, 0.12, 0.025, 16),
    std("#7a4b2a"),
    chime,
    0,
    -0.18,
    0,
  );
  const thread = new THREE.LineBasicMaterial({ color: "#3a3028" });
  const brass = std("#cdb48a", { metalness: 0.85, roughness: 0.25 });
  const tubes: THREE.Group[] = [];
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    const swing = new THREE.Group();
    swing.position.set(Math.cos(a) * 0.08, -0.19, Math.sin(a) * 0.08);
    chime.add(swing);
    const len = 0.22 + i * 0.05;
    swing.add(
      new THREE.Line(
        new THREE.BufferGeometry().setFromPoints([
          vec(0, 0, 0),
          vec(0, -0.06, 0),
        ]),
        thread,
      ),
    );
    mesh(
      new THREE.CylinderGeometry(0.012, 0.012, len, 8),
      brass,
      swing,
      0,
      -0.06 - len / 2,
      0,
    );
    tubes.push(swing);
  }
  chime.add(
    new THREE.Line(
      new THREE.BufferGeometry().setFromPoints([
        vec(0, 0, 0),
        vec(0, -0.18, 0),
      ]),
      thread,
    ),
  );
  pickable(chime, "chime");

  // the pinwheel, stuck in the sand on a stick, turned half towards the sea where the wind comes from
  const pinRoot = new THREE.Group();
  pinRoot.position.set(...PINWHEEL);
  const stickH = 1.05;
  mesh(
    new THREE.CylinderGeometry(0.012, 0.014, stickH, 6),
    std("#f1e6cf"),
    pinRoot,
    0,
    stickH / 2,
    0,
  );
  const wheel = new THREE.Group();
  wheel.position.set(0, stickH, 0.03);
  wheel.rotation.y = -0.75;
  pinRoot.add(wheel);
  const spinner = new THREE.Group();
  wheel.add(spinner);
  const blade = new THREE.BufferGeometry();
  blade.setAttribute(
    "position",
    new THREE.Float32BufferAttribute(
      [
        0, 0, 0, 0.2, 0.02, 0.02, 0.02, 0.2, -0.05, 0, 0, 0, 0.02, 0.2, -0.05,
        0.12, 0.14, 0.04,
      ],
      3,
    ),
  );
  blade.computeVertexNormals();
  for (const [i, c] of ["#e83a2e", "#ffc832", "#2f80e0", "#36b37e"].entries()) {
    const b = mesh(
      blade,
      std(c, { side: THREE.DoubleSide, roughness: 0.5 }),
      spinner,
    );
    b.rotation.z = (i * Math.PI) / 2;
  }
  mesh(ball(0.022, 10, 8), std("#ffffff"), spinner, 0, 0, 0.02);
  pickable(pinRoot, "pinwheel");

  // the beach ball, blown up tight
  const ballGeo = ball(0.3, 32, 20);
  const bc = new Float32Array(ballGeo.attributes.position.count * 3);
  const colors = [
    "#e83a2e",
    "#ffffff",
    "#2f80e0",
    "#ffffff",
    "#ffc832",
    "#ffffff",
  ].map((h) => new THREE.Color(h));
  const bp = ballGeo.attributes.position;
  for (let i = 0; i < bp.count; i++) {
    const x = bp.getX(i);
    const y = bp.getY(i);
    const z = bp.getZ(i);
    const k =
      Math.floor(((Math.atan2(z, x) + Math.PI) / (Math.PI * 2)) * 6) % 6;
    const c = Math.abs(y) > 0.27 ? colors[1] : colors[k];
    bc.set([c.r, c.g, c.b], i * 3);
  }
  ballGeo.setAttribute("color", new THREE.BufferAttribute(bc, 3));
  const beachBall = new THREE.Mesh(
    ballGeo,
    new THREE.MeshPhysicalMaterial({
      vertexColors: true,
      roughness: 0.3,
      clearcoat: 0.6,
    }),
  );
  const ballRoot = new THREE.Group();
  ballRoot.position.set(...BALL);
  ballRoot.add(beachBall);
  beachBall.position.y = 0.3;
  pickable(beachBall, "ball");

  const sock = windsock(2.6, 1.1);
  sock.group.position.set(...WINDSOCK);
  pickable(sock.group, "windsock");

  const root = new THREE.Group();
  root.add(group, pinRoot, ballRoot, sock.group);

  let spin = 0;
  let roll = 0;
  return {
    group: root,
    update: ({ t, dt, still }) => {
      // the pinwheel spins with the wind, and whirls after a tap or a puff
      const puffed = since("pinwheel") < 2.5 ? 1 - since("pinwheel") / 2.5 : 0;
      spin +=
        dt * (0.6 + 16 * air.gust + 22 * puffed) * (still || puffed ? 1 : 0);
      spinner.rotation.z = -spin;
      mark(["wind"], "pinwheel", pinRoot.position, [0, stickH + 0.25, 0]);

      // the ball rocks in the wind, and bounces after a tap
      const tap = since("ball");
      const hop =
        tap < 1.6
          ? Math.abs(Math.sin(tap * 7)) * 0.45 * Math.pow(1 - tap / 1.6, 2)
          : 0;
      roll = ease(
        roll,
        (still ? Math.sin(t * 1.4) * 0.05 : 0) + air.windX * 0.08,
        3,
        dt,
      );
      beachBall.position.y = 0.3 + hop;
      beachBall.rotation.z = -roll * 2;
      beachBall.scale.set(1 + (hop < 0.02 && tap < 1.6 ? 0.06 : 0), 1, 1);
      mark(["air"], "ball", ballRoot.position, [0, 0.72, 0]);

      sock.update(
        t,
        still,
        since("windsock") < 1.5 ? 0.6 * (1 - since("windsock") / 1.5) : 0,
      );
      mark(["wind"], "windsock", sock.tip(), [0, 0.25, 0]);

      // the chime's tubes swing in the wind, and clash after a tap
      const rung = since("chime") < 2 ? 1 - since("chime") / 2 : 0;
      for (const [i, tb] of tubes.entries()) {
        const a = still
          ? Math.sin(t * (2.4 + i * 0.4) + i) *
            (0.04 + 0.22 * air.gust + 0.4 * rung)
          : 0;
        tb.rotation.set(a * 0.6, 0, a + air.windX * 0.12);
      }
    },
  };
}

/* ------------------------------------------------------------------ hot sand and warm air */

/** How much a station's pictures show: eased towards 1 while the reader is at one of `names`. */
function shown(names: KeyName[]) {
  let v = 0;
  return (dt: number) => (v = ease(v, isAt(...names) ? 1 : 0, 3, dt));
}

function hotStation(): Part {
  const { group, world } = station(HOT);
  // the hottest sand glows a little orange in the picture
  const patchMat = new THREE.MeshBasicMaterial({
    color: "#ff8a3d",
    transparent: true,
    opacity: 0,
    depthWrite: false,
  });
  const patchGeo = new THREE.CircleGeometry(1.3, 40);
  patchGeo.rotateX(-Math.PI / 2);
  const patch = mesh(patchGeo, patchMat, group, 0, 0.02, 0);
  patch.renderOrder = 3;
  patch.userData.noShadow = true;

  // a towel and a pair of flip-flops, for the size of things
  const towel = mesh(
    box(0.7, 0.015, 1.4, 0.005),
    std("#2f8fd6", { roughness: 0.9 }),
    group,
    1.6,
    0.01,
    0.5,
  );
  towel.rotation.y = 0.3;
  mesh(
    box(0.7, 0.016, 0.12, 0.005),
    std("#ffffff", { roughness: 0.9 }),
    group,
    1.6,
    0.012,
    0.5,
  ).rotation.y = 0.3;
  for (const [x, z] of [
    [-0.9, 0.9],
    [-0.72, 0.95],
  ]) {
    const f = mesh(
      box(0.1, 0.02, 0.26, 0.04),
      std("#ff5c8a"),
      group,
      x,
      0.012,
      z,
    );
    f.rotation.y = -0.2;
  }

  // warm air shimmering up off the sand: soft warm wisps that rise, sway and fade
  const wisps: THREE.Sprite[] = [];
  const r = rng(51);
  for (let i = 0; i < 16; i++) {
    const s = puff(i, 0.9, 0);
    s.position.set((r() - 0.5) * 1.8, 0.2, (r() - 0.5) * 1.6);
    s.material.color.set("#ffb27a");
    s.userData.phase = r();
    group.add(s);
    wisps.push(s);
  }

  // arrows of warm air going straight up over the sand
  const warmTint = (_u: number, c: THREE.Color) => c.copy(WARM);
  const risers = [-0.5, 0.1, 0.6].map(
    (x, i) =>
      new Flow(
        group,
        curve([
          vec(x, 0.25, i * 0.2 - 0.2),
          vec(x * 1.1, 1.4, i * 0.2 - 0.2),
          vec(x * 1.3, 2.7, i * 0.2 - 0.2),
        ]),
        4,
        0.3,
        warmTint,
      ),
  );
  // cool air from the sea, sliding along the sand to take the warm air's place, then rising too
  const inflow = new Flow(
    group,
    curve([
      vec(-HOT[0] - 3.5, 0.5 - HOT[1], 0.2),
      vec(-HOT[0] * 0.5, 0.45 - HOT[1] * 0.5, 0.2),
      vec(-1.2, 0.35, 0.2),
      vec(-0.15, 0.6, 0.2),
      vec(0.05, 1.6, 0.2),
      vec(0.1, 2.9, 0.2),
    ]),
    16,
    0.34,
    (u, c) => c.copy(COOL).lerp(WARM, smoothstep(0.55, 0.75, u)),
  );
  const heat = shown(["heat", "rise", "fill"]);
  const rise = shown(["rise", "fill"]);
  const fill = shown(["fill"]);
  return {
    group,
    update: ({ t, dt, still }) => {
      const h = heat(dt);
      const hot = h * Math.min(1, air.day * 1.2);
      patchMat.opacity = 0.1 * hot;
      const tt = still ? t : 0.5;
      for (const s of wisps) {
        const u = (s.userData.phase + tt * 0.22) % 1;
        s.position.y = 0.15 + u * 1.8;
        s.position.x += still
          ? Math.sin(t * 2 + s.userData.phase * 9) * 0.002
          : 0;
        s.material.opacity = 0.22 * hot * Math.sin(u * Math.PI);
        s.scale.set(0.7 + u * 0.8, 0.5 + u * 0.5, 1);
        s.visible = hot > 0.01;
      }
      const rr = rise(dt);
      for (const f of risers)
        f.update(dt * (still ? 1 : 0), 0.9, rr * (1 - fill(0) * 0.5));
      const ff = fill(dt);
      inflow.update(dt * (still ? 1 : 0), 1.1, ff);
      mark(["heat"], "hotSand", world(vec(0.2, 0.05, 0.4)), [0, 0.1, 0]);
      mark(["heat"], "warmAir", world(vec(-0.2, 1.4, 0)), [0, 0, 0]);
      mark(["rise"], "rising", world(vec(0.1, 2.3, 0)), [0, 0, 0]);
      mark(["fill"], "coolIn", world(vec(-3.2, 0.45, 0.2)), [0, 0.25, 0]);
      mark(["fill"], "wind", world(vec(-1.6, 0.4, 0.2)), [0, -0.3, 0]);
    },
  };
}

/* ------------------------------------------------------------------ the hot-air balloon */

/**
 * A small hot-air balloon: striped gores on a teardrop envelope, a wicker basket on ropes, and a burner whose
 * flame roars when it fires. It sits on the sand, goes up when the warm-air steps begin, and later drifts away
 * inland on the sea breeze.
 */
function balloonStation(): Part {
  const group = new THREE.Group();
  group.position.set(...BALLOON);
  const craft = new THREE.Group();
  group.add(craft);
  const pts: THREE.Vector2[] = [];
  for (let i = 0; i <= 24; i++) {
    const u = i / 24;
    // from the mouth at the bottom up to the crown
    const y = u * 2.6;
    const rad =
      u < 0.25
        ? 0.28 + (u / 0.25) * 0.62
        : 0.9 +
          0.38 * Math.sin(((u - 0.25) / 0.75) * Math.PI * 0.9) -
          (u > 0.85 ? (u - 0.85) * 4 : 0);
    pts.push(new THREE.Vector2(Math.max(0.02, rad), y));
  }
  const env = mesh(
    new THREE.LatheGeometry(pts, 36),
    new THREE.MeshStandardMaterial({
      map: balloonTexture(),
      roughness: 0.6,
      side: THREE.DoubleSide,
    }),
    craft,
    0,
    1.05,
    0,
  );
  const basket = mesh(
    box(0.42, 0.34, 0.42, 0.04),
    std("#9b7445", { roughness: 0.95 }),
    craft,
    0,
    0.17,
    0,
  );
  mesh(box(0.46, 0.05, 0.46, 0.02), std("#6e4f2c"), craft, 0, 0.35, 0);
  const rope = new THREE.LineBasicMaterial({ color: "#5a4632" });
  for (const [x, z] of [
    [-1, -1],
    [1, -1],
    [1, 1],
    [-1, 1],
  ])
    craft.add(
      new THREE.Line(
        new THREE.BufferGeometry().setFromPoints([
          vec(x * 0.2, 0.36, z * 0.2),
          vec(x * 0.22, 1.1, z * 0.22),
        ]),
        rope,
      ),
    );
  mesh(
    new THREE.CylinderGeometry(0.06, 0.08, 0.1, 10),
    std("#8a8f96", { metalness: 0.8, roughness: 0.3 }),
    craft,
    0,
    0.72,
    0,
  );
  const flameMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color("#ffb347").multiplyScalar(3),
    transparent: true,
    opacity: 0.9,
  });
  const flame = mesh(
    new THREE.ConeGeometry(0.07, 0.38, 10),
    flameMat,
    craft,
    0,
    0.95,
    0,
  );
  const flameGlow = glow("#ffa040", 1.1);
  flameGlow.position.set(0, 0.95, 0);
  craft.add(flameGlow);
  // the tether rope to a peg in the sand, while it waits to go up
  const tetherGeo = new THREE.BufferGeometry().setFromPoints([
    vec(0, 0, 0),
    vec(0, 0, 0),
  ]);
  const tether = new THREE.Line(tetherGeo, rope);
  tether.frustumCulled = false;
  group.add(tether);
  mesh(
    new THREE.CylinderGeometry(0.02, 0.02, 0.2, 6),
    std("#6e4a2c"),
    group,
    0.9,
    0.05,
    0.4,
  );
  pickable(craft, "balloon");

  let lift = 0;
  let away = 0;
  let full = 0;
  return {
    group,
    update: ({ t, dt, still }) => {
      const now = storyAt();
      const goUp = now >= index("rise") ? 1 : 0;
      const goAway = now > index("fill") && now < index("finale") ? 1 : 0;
      const blow = now >= index("heat") ? 1 : 0;
      full = ease(full, blow, 1.2, dt);
      lift = ease(lift, goUp, 0.9, dt);
      away = ease(away, goAway, 0.35, dt);
      if (!live.started || !still) {
        lift = goUp;
        away = goAway;
        full = blow;
      }
      // laid out flat on the sand until the warm-air steps, when the burner fills it
      env.scale.set(0.35 + 0.65 * full, 0.08 + 0.92 * full, 0.35 + 0.65 * full);
      env.position.y = 0.2 + 0.85 * full;
      craft.visible = full > 0.02 && away < 0.97;
      const bob = still ? Math.sin(t * 0.9) * 0.08 * lift : 0;
      craft.position.set(
        away * 40 + Math.max(0, air.windX) * away * 10,
        lift * 2.6 + away * 22 + bob,
        -away * 12,
      );
      // the burner fires while it climbs, and roars after a tap
      const tap = since("balloon");
      const firing =
        (lift > 0.02 && lift < 0.9 ? 1 : 0) +
        (full > 0.05 && full < 0.9 ? 1 : 0) +
        (tap < 1.3 ? 1 : 0) +
        (still ? (Math.sin(t * 0.7) > 0.85 ? 1 : 0) : 0);
      const f =
        Math.min(1, firing) * (still ? 0.8 + 0.2 * Math.sin(t * 40) : 1);
      flame.scale.set(1, 0.2 + 1.2 * f, 1);
      flame.visible = f > 0.05;
      flameGlow.material.opacity = 0.9 * f;
      // tethered while on the sand
      const p = tether.geometry.attributes.position as THREE.BufferAttribute;
      p.setXYZ(0, 0.9, 0.12, 0.4);
      p.setXYZ(1, craft.position.x, craft.position.y + 0.3, craft.position.z);
      p.needsUpdate = true;
      tether.visible = away < 0.05;
      mark(
        ["rise"],
        "balloon",
        craft.position.clone().add(group.position),
        [0, 3.9, 0],
      );
      void basket;
    },
  };
}

/* ------------------------------------------------------------------ the breeze, between the sea and the land */

/**
 * A thermometer on a post: a white board, a glass tube with a red column that rises and falls with the warmth, and
 * a red bulb at the bottom.
 */
function thermometer(postH: number) {
  const group = new THREE.Group();
  mesh(
    new THREE.CylinderGeometry(0.05, 0.06, postH, 8),
    std("#e8e4dc"),
    group,
    0,
    postH / 2,
    0,
  );
  const board = new THREE.Group();
  board.position.set(0, postH, 0.06);
  group.add(board);
  mesh(
    box(0.34, 1.5, 0.06, 0.05),
    std("#fbfaf6", { roughness: 0.5 }),
    board,
    0,
    0.75,
    0,
  );
  const glass = new THREE.MeshPhysicalMaterial({
    color: "#ffffff",
    roughness: 0.05,
    transparent: true,
    opacity: 0.35,
    clearcoat: 1,
  });
  mesh(
    new THREE.CylinderGeometry(0.04, 0.04, 1.2, 12),
    glass,
    board,
    0,
    0.82,
    0.05,
  );
  const red = new THREE.MeshStandardMaterial({
    color: "#e0262b",
    emissive: "#e0262b",
    emissiveIntensity: 0.25,
    roughness: 0.4,
  });
  mesh(ball(0.075, 16, 12), red, board, 0, 0.17, 0.05);
  const colGeo = new THREE.CylinderGeometry(0.022, 0.022, 1, 10);
  colGeo.translate(0, 0.5, 0);
  const column = mesh(colGeo, red, board, 0, 0.22, 0.05);
  const tick = std("#3a4656");
  for (let i = 0; i <= 8; i++)
    mesh(
      new THREE.BoxGeometry(i % 2 ? 0.05 : 0.09, 0.008, 0.01),
      tick,
      board,
      -0.1,
      0.27 + i * 0.13,
      0.035,
    );
  return {
    group,
    top: () => board.localToWorld(vec(0, 1.55, 0)),
    /** sets the column for a warmth in °C */
    set(temp: number) {
      column.scale.y = Math.min(
        1.08,
        Math.max(0.05, ((temp - 22) / 14) * 1.05),
      );
    },
  };
}

/** The anchored kites on the sand: they climb into the sky when the wind blows, and sink to the sand in a calm. */
function kitesPart() {
  const group = new THREE.Group();
  group.position.set(...KITES);
  const colors = ["#2f80e0", "#ffc832", "#36b37e"];
  const kites = colors.map((c, i) => {
    const k = new THREE.Group();
    const shape = new THREE.Shape();
    shape.moveTo(0, 0.3);
    shape.lineTo(0.22, 0.05);
    shape.lineTo(0, -0.32);
    shape.lineTo(-0.22, 0.05);
    shape.closePath();
    mesh(
      new THREE.ShapeGeometry(shape),
      std(c, { side: THREE.DoubleSide, roughness: 0.7 }),
      k,
    );
    const tail = new THREE.Mesh(
      new THREE.PlaneGeometry(0.04, 0.9, 1, 8).translate(0, -0.77, 0),
      std(i === 1 ? "#e83a2e" : "#ffffff", { side: THREE.DoubleSide }),
    );
    k.add(tail);
    group.add(k);
    const string = new THREE.Line(
      new THREE.BufferGeometry().setFromPoints(
        Array.from({ length: 12 }, () => vec(0, 0, 0)),
      ),
      new THREE.LineBasicMaterial({
        color: "#f4f1ea",
        transparent: true,
        opacity: 0.8,
      }),
    );
    string.frustumCulled = false;
    group.add(string);
    mesh(
      new THREE.CylinderGeometry(0.02, 0.02, 0.3, 6),
      std("#6e4a2c"),
      group,
      0,
      0.1,
      (i - 1) * 1.1,
    );
    pickable(k, "kites");
    return {
      k,
      tail,
      string,
      z: (i - 1) * 1.1,
      len: 3.4 + i * 0.6,
      phase: i * 2.1,
    };
  });
  const p = new THREE.Vector3();
  const mid = new THREE.Vector3();
  return {
    group,
    lead: () => kites[1].k.position.clone().add(group.position),
    update(t: number, still: number) {
      const strength = Math.min(1, air.gust * 1.3) * Math.min(1, air.day * 1.5);
      // the children take their kites home at dusk
      group.visible = air.day > 0.3;
      const dx = air.gust > 0.02 ? air.windX / air.gust : 1;
      const dz = air.gust > 0.02 ? air.windZ / air.gust : 0;
      for (const k of kites) {
        const climb = 0.06 + 0.62 * strength;
        const sway = still ? Math.sin(t * 1.1 + k.phase) * 0.35 * strength : 0;
        const reach = k.len * Math.cos(climb);
        p.set(
          dx * reach + -dz * sway,
          Math.max(0.05, k.len * Math.sin(climb)),
          k.z + dz * reach + dx * sway,
        );
        k.k.position.copy(p);
        k.k.lookAt(live.eye);
        k.k.rotateZ(
          -air.windX * 0.25 + (still ? Math.sin(t * 2 + k.phase) * 0.1 : 0),
        );
        k.tail.rotation.z = still ? Math.sin(t * 5 + k.phase) * 0.25 : 0;
        // the string sags from the peg up to the kite
        const pos = k.string.geometry.attributes
          .position as THREE.BufferAttribute;
        mid.set(p.x * 0.5, p.y * 0.35, (k.z + p.z) * 0.5);
        for (let i = 0; i < 12; i++) {
          const u = i / 11;
          const a = (1 - u) * (1 - u);
          const b = 2 * (1 - u) * u;
          const c = u * u;
          pos.setXYZ(
            i,
            b * mid.x + c * p.x,
            0.2 * a + b * mid.y + c * p.y,
            a * k.z + b * mid.z + c * p.z,
          );
        }
        pos.needsUpdate = true;
        k.string.visible = true;
      }
    },
  };
}

/**
 * A lifeguard's flag on a tall pole: red over yellow. It streams out downwind in a breeze and hangs limp in a calm,
 * so the flag on the beach always shows which way the wind goes.
 */
function flagPart(x: number, z: number) {
  const group = new THREE.Group();
  group.position.set(x, groundY(x, z), z);
  const H = 3.4;
  mesh(
    new THREE.CylinderGeometry(0.03, 0.045, H, 8),
    std("#f3f3f0"),
    group,
    0,
    H / 2,
    0,
  );
  const L = 0.95;
  const T = 0.62;
  const geo = new THREE.PlaneGeometry(L, T, 12, 6);
  const cols = new Float32Array(geo.attributes.position.count * 3);
  const red = new THREE.Color("#d8282b");
  const yellow = new THREE.Color("#ffd23f");
  const gp = geo.attributes.position;
  for (let i = 0; i < gp.count; i++) {
    // the cloth is red above its diagonal and yellow below it
    const u = gp.getX(i) / L + 0.5;
    const v = gp.getY(i) / T + 0.5;
    const c = v > 1 - u ? red : yellow;
    cols.set([c.r, c.g, c.b], i * 3);
  }
  geo.setAttribute("color", new THREE.BufferAttribute(cols, 3));
  const cloth = mesh(
    geo,
    new THREE.MeshStandardMaterial({
      vertexColors: true,
      side: THREE.DoubleSide,
      roughness: 0.8,
    }),
    group,
  );
  const uv = Array.from({ length: gp.count }, (_, i) => [
    gp.getX(i) / L + 0.5,
    gp.getY(i) / T + 0.5,
  ]);
  return {
    group,
    top: () => group.position.clone().add(vec(0, H, 0)),
    update(t: number, still: number) {
      const g = Math.min(1, air.gust * 1.2);
      const yaw = air.gust > 0.02 ? Math.atan2(-air.windZ, air.windX) : 0;
      const droop = (1 - g) * 1.3;
      const p = cloth.geometry.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < p.count; i++) {
        const [u, v] = uv[i];
        const along = u * L;
        const wave = still
          ? Math.sin(t * (6 + 6 * g) - u * 7) * 0.07 * u * (0.3 + g)
          : 0;
        const ox = along * Math.cos(droop);
        const oy = H - 0.05 - (1 - v) * T - along * Math.sin(droop);
        p.setXYZ(
          i,
          ox * Math.cos(yaw) + wave * Math.sin(yaw),
          oy,
          -ox * Math.sin(yaw) + wave * Math.cos(yaw),
        );
      }
      p.needsUpdate = true;
      cloth.geometry.computeVertexNormals();
    },
  };
}

function breezeStation(): Part {
  const group = new THREE.Group();
  const z = BREEZE[2];
  // the loop that air goes round: low over the sand and the sea, rising on one side and sinking on the other
  const loop = new THREE.CatmullRomCurve3(
    [
      vec(-7, 0.75, z),
      vec(0, 0.65, z),
      vec(7, 0.95, z),
      vec(8.3, 3, z),
      vec(7, 5.2, z),
      vec(0, 5.6, z),
      vec(-7, 5.2, z),
      vec(-8.3, 3, z),
    ],
    true,
    "centripetal",
  );
  let warmSide = 1;
  const flow = new Flow(
    group,
    loop,
    46,
    0.5,
    (u, c) => {
      const x = loop.getPointAt(u).x * warmSide;
      return c.copy(COOL).lerp(WARM, smoothstep(-5, 6, x));
    },
    true,
  );
  // a faint track under the arrows, so the loop reads as one path
  const track = mesh(
    new THREE.TubeGeometry(loop, 120, 0.05, 6, true),
    new THREE.MeshBasicMaterial({
      color: "#ffffff",
      transparent: true,
      opacity: 0,
      depthWrite: false,
    }),
    group,
  );
  track.renderOrder = 5;
  track.userData.noShadow = true;

  const land = thermometer(0.9);
  land.group.position.set(...LAND_T);
  group.add(land.group);
  // the sea thermometer rides on an orange buoy
  const buoy = new THREE.Group();
  buoy.position.set(...SEA_T);
  group.add(buoy);
  mesh(
    new THREE.CylinderGeometry(0.42, 0.5, 0.5, 18),
    std("#ff6a1f", { roughness: 0.5 }),
    buoy,
    0,
    0.1,
    0,
  );
  mesh(
    new THREE.TorusGeometry(0.47, 0.04, 6, 24),
    std("#ffffff"),
    buoy,
    0,
    0.3,
    0,
  ).rotation.x = Math.PI / 2;
  const sea = thermometer(0.5);
  sea.group.position.y = 0.3;
  buoy.add(sea.group);

  const kites = kitesPart();
  group.add(kites.group);
  const flag = flagPart(1.1, -11.6);
  group.add(flag.group);
  pickable(flag.group, "windsock");

  const show = shown(["seaBreeze", "landBreeze", "play"]);
  return {
    group,
    update: ({ t, dt, still }) => {
      warmSide = air.breeze >= 0 ? 1 : -1;
      const s = show(dt);
      const strength = s * Math.min(1, Math.abs(air.breeze) * 1.6 + 0.15);
      flow.update(dt * (still ? 1 : 0), air.breeze * 2.6, strength);
      (track.material as THREE.MeshBasicMaterial).opacity = 0.18 * s;
      land.set(air.land);
      sea.set(air.sea);
      buoy.position.y = still ? Math.sin(t * 1.2) * 0.06 : 0;
      buoy.rotation.z = still ? Math.sin(t * 0.9) * 0.05 : 0;
      kites.update(t, still);
      flag.update(t, still);

      const lt = land.top();
      const st = sea.top();
      mark(["seaBreeze"], "landWarm", lt, [0, 0.15, 0]);
      mark(["seaBreeze"], "seaCool", st, [0, 0.15, 0]);
      mark(["landBreeze"], "landCool", lt, [0, 0.15, 0]);
      mark(["landBreeze"], "seaWarm", st, [0, 0.15, 0]);
      mark(["seaBreeze"], "seaBreeze", vec(-2.2, 0.7, z), [0, 0.35, 0]);
      mark(["landBreeze"], "landBreeze", vec(-2.2, 0.7, z), [0, 0.35, 0]);
      mark(["kite"], "kiteFly", kites.lead(), [0, 0.45, 0]);
      mark(["kite"], "flag", flag.top(), [0.3, 0.2, 0]);
    },
  };
}

/* ------------------------------------------------------------------ the pier and the fishing boats */

/**
 * A small wooden sailing boat of the old kind: a painted hull, a mast, and one sail that fills with the wind and is
 * furled while the boat is tied up, with a lantern at the stern for fishing at night.
 */
function sailboat(seed: number) {
  const r = rng(seed);
  const group = new THREE.Group();
  const hullGeo = new THREE.BoxGeometry(2.6, 0.5, 0.9, 12, 3, 3);
  const hp = hullGeo.attributes.position;
  const hc = new Float32Array(hp.count * 3);
  const paint = new THREE.Color(r() < 0.5 ? "#2f6fb4" : "#2f9a7a");
  const white = new THREE.Color("#f4efe4");
  const red = new THREE.Color("#b8322a");
  for (let i = 0; i < hp.count; i++) {
    const x = hp.getX(i);
    const y = hp.getY(i);
    const t = Math.abs(x) / 1.3;
    hp.setZ(i, hp.getZ(i) * (1 - t * t * 0.92));
    // the bow and the stern sweep up
    hp.setY(i, y + t * t * 0.28 + (y < 0 ? t * 0.18 : 0));
    const c = y > 0.15 ? white : y > -0.05 ? paint : red;
    hc.set([c.r, c.g, c.b], i * 3);
  }
  hullGeo.setAttribute("color", new THREE.BufferAttribute(hc, 3));
  hullGeo.computeVertexNormals();
  mesh(
    hullGeo,
    new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.6 }),
    group,
    0,
    0.12,
    0,
  );
  mesh(
    box(1.6, 0.04, 0.5, 0.01),
    std("#a87a4e", { map: plankTexture([2, 1]) }),
    group,
    0,
    0.36,
    0,
  );
  const mastH = 2.6;
  mesh(
    new THREE.CylinderGeometry(0.035, 0.045, mastH, 8),
    std("#8a6a48"),
    group,
    0.25,
    0.36 + mastH / 2,
    0,
  );
  // the sail: a triangle from the top of the mast down to a boom, bellying out in the wind
  const sailGeo = new THREE.BufferGeometry();
  const S = 8;
  const verts: number[] = [];
  const idx: number[] = [];
  for (let i = 0; i <= S; i++)
    for (let j = 0; j <= S; j++) {
      const u = i / S;
      const v = j / S;
      verts.push(-u * (1 - v) * 1.5, 0.55 + v * (mastH - 0.7), 0);
    }
  for (let i = 0; i < S; i++)
    for (let j = 0; j < S; j++) {
      const a = i * (S + 1) + j;
      idx.push(a, a + S + 1, a + 1, a + 1, a + S + 1, a + S + 2);
    }
  sailGeo.setAttribute("position", new THREE.Float32BufferAttribute(verts, 3));
  sailGeo.setIndex(idx);
  const base = new Float32Array(verts);
  const sailMat = std(r() < 0.5 ? "#f2e2c2" : "#e8a45a", {
    side: THREE.DoubleSide,
    roughness: 0.85,
  });
  const sailRoot = new THREE.Group();
  sailRoot.position.set(0.25, 0.36, 0);
  group.add(sailRoot);
  const sail = mesh(sailGeo, sailMat, sailRoot);
  // the lantern for fishing at night
  const lampMat = new THREE.MeshStandardMaterial({
    color: "#fff3d0",
    emissive: "#ffc46a",
    emissiveIntensity: 0,
  });
  mesh(new THREE.SphereGeometry(0.07, 10, 8), lampMat, group, 1.1, 0.75, 0);
  mesh(
    new THREE.CylinderGeometry(0.012, 0.012, 0.4, 6),
    std("#5a4632"),
    group,
    1.1,
    0.55,
    0,
  );
  const lamp = glow("#ffc46a", 1.4);
  lamp.position.set(1.1, 0.75, 0);
  group.add(lamp);
  return {
    group,
    sailTop: () => sailRoot.localToWorld(vec(-0.4, mastH * 0.55, 0)),
    update(t: number, still: number, open: number, night: number) {
      // furled to a bundle on the boom when the boat is tied up
      sailRoot.scale.set(0.15 + 0.85 * open, 0.25 + 0.75 * open, 1);
      // the sail swings out across the boat and bellies in the wind
      sailRoot.rotation.y = 0.7;
      const p = sail.geometry.attributes.position as THREE.BufferAttribute;
      const fill = (0.15 + 0.6 * Math.min(1, air.gust * 1.3)) * open;
      for (let i = 0; i < p.count; i++) {
        const x = base[i * 3];
        const y = base[i * 3 + 1];
        const u = Math.min(1, -x / 1.5);
        const v = (y - 0.55) / (mastH - 0.7);
        const belly =
          Math.sin(u * Math.PI) *
          Math.sin(Math.min(1, v * 1.2) * Math.PI * 0.9) *
          fill *
          0.45;
        const ripple = still ? Math.sin(t * 6 + u * 5) * 0.015 * open : 0;
        p.setXYZ(i, x, y, belly + ripple);
      }
      p.needsUpdate = true;
      sail.geometry.computeVertexNormals();
      lampMat.emissiveIntensity = 3 * night;
      lamp.material.opacity = 0.9 * night;
      lamp.visible = night > 0.02;
    },
  };
}

function pierStation(): Part {
  const group = new THREE.Group();
  const [px, , pz] = PIER;
  // the pier: a walkway of planks from the sand out over the water, on posts
  const deckL = 7.5;
  const deck = mesh(
    box(deckL, 0.1, 1.5, 0.02),
    std("#9a7350", { map: plankTexture([6, 1]), roughness: 0.85 }),
    group,
    px - deckL / 2,
    0.7,
    pz,
  );
  void deck;
  const post = std("#5e432c", { roughness: 0.9 });
  for (let i = 0; i <= 6; i++)
    for (const s of [-1, 1]) {
      const x = px - i * (deckL / 6);
      const bottom = groundY(x) - 0.2;
      mesh(
        new THREE.CylinderGeometry(0.07, 0.08, 0.95 - bottom, 6),
        post,
        group,
        x,
        (0.95 + bottom) / 2,
        pz + s * 0.7,
      );
    }
  const boats = [0, 1, 2].map((i) => {
    const b = sailboat(i * 5 + 2);
    group.add(b.group);
    pickable(b.group, "boat");
    return {
      ...b,
      z: pz + (i === 0 ? 1.6 : i === 1 ? -1.6 : 3.4),
      lag: i * 0.12,
      far: i * 2.6,
    };
  });
  return {
    group,
    update: ({ t, still }) => {
      const night = tone.night;
      for (const [i, b] of boats.entries()) {
        // each boat leaves a little after the one before, and goes a little further out
        const out = Math.min(1, Math.max(0, (air.boats - b.lag) / (1 - b.lag)));
        const x =
          MOORED_X - i * 0.6 + (AT_SEA_X - b.far - (MOORED_X - i * 0.6)) * out;
        const bob = still ? Math.sin(t * 1.3 + i * 2) * 0.05 : 0;
        b.group.position.set(x, bob - 0.06, b.z - out * i * 1.5);
        b.group.rotation.set(
          still ? Math.sin(t * 1.1 + i) * 0.04 : 0,
          0,
          still ? Math.sin(t * 0.8 + i) * 0.03 : 0,
        );
        b.update(t, still, smoothstep(0.05, 0.4, out), night);
      }
      mark(["boats"], "boatOut", boats[0].group.position, [0, 0.9, 0]);
      mark(["boats"], "sail", boats[0].sailTop(), [0, 0.2, 0]);
    },
  };
}

/* ------------------------------------------------------------------ the garden: dew */

/** A leafy bush in a village garden, its broad leaves beaded with dew at dawn. */
function gardenStation(): Part {
  const { group, world } = station(GARDEN);
  const r = rng(91);
  const leafShape = new THREE.Shape();
  leafShape.moveTo(0, 0);
  leafShape.quadraticCurveTo(0.12, 0.12, 0, 0.36);
  leafShape.quadraticCurveTo(-0.12, 0.12, 0, 0);
  const leafGeo = new THREE.ShapeGeometry(leafShape, 8);
  // a gentle fold down the middle
  const lp = leafGeo.attributes.position;
  for (let i = 0; i < lp.count; i++) lp.setZ(i, Math.abs(lp.getX(i)) * 0.35);
  leafGeo.computeVertexNormals();
  const leafMat = new THREE.MeshPhysicalMaterial({
    color: "#3f7a2e",
    roughness: 0.45,
    clearcoat: 0.5,
    side: THREE.DoubleSide,
  });
  const stem = std("#5b4a2a");
  const dropMat = new THREE.MeshPhysicalMaterial({
    color: "#a9d4ea",
    roughness: 0.02,
    metalness: 0.15,
    clearcoat: 1,
    transparent: true,
    opacity: 0.6,
    envMapIntensity: 3,
  });
  const drops: THREE.Mesh[] = [];
  const dropGeo = ball(1, 12, 10);
  for (let i = 0; i < 30; i++) {
    const a = r() * Math.PI * 2;
    const h = 0.1 + r() * 0.6;
    const reach = 0.12 + r() * 0.25;
    const leaf = mesh(
      leafGeo,
      leafMat,
      group,
      Math.cos(a) * reach,
      h,
      Math.sin(a) * reach,
    );
    leaf.rotation.set(-0.9 - r() * 0.5, -a + Math.PI / 2, 0, "YXZ");
    leaf.scale.setScalar(0.8 + r() * 0.5);
    // a twig from the middle out to the leaf
    const tw = curve([
      vec(0, Math.max(0, h - 0.2), 0),
      vec(Math.cos(a) * reach * 0.5, h - 0.05, Math.sin(a) * reach * 0.5),
      leaf.position.clone(),
    ]);
    mesh(taperTube(tw, 6, 0.008, 0.005, 4), stem, group);
    // dew drops beaded along the leaf
    leaf.updateMatrix();
    for (let k = 0; k < 3; k++) {
      const d = new THREE.Mesh(dropGeo, dropMat);
      const v = 0.08 + k * 0.09 + r() * 0.04;
      const sx = (r() - 0.5) * 0.12 * (1 - v * 2);
      d.position
        .set(sx, v, Math.abs(sx) * 0.35 + 0.012)
        .applyMatrix4(leaf.matrix);
      d.userData.size = 0.006 + r() * 0.007;
      d.userData.noShadow = true;
      group.add(d);
      drops.push(d);
    }
  }
  // tufts of grass round the bush
  const grass = std("#5f8f38", { roughness: 0.9 });
  for (let i = 0; i < 40; i++) {
    const a = r() * Math.PI * 2;
    const d = 0.3 + r() * 1.2;
    const b = mesh(
      new THREE.ConeGeometry(0.012, 0.18 + r() * 0.15, 4),
      grass,
      group,
      Math.cos(a) * d,
      0.08,
      Math.sin(a) * d,
    );
    b.rotation.set((r() - 0.5) * 0.5, 0, (r() - 0.5) * 0.5);
  }
  pickable(group, "bush");
  return {
    group,
    update: ({ t, still }) => {
      const wet = air.dew;
      for (const [i, d] of drops.entries()) {
        const s = d.userData.size * Math.min(1, wet * 1.3);
        d.scale.set(s, s * 0.85, s);
        d.visible = s > 0.0005;
        // a drop now and then catches the light
        d.position.y += still ? Math.sin(t * 0.5 + i) * 0.00002 : 0;
      }
      mark(["dew"], "dew", world(drops[4].position), [0, 0.05, 0]);
      mark(["fog"], "fog", vec(...FOG), [0, 0.6, 0]);
    },
  };
}

/* ------------------------------------------------------------------ the weather post */

function postStation(): Part {
  const group = new THREE.Group();
  group.position.set(...POST);
  const deck = new THREE.MeshStandardMaterial({
    map: compassTexture(),
    roughness: 0.7,
  });
  const side = std("#d6d0c2", { roughness: 0.8 });
  mesh(
    new THREE.CylinderGeometry(1.6, 1.7, 0.25, 40),
    [side, deck, side],
    group,
    0,
    0.12,
    0,
  );
  const sock = windsock(4.4, 1.6);
  group.add(sock.group);
  sock.group.position.y = 0.25;
  pickable(sock.group, "windsock");
  return {
    group,
    update: ({ t, still }) => {
      sock.update(
        t,
        still,
        since("windsock") < 1.5 ? 0.6 * (1 - since("windsock") / 1.5) : 0,
      );
      mark(["southwest"], "monsoonSW", sock.tip(), [0, 0.35, 0]);
      mark(["northeast"], "monsoonNE", sock.tip(), [0, 0.35, 0]);
    },
  };
}

/* ------------------------------------------------------------------ the whole beach */

export type Room = { root: THREE.Group; update: (f: Frame) => void };

export function buildRoom(): Room {
  const root = new THREE.Group();
  const parts: Part[] = [
    beachPart(),
    hutStation(),
    hotStation(),
    balloonStation(),
    breezeStation(),
    pierStation(),
    gardenStation(),
    postStation(),
    guidePart(),
  ];
  for (const p of parts) root.add(p.group);
  // solid things cast shadows; glass, water, glows, clouds and the ground don't
  root.traverse((o) => {
    if (!(o instanceof THREE.Mesh || o instanceof THREE.InstancedMesh)) return;
    const m = (
      Array.isArray(o.material) ? o.material[0] : o.material
    ) as THREE.Material;
    const quiet = o.userData.noShadow === true || m.transparent;
    o.castShadow =
      !quiet &&
      !(m instanceof THREE.MeshBasicMaterial) &&
      !(m instanceof THREE.ShaderMaterial);
    o.receiveShadow =
      !(m instanceof THREE.MeshBasicMaterial) &&
      !(m instanceof THREE.ShaderMaterial);
  });
  return {
    root,
    update: (f) => {
      kit.goal = null;
      for (const p of parts) p.update?.(f);
    },
  };
}

/** Where the label `id` points this frame. */
export const labelPoint = (id: LabelId) => anchor[id];

/** Makes the sound of the thing the reader tapped. Only ever called from a tap, so the browser lets it play. */
export function sing(id: string) {
  if (id === "kit") sound.flutter();
  else if (id === "ball") sound.boing();
  else if (id === "pinwheel") sound.whoosh(0.5);
  else if (id === "chime") sound.chime();
  else if (id === "windsock") sound.whoosh(Math.min(1, air.gust + 0.3));
  else if (id === "balloon") sound.burner();
  else if (id === "boat") sound.waves();
  else if (id === "kites") sound.flutter();
  else if (id === "bush") sound.crickets();
  else sound.whoosh(0.4);
}
