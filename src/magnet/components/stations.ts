// The stalls at the fair, built once when the stage starts, one for each part of the lesson. Each reads the shared
// state in world.ts every frame and moves its own pieces: the fishing rod, the tray and its magnet, the clip pile and
// the toy cars, the iron filings and the glass of water, the hanging magnet, the compass and the globe, the fridge,
// and the scrap shop's crane.
import * as THREE from "three";
import { ITEM, type Item } from "@/magnet/lib/content";
import {
  CLIPS,
  COMPASS,
  CRANE_BASE,
  CRANE_TOP_Y,
  FILINGS,
  FRIDGE,
  GLASS,
  GLOBE,
  GLOBE_R,
  HANG,
  HANG_Y,
  HEAP,
  HOVER_Y,
  POLES,
  POOL,
  POOL_R,
  ROD_POST,
  SHEET_D,
  SHEET_W,
  TABLE_H,
  TRACK,
  TRAY,
  TRAY_D,
  TRAY_W,
  WATER_Y,
} from "@/magnet/lib/fair";
import type { LabelId } from "@/magnet/lib/keys";
import { play } from "@/magnet/lib/timeline";
import * as sound from "@/magnet/lib/audio";
import { fairPart, table } from "./fairground";
import { magPart } from "./mag";
import {
  anchor,
  arrow,
  at,
  ball,
  box,
  Flow,
  mesh,
  path,
  pointAlong,
  rod,
  std,
  tube,
  vec,
  type Frame,
  type Part,
} from "./parts";
import {
  clothTexture,
  dialTexture,
  globeTexture,
  gravelTexture,
  labelTexture,
  letterTexture,
  rulerTexture,
} from "./textures";
import {
  clamp01,
  ease,
  live,
  picks,
  rng,
  seen,
  since,
  smooth,
  wobble,
} from "./world";

const tmp = {
  a: new THREE.Vector3(),
  b: new THREE.Vector3(),
  c: new THREE.Vector3(),
  m: new THREE.Matrix4(),
  q: new THREE.Quaternion(),
  s: new THREE.Vector3(),
  e: new THREE.Euler(),
  col: new THREE.Color(),
};
const SOUTH_COLOR = new THREE.Color("#2f5fd0");

/** Marks a thing and everything on it as something a tap can land on. */
function pickable(o: THREE.Object3D, id: string) {
  o.traverse((m) => m instanceof THREE.Mesh && picks.set(m, id));
}

/** Where `u` (0..1) falls in a loop `period` seconds long, starting from the time the reader reached the stall. */
const loop = (t: number, period: number) => (((t / period) % 1) + 1) % 1;
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/* ------------------------------------------------------------------ materials shared by the stalls */

const NORTH = "#d8333f";
const SOUTH = "#2f5fd0";
const mats = {
  iron: std("#7d848e", { roughness: 0.35, metalness: 0.85 }),
  steel: std("#c7ccd4", { roughness: 0.25, metalness: 0.9 }),
  north: std(NORTH, { roughness: 0.4, metalness: 0.1 }),
  south: std(SOUTH, { roughness: 0.4, metalness: 0.1 }),
  wood: std("#b98a55", { roughness: 0.8 }),
  darkWood: std("#7a5634", { roughness: 0.8 }),
  white: std("#f6f4ef", { roughness: 0.6 }),
  string: std("#efe6d2", { roughness: 0.9 }),
};
const letters = {
  N: new THREE.MeshBasicMaterial({ map: null }),
  S: new THREE.MeshBasicMaterial({ map: null }),
};
function letterMats() {
  letters.N.map ??= letterTexture("N", NORTH);
  letters.S.map ??= letterTexture("S", SOUTH);
  letters.N.needsUpdate = letters.S.needsUpdate = true;
}

/**
 * A bar magnet `len` long along x, `w` deep and `h` tall: the south half blue, the north half red at +x, with the
 * letters on its top and its front.
 */
function barMagnet(len: number, w: number, h: number, parent: THREE.Object3D) {
  letterMats();
  const g = new THREE.Group();
  parent.add(g);
  mesh(
    box(len / 2, h, w, Math.min(w, h) * 0.12),
    mats.south,
    g,
    -len / 4,
    0,
    0,
  );
  mesh(box(len / 2, h, w, Math.min(w, h) * 0.12), mats.north, g, len / 4, 0, 0);
  const s = Math.min(w, h) * 0.8;
  for (const [x, mat] of [
    [len / 2 - len / 7, letters.N],
    [-len / 2 + len / 7, letters.S],
  ] as const) {
    const top = mesh(
      new THREE.PlaneGeometry(s, s),
      mat,
      g,
      x,
      h / 2 + 0.0008,
      0,
    );
    top.rotation.x = -Math.PI / 2;
    mesh(
      new THREE.PlaneGeometry(s * 0.9, s * 0.9),
      mat,
      g,
      x,
      0,
      w / 2 + 0.0008,
    );
  }
  return g;
}

/** A paper clip lying flat in xz, `len` long along x. */
function clipGeometry(len: number) {
  const r = len * 0.17;
  const pts: THREE.Vector3[] = [];
  // the wire runs round three nested loops: out along the bottom, round the far end, back, and round again
  const loops: [number, number, number][] = [
    [-len / 2, len / 2, r],
    [-len / 2 + len * 0.1, len / 2 - len * 0.18, r * 0.62],
    [-len / 2 + len * 0.2, len / 2 - len * 0.05, r * 0.3],
  ];
  for (const [x0, x1, rr] of loops) {
    for (let i = 0; i <= 8; i++) {
      const a = Math.PI / 2 + (i / 8) * Math.PI;
      pts.push(vec(x0 + rr + Math.cos(a) * rr, 0, Math.sin(a) * rr));
    }
    for (let i = 0; i <= 8; i++) {
      const a = -Math.PI / 2 + (i / 8) * Math.PI;
      pts.push(vec(x1 - rr + Math.cos(a) * rr, 0, Math.sin(a) * rr));
    }
  }
  return new THREE.TubeGeometry(path(pts), 120, len * 0.025, 5);
}

/* ------------------------------------------------------------------ the fishing pool */

function fishPart(): Part {
  const group = new THREE.Group();
  group.position.set(...POOL);

  // a round paddling pool: two blow-up rings, a pale floor, and the water
  const blue = std("#3fa7d6", { roughness: 0.35 });
  const ringWhite = std("#f6f4ef", { roughness: 0.35 });
  mesh(
    new THREE.TorusGeometry(POOL_R, 0.09, 14, 48),
    blue,
    group,
    0,
    0.09,
    0,
  ).rotation.x = Math.PI / 2;
  mesh(
    new THREE.TorusGeometry(POOL_R, 0.085, 14, 48),
    ringWhite,
    group,
    0,
    0.25,
    0,
  ).rotation.x = Math.PI / 2;
  const floor = mesh(
    new THREE.CircleGeometry(POOL_R, 48),
    std("#9fd8f0", { roughness: 0.6 }),
    group,
    0,
    0.01,
    0,
  );
  floor.rotation.x = -Math.PI / 2;
  const water = mesh(
    new THREE.CircleGeometry(POOL_R - 0.02, 48),
    std("#57b8e6", {
      roughness: 0.08,
      metalness: 0.1,
      transparent: true,
      opacity: 0.72,
      depthWrite: false,
    }),
    group,
    0,
    WATER_Y,
    0,
  );
  water.rotation.x = -Math.PI / 2;
  water.userData.noShadow = true;
  pickable(water, "pool");

  // the fish: each with its mouth at its own origin, facing +x, and a little iron ring on its mouth
  const fishCols = [
    "#ff8a3d",
    "#ffd23f",
    "#ff5e7a",
    "#7bd389",
    "#b18cff",
    "#ff8a3d",
    "#5ec8ff",
  ];
  const eyeWhite = std("#ffffff", { roughness: 0.3 });
  const ink = std("#1c1420", { roughness: 0.3 });
  const makeFish = (col: string) => {
    const g = new THREE.Group();
    const skin = std(col, { roughness: 0.45 });
    const bodyG = mesh(ball(1, 20, 14), skin, g, -0.1, 0, 0);
    bodyG.scale.set(0.1, 0.05, 0.035);
    const tailGeo = new THREE.ConeGeometry(0.05, 0.07, 3);
    const tail = mesh(tailGeo, skin, g, -0.22, 0, 0);
    tail.rotation.z = -Math.PI / 2;
    tail.scale.z = 0.35;
    for (const s of [-1, 1]) {
      mesh(ball(0.012, 10, 8), eyeWhite, g, -0.04, 0.014, s * 0.024);
      mesh(ball(0.0065, 8, 6), ink, g, -0.035, 0.015, s * 0.032);
    }
    const ring = mesh(
      new THREE.TorusGeometry(0.016, 0.0045, 8, 16),
      mats.iron,
      g,
      0.012,
      0.006,
      0,
    );
    ring.rotation.y = Math.PI / 2;
    return g;
  };
  const CATCH = vec(0.2, WATER_Y + 0.005, 0.2);
  const fish = fishCols.map((col, i) => {
    const f = makeFish(col);
    group.add(f);
    pickable(f, i === 0 ? "catch" : "fish");
    return f;
  });
  const swim = fish.map((_, i) => ({
    r: 0.4 + (i % 3) * 0.16,
    a: (i / fish.length) * Math.PI * 2,
    v: 0.25 + (i % 2) * 0.1,
  }));

  // the rod on its post at the back, the line, and the magnet on the end of it
  const postTop = vec(ROD_POST[0], 1.55, ROD_POST[2]);
  mesh(
    new THREE.CylinderGeometry(0.035, 0.045, 1.55, 10),
    mats.darkWood,
    group,
    ROD_POST[0],
    0.775,
    ROD_POST[2],
  );
  const tip = vec(CATCH.x, 1.72, CATCH.z);
  rod(
    [postTop.x, postTop.y, postTop.z],
    [tip.x, tip.y, tip.z],
    0.016,
    std("#d9b26f", { roughness: 0.6 }),
    group,
    8,
  );
  const lineMat = std("#2b2f3a", { roughness: 0.6 });
  const line = mesh(
    new THREE.CylinderGeometry(0.0025, 0.0025, 1, 5),
    lineMat,
    group,
  );
  line.userData.noShadow = true;
  // a small round magnet: north face down, red
  const lure = new THREE.Group();
  group.add(lure);
  mesh(
    new THREE.CylinderGeometry(0.035, 0.035, 0.025, 20),
    mats.south,
    lure,
    0,
    0.0125,
    0,
  );
  mesh(
    new THREE.CylinderGeometry(0.035, 0.035, 0.025, 20),
    mats.north,
    lure,
    0,
    -0.0125,
    0,
  );
  pickable(lure, "lure");

  const HIGH = 1.15;
  const CONTACT = WATER_Y + 0.062;
  let hooked = 0;

  return {
    group,
    update: ({ t, dt, still }) => {
      const key = live.key;
      const on = key.fish;
      // the catch: down, snap, up, hold, back down
      const p = loop(t, 6.5);
      let y = HIGH;
      let want = 0;
      if (p < 0.25) y = lerp(HIGH, CONTACT, smooth(p / 0.25));
      else if (p < 0.32) {
        y = CONTACT;
        want = p > 0.27 ? 1 : 0;
      } else if (p < 0.6) {
        y = lerp(CONTACT, HIGH - 0.15, smooth((p - 0.32) / 0.28));
        want = 1;
      } else if (p < 0.8) {
        y = HIGH - 0.15;
        want = 1;
      } else {
        y = lerp(HIGH - 0.15, CONTACT + 0.02, smooth((p - 0.8) / 0.2));
        want = p < 0.97 ? 1 : 0;
      }
      y = lerp(HIGH, y, on);
      want *= on > 0.5 ? 1 : 0;
      hooked =
        want > hooked
          ? Math.min(1, hooked + dt * 12)
          : ease(hooked, want, 6, dt);
      if (still === 0) hooked = 0;

      lure.position.set(tip.x, y, tip.z);
      lure.rotation.z = wobble("lure") * 0.4;
      const len = tip.y - (y + 0.025);
      line.position.set(tip.x, y + 0.025 + len / 2, tip.z);
      line.scale.y = Math.max(len, 0.001);

      // the fish swim round; the catch floats under the rod until it is lifted
      fish.forEach((f, i) => {
        const tap = since(i === 0 ? "catch" : "fish");
        if (i === 0) {
          const bob = Math.sin(t * 2) * 0.006 * still;
          const hang = smooth(hooked);
          const sway = Math.sin(t * 2.6) * 0.15 * hang * still;
          f.position.set(
            lerp(CATCH.x, tip.x, hang),
            lerp(CATCH.y + bob, y - 0.05, hang),
            lerp(CATCH.z, tip.z, hang),
          );
          f.rotation.set(
            sway,
            0.6 * (1 - hang),
            (Math.PI / 2) * hang + sway * 0.5,
          );
        } else {
          const s = swim[i];
          const a = s.a + t * s.v * still;
          const x = Math.cos(a) * s.r;
          const z = Math.sin(a) * s.r;
          const hop = tap < 0.5 ? Math.sin((tap / 0.5) * Math.PI) * 0.12 : 0;
          f.position.set(
            x,
            WATER_Y + 0.008 + Math.sin(t * 3 + i) * 0.004 * still + hop,
            z,
          );
          // facing along the way they swim
          f.rotation.set(0, -a - Math.PI, Math.sin(t * 6 + i) * 0.05 * still);
        }
      });

      at("rodMag", lure.position, [0.09, 0.06, 0.02]);
      at("ring", fish[0].position, [0.04, 0.07, 0.05]);
    },
  };
}

/* ------------------------------------------------------------------ the testing tray */

/** The order things lie on the tray, left to right: things that stick and things that don't, mixed up. */
const TRAY_ORDER: Item[] = [
  "nail",
  "eraser",
  "clip",
  "can",
  "cap",
  "marble",
  "ruler",
];

/** One of the things to test, built round its own middle, lying on the tray; returns it with its half height. */
function makeItem(item: Item): { g: THREE.Group; h: number } {
  const g = new THREE.Group();
  switch (item) {
    case "nail": {
      const shank = mesh(
        new THREE.CylinderGeometry(0.0045, 0.0045, 0.11, 8),
        mats.iron,
        g,
      );
      shank.rotation.z = Math.PI / 2;
      const head = mesh(
        new THREE.CylinderGeometry(0.011, 0.011, 0.004, 14),
        mats.iron,
        g,
        0.056,
        0,
        0,
      );
      head.rotation.z = Math.PI / 2;
      const pt = mesh(
        new THREE.ConeGeometry(0.0045, 0.014, 8),
        mats.iron,
        g,
        -0.062,
        0,
        0,
      );
      pt.rotation.z = Math.PI / 2;
      return { g, h: 0.011 };
    }
    case "clip": {
      mesh(clipGeometry(0.06), mats.steel, g);
      return { g, h: 0.004 };
    }
    case "cap": {
      const cap = std("#e23b3b", { roughness: 0.35, metalness: 0.5 });
      // a crown cap: a shallow cup with a crimped skirt, lying face up
      mesh(
        new THREE.CylinderGeometry(0.016, 0.0165, 0.004, 24),
        cap,
        g,
        0,
        0.0045,
        0,
      );
      mesh(
        new THREE.CylinderGeometry(0.017, 0.0175, 0.006, 21, 1, true),
        cap,
        g,
        0,
        0,
        0,
      );
      return { g, h: 0.0065 };
    }
    case "can": {
      const alu = std("#ffffff", {
        map: labelTexture("#2a7de1", "#f2f2f2"),
        roughness: 0.3,
        metalness: 0.7,
      });
      const shell = mesh(
        new THREE.CylinderGeometry(0.033, 0.033, 0.12, 28),
        alu,
        g,
      );
      shell.rotation.z = Math.PI / 2;
      for (const s of [-1, 1]) {
        const end = mesh(
          new THREE.CylinderGeometry(0.028, 0.031, 0.008, 28),
          mats.steel,
          g,
          s * 0.063,
          0,
          0,
        );
        end.rotation.z = Math.PI / 2;
      }
      return { g, h: 0.033 };
    }
    case "eraser": {
      const top = std("#ff8fb0", { roughness: 0.8 });
      const sleeve = std("#3f7fd0", { roughness: 0.7 });
      mesh(box(0.06, 0.016, 0.026, 0.004), top, g);
      mesh(box(0.032, 0.0172, 0.0275, 0.002), sleeve, g, 0.008, 0, 0);
      return { g, h: 0.009 };
    }
    case "ruler": {
      const wood = std("#ffffff", { map: rulerTexture(), roughness: 0.7 });
      mesh(
        box(0.15, 0.004, 0.028, 0.001),
        [mats.wood, mats.wood, wood, mats.wood, mats.wood, mats.wood],
        g,
      );
      return { g, h: 0.002 };
    }
    case "marble": {
      const glass = std("#8fd8ff", {
        roughness: 0.05,
        metalness: 0.1,
        transparent: true,
        opacity: 0.72,
      });
      mesh(ball(0.014, 20, 14), glass, g);
      const swirl = mesh(
        ball(0.0075, 12, 10),
        std("#ffb020", { roughness: 0.4 }),
        g,
      );
      swirl.scale.set(1.4, 0.5, 0.8);
      return { g, h: 0.014 };
    }
  }
}

function trayPart(): Part {
  const group = new THREE.Group();
  const cloth = std("#ffffff", {
    map: clothTexture("#f6f1e2", "#3fa7d6"),
    roughness: 0.85,
  });
  table(group, TRAY[0], TRAY[2], 1.9, 0.8, TABLE_H, cloth);

  // the tray: a shallow wooden box
  const trayY = TRAY[1] + 0.012;
  mesh(
    box(TRAY_W, 0.012, TRAY_D, 0.004),
    mats.wood,
    group,
    TRAY[0],
    TRAY[1] + 0.006,
    TRAY[2],
  );
  for (const s of [-1, 1]) {
    mesh(
      box(TRAY_W, 0.03, 0.015, 0.004),
      mats.darkWood,
      group,
      TRAY[0],
      TRAY[1] + 0.02,
      TRAY[2] + (s * TRAY_D) / 2,
    );
    mesh(
      box(0.015, 0.03, TRAY_D, 0.004),
      mats.darkWood,
      group,
      TRAY[0] + (s * TRAY_W) / 2,
      TRAY[1] + 0.02,
      TRAY[2],
    );
  }

  // the basket for things that stick, at the right end of the table
  const BIN = vec(TRAY[0] + TRAY_W / 2 + 0.2, TRAY[1], TRAY[2] + 0.02);
  const weave = std("#c9944f", { roughness: 0.9, side: THREE.DoubleSide });
  mesh(
    new THREE.CylinderGeometry(0.12, 0.1, 0.1, 20, 1, true),
    weave,
    group,
    BIN.x,
    BIN.y + 0.05,
    BIN.z,
  );
  mesh(
    new THREE.CircleGeometry(0.1, 20),
    weave,
    group,
    BIN.x,
    BIN.y + 0.003,
    BIN.z,
  ).rotation.x = -Math.PI / 2;
  mesh(
    new THREE.TorusGeometry(0.12, 0.008, 6, 24),
    mats.darkWood,
    group,
    BIN.x,
    BIN.y + 0.1,
    BIN.z,
  ).rotation.x = Math.PI / 2;

  // the things to test
  const x0 = TRAY[0] - TRAY_W / 2;
  const items = TRAY_ORDER.map((name, i) => {
    const { g, h } = makeItem(name);
    const home = vec(
      x0 + ((i + 0.5) * TRAY_W) / TRAY_ORDER.length,
      trayY + h,
      TRAY[2],
    );
    g.position.copy(home);
    g.rotation.y = (i % 2 ? 0.25 : -0.2) + (name === "ruler" ? 0.6 : 0);
    group.add(g);
    pickable(g, `item:${name}`);
    return {
      name,
      g,
      h,
      home,
      sticks: ITEM[name].sticks,
      /** 0 on the tray, 1 on the magnet */
      on: 0,
      /** 0 out of the basket, 1 lying in it */
      binned: 0,
      size: 1,
      spin: g.rotation.y,
      binSpot: vec(
        BIN.x + (i % 3) * 0.03 - 0.03,
        BIN.y + 0.03 + h,
        BIN.z + ((i * 7) % 3) * 0.025 - 0.025,
      ),
    };
  });

  // the gantry over the tray, and the magnet that slides along it
  const BEAM_Y = HOVER_Y + 0.25;
  const BACK = TRAY[2] - 0.3;
  for (const x of [x0 - 0.12, x0 + TRAY_W + 0.42])
    mesh(
      box(0.03, BEAM_Y - TRAY[1], 0.03, 0.006),
      mats.darkWood,
      group,
      x,
      TRAY[1] + (BEAM_Y - TRAY[1]) / 2,
      BACK,
    );
  mesh(
    box(TRAY_W + 0.6, 0.03, 0.03, 0.006),
    mats.darkWood,
    group,
    TRAY[0] + 0.15,
    BEAM_Y,
    BACK,
  );
  const carriage = new THREE.Group();
  group.add(carriage);
  mesh(
    box(0.06, 0.05, 0.05, 0.01),
    std("#f2b134", { roughness: 0.5 }),
    carriage,
    0,
    0,
    0,
  );
  // an arm forward from the beam to over the tray
  mesh(box(0.02, 0.02, 0.3, 0.004), mats.darkWood, carriage, 0, 0, 0.15);
  const cord = mesh(
    new THREE.CylinderGeometry(0.003, 0.003, 1, 5),
    mats.string,
    carriage,
    0,
    0,
    0.3,
  );
  cord.userData.noShadow = true;
  const magnet = new THREE.Group();
  group.add(magnet);
  const bar = barMagnet(0.16, 0.045, 0.04, magnet);
  bar.rotation.y = Math.PI / 2;
  pickable(magnet, "trayMagnet");

  const LOW = TRAY[1] + 0.1;
  let cx = x0 - 0.1;
  let cy = HOVER_Y;

  return {
    group,
    update: ({ t, dt, still }) => {
      const key = live.key;
      const probe = key.probe > 0.5;
      let tx = x0 - 0.1;
      let ty = HOVER_Y;
      /** for each thing: where it should be (0 tray, 1 magnet, 2 basket) and how big (it vanishes to reset) */
      const goal = items.map(() => ({ where: 0, size: 1 }));

      if (probe) {
        const pick = play.item;
        const it = items.find((x) => x.name === pick);
        if (it) {
          tx = it.home.x;
          ty = play.tested ? Math.max(LOW, it.home.y + it.h + 0.05) : HOVER_Y;
          const close = Math.abs(cy - ty) < 0.03 && Math.abs(cx - tx) < 0.02;
          items.forEach((x, i) => {
            if (x === it && play.tested && x.sticks && close) goal[i].where = 1;
            else if (x === it && x.on > 0.5 && play.tested && x.sticks)
              goal[i].where = 1;
          });
        } else tx = TRAY[0];
      } else if (key.sweep > 0.01) {
        // down at the left, along the tray low over everything, up and over the basket, let go, back again
        const u = loop(t, 10);
        const xEnd = x0 + TRAY_W + 0.05;
        if (u < 0.08) {
          tx = x0 - 0.05;
          ty = lerp(HOVER_Y, LOW, smooth(u / 0.08));
        } else if (u < 0.6) {
          tx = lerp(x0 - 0.05, xEnd, (u - 0.08) / 0.52);
          ty = LOW;
        } else if (u < 0.7) {
          const f = smooth((u - 0.6) / 0.1);
          tx = lerp(xEnd, BIN.x, f);
          ty = lerp(LOW, BIN.y + 0.24, f);
        } else if (u < 0.78) {
          tx = BIN.x;
          ty = BIN.y + 0.24;
        } else {
          const f = smooth(clamp01((u - 0.78) / 0.14));
          tx = lerp(BIN.x, x0 - 0.05, f);
          ty = lerp(BIN.y + 0.24, HOVER_Y, Math.sin(f * Math.PI) * 0.3 + f);
        }
        items.forEach((x, i) => {
          if (!x.sticks) return;
          const passed = u >= 0.08 && u < 0.72 && tx >= x.home.x - 0.02;
          if (u >= 0.72 && u < 0.92) goal[i].where = 2;
          else if (passed) goal[i].where = 1;
          if (u >= 0.9 && u < 0.96) goal[i].size = 0;
        });
        tx = lerp(x0 - 0.1, tx, key.sweep);
        ty = lerp(HOVER_Y, ty, key.sweep);
      }

      // the carriage glides; it slides quickly while low and sweeping, gently otherwise
      cx = still ? ease(cx, tx, probe ? 4 : 9, dt) : tx;
      cy = still ? ease(cy, ty, probe ? 3 : 9, dt) : ty;
      carriage.position.set(cx, BEAM_Y, BACK);
      magnet.position.set(cx, cy, TRAY[2]);
      magnet.rotation.z = wobble("trayMagnet") * 0.3;
      const drop = BEAM_Y - cy - 0.02;
      cord.position.set(0, -drop / 2, 0.3);
      cord.scale.y = Math.max(drop, 0.001);

      // under the magnet, things that stick gather in a little bunch
      let stuck = 0;
      items.forEach((x, i) => {
        const gw = goal[i];
        // iron jumps up fast; dropping into the basket is quick too; going home is gentle
        const rate = gw.where === 1 ? 14 : 7;
        const wantOn = gw.where === 1 ? 1 : 0;
        const wantBin = gw.where === 2 ? 1 : 0;
        if (still) {
          x.on = ease(x.on, wantOn, rate, dt);
          x.binned = ease(x.binned, wantBin, 9, dt);
          x.size = ease(x.size, gw.size, 12, dt);
        } else {
          x.on = wantOn;
          x.binned = wantBin;
          x.size = 1;
        }
        const slot = stuck++;
        const under = tmp.a.set(
          magnet.position.x + ((slot % 3) - 1) * 0.022,
          magnet.position.y - 0.02 - x.h - (slot > 2 ? 0.01 : 0),
          magnet.position.z + (slot % 2 ? 0.015 : -0.015),
        );
        const p = tmp.b.copy(x.home).lerp(under, x.on);
        if (x.binned > 0) p.lerp(x.binSpot, x.binned);
        x.g.position.copy(p);
        if (!(x.sticks && x.on > 0.01)) stuck--;
        x.g.scale.setScalar(Math.max(0.001, x.size));
        // a tap gives a thing a little hop
        const hop = since(`item:${x.name}`);
        if (hop < 0.4) x.g.position.y += Math.sin((hop / 0.4) * Math.PI) * 0.03;
        x.g.rotation.y = x.spin + x.on * 0.4;
      });

      // labels: in the story, the basket and what's left on the tray; in the playground, the thing picked
      const left = items.filter((x) => !x.sticks);
      const mid = tmp.c.set(0, 0, 0);
      for (const x of left) mid.add(x.home);
      mid.divideScalar(left.length);
      const picked = items.find((x) => x.name === play.item);
      for (const x of items) {
        seen[x.name as LabelId] = probe ? (picked === x ? 1 : 0) : 1;
        at(x.name as LabelId, x.g.position, [0, 0.07 + x.h, 0.02]);
      }
      if (probe && picked) {
        const res = play.tested && Math.abs(cy - ty) < 0.04;
        seen.stick = res && picked.sticks ? 1 : 0;
        seen.nostick = res && !picked.sticks ? 1 : 0;
        at("stick", magnet.position, [0.1, 0.08, 0]);
        at("nostick", picked.g.position, [0.08, 0.09, 0.03]);
        // in the playground the picked thing's name and the result share the spot: the name gives way
        if (seen.stick || seen.nostick) seen[picked.name as LabelId] = 0;
      } else {
        seen.stick = probe ? 0 : 1;
        seen.nostick = probe ? 0 : 1;
        at("stick", BIN, [0, 0.22, 0]);
        at("nostick", mid, [0, 0.16, 0.05]);
      }
    },
  };
}

/* ------------------------------------------------------------------ the poles table */

function polesPart(): Part {
  const group = new THREE.Group();
  const cloth = std("#ffffff", {
    map: clothTexture("#fff4d6", "#f2b134"),
    roughness: 0.85,
  });
  table(group, POLES[0], POLES[2], 1.9, 0.8, TABLE_H, cloth);

  /* ---- the clip pile and the bar magnet lifted out of it ---- */
  const clipGeo = clipGeometry(0.045);
  const PILE = 70;
  const pile = new THREE.InstancedMesh(clipGeo, mats.steel, PILE);
  const r = rng(17);
  for (let i = 0; i < PILE; i++) {
    const a = r() * Math.PI * 2;
    const d = Math.sqrt(r());
    tmp.a.set(
      CLIPS[0] + Math.cos(a) * d * 0.2,
      CLIPS[1] + 0.003 + r() * 0.018 * (1 - d),
      CLIPS[2] + Math.sin(a) * d * 0.11,
    );
    tmp.q.setFromEuler(
      tmp.e.set((r() - 0.5) * 0.5, r() * Math.PI * 2, (r() - 0.5) * 0.5),
    );
    pile.setMatrixAt(i, tmp.m.compose(tmp.a, tmp.q, tmp.s.setScalar(1)));
  }
  group.add(pile);

  const lifter = new THREE.Group();
  group.add(lifter);
  const LEN = 0.34;
  barMagnet(LEN, 0.05, 0.045, lifter);
  pickable(lifter, "poleMagnet");
  // the bunches that hang from each end, and the one lonely clip in the middle
  const hanging = new THREE.InstancedMesh(clipGeo, mats.steel, 25);
  hanging.frustumCulled = false;
  lifter.add(hanging);
  const hangSpots: { p: THREE.Vector3; e: THREE.Euler }[] = [];
  for (const s of [-1, 1]) {
    for (let chain = 0; chain < 4; chain++) {
      const depth = chain === 0 ? 4 : chain === 3 ? 2 : 3;
      for (let k = 0; k < depth; k++) {
        hangSpots.push({
          p: vec(
            s * (LEN / 2 - 0.02 - chain * 0.017) + s * 0.01 * (chain % 2),
            -0.045 - k * 0.036,
            (chain % 2 ? 0.012 : -0.012) + k * 0.003,
          ),
          e: new THREE.Euler(
            0,
            (chain + k) * 0.7,
            Math.PI / 2 + (r() - 0.5) * 0.4,
          ),
        });
      }
    }
  }
  hangSpots.push({
    p: vec(0.01, -0.045, 0.01),
    e: new THREE.Euler(0, 0.4, Math.PI / 2),
  });

  /* ---- the track and the two toy cars ---- */
  const track = mesh(
    box(0.95, 0.02, 0.12, 0.004),
    std("#e8e1d2", { roughness: 0.7 }),
    group,
    TRACK[0],
    TRACK[1] + 0.01,
    TRACK[2],
  );
  track.userData.track = true;
  for (const s of [-1, 1])
    mesh(
      box(0.95, 0.012, 0.01, 0.002),
      mats.darkWood,
      group,
      TRACK[0],
      TRACK[1] + 0.026,
      TRACK[2] + s * 0.055,
    );
  const wheelMat = std("#2b2f3a", { roughness: 0.6 });
  const makeCar = (col: string) => {
    const g = new THREE.Group();
    group.add(g);
    mesh(
      box(0.13, 0.03, 0.075, 0.01),
      std(col, { roughness: 0.45 }),
      g,
      0,
      0.028,
      0,
    );
    for (const sx of [-1, 1])
      for (const sz of [-1, 1]) {
        const w = mesh(
          new THREE.CylinderGeometry(0.014, 0.014, 0.01, 14),
          wheelMat,
          g,
          sx * 0.04,
          0.014,
          sz * 0.042,
        );
        w.rotation.x = Math.PI / 2;
      }
    const top = new THREE.Group();
    top.position.y = 0.06;
    g.add(top);
    barMagnet(0.12, 0.04, 0.03, top);
    return { g, top };
  };
  const carL = makeCar("#59b36b");
  const carR = makeCar("#a46ad6");
  pickable(carL.g, "car");
  pickable(carR.g, "car");
  const pushMat = std("#ffb020", {
    roughness: 0.5,
    emissive: "#ff8a00",
    emissiveIntensity: 0.35,
  });
  const arrows = [arrow(0.07, 0.006, pushMat), arrow(0.07, 0.006, pushMat)];
  for (const a of arrows) group.add(a);

  return {
    group,
    update: ({ t, still }) => {
      const key = live.key;
      /* the clips */
      const c = key.clips;
      const p = loop(t, 7.5);
      let lift = 0;
      if (p < 0.08) lift = 0;
      else if (p < 0.3) lift = smooth((p - 0.08) / 0.22);
      else if (p < 0.88) lift = 1;
      else lift = 1 - smooth((p - 0.88) / 0.12);
      lift *= c;
      if (!still) lift = c > 0.5 ? 1 : 0;
      lifter.position.set(CLIPS[0], CLIPS[1] + 0.03 + lift * 0.36, CLIPS[2]);
      lifter.rotation.z =
        wobble("poleMagnet") * 0.2 + Math.sin(t * 1.4) * 0.03 * lift * still;
      // the bunches come up with it, swinging a little
      const show = clamp01(lift * 3);
      hangSpots.forEach((h, i) => {
        tmp.a.copy(h.p);
        tmp.a.y *= 0.3 + 0.7 * show;
        const sw = Math.sin(t * 2 + i) * 0.08 * still * show;
        tmp.q.setFromEuler(tmp.e.set(h.e.x + sw, h.e.y, h.e.z));
        hanging.setMatrixAt(
          i,
          tmp.m.compose(tmp.a, tmp.q, tmp.s.setScalar(Math.max(0.001, show))),
        );
      });
      hanging.instanceMatrix.needsUpdate = true;
      at("n", lifter.position, [LEN / 2 + 0.02, 0.06, 0.02]);
      at("s", lifter.position, [-LEN / 2 - 0.02, 0.06, 0.02]);

      /* the cars: pull together, then one turns round and they push apart */
      const k = key.cars;
      const q = still ? loop(t, 8) : 0.35;
      let gap = 0.4;
      let flip = 0;
      let push = 0;
      let pull = 0;
      if (q < 0.12) gap = 0.4;
      else if (q < 0.3) {
        const f = (q - 0.12) / 0.18;
        gap = lerp(0.4, 0.13, f * f);
        pull = 1;
      } else if (q < 0.42) {
        gap = 0.13;
        pull = 1;
      } else if (q < 0.54) {
        const f = smooth((q - 0.42) / 0.12);
        gap = lerp(0.13, 0.4, f);
        flip = f;
      } else if (q < 0.68) {
        const f = smooth((q - 0.54) / 0.14);
        gap = lerp(0.4, 0.2, Math.sin(f * Math.PI * 0.5));
        flip = 1;
        push = 1;
      } else if (q < 0.86) {
        const f = (q - 0.68) / 0.18;
        gap = lerp(0.2, 0.46, 1 - (1 - f) * (1 - f));
        flip = 1;
        push = 1;
      } else {
        const f = smooth((q - 0.86) / 0.14);
        gap = lerp(0.46, 0.4, f);
        flip = 1 - f;
      }
      gap = lerp(0.4, gap, k);
      flip *= k > 0.5 ? 1 : 0;
      carL.g.position.set(TRACK[0] - gap / 2, TRACK[1] + 0.02, TRACK[2]);
      carR.g.position.set(TRACK[0] + gap / 2, TRACK[1] + 0.02, TRACK[2]);
      // the right car's magnet turns round on its roof, so its north faces the left car's north
      carR.top.rotation.y = flip * Math.PI;
      carR.top.position.y = 0.06 + Math.sin(flip * Math.PI) * 0.05;
      const hop = since("car");
      if (hop < 0.4)
        carL.g.position.y += Math.sin((hop / 0.4) * Math.PI) * 0.02;

      // arrows show the pull and the push
      const showA = k > 0.5 && (pull || push) ? 1 : 0;
      arrows.forEach((a, i) => {
        const s = i ? 1 : -1;
        a.visible = showA > 0;
        const base = s < 0 ? carL.g.position : carR.g.position;
        const dir = tmp.a.set(push ? s : -s, 0, 0);
        a.position.set(
          base.x + (push ? s * 0.075 : -s * 0.12 + -dir.x * 0.0),
          base.y + 0.12,
          base.z,
        );
        if (pull) a.position.x = base.x - s * 0.02 - dir.x * 0.0;
        pointAlong(a, dir);
      });
      seen.attract = k > 0.5 && pull ? 1 : 0;
      seen.repel = k > 0.5 && push ? 1 : 0;
      at("attract", [TRACK[0], TRACK[1] + 0.2, TRACK[2]], [0, 0, 0]);
      at("repel", [TRACK[0], TRACK[1] + 0.2, TRACK[2]], [0, 0, 0]);
    },
  };
}

/* ------------------------------------------------------------------ the iron filings and the glass of water */

/** The pull of a bar magnet's poles at (x, z) on the sheet, its north pole at +x: the way a filing lies there. */
function fieldAt(x: number, z: number, out: THREE.Vector2) {
  const P = 0.12;
  out.set(0, 0);
  for (const [px, q] of [
    [P, 1],
    [-P, -1],
  ] as const) {
    const dx = x - px;
    const dz = z;
    const d = Math.max(Math.hypot(dx, dz), 0.01);
    out.x += (q * dx) / d ** 3;
    out.y += (q * dz) / d ** 3;
  }
  return out;
}

function filingsPart(): Part {
  const group = new THREE.Group();
  const cloth = std("#ffffff", {
    map: clothTexture("#eef7ea", "#59b36b"),
    roughness: 0.85,
  });
  table(group, FILINGS[0] + 0.35, FILINGS[2], 2.0, 0.8, TABLE_H, cloth);

  // the paper, and the bar magnet lying on it
  const sheetY = FILINGS[1] + 0.002;
  const sheet = mesh(
    new THREE.PlaneGeometry(SHEET_W, SHEET_D),
    std("#fbfaf5", { roughness: 0.9 }),
    group,
    FILINGS[0],
    sheetY,
    FILINGS[2],
  );
  sheet.rotation.x = -Math.PI / 2;
  const bar = new THREE.Group();
  bar.position.set(FILINGS[0], sheetY + 0.018, FILINGS[2]);
  group.add(bar);
  barMagnet(0.3, 0.06, 0.035, bar);
  pickable(bar, "sheetMagnet");
  pickable(sheet, "sheet");

  // the filings: where each lies once the paper is tapped (along the field) and where it starts (scattered)
  const r = rng(5);
  const spots: { x: number; z: number; a: number }[] = [];
  const f2 = new THREE.Vector2();
  const inside = (x: number, z: number) =>
    Math.abs(x) < SHEET_W / 2 - 0.02 && Math.abs(z) < SHEET_D / 2 - 0.02;
  const under = (x: number, z: number) =>
    Math.abs(x) < 0.165 && Math.abs(z) < 0.04;
  // trace lines of the field out from round the north pole, dropping filings along them
  const LINES = 30;
  for (let i = 0; i < LINES; i++) {
    const a0 = ((i + 0.5) / LINES) * Math.PI * 2;
    let x = 0.12 + Math.cos(a0) * 0.03;
    let z = Math.sin(a0) * 0.03;
    if (under(x, z) && Math.abs(Math.sin(a0)) < 0.6) {
      x = 0.17 + Math.cos(a0) * 0.01;
    }
    let walked = 0;
    for (let step = 0; step < 600; step++) {
      fieldAt(x, z, f2).normalize();
      x += f2.x * 0.004;
      z += f2.y * 0.004;
      walked += 0.004;
      if (!inside(x, z)) break;
      if (Math.hypot(x + 0.12, z) < 0.025) break;
      if (walked > 0.012 + r() * 0.01) {
        walked = 0;
        if (!under(x, z))
          spots.push({
            x: x + (r() - 0.5) * 0.006,
            z: z + (r() - 0.5) * 0.006,
            a: Math.atan2(f2.y, f2.x),
          });
      }
    }
  }
  // and a light dusting everywhere else, lying along the field where it fell
  while (spots.length < 2600) {
    const x = (r() - 0.5) * (SHEET_W - 0.05);
    const z = (r() - 0.5) * (SHEET_D - 0.05);
    if (under(x, z)) continue;
    // more of them gather close to the poles, as real filings do
    const near = Math.min(Math.hypot(x - 0.12, z), Math.hypot(x + 0.12, z));
    if (r() > 0.25 + 0.75 * Math.exp(-near / 0.09)) continue;
    fieldAt(x, z, f2);
    spots.push({ x, z, a: Math.atan2(f2.y, f2.x) });
  }
  const N = spots.length;
  const scatter = spots.map(() => ({
    x: (r() - 0.5) * (SHEET_W - 0.05),
    z: (r() - 0.5) * (SHEET_D - 0.05),
    a: r() * Math.PI,
    d: r(),
  }));
  const filings = new THREE.InstancedMesh(
    new THREE.BoxGeometry(0.009, 0.0018, 0.0022),
    std("#2f3238", { roughness: 0.6, metalness: 0.5 }),
    N,
  );
  filings.userData.noShadow = true;
  filings.frustumCulled = false;
  group.add(filings);
  let drawnAt = -1;
  const place = (f: number) => {
    for (let i = 0; i < N; i++) {
      const s = spots[i];
      const sc = scatter[i];
      const u = smooth(clamp01(f * 1.5 - sc.d * 0.5));
      const x = lerp(sc.x, s.x, u);
      const z = lerp(sc.z, s.z, u);
      // filings hop as the paper is tapped, then settle
      const jump = Math.sin(u * Math.PI) * 0.01;
      let a = lerp(sc.a, s.a, u);
      if (Math.abs(s.a - sc.a) > Math.PI) a = u > 0.5 ? s.a : sc.a;
      tmp.a.set(FILINGS[0] + x, sheetY + 0.001 + jump, FILINGS[2] + z);
      tmp.q.setFromAxisAngle(tmp.b.set(0, 1, 0), -a);
      filings.setMatrixAt(i, tmp.m.compose(tmp.a, tmp.q, tmp.s.setScalar(1)));
    }
    filings.instanceMatrix.needsUpdate = true;
  };
  place(0);

  /* ---- the glass of water, the clip in it, and the magnet sliding up the outside ---- */
  const glassMat = std("#e6f6ff", {
    roughness: 0.05,
    metalness: 0.1,
    transparent: true,
    opacity: 0.25,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const GH = 0.17;
  const glass = mesh(
    new THREE.CylinderGeometry(0.065, 0.058, GH, 36, 1, true),
    glassMat,
    group,
    GLASS[0],
    GLASS[1] + GH / 2,
    GLASS[2],
  );
  glass.userData.noShadow = true;
  mesh(
    new THREE.CylinderGeometry(0.058, 0.058, 0.008, 36),
    glassMat,
    group,
    GLASS[0],
    GLASS[1] + 0.004,
    GLASS[2],
  );
  const WH = 0.115;
  const water = mesh(
    new THREE.CylinderGeometry(0.0615, 0.057, WH, 36),
    std("#7ccaf0", {
      roughness: 0.1,
      transparent: true,
      opacity: 0.42,
      depthWrite: false,
    }),
    group,
    GLASS[0],
    GLASS[1] + 0.008 + WH / 2,
    GLASS[2],
  );
  water.userData.noShadow = true;
  pickable(glass, "glass");
  const inClip = mesh(clipGeometry(0.04), mats.steel, group);
  inClip.rotation.set(Math.PI / 2, 0, Math.PI / 2);
  const outside = new THREE.Group();
  group.add(outside);
  const outBar = barMagnet(0.09, 0.03, 0.025, outside);
  outBar.rotation.z = Math.PI / 2;

  return {
    group,
    update: ({ t, dt, still }) => {
      const key = live.key;
      const f = key.filings;
      if (Math.abs(f - drawnAt) > 0.002 || (f > 0.999 && drawnAt < 1)) {
        place(f > 0.999 ? 1 : f);
        drawnAt = f > 0.999 ? 1 : f;
      }
      bar.rotation.y = wobble("sheetMagnet") * 0.15;
      at(
        "filings",
        [FILINGS[0] - 0.33, sheetY, FILINGS[2] + 0.18],
        [0, 0.03, 0],
      );
      at("field", [FILINGS[0], sheetY, FILINGS[2] - 0.2], [0, 0.03, 0]);
      seen.filings = f > 0.6 ? 1 : 0;
      seen.field = f > 0.8 ? 1 : 0;

      // the magnet slides up the glass and down again; the clip inside keeps up with it
      const g = key.glass;
      const p = loop(t, 6.5);
      let up = 0;
      if (p < 0.15) up = 0;
      else if (p < 0.6) up = smooth((p - 0.15) / 0.45);
      else if (p < 0.8) up = 1;
      else up = 1 - smooth((p - 0.8) / 0.2);
      up *= g;
      if (!still) up = g > 0.5 ? 1 : 0;
      const y = GLASS[1] + 0.035 + up * 0.11;
      outside.position.set(GLASS[0], y, GLASS[2] + 0.082);
      const lag = ease(inClip.position.y || y, y - 0.005, 9, dt);
      inClip.position.set(GLASS[0], still ? lag : y - 0.005, GLASS[2] + 0.05);
      at("glass", [GLASS[0], GLASS[1] + GH, GLASS[2]], [0.03, 0.05, 0]);
    },
  };
}

/* ------------------------------------------------------------------ the compass stall and the globe */

function compassPart(): Part {
  const group = new THREE.Group();
  const cloth = std("#ffffff", {
    map: clothTexture("#f3ecfb", "#a46ad6"),
    roughness: 0.85,
  });
  table(group, (HANG[0] + COMPASS[0]) / 2, HANG[2], 1.5, 0.8, TABLE_H, cloth);

  // the frame and the string, and the magnet hanging from it
  const TOP = HANG_Y + 0.28;
  for (const s of [-1, 1])
    mesh(
      box(0.025, TOP - TABLE_H, 0.025, 0.005),
      mats.darkWood,
      group,
      HANG[0] + s * 0.26,
      TABLE_H + (TOP - TABLE_H) / 2,
      HANG[2] - 0.12,
    );
  mesh(
    box(0.56, 0.025, 0.025, 0.005),
    mats.darkWood,
    group,
    HANG[0],
    TOP,
    HANG[2] - 0.12,
  );
  mesh(
    box(0.025, 0.025, 0.14, 0.005),
    mats.darkWood,
    group,
    HANG[0],
    TOP,
    HANG[2] - 0.06,
  );
  const thread = mesh(
    new THREE.CylinderGeometry(0.0018, 0.0018, TOP - HANG_Y - 0.02, 5),
    mats.string,
    group,
    HANG[0],
    (TOP + HANG_Y + 0.02) / 2,
    HANG[2],
  );
  thread.userData.noShadow = true;
  const hanger = new THREE.Group();
  hanger.position.set(HANG[0], HANG_Y, HANG[2]);
  group.add(hanger);
  barMagnet(0.26, 0.04, 0.035, hanger);
  // a loop of string round its middle
  mesh(
    new THREE.TorusGeometry(0.03, 0.002, 5, 16),
    mats.string,
    hanger,
    0,
    0,
    0,
  ).rotation.y = Math.PI / 2;
  pickable(hanger, "hanger");

  // the compass on the table
  const comp = new THREE.Group();
  comp.position.set(COMPASS[0], COMPASS[1], COMPASS[2]);
  group.add(comp);
  const rim = std("#2b2f3a", { roughness: 0.4 });
  mesh(
    new THREE.CylinderGeometry(0.085, 0.09, 0.025, 36),
    rim,
    comp,
    0,
    0.0125,
    0,
  );
  const dial = mesh(
    new THREE.CircleGeometry(0.078, 48),
    new THREE.MeshStandardMaterial({ map: dialTexture(), roughness: 0.5 }),
    comp,
    0,
    0.0255,
    0,
  );
  dial.rotation.x = -Math.PI / 2;
  const needle = new THREE.Group();
  needle.position.y = 0.032;
  comp.add(needle);
  const nRed = mesh(
    new THREE.ConeGeometry(0.009, 0.06, 4),
    mats.north,
    needle,
    0.03,
    0,
    0,
  );
  nRed.rotation.z = -Math.PI / 2;
  nRed.scale.z = 0.35;
  const nWhite = mesh(
    new THREE.ConeGeometry(0.009, 0.06, 4),
    mats.white,
    needle,
    -0.03,
    0,
    0,
  );
  nWhite.rotation.z = Math.PI / 2;
  nWhite.scale.z = 0.35;
  mesh(new THREE.CylinderGeometry(0.005, 0.005, 0.006, 10), mats.steel, needle);
  const cover = mesh(
    new THREE.CylinderGeometry(0.08, 0.08, 0.004, 36),
    std("#ffffff", {
      transparent: true,
      opacity: 0.18,
      roughness: 0.02,
      depthWrite: false,
    }),
    comp,
    0,
    0.04,
    0,
  );
  cover.userData.noShadow = true;
  pickable(comp, "compass");

  // a little sign pointing north
  const sign = new THREE.Group();
  sign.position.set(COMPASS[0] + 0.1, TABLE_H, COMPASS[2] - 0.22);
  group.add(sign);
  mesh(box(0.015, 0.2, 0.015, 0.003), mats.darkWood, sign, 0, 0.1, 0);
  const arrowShape = new THREE.Shape();
  arrowShape.moveTo(-0.08, -0.025);
  arrowShape.lineTo(0.05, -0.025);
  arrowShape.lineTo(0.05, -0.045);
  arrowShape.lineTo(0.1, 0);
  arrowShape.lineTo(0.05, 0.045);
  arrowShape.lineTo(0.05, 0.025);
  arrowShape.lineTo(-0.08, 0.025);
  arrowShape.closePath();
  const plate = mesh(
    new THREE.ExtrudeGeometry(arrowShape, {
      depth: 0.012,
      bevelEnabled: false,
    }),
    mats.north,
    sign,
    0.02,
    0.2,
    -0.006,
  );
  plate.castShadow = true;
  letterMats();
  mesh(new THREE.PlaneGeometry(0.04, 0.04), letters.N, sign, 0.0, 0.2, 0.0075);

  /* ---- the globe: the Earth on a stand, a bar magnet inside it, and its field round it ---- */
  const globe = new THREE.Group();
  globe.position.set(...GLOBE);
  group.add(globe);
  const standY = GLOBE[1] - GLOBE_R - 0.08;
  mesh(
    new THREE.CylinderGeometry(0.06, 0.09, standY, 14),
    mats.darkWood,
    group,
    GLOBE[0],
    standY / 2,
    GLOBE[2],
  );
  mesh(
    new THREE.CylinderGeometry(0.32, 0.36, 0.06, 24),
    mats.darkWood,
    group,
    GLOBE[0],
    0.03,
    GLOBE[2],
  );
  const gold = std("#e0b04a", { roughness: 0.35, metalness: 0.6 });
  mesh(
    new THREE.CylinderGeometry(0.02, 0.02, 0.1, 10),
    gold,
    group,
    GLOBE[0],
    standY + 0.03,
    GLOBE[2],
  );
  const meridian = mesh(
    new THREE.TorusGeometry(GLOBE_R + 0.04, 0.012, 8, 64, Math.PI),
    gold,
    globe,
  );
  meridian.rotation.z = -Math.PI / 2;
  const earthMat = std("#ffffff", {
    map: globeTexture(),
    roughness: 0.6,
    transparent: true,
    opacity: 1,
  });
  const earth = mesh(ball(GLOBE_R, 48, 32), earthMat, globe);
  pickable(earth, "globe");
  // inside: south pole up, north pole down, as the Earth's own field is
  const inner = new THREE.Group();
  globe.add(inner);
  const innerBar = barMagnet(GLOBE_R * 1.1, 0.12, 0.1, inner);
  innerBar.rotation.z = -Math.PI / 2;
  // the field: loops out from the bottom and round into the top, in six planes round the globe
  const fieldMat = std("#b08cff", {
    roughness: 0.4,
    emissive: "#8a5cff",
    emissiveIntensity: 0.6,
    transparent: true,
    opacity: 0,
    depthWrite: false,
  });
  const dotMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color("#e6d8ff").multiplyScalar(1.8),
    transparent: true,
    opacity: 0,
    toneMapped: false,
  });
  const flows: Flow[] = [];
  const lines: THREE.Mesh[] = [];
  for (let k = 0; k < 6; k++) {
    const phi = (k / 6) * Math.PI * 2 + 0.3;
    for (const L of [1.45, 2.0]) {
      const th0 = Math.asin(Math.sqrt(1 / L));
      const pts: THREE.Vector3[] = [];
      for (let i = 0; i <= 40; i++) {
        // from the bottom (theta near pi) round to the top
        const th = Math.PI - th0 - (i / 40) * (Math.PI - 2 * th0);
        const rr = L * GLOBE_R * Math.sin(th) ** 2;
        pts.push(
          vec(
            rr * Math.sin(th) * Math.cos(phi),
            rr * Math.cos(th),
            rr * Math.sin(th) * Math.sin(phi),
          ),
        );
      }
      const c = path(pts);
      const tb = tube(c, 0.006, fieldMat, globe, 60, 5);
      tb.userData.noShadow = true;
      lines.push(tb);
      flows.push(
        new Flow(
          c,
          ball(0.014, 8, 6),
          dotMat,
          3,
          globe,
          null,
          1,
          0,
          1,
          k * 3 + L,
        ),
      );
    }
  }

  let swingAt = -99;
  let amp = 1.4;
  let lastKick = -99;

  return {
    group,
    update: ({ t, dt, still }) => {
      const key = live.key;
      const h = key.hang;
      // every few seconds the hanging magnet is given a turn, then swings back to north and settles
      if (t - lastKick > 8 && h > 0.5 && still) {
        lastKick = t;
        swingAt = t;
        amp = (Math.floor(t / 8) % 2 ? 1 : -1) * 1.6;
      }
      const poke = since("hanger");
      if (poke < 0.05) {
        swingAt = t;
        amp = 1.8;
      }
      const tau = t - swingAt;
      const angle = still
        ? amp * Math.exp(-tau * 0.55) * Math.cos(tau * 2.6)
        : 0;
      hanger.rotation.y = h > 0.01 || poke < 6 ? angle : 0;
      // the compass needle wobbles too when it is nudged, a beat behind
      const cpoke = since("compass");
      const ct = Math.min(cpoke, tau + 0.4);
      const camp = cpoke < tau + 0.4 ? 2.2 : amp * 0.7;
      needle.rotation.y = still
        ? camp * Math.exp(-ct * 0.7) * Math.cos(ct * 3.4)
        : 0;

      at("hanging", hanger.position, [0, 0.07, 0.03]);
      at("compass", comp.position, [0, 0.09, 0.05]);
      at("northDir", sign.position, [0.15, 0.24, 0]);

      // the globe turns slowly; showing its field, it goes see-through to show the magnet inside
      const gl = key.globe;
      globe.rotation.y = t * 0.12 * still;
      earthMat.opacity = 1 - 0.6 * gl;
      earthMat.depthWrite = gl < 0.5;
      inner.visible = gl > 0.02;
      inner.scale.setScalar(Math.max(0.001, gl));
      fieldMat.opacity = 0.85 * gl;
      dotMat.opacity = gl;
      for (const l of lines) l.visible = gl > 0.01;
      for (const f of flows) {
        f.mesh.visible = gl > 0.01;
        if (still) f.move(dt * 0.12);
      }
      at(
        "earth",
        [GLOBE[0] - GLOBE_R * 0.85, GLOBE[1] + GLOBE_R * 0.85, GLOBE[2] + 0.2],
        [0, 0, 0],
      );
    },
  };
}

/* ------------------------------------------------------------------ the drinks stall's fridge */

function fridgePart(): Part {
  const group = new THREE.Group();
  const f = new THREE.Group();
  f.position.set(...FRIDGE);
  group.add(f);
  const W = 0.72;
  const H = 1.75;
  const D = 0.62;
  const body = std("#eef3f6", { roughness: 0.4, metalness: 0.15 });
  // the cabinet: open at the front
  mesh(box(W, 0.06, D, 0.02), body, f, 0, H - 0.03, 0);
  mesh(box(W, 0.12, D, 0.02), body, f, 0, 0.06, 0);
  for (const s of [-1, 1])
    mesh(box(0.04, H, D, 0.015), body, f, (s * (W - 0.04)) / 2, H / 2, 0);
  mesh(
    box(W, H, 0.03, 0.01),
    std("#dfe6ea", { roughness: 0.6 }),
    f,
    0,
    H / 2,
    -D / 2 + 0.015,
  );
  // a red header with a bottle-cap stripe
  mesh(
    box(W + 0.01, 0.16, 0.02, 0.01),
    std("#e8504a", { roughness: 0.5 }),
    f,
    0,
    H - 0.14,
    D / 2 + 0.005,
  );
  // shelves of bottles inside
  const shelf = std("#cfd8de", { roughness: 0.5, metalness: 0.3 });
  const drinks = ["#59b36b", "#ff8a3d", "#e8504a", "#ffd23f", "#5ec8ff"];
  const r = rng(13);
  for (let k = 0; k < 4; k++) {
    const y = 0.16 + k * 0.36;
    mesh(box(W - 0.08, 0.015, D - 0.08, 0.004), shelf, f, 0, y, 0);
    for (let i = 0; i < 5; i++) {
      const col = drinks[Math.floor(r() * drinks.length)];
      const bottle = std(col, {
        roughness: 0.15,
        transparent: true,
        opacity: 0.85,
      });
      const x = -W / 2 + 0.1 + i * 0.13;
      mesh(
        new THREE.CylinderGeometry(0.03, 0.032, 0.2, 14),
        bottle,
        f,
        x,
        y + 0.11,
        0.05,
      );
      mesh(
        new THREE.CylinderGeometry(0.012, 0.02, 0.06, 10),
        bottle,
        f,
        x,
        y + 0.24,
        0.05,
      );
      mesh(
        new THREE.CylinderGeometry(0.013, 0.013, 0.012, 10),
        std("#d8333f", { metalness: 0.5, roughness: 0.4 }),
        f,
        x,
        y + 0.275,
        0.05,
      );
    }
  }
  // the glass door, hinged on the right, with the magnetic seal round its back
  const hinge = new THREE.Group();
  hinge.position.set(W / 2, 0, D / 2 + 0.01);
  f.add(hinge);
  const door = new THREE.Group();
  door.position.x = -W / 2;
  hinge.add(door);
  const frame = std("#d9e1e6", { roughness: 0.4, metalness: 0.3 });
  const DH = H - 0.36;
  const DY = 0.12 + DH / 2;
  for (const s of [-1, 1]) {
    mesh(box(0.05, DH, 0.04, 0.01), frame, door, (s * (W - 0.05)) / 2, DY, 0);
    mesh(
      box(W, 0.05, 0.04, 0.01),
      frame,
      door,
      0,
      DY + (s * (DH - 0.05)) / 2,
      0,
    );
  }
  const pane = mesh(
    new THREE.PlaneGeometry(W - 0.08, DH - 0.08),
    std("#dff2ff", {
      transparent: true,
      opacity: 0.2,
      roughness: 0.03,
      metalness: 0.2,
      depthWrite: false,
    }),
    door,
    0,
    DY,
    0,
  );
  pane.userData.noShadow = true;
  mesh(
    box(0.03, 0.4, 0.05, 0.01),
    std("#9aa4ab", { metalness: 0.6, roughness: 0.3 }),
    door,
    -W / 2 + 0.06,
    DY,
    0.035,
  );
  // the seal: a dark rubber strip that glows red and blue when the story points at its magnet
  const sealMat = std("#3a3f47", { roughness: 0.7, emissive: "#000000" });
  for (const s of [-1, 1]) {
    mesh(
      box(0.025, DH, 0.02, 0.006),
      sealMat,
      door,
      (s * (W - 0.025)) / 2,
      DY,
      -0.025,
    );
    mesh(
      box(W, 0.025, 0.02, 0.006),
      sealMat,
      door,
      0,
      DY + (s * (DH - 0.025)) / 2,
      -0.025,
    );
  }
  pickable(door, "fridge");
  pickable(f, "fridge");

  // fridge magnets holding notes on the cabinet's left side, which faces the reader's way in
  const side = new THREE.Group();
  side.position.set(-W / 2 - 0.004, 0, 0);
  side.rotation.y = -Math.PI / 2;
  f.add(side);
  const notes: [number, number, string, string][] = [
    [-0.12, 1.3, "#fff5b8", "#e8504a"],
    [0.13, 1.18, "#d9f2ff", "#59b36b"],
    [-0.05, 0.92, "#ffe0ec", "#3fa7d6"],
    [0.15, 0.7, "#fff5b8", "#a46ad6"],
  ];
  const noteMagnets: THREE.Object3D[] = [];
  notes.forEach(([x, y, paper, col], i) => {
    const n = mesh(
      new THREE.PlaneGeometry(0.15, 0.17),
      std(paper, { roughness: 0.9, side: THREE.DoubleSide }),
      side,
      x,
      y,
      0.002,
    );
    n.rotation.z = i % 2 ? 0.08 : -0.06;
    const m = mesh(
      i % 2
        ? new THREE.CylinderGeometry(0.03, 0.03, 0.015, 20)
        : box(0.06, 0.045, 0.015, 0.008),
      std(col, { roughness: 0.4 }),
      side,
      x,
      y + 0.07,
      0.01,
    );
    if (i % 2) m.rotation.x = Math.PI / 2;
    noteMagnets.push(m);
  });
  pickable(side, "notes");

  // the counter beside it, with a big ice bucket and cups
  const counter = std("#ffffff", {
    map: clothTexture("#fff1ef", "#e8504a"),
    roughness: 0.85,
  });
  table(group, FRIDGE[0] + 0.95, FRIDGE[2] + 0.05, 1.0, 0.6, 0.85, counter);
  mesh(
    new THREE.CylinderGeometry(0.16, 0.13, 0.22, 24),
    std("#3fa7d6", { roughness: 0.4 }),
    group,
    FRIDGE[0] + 0.85,
    0.85 + 0.11,
    FRIDGE[2],
  );
  for (let i = 0; i < 3; i++)
    mesh(
      new THREE.CylinderGeometry(0.035, 0.028, 0.1, 14),
      std(drinks[i + 1], { roughness: 0.3, transparent: true, opacity: 0.85 }),
      group,
      FRIDGE[0] + 1.15 + i * 0.09,
      0.85 + 0.05,
      FRIDGE[2] + 0.15,
    );

  return {
    group,
    update: ({ t, still }) => {
      const key = live.key;
      const k = key.fridge;
      const p = loop(t, 6);
      let a = 0;
      if (p < 0.12) a = 0;
      else if (p < 0.32) a = smooth((p - 0.12) / 0.2) * 1.25;
      else if (p < 0.5) a = 1.25;
      else if (p < 0.78) a = lerp(1.25, 0.22, smooth((p - 0.5) / 0.28));
      else if (p < 0.82) {
        // the last bit: the seal's magnet pulls the door shut with a snap
        const f2 = (p - 0.78) / 0.04;
        a = 0.22 * (1 - f2 * f2);
      } else if (p < 0.88) a = Math.sin(((p - 0.82) / 0.06) * Math.PI) * 0.02;
      a *= k;
      if (!still) a = 0;
      const tap = since("fridge");
      if (tap < 0.6) a += Math.sin((tap / 0.6) * Math.PI) * 0.4;
      // the door swings open towards the reader, round its right-hand hinge
      hinge.rotation.y = a;
      // the seal glows with the poles' colours while it is in the story
      const glowAmt = k * (0.6 + 0.4 * Math.sin(t * 3) * still);
      sealMat.emissive
        .set(NORTH)
        .lerp(SOUTH_COLOR, 0.5 + 0.5 * Math.sin(t * 1.5 * (still || 0.0001)));
      sealMat.emissiveIntensity = 0.9 * glowAmt;
      noteMagnets.forEach((m, i) => {
        m.position.z =
          0.01 +
          (since("notes") < 0.4
            ? Math.sin((since("notes") / 0.4) * Math.PI) *
              0.03 *
              (i % 2 ? 1 : -1)
            : 0);
      });
      // the seal's label sits on the door's free edge, which swings
      tmp.a.set(-W / 2 + 0.01, DY + 0.25, -0.02);
      door.localToWorld(tmp.a);
      at("seal", tmp.a, [-0.06, 0, 0.05]);
      tmp.b.set(0, 0, 0);
      noteMagnets[0].getWorldPosition(tmp.b);
      at("note", tmp.b, [-0.08, 0.08, 0.05]);
    },
  };
}

/* ------------------------------------------------------------------ the scrap shop's crane */

function cranePart(): Part {
  const group = new THREE.Group();
  const yard = mesh(
    new THREE.PlaneGeometry(5.5, 4.2),
    std("#ffffff", { map: gravelTexture([4, 3]), roughness: 0.95 }),
    group,
    HEAP[0] + 0.6,
    0.006,
    HEAP[2] - 0.6,
  );
  yard.rotation.x = -Math.PI / 2;

  // where the crane turns to: over the heap, and over the skip it drops iron into
  const dxH = HEAP[0] - CRANE_BASE[0];
  const dzH = HEAP[2] - CRANE_BASE[2];
  const REACH = Math.hypot(dxH, dzH);
  const aHeap = Math.atan2(dzH, dxH);
  const aSkip = aHeap - 1.65;
  const SKIP = vec(
    CRANE_BASE[0] + Math.cos(aSkip) * REACH,
    0,
    CRANE_BASE[2] + Math.sin(aSkip) * REACH,
  );

  // the skip
  const skipMat = std("#f2b134", { roughness: 0.6, metalness: 0.2 });
  const SW = 0.95;
  const SD = 0.65;
  const SH = 0.42;
  mesh(box(SW, 0.04, SD, 0.01), skipMat, group, SKIP.x, 0.02, SKIP.z);
  for (const s of [-1, 1]) {
    mesh(
      box(SW, SH, 0.04, 0.01),
      skipMat,
      group,
      SKIP.x,
      SH / 2,
      SKIP.z + (s * SD) / 2,
    );
    mesh(
      box(0.04, SH, SD, 0.01),
      skipMat,
      group,
      SKIP.x + (s * SW) / 2,
      SH / 2,
      SKIP.z,
    );
  }

  // the heap: steel cans (dull, with paper labels) and aluminium drink cans (shiny, thin), all jumbled
  const r = rng(23);
  const heapAt = (rad: number) => {
    const a = r() * Math.PI * 2;
    const d = Math.sqrt(r()) * rad;
    const x = HEAP[0] + Math.cos(a) * d;
    const z = HEAP[2] + Math.sin(a) * d * 0.8;
    const y = 0.05 + 0.42 * (1 - (d / rad) ** 2) * (0.7 + r() * 0.3);
    return vec(x, y, z);
  };
  const steelGeo = new THREE.CylinderGeometry(0.05, 0.05, 0.11, 16);
  const steelMats = [
    std("#ffffff", {
      map: labelTexture("#d8a23a", "#7a2e1c"),
      roughness: 0.6,
      metalness: 0.4,
    }),
    std("#ffffff", {
      map: labelTexture("#3c8f4d", "#f2e6c8"),
      roughness: 0.6,
      metalness: 0.4,
    }),
    std("#ffffff", {
      map: labelTexture("#c0392b", "#f6f0e0"),
      roughness: 0.6,
      metalness: 0.4,
    }),
  ];
  const STEEL = 3 * 18;
  const steel = steelMats.map(
    (m) => new THREE.InstancedMesh(steelGeo, m, STEEL / 3),
  );
  for (const s of steel) {
    s.frustumCulled = false;
    group.add(s);
  }
  const ALU = 40;
  const alu = new THREE.InstancedMesh(
    new THREE.CylinderGeometry(0.033, 0.033, 0.12, 16),
    std("#dfe4ea", { roughness: 0.2, metalness: 0.9 }),
    ALU,
  );
  const aluBand = new THREE.InstancedMesh(
    new THREE.CylinderGeometry(0.0335, 0.0335, 0.05, 16),
    std("#2a7de1", { roughness: 0.35, metalness: 0.5 }),
    ALU,
  );
  group.add(alu, aluBand);
  for (let i = 0; i < ALU; i++) {
    const p = heapAt(0.85);
    tmp.q.setFromEuler(tmp.e.set(r() * Math.PI, r() * Math.PI, r() * Math.PI));
    tmp.m.compose(p, tmp.q, tmp.s.setScalar(1));
    alu.setMatrixAt(i, tmp.m);
    aluBand.setMatrixAt(i, tmp.m);
    aluBand.setColorAt(
      i,
      tmp.col.set(["#2a7de1", "#e8504a", "#59b36b", "#ffd23f"][i % 4]),
    );
  }
  // every steel can has a spot in the heap, a spot under the magnet, and a spot in the skip
  const cans = Array.from({ length: STEEL }, (_, i) => {
    const home = heapAt(0.8);
    const e = new THREE.Euler(r() * Math.PI, r() * Math.PI, r() * Math.PI);
    const a = (i / STEEL) * Math.PI * 2 * 3.1;
    const ring = 0.08 + (i % 3) * 0.09;
    return {
      home,
      e,
      under: vec(
        Math.cos(a) * ring,
        -0.1 - (i % 4) * 0.04 - r() * 0.03,
        Math.sin(a) * ring,
      ),
      skip: vec(
        SKIP.x + (r() - 0.5) * (SW - 0.2),
        0.08 + r() * 0.15,
        SKIP.z + (r() - 0.5) * (SD - 0.2),
      ),
      lag: r() * 0.04,
    };
  });

  // the crane: tracks, a turning cab, a boom out over the heap, a cable, and the electromagnet on the end
  const yellow = std("#f2b134", { roughness: 0.45, metalness: 0.2 });
  const dark = std("#3a3f47", { roughness: 0.6, metalness: 0.3 });
  const base = new THREE.Group();
  base.position.set(...CRANE_BASE);
  group.add(base);
  for (const s of [-1, 1])
    mesh(box(1.0, 0.2, 0.22, 0.06), dark, base, 0, 0.1, s * 0.3);
  const turret = new THREE.Group();
  turret.position.y = 0.2;
  base.add(turret);
  mesh(box(0.7, 0.5, 0.65, 0.05), yellow, turret, -0.15, 0.25, 0);
  mesh(
    box(0.32, 0.36, 0.5, 0.04),
    std("#bfe3f5", { roughness: 0.1, metalness: 0.3 }),
    turret,
    0.1,
    0.62,
    0,
  );
  mesh(box(0.34, 0.06, 0.52, 0.02), yellow, turret, 0.1, 0.82, 0);
  const TOP = CRANE_TOP_Y - 0.2;
  const boomFrom = vec(0.15, 0.55, 0);
  const boomTip = vec(REACH, TOP, 0);
  rod(
    [boomFrom.x, boomFrom.y, -0.08],
    [boomTip.x, boomTip.y, -0.03],
    0.04,
    yellow,
    turret,
    8,
  );
  rod(
    [boomFrom.x, boomFrom.y, 0.08],
    [boomTip.x, boomTip.y, 0.03],
    0.04,
    yellow,
    turret,
    8,
  );
  for (let i = 1; i < 6; i++) {
    const u = i / 6;
    const p = boomFrom.clone().lerp(boomTip, u);
    rod(
      [p.x, p.y, -0.07 * (1 - u) - 0.03],
      [p.x + 0.12, p.y + 0.1, 0.07 * (1 - u) + 0.03],
      0.012,
      yellow,
      turret,
      5,
    );
  }
  mesh(
    new THREE.CylinderGeometry(0.06, 0.06, 0.12, 14),
    dark,
    turret,
    boomTip.x,
    boomTip.y,
    0,
  ).rotation.x = Math.PI / 2;
  const cable = mesh(
    new THREE.CylinderGeometry(0.008, 0.008, 1, 6),
    dark,
    turret,
  );
  cable.userData.noShadow = true;
  const magnet = new THREE.Group();
  turret.add(magnet);
  mesh(new THREE.CylinderGeometry(0.3, 0.32, 0.12, 32), dark, magnet, 0, 0, 0);
  mesh(
    new THREE.CylinderGeometry(0.22, 0.22, 0.06, 28),
    std("#b87333", { roughness: 0.35, metalness: 0.8 }),
    magnet,
    0,
    0.09,
    0,
  );
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2;
    rod(
      [Math.cos(a) * 0.2, 0.12, Math.sin(a) * 0.2],
      [0, 0.42, 0],
      0.008,
      dark,
      magnet,
      5,
    );
  }
  const glowMat = new THREE.MeshBasicMaterial({
    color: "#ff6a2a",
    toneMapped: false,
    transparent: true,
    opacity: 0.0,
  });
  const glowRing = mesh(
    new THREE.TorusGeometry(0.31, 0.014, 8, 40),
    glowMat,
    magnet,
    0,
    -0.04,
    0,
  );
  glowRing.rotation.x = Math.PI / 2;
  glowRing.userData.noShadow = true;
  pickable(magnet, "crane");
  pickable(turret, "crane");

  const HIGH = TOP - 0.85;
  const LOWY = 0.62;
  let drawnU = -1;

  const placeCans = (u: number, on: number, mWorld: THREE.Vector3) => {
    cans.forEach((c, i) => {
      // 0 in the heap, 1 under the magnet, 2 in the skip, 3 gone (coming back)
      let p: THREE.Vector3;
      let size = 1;
      let tilt = 0;
      const lift = clamp01((u - 0.2 - c.lag) / 0.05);
      if (on < 0.5 || u < 0.2) p = tmp.a.copy(c.home);
      else if (u < 0.62 + c.lag) {
        p = tmp.a
          .copy(c.home)
          .lerp(tmp.b.copy(c.under).add(mWorld), smooth(lift));
        tilt = lift;
      } else if (u < 0.74) {
        const f = clamp01((u - 0.62 - c.lag) / 0.08);
        const from = tmp.b.copy(c.under).add(mWorld);
        p = tmp.a.copy(from).lerp(c.skip, f);
        p.y = lerp(from.y, c.skip.y, f * f);
      } else if (u < 0.9) p = tmp.a.copy(c.skip);
      else if (u < 0.95) {
        p = tmp.a.copy(c.skip);
        size = 1 - smooth((u - 0.9) / 0.05);
      } else {
        p = tmp.a.copy(c.home);
        size = smooth((u - 0.95) / 0.05);
      }
      tmp.q.setFromEuler(
        tmp.e.set(c.e.x * (1 - tilt * 0.6), c.e.y, c.e.z * (1 - tilt * 0.6)),
      );
      tmp.m.compose(p, tmp.q, tmp.s.setScalar(Math.max(0.001, size)));
      steel[i % 3].setMatrixAt(Math.floor(i / 3), tmp.m);
    });
    for (const s of steel) s.instanceMatrix.needsUpdate = true;
  };

  return {
    group,
    update: ({ t, still }) => {
      const key = live.key;
      const k = key.crane;
      const on = k > 0.5 && still ? 1 : 0;
      const u = on ? loop(t, 11) : 0;
      // the cab turns between the heap and the skip; the cable lets the magnet down and winds it up
      let yaw = aHeap;
      let y = HIGH;
      let power = 0;
      if (u < 0.18) y = lerp(HIGH, LOWY, smooth(u / 0.18));
      else if (u < 0.26) {
        y = LOWY;
        power = clamp01((u - 0.2) / 0.03);
      } else if (u < 0.45) {
        y = lerp(LOWY, HIGH, smooth((u - 0.26) / 0.19));
        power = 1;
      } else if (u < 0.62) {
        yaw = lerp(aHeap, aSkip, smooth((u - 0.45) / 0.17));
        power = 1;
      } else if (u < 0.7) {
        yaw = aSkip;
        power = 1 - clamp01((u - 0.62) / 0.02);
      } else if (u < 0.88) yaw = lerp(aSkip, aHeap, smooth((u - 0.7) / 0.18));
      turret.rotation.y = -yaw + wobble("crane") * 0.05;
      magnet.position.set(boomTip.x, y, 0);
      const len = boomTip.y - (y + 0.42);
      cable.position.set(boomTip.x, y + 0.42 + len / 2, 0);
      cable.scale.y = Math.max(0.001, len);
      glowMat.opacity = power * (0.75 + 0.25 * Math.sin(t * 20));
      const mWorld = magnet.getWorldPosition(tmp.c).clone();
      if (on || drawnU !== 0) {
        placeCans(u, on, mWorld);
        drawnU = on ? u : 0;
      }
      at("crane", mWorld, [0.42, 0.12, 0]);
      const carrying = on && u > 0.24 && u < 0.64;
      at(
        "steel",
        carrying ? mWorld : [HEAP[0] + 0.15, 0.5, HEAP[2] + 0.1],
        carrying ? [0, -0.42, 0.25] : [0, 0.12, 0],
      );
      at("alu", [HEAP[0] - 0.55, 0.3, HEAP[2] + 0.35], [0, 0.1, 0]);
    },
  };
}

/* ------------------------------------------------------------------ all together */

export type Field = { root: THREE.Group; update: (f: Frame) => void };

export function buildField(): Field {
  const root = new THREE.Group();
  const parts: Part[] = [
    fairPart(),
    fishPart(),
    trayPart(),
    polesPart(),
    filingsPart(),
    compassPart(),
    fridgePart(),
    cranePart(),
    magPart(),
  ];
  for (const p of parts) root.add(p.group);
  // solid things cast shadows; see-through things, glows and the ground don't
  root.traverse((o) => {
    if (!(o instanceof THREE.Mesh || o instanceof THREE.InstancedMesh)) return;
    const m = (
      Array.isArray(o.material) ? o.material[0] : o.material
    ) as THREE.Material;
    const quiet =
      o.userData.noShadow === true ||
      m.transparent ||
      m instanceof THREE.ShaderMaterial;
    o.castShadow = !quiet && !(m instanceof THREE.MeshBasicMaterial);
    o.receiveShadow =
      !(m instanceof THREE.MeshBasicMaterial) &&
      !(m instanceof THREE.ShaderMaterial);
  });
  return {
    root,
    update: (f) => {
      for (const p of parts) p.update?.(f);
    },
  };
}

/** Where the label `id` points this frame. */
export const labelPoint = (id: LabelId) => anchor[id];

/** How things answer a tap with a sound: the reader's own tap, so the browser lets it play. */
export function sing(id: string) {
  if (id === "mag") sound.boing();
  else if (id === "fish" || id === "catch" || id === "pool") sound.splash();
  else if (id === "compass" || id === "hanger") sound.whirr();
  else if (id === "crane") sound.hum();
  else if (id.startsWith("item:")) {
    const name = id.slice(5) as Item;
    if (ITEM[name]?.sticks) sound.clink();
    else sound.knock();
  } else if (
    [
      "lure",
      "trayMagnet",
      "poleMagnet",
      "sheetMagnet",
      "car",
      "notes",
      "fridge",
    ].includes(id)
  )
    sound.clink();
  else sound.knock();
}
