// The bedroom, built once when the stage starts: the wall the shadows fall on, the floor, the bed by the window, and
// one station for each part of the lesson, each with its own torch. Each station reads the shared state in world.ts
// every frame, moves its own pieces, and while its torch is the one switched on, tells the torch light where to
// shine. The shadows themselves are real: the torch light casts them from whatever stands in its way.
import * as THREE from "three";
import type { MaterialId } from "@/light/lib/content";
import type { KeyName, LabelId } from "@/light/lib/keys";
import { play, timeline } from "@/light/lib/timeline";
import {
  ARCH_HIGH,
  ARCH_LOW,
  ARCH_R,
  archLens,
  BEAM,
  BED,
  BENCH_TOP,
  BENCH_Z0,
  BENCH_Z1,
  BOUNCE,
  CARD_ASIDE,
  CARD_H,
  CARD_SLIP,
  CARD_W,
  CARD_Z,
  DOLL,
  DOLL_H,
  HIDE_BOX,
  HIDE_SIZE,
  HOLE_R,
  LONG_ANGLE,
  MIRROR,
  MIRROR_H,
  MIRROR_W,
  NEAR,
  PLAY_TORCH,
  PUPPET,
  SHADOW,
  SHEET_GAP,
  SHEET_H,
  SHEET_W,
  SHEET_Z,
  STAR_R,
  STAR_Z,
  STOOL,
  STOOL_H,
  TEDDY_FAR,
  TEDDY_NEAR,
  THEATRE_TOP,
  THROUGH,
  WALL_H,
  WALL_X0,
  WALL_X1,
  WINDOW,
  type TorchSpot,
} from "@/light/lib/room";
import { flick, flickPart } from "./flick";
import {
  anchor,
  at,
  box,
  glow,
  Haze,
  mesh,
  PAPER_LAYER,
  pegDoll,
  Ray,
  rayTime,
  rod,
  std,
  stool,
  teddy,
  Torch,
  v3,
  type Frame,
  type Part,
} from "./parts";
import {
  blanketTexture,
  boardTexture,
  cardboardTexture,
  glintTexture,
  hatTexture,
  matTexture,
  nightTexture,
  paperTexture,
  plasterTexture,
  rugTexture,
} from "./textures";
import {
  clamp01,
  ease,
  lerp,
  live,
  picks,
  rig,
  rng,
  seen,
  since,
  smooth,
  stepClock,
  storyName,
  swing,
  wobble,
} from "./world";

/* ------------------------------------------------------------------ which torch is on */

type TorchId =
  "travel" | "through" | "shadow" | "near" | "long" | "bounce" | "play";

/** The torch that is switched on for each step of the story. */
const KEY_TORCH: Record<KeyName, TorchId> = {
  hero: "travel",
  beam: "travel",
  cards: "travel",
  clear: "through",
  frosted: "through",
  solid: "through",
  block: "shadow",
  shape: "shadow",
  turn: "shadow",
  near: "near",
  long: "long",
  mirror: "bounce",
  see: "bounce",
  play: "play",
  quiz: "play",
  finale: "travel",
};

/** A tapped torch blinks off and on twice, like a finger on the switch. */
function blink(id: TorchId) {
  const age = since(`torch-${id}`);
  return age < 0.6 ? Math.floor(age / 0.15) % 2 : 1;
}

/** How brightly a torch is shining this frame, 0 while another torch is the one switched on. */
const lit = (id: TorchId) => (rig.owner === id ? rig.on * blink(id) : 0);

/** How far a torch is from what it shines at when its pool on the wall looks right. */
const REFERENCE = 2.4;

/** Points both of the torch's lights from `lens` at `aim`, sharing the torch's brightness between them. */
function shine(
  lens: THREE.Vector3,
  aim: THREE.Vector3,
  angle: number,
  power: number,
) {
  // nearer torches are dimmed so every pool of light looks about as bright as the others
  const d = lens.distanceTo(aim) / REFERENCE;
  for (const l of [rig.a, rig.b]) {
    l.pos.copy(lens);
    l.aim.copy(aim);
    l.angle = angle;
    l.power = (power * d * d) / 2;
  }
}

const inKeys = (...names: KeyName[]) => names.includes(storyName());

/** Where a point's shadow lands on the wall, with the light at `light`. */
function onWall(light: THREE.Vector3, p: THREE.Vector3, out: THREE.Vector3) {
  const k = light.z / Math.max(light.z - p.z, 1e-3);
  return out.subVectors(p, light).multiplyScalar(k).add(light).setZ(0.01);
}

const tmp = {
  a: new THREE.Vector3(),
  b: new THREE.Vector3(),
  c: new THREE.Vector3(),
};

/** A torch lying on a stool, its lens at the spot's lens, pointing at its aim. */
function torchOnStool(
  parent: THREE.Object3D,
  spot: TorchSpot,
  id: TorchId,
  color: string,
  books = 0,
) {
  const torch = new Torch(parent, color);
  torch.place(spot.lens, spot.aim);
  const lens = v3(spot.lens);
  const back = tmp.a.subVectors(lens, v3(spot.aim)).setY(0).normalize();
  const under = lens.clone().addScaledVector(back, 0.16);
  const seatTop = spot.lens[1] - 0.062 - books * 0.055;
  const s = stool(seatTop, parent);
  s.position.set(under.x, 0, under.z);
  const wood = std("#c79262", { roughness: 0.7 });
  // a stack of books, if the torch has to sit higher
  const covers = ["#3f7fd1", "#e2a23b", "#5aa66a"];
  for (let i = 0; i < books; i++) {
    const b = mesh(
      box(0.26, 0.05, 0.19, 0.008),
      std(covers[i % 3], { roughness: 0.7 }),
      parent,
      under.x,
      seatTop + 0.027 + i * 0.055,
      under.z,
    );
    b.rotation.y = 0.25 * (i % 2 ? -1 : 1) + Math.atan2(back.x, back.z);
  }
  // a little wooden cradle under the torch's body
  const cradle = mesh(
    box(0.08, 0.022, 0.12, 0.006),
    wood,
    parent,
    under.x,
    spot.lens[1] - 0.052,
    under.z,
  );
  cradle.rotation.y = Math.atan2(back.x, back.z);
  torch.group.traverse((o) => {
    if (o instanceof THREE.Mesh) picks.set(o, `torch-${id}`);
  });
  return torch;
}

/* ------------------------------------------------------------------ the bedroom */

function roomPart(): Part {
  const group = new THREE.Group();
  const width = WALL_X1 - WALL_X0;
  const mid = (WALL_X0 + WALL_X1) / 2;

  // the wall: cream paint, where every shadow falls
  const wall = mesh(
    new THREE.PlaneGeometry(width, WALL_H),
    std("#ffffff", {
      map: plasterTexture([width / 1.6, WALL_H / 1.6]),
      roughness: 0.95,
    }),
    group,
    mid,
    WALL_H / 2,
    0,
  );
  wall.userData.noShadow = true;
  const skirting = mesh(
    box(width, 0.1, 0.025, 0.004),
    std("#f6f1e6", { roughness: 0.6 }),
    group,
    mid,
    0.05,
    0.0125,
  );
  skirting.userData.noShadow = true;

  // the floor: wooden boards, running out towards the reader
  const floor = mesh(
    new THREE.PlaneGeometry(width + 8, 16),
    std("#ffffff", {
      map: boardTexture([(width + 8) / 1.5, 16 / 1.5]),
      roughness: 0.75,
    }),
    group,
    mid,
    0,
    8,
  );
  floor.rotation.x = -Math.PI / 2;
  floor.userData.noShadow = true;

  // the window, with the night outside it
  const win = new THREE.Group();
  win.position.set(...WINDOW);
  group.add(win);
  const frameMat = std("#f4efe4", { roughness: 0.5 });
  mesh(
    new THREE.PlaneGeometry(0.86, 1.06),
    new THREE.MeshBasicMaterial({ map: nightTexture() }),
    win,
    0,
    0,
    0.005,
  ).userData.noShadow = true;
  for (const [w, h, x, y] of [
    [0.98, 0.06, 0, 0.56],
    [0.98, 0.06, 0, -0.56],
    [0.06, 1.18, 0.46, 0],
    [0.06, 1.18, -0.46, 0],
    [0.86, 0.035, 0, 0.05],
    [0.035, 1.06, 0, 0],
  ] as const)
    mesh(box(w, h, 0.05, 0.008), frameMat, win, x, y, 0.025);
  mesh(box(1.12, 0.05, 0.16, 0.01), frameMat, win, 0, -0.6, 0.07);
  // curtains: soft folds either side, on a rod
  const curtain = std("#4d5fc4", { roughness: 0.9, side: THREE.DoubleSide });
  for (const s of [-1, 1]) {
    const geo = new THREE.PlaneGeometry(0.42, 1.5, 24, 1);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++)
      pos.setZ(i, Math.sin(pos.getX(i) * 38) * 0.025);
    geo.computeVertexNormals();
    mesh(geo, curtain, win, s * 0.66, -0.05, 0.1);
  }
  rod(
    [-0.95, 0.76, 0.1],
    [0.95, 0.76, 0.1],
    0.014,
    std("#c9a46a", { metalness: 0.6, roughness: 0.4 }),
    win,
  );

  // the bed, against the wall
  const bed = new THREE.Group();
  bed.position.set(...BED);
  group.add(bed);
  const pine = std("#d8a46e", { roughness: 0.6 });
  mesh(box(1.12, 0.9, 0.06, 0.03), pine, bed, 0, 0.45, 0.03);
  mesh(box(1.12, 0.26, 1.95, 0.02), pine, bed, 0, 0.17, 1.0);
  mesh(
    box(1.04, 0.14, 1.88, 0.05),
    std("#f5f3ee", { roughness: 0.9 }),
    bed,
    0,
    0.36,
    1.0,
  );
  mesh(
    box(1.1, 0.07, 1.36, 0.035),
    std("#ffffff", { map: blanketTexture(), roughness: 0.9 }),
    bed,
    0,
    0.455,
    1.3,
  );
  mesh(
    box(0.62, 0.12, 0.34, 0.06),
    std("#fdfbf6", { roughness: 0.9 }),
    bed,
    0,
    0.5,
    0.3,
  );
  for (const s of [-1, 1])
    mesh(box(0.06, 0.4, 0.06, 0.02), pine, bed, s * 0.53, 0.2, 1.95);

  // a round rug beside the bed
  const rug = mesh(
    new THREE.CircleGeometry(0.85, 48),
    std("#ffffff", { map: rugTexture(), roughness: 1 }),
    group,
    BED[0] + 1.75,
    0.004,
    1.65,
  );
  rug.rotation.x = -Math.PI / 2;
  rug.userData.noShadow = true;

  // a bookshelf between the puppet theatre and the teddy's bench
  const shelf = new THREE.Group();
  shelf.position.set(3.2, 0, 0.16);
  group.add(shelf);
  const shelfWood = std("#a8744c", { roughness: 0.7 });
  for (const x of [-0.4, 0.4])
    mesh(box(0.035, 1.4, 0.3, 0.01), shelfWood, shelf, x, 0.7, 0);
  for (const y of [0.02, 0.48, 0.94, 1.4])
    mesh(box(0.84, 0.035, 0.3, 0.01), shelfWood, shelf, 0, y, 0);
  const r = rng(41);
  const spines = [
    "#d9534f",
    "#5b8fd6",
    "#f0b44c",
    "#6cbf84",
    "#9b6fc9",
    "#f2e3c6",
    "#e7786b",
  ];
  for (const y of [0.04, 0.5, 0.96]) {
    let x = -0.37;
    while (x < 0.3) {
      const w = 0.03 + r() * 0.035;
      const h = 0.26 + r() * 0.12;
      const b = mesh(
        box(w, h, 0.22, 0.004),
        std(spines[Math.floor(r() * spines.length)], { roughness: 0.8 }),
        shelf,
        x + w / 2,
        y + h / 2 + 0.017,
        0,
      );
      b.rotation.z = r() < 0.1 ? -0.12 : 0;
      x += w + 0.004;
    }
  }

  // a toy box, with a ball peeking out
  const toys = new THREE.Group();
  toys.position.set(6.95, 0, 0.32);
  group.add(toys);
  mesh(
    box(0.56, 0.36, 0.4, 0.03),
    std("#e86a5c", { roughness: 0.6 }),
    toys,
    0,
    0.18,
    0,
  );
  mesh(
    box(0.58, 0.05, 0.42, 0.02),
    std("#f6d36b", { roughness: 0.6 }),
    toys,
    0,
    0.36,
    0,
  );
  mesh(
    new THREE.SphereGeometry(0.09, 24, 16),
    std("#4fb3e8", { roughness: 0.4 }),
    toys,
    0.12,
    0.44,
    0.02,
  );

  // a plant at the far end
  const plant = new THREE.Group();
  plant.position.set(17.5, 0, 0.35);
  group.add(plant);
  mesh(
    new THREE.CylinderGeometry(0.16, 0.12, 0.3, 24),
    std("#d97a4a", { roughness: 0.8 }),
    plant,
    0,
    0.15,
    0,
  );
  const leaf = std("#4c9a5c", { roughness: 0.7 });
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI * 2;
    const l = mesh(
      new THREE.SphereGeometry(0.11, 16, 10),
      leaf,
      plant,
      Math.cos(a) * 0.12,
      0.42 + (i % 3) * 0.12,
      Math.sin(a) * 0.12,
    );
    l.scale.set(0.6, 1.4, 0.35);
    l.rotation.set(Math.sin(a) * 0.5, -a, Math.cos(a) * 0.5);
  }

  // fairy lights strung along the top of the wall
  const hooks: THREE.Vector3[] = [];
  const pts: THREE.Vector3[] = [];
  const span = 2.4;
  for (let x = WALL_X0 + 0.4; x <= WALL_X1 - 0.4; x += span)
    hooks.push(new THREE.Vector3(x, 2.78, 0.05));
  for (let i = 0; i < hooks.length - 1; i++)
    for (let k = 0; k < 12; k++) {
      const u = k / 12;
      pts.push(
        new THREE.Vector3(
          lerp(hooks[i].x, hooks[i + 1].x, u),
          2.78 - 0.2 * 4 * u * (1 - u),
          0.05,
        ),
      );
    }
  pts.push(hooks[hooks.length - 1]);
  const wire = mesh(
    new THREE.TubeGeometry(
      new THREE.CatmullRomCurve3(pts),
      pts.length * 2,
      0.005,
      4,
    ),
    std("#2c2f45", { roughness: 0.6 }),
    group,
  );
  wire.userData.noShadow = true;
  const bulbs = new THREE.InstancedMesh(
    new THREE.SphereGeometry(0.03, 12, 8),
    new THREE.MeshBasicMaterial({ toneMapped: false }),
    Math.floor(pts.length / 2),
  );
  const colors = ["#ffcf5a", "#ff8fb0", "#7fe0d6", "#ffa75a"];
  const m = new THREE.Matrix4();
  for (let i = 0; i < bulbs.count; i++) {
    const p = pts[i * 2 + 1];
    m.makeTranslation(p.x, p.y - 0.04, p.z + 0.01);
    bulbs.setMatrixAt(i, m);
    bulbs.setColorAt(
      i,
      new THREE.Color(colors[i % colors.length]).multiplyScalar(2.2),
    );
  }
  bulbs.userData.noShadow = true;
  group.add(bulbs);

  return { group };
}

/* ------------------------------------------------------------------ light travels in straight lines */

function cardGeometry() {
  const w = CARD_W / 2;
  const h = CARD_H / 2;
  const r = 0.025;
  const s = new THREE.Shape();
  s.moveTo(-w + r, -h);
  s.lineTo(w - r, -h);
  s.quadraticCurveTo(w, -h, w, -h + r);
  s.lineTo(w, h - r);
  s.quadraticCurveTo(w, h, w - r, h);
  s.lineTo(-w + r, h);
  s.quadraticCurveTo(-w, h, -w, h - r);
  s.lineTo(-w, -h + r);
  s.quadraticCurveTo(-w, -h, -w + r, -h);
  const hole = new THREE.Path();
  hole.absarc(0, 0, HOLE_R, 0, Math.PI * 2, true);
  s.holes.push(hole);
  const g = new THREE.ExtrudeGeometry(s, {
    depth: 0.01,
    bevelEnabled: false,
    curveSegments: 28,
  });
  g.translate(0, 0, -0.005);
  return g;
}

function travelStation(): Part {
  const group = new THREE.Group();
  const lens = v3(BEAM.lens);
  const aim = v3(BEAM.aim);
  const torch = torchOnStool(group, BEAM, "travel", "#e8483b");
  const haze = new Haze(group);

  // five rays fanning out to the wall, for the first step
  const ends = [
    [0, 0],
    [0.34, 0.12],
    [-0.32, 0.16],
    [0.18, -0.34],
    [-0.22, -0.3],
  ].map(([dx, dy]) => new THREE.Vector3(aim.x + dx, aim.y + dy, 0.01));
  const fan = ends.map(() => new Ray(group));

  // three cards with a hole in each, waiting to one side until they are wanted
  const geo = cardGeometry();
  const wood = std("#c79262", { roughness: 0.7 });
  const cards = CARD_Z.map((z, i) => {
    const g = new THREE.Group();
    group.add(g);
    const card = mesh(
      geo,
      std(["#f48fb1", "#81d4fa", "#ffe082"][i], { roughness: 0.85 }),
      g,
      0,
      BEAM.lens[1],
      0,
    );
    picks.set(card, "card");
    mesh(
      box(0.03, BEAM.lens[1] - CARD_H / 2 - 0.03, 0.025, 0.006),
      wood,
      g,
      0,
      (BEAM.lens[1] - CARD_H / 2 + 0.03) / 2,
      0,
    );
    mesh(box(0.18, 0.04, 0.12, 0.01), wood, g, 0, 0.02, 0);
    // a groove in the floor for it to slide along
    const track = mesh(
      box(Math.abs(CARD_ASIDE) + 0.3, 0.006, 0.05, 0.002),
      std("#7a5236", { roughness: 0.8 }),
      group,
      lens.x + CARD_ASIDE / 2,
      0.003,
      z,
    );
    track.userData.noShadow = true;
    return { g, card, z, inLine: 0 };
  });
  const holeRay = new Ray(group, "#fff3b0", 0.014);
  const dot = glow("#fff0c4", 0.26);
  dot.position.set(lens.x, BEAM.lens[1], 0.015);
  group.add(dot);

  let beamStep = 0;
  let cardStep = 0;
  let reach = 0;
  let shownDot = 0;
  const wallHit = new THREE.Vector3(lens.x, BEAM.lens[1], 0.005);
  const stopAt = new THREE.Vector3();

  return {
    group,
    update: ({ dt }: Frame) => {
      const name = storyName();
      const on = lit("travel");
      torch.power(on);
      if (rig.owner === "travel") shine(lens, aim, BEAM.angle, on);
      const instant = timeline.reducedMotion || !live.started;
      beamStep = instant
        ? +(name === "beam")
        : ease(beamStep, +(name === "beam"), 4, dt);
      cardStep = instant
        ? +(name === "cards")
        : ease(cardStep, +(name === "cards"), 4, dt);

      // the cards slide in one after another, then the middle one slips out of line and back, over and over
      const cl = stepClock("cards");
      for (const [i, c] of cards.entries()) {
        const want = cl > 0.25 + i * 0.3 ? 1 : 0;
        c.inLine = instant ? want : ease(c.inLine, want, 5, dt);
      }
      const slip = cl > 2 ? CARD_SLIP * swing(cl - 2, 4.6, 0.24) : 0;
      for (const [i, c] of cards.entries()) {
        c.g.position.set(
          lens.x +
            CARD_ASIDE * (1 - smooth(clamp01(c.inLine))) +
            (i === 1 ? slip : 0),
          0,
          c.z,
        );
        c.card.rotation.z = wobble("card") * 0.08;
      }
      const lined = cards.every((c) => c.inLine > 0.97);
      const aligned = lined && slip < HOLE_R * 0.55;

      // the beam glows in the dusty air, up to the first card once the cards are in its way
      const cut = lerp(
        1,
        (lens.z - CARD_Z[0]) / lens.z,
        smooth(clamp01(cards[0].inLine)),
      );
      haze.set(lens, aim, BEAM.angle, on * (0.12 + 0.2 * beamStep), 0, cut);

      for (const [i, ray] of fan.entries()) {
        const grow = clamp01((stepClock("beam") - 0.4 - i * 0.14) / 0.7);
        ray.set(
          lens,
          ends[i],
          instant ? +(name === "beam") : grow,
          on * beamStep,
        );
      }

      // through the holes to the wall, or as far as the middle card when it is out of line
      const to = aligned
        ? wallHit
        : stopAt.set(lens.x, BEAM.lens[1], CARD_Z[1] + 0.008);
      const full = lens.distanceTo(wallHit);
      const want = lined ? lens.distanceTo(to) / full : 0;
      reach = instant ? want : Math.min(want, reach + dt * 2.2);
      holeRay.set(lens, wallHit, reach, on * cardStep);
      shownDot = instant
        ? +aligned
        : ease(shownDot, +(aligned && reach > 0.98), 8, dt);
      dot.material.opacity = shownDot * on * cardStep * 0.85;
      dot.visible = dot.material.opacity > 0.01;

      if (inKeys("hero", "beam", "cards", "finale")) {
        at("torch", lens, [0, 0.16, 0.12]);
        if (name === "cards") {
          at("holes", cards[1].g.position, [
            0,
            BEAM.lens[1] + CARD_H / 2 + 0.06,
            0,
          ]);
          at("light", wallHit, [0, 0.12, 0]);
          seen.light = shownDot;
          seen.holes = lined ? 1 : 0;
        } else {
          at("light", aim, [0.42, 0.42, 0]);
          seen.light = 1;
        }
      }
    },
  };
}

/* ------------------------------------------------------------------ what light gets through */

function framed(
  parent: THREE.Object3D,
  inside: THREE.Object3D,
  wood: THREE.Material,
) {
  const g = new THREE.Group();
  parent.add(g);
  g.add(inside);
  const t = 0.022;
  for (const [w, h, x, y] of [
    [SHEET_W + 2 * t, t, 0, SHEET_H / 2 + t / 2],
    [SHEET_W + 2 * t, t, 0, -SHEET_H / 2 - t / 2],
    [t, SHEET_H, SHEET_W / 2 + t / 2, 0],
    [t, SHEET_H, -SHEET_W / 2 - t / 2, 0],
  ] as const)
    mesh(box(w, h, 0.03, 0.006), wood, g, x, y, 0);
  return g;
}

function throughStation(env: THREE.Texture): Part {
  const group = new THREE.Group();
  const lens = v3(THROUGH.lens);
  const aim = v3(THROUGH.aim);
  const torch = torchOnStool(group, THROUGH, "through", "#3d8bfd");
  const pre = new Haze(group);
  const post = new Haze(group);
  const cy = THROUGH.lens[1];
  const wood = std("#b98557", { roughness: 0.65 });

  // the rail the sheets slide along
  const railY = cy - SHEET_H / 2 - 0.16;
  const x0 = lens.x - 0.45;
  const x1 = lens.x + 2 * SHEET_GAP + 0.45;
  mesh(
    box(x1 - x0, 0.035, 0.06, 0.008),
    wood,
    group,
    (x0 + x1) / 2,
    railY,
    SHEET_Z,
  );
  for (const x of [x0 + 0.05, x1 - 0.05]) {
    mesh(box(0.035, railY, 0.035, 0.006), wood, group, x, railY / 2, SHEET_Z);
    mesh(box(0.16, 0.03, 0.2, 0.008), wood, group, x, 0.015, SHEET_Z);
  }

  const carriage = new THREE.Group();
  carriage.position.set(lens.x, cy, SHEET_Z);
  group.add(carriage);
  const glass = mesh(
    new THREE.PlaneGeometry(SHEET_W, SHEET_H),
    new THREE.MeshStandardMaterial({
      color: "#dff5ff",
      transparent: true,
      opacity: 0.14,
      roughness: 0.04,
      envMap: env,
      envMapIntensity: 1.4,
      side: THREE.DoubleSide,
      depthWrite: false,
    }),
    carriage,
  );
  const glint = mesh(
    new THREE.PlaneGeometry(SHEET_W, SHEET_H),
    new THREE.MeshBasicMaterial({
      map: glintTexture(),
      transparent: true,
      opacity: 0.22,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    }),
    carriage,
    0,
    0,
    0.002,
  );
  glass.userData.noShadow = glint.userData.noShadow = true;
  const paper = mesh(
    new THREE.PlaneGeometry(SHEET_W, SHEET_H),
    new THREE.MeshStandardMaterial({
      map: paperTexture(),
      transparent: true,
      opacity: 0.88,
      roughness: 1,
      side: THREE.DoubleSide,
    }),
    carriage,
  );
  paper.layers.set(PAPER_LAYER);
  const board = mesh(
    box(SHEET_W, SHEET_H, 0.014, 0.004),
    std("#ffffff", { map: boardTexture([1, 1], 1), roughness: 0.7 }),
    carriage,
  );
  const sheets = [glass, paper, board].map((m, i) => {
    carriage.remove(m);
    const f = framed(carriage, m, wood);
    if (m === glass) f.add(glint);
    f.position.x = i * SHEET_GAP;
    rod(
      [i * SHEET_GAP, -SHEET_H / 2 - 0.022, 0],
      [i * SHEET_GAP, railY - cy + 0.02, 0],
      0.01,
      wood,
      carriage,
    );
    f.traverse((o) => o instanceof THREE.Mesh && picks.set(o, "sheet"));
    return f;
  });

  const STEP_AT: Partial<Record<KeyName, number>> = {
    clear: 0,
    frosted: 1,
    solid: 2,
  };
  const PASS = [1, 0.32, 0];
  const IDS: LabelId[] = ["clear", "frosted", "solid"];
  let at0 = 0;
  const centre = new THREE.Vector3();
  const plane = (lens.z - SHEET_Z) / lens.z;

  return {
    group,
    update: ({ dt }: Frame) => {
      const name = storyName();
      const on = lit("through");
      torch.power(on);
      if (rig.owner === "through") shine(lens, aim, THROUGH.angle, on);
      // slide the sheet for this step into the beam
      const want = STEP_AT[name];
      if (want !== undefined)
        at0 =
          timeline.reducedMotion || !live.started
            ? want
            : ease(at0, want, 3.5, dt);
      carriage.position.x = lens.x - at0 * SHEET_GAP;
      for (const [i, s] of sheets.entries())
        s.rotation.y = i === Math.round(at0) ? wobble("sheet") * 0.06 : 0;

      // how much light gets past whatever is in the beam
      const i0 = Math.floor(at0);
      const pass = lerp(PASS[i0], PASS[Math.min(i0 + 1, 2)], at0 - i0);
      pre.set(lens, aim, THROUGH.angle, on * 0.45, 0, plane);
      post.set(lens, aim, THROUGH.angle, on * 0.45 * pass, plane, 1);

      if (inKeys("clear", "frosted", "solid")) {
        for (const [i, id] of IDS.entries()) {
          at(id, carriage.position, [
            i * SHEET_GAP + SHEET_W / 2 - 0.02,
            SHEET_H / 2 + 0.07,
            0,
          ]);
          seen[id] = clamp01(1 - Math.abs(at0 - i) * 2.5);
        }
        at("shadow", centre.set(lens.x, cy, 0.01), [0, 0, 0]);
        seen.shadow = clamp01(1 - Math.abs(at0 - 2) * 2.5);
      }
    },
  };
}

/* ------------------------------------------------------------------ how shadows form */

const unit = new THREE.SphereGeometry(1, 28, 16);

/** A flat oval of foam board, `rx` by `ry`, for building puppets: their shadows are their outlines. */
function oval(
  mat: THREE.Material,
  parent: THREE.Object3D,
  x: number,
  y: number,
  rx: number,
  ry: number,
  rot = 0,
  z = 0,
  depth = 0.018,
) {
  const m = mesh(unit, mat, parent, x, y, z);
  m.scale.set(rx, ry, depth);
  m.rotation.z = rot;
  return m;
}

/** A flat triangle of foam board. */
function tri(
  mat: THREE.Material,
  parent: THREE.Object3D,
  pts: [number, number][],
  z = 0,
) {
  const s = new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x, y)));
  const g = new THREE.ExtrudeGeometry(s, { depth: 0.024, bevelEnabled: false });
  g.translate(0, 0, -0.012 + z);
  return mesh(g, mat, parent);
}

const eye = (parent: THREE.Object3D, x: number, y: number) =>
  mesh(
    new THREE.SphereGeometry(0.01, 12, 8),
    std("#231a26", { roughness: 0.3 }),
    parent,
    x,
    y,
    0.017,
  );

/** Puppets face +x, their flat sides to the torch. Each is about 0.3 across, its middle near the origin. */
function rabbit(parent: THREE.Object3D) {
  const g = new THREE.Group();
  parent.add(g);
  const fur = std("#f4a7c4", { roughness: 0.8 });
  const pink = std("#ff6f9c", { roughness: 0.7 });
  oval(fur, g, -0.02, -0.04, 0.115, 0.085);
  oval(fur, g, 0.085, 0.04, 0.062, 0.058);
  oval(fur, g, 0.06, 0.145, 0.024, 0.08, 0.18);
  oval(fur, g, 0.105, 0.143, 0.024, 0.08, -0.2);
  oval(pink, g, 0.106, 0.143, 0.011, 0.055, -0.2, 0.008);
  oval(std("#fff6fa"), g, -0.135, -0.015, 0.034, 0.034, 0, 0.004);
  oval(fur, g, 0.03, -0.118, 0.06, 0.022);
  oval(fur, g, -0.085, -0.112, 0.07, 0.03);
  eye(g, 0.11, 0.055);
  mesh(new THREE.SphereGeometry(0.009, 10, 8), pink, g, 0.146, 0.035, 0.008);
  return g;
}

function bird(parent: THREE.Object3D) {
  const g = new THREE.Group();
  parent.add(g);
  const blue = std("#5fc0ee", { roughness: 0.7 });
  oval(blue, g, -0.01, -0.01, 0.11, 0.075, 0.15);
  oval(blue, g, 0.095, 0.06, 0.055, 0.055);
  tri(std("#ffad3b"), g, [
    [0.135, 0.075],
    [0.2, 0.052],
    [0.135, 0.035],
  ]);
  tri(blue, g, [
    [-0.09, 0.0],
    [-0.2, 0.07],
    [-0.185, -0.04],
  ]);
  oval(
    std("#3b8fd0", { roughness: 0.7 }),
    g,
    -0.02,
    0.015,
    0.07,
    0.034,
    0.35,
    0.01,
  );
  eye(g, 0.11, 0.07);
  return g;
}

function cat(parent: THREE.Object3D) {
  const g = new THREE.Group();
  parent.add(g);
  const fur = std("#f5a35c", { roughness: 0.8 });
  oval(fur, g, -0.02, -0.035, 0.085, 0.115);
  oval(fur, g, 0.04, 0.1, 0.062, 0.058);
  tri(fur, g, [
    [-0.005, 0.12],
    [0.012, 0.2],
    [0.04, 0.145],
  ]);
  tri(fur, g, [
    [0.05, 0.15],
    [0.085, 0.2],
    [0.095, 0.125],
  ]);
  oval(fur, g, 0.04, -0.14, 0.045, 0.02);
  const tail = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.08, -0.13, 0),
    new THREE.Vector3(-0.15, -0.11, 0),
    new THREE.Vector3(-0.18, -0.02, 0),
    new THREE.Vector3(-0.15, 0.05, 0),
  ]);
  mesh(new THREE.TubeGeometry(tail, 20, 0.015, 8), fur, g);
  eye(g, 0.07, 0.11);
  mesh(
    new THREE.SphereGeometry(0.008, 10, 8),
    std("#e05a6a"),
    g,
    0.1,
    0.09,
    0.012,
  );
  return g;
}

/** A party hat, its point along +x. */
function hat(parent: THREE.Object3D) {
  const g = new THREE.Group();
  parent.add(g);
  const cone = mesh(
    new THREE.ConeGeometry(0.11, 0.28, 40, 1, true),
    std("#ffffff", {
      map: hatTexture(),
      roughness: 0.6,
      side: THREE.DoubleSide,
    }),
    g,
    0,
    0,
    0,
  );
  cone.rotation.z = -Math.PI / 2;
  mesh(
    new THREE.SphereGeometry(0.03, 16, 12),
    std("#ff5c8a", { roughness: 0.9 }),
    g,
    0.15,
    0,
    0,
  );
  const rim = mesh(
    new THREE.TorusGeometry(0.11, 0.008, 6, 40),
    std("#ffd166"),
    g,
    -0.14,
    0,
    0,
  );
  rim.rotation.y = Math.PI / 2;
  return g;
}

function shadowStation(): Part {
  const group = new THREE.Group();
  const lens = v3(SHADOW.lens);
  const aim = v3(SHADOW.aim);
  const torch = torchOnStool(group, SHADOW, "shadow", "#22b07d");
  const haze = new Haze(group);

  // the theatre: an open-topped box the puppets rise out of
  const card = std("#ffffff", { map: cardboardTexture(), roughness: 0.85 });
  const red = std("#d9474f", { roughness: 0.7 });
  const W = 0.72;
  const D = 0.4;
  const th = THEATRE_TOP;
  const theatre = new THREE.Group();
  theatre.position.set(PUPPET[0], 0, PUPPET[2]);
  group.add(theatre);
  mesh(box(W, th, 0.012, 0.004), card, theatre, 0, th / 2, D / 2);
  mesh(box(W, th, 0.012, 0.004), card, theatre, 0, th / 2, -D / 2);
  for (const s of [-1, 1])
    mesh(box(0.012, th, D, 0.004), card, theatre, (s * W) / 2, th / 2, 0);
  mesh(
    box(W - 0.06, 0.07, 0.014, 0.01),
    red,
    theatre,
    0,
    th - 0.06,
    D / 2 + 0.004,
  );
  for (const s of [-1, 1])
    mesh(
      box(0.1, th - 0.12, 0.014, 0.01),
      red,
      theatre,
      s * (W / 2 - 0.08),
      th / 2 - 0.04,
      D / 2 + 0.004,
    );

  // the puppets, each on a stick
  const stick = std("#c79262", { roughness: 0.7 });
  const DOWN = 0.13;
  const puppets = [rabbit, bird, cat, hat].map((make, i) => {
    const holder = new THREE.Group();
    group.add(holder);
    const figure = new THREE.Group();
    holder.add(figure);
    make(figure);
    rod(
      [0, i === 3 ? -0.01 : -0.08, -0.006],
      [0, -0.6, -0.006],
      0.008,
      stick,
      holder,
    );
    holder.position.set(PUPPET[0], DOWN, PUPPET[2]);
    holder.traverse((o) => o instanceof THREE.Mesh && picks.set(o, "puppet"));
    return { holder, figure, lift: i === 0 ? 1 : 0 };
  });

  const shadowAt = new THREE.Vector3();
  const middle = new THREE.Vector3();
  let turn = 0;

  return {
    group,
    update: ({ dt }: Frame) => {
      const name = storyName();
      const on = lit("shadow");
      torch.power(on);
      if (rig.owner === "shadow") shine(lens, aim, SHADOW.angle, on);
      haze.set(lens, aim, SHADOW.angle, on * 0.28);

      // which puppet is up: the rabbit, then the rabbit, bird and cat in turn, then the hat
      let up = 0;
      if (name === "shape")
        up = Math.floor(Math.max(stepClock("shape"), 0) / 2.6) % 3;
      if (name === "turn") up = 3;
      const instant = timeline.reducedMotion || !live.started;
      for (const [i, p] of puppets.entries()) {
        p.lift = instant ? +(i === up) : ease(p.lift, +(i === up), 6, dt);
        p.holder.position.y = lerp(DOWN, PUPPET[1], smooth(clamp01(p.lift)));
        p.figure.rotation.z = wobble("puppet") * 0.12 * p.lift;
      }
      // the hat turns from side-on (a triangle) to point-on (a circle) and back
      const want =
        name === "turn"
          ? -(Math.PI / 2) * swing(stepClock("turn"), 6.4, 0.2)
          : 0;
      turn = instant ? want : ease(turn, want, 6, dt);
      puppets[3].figure.rotation.y = turn;

      if (inKeys("block", "shape", "turn")) {
        middle.set(PUPPET[0], puppets[up].holder.position.y + 0.03, PUPPET[2]);
        onWall(lens, middle, shadowAt);
        at("shadow", shadowAt, [0, 0, 0]);
        seen.shadow =
          clamp01(puppets[up].lift * 1.4 - 0.4) * (on > 0.5 ? 1 : 0);
        if (name === "block") {
          at("light", lens, [0, 0.2, -0.45]);
          seen.light = 1;
        }
      }
    },
  };
}

/* ------------------------------------------------------------------ big and small */

function bench(
  parent: THREE.Object3D,
  x: number,
  z0: number,
  z1: number,
  top: number,
) {
  const wood = std("#b98557", { roughness: 0.65 });
  mesh(
    box(0.15, 0.035, z1 - z0, 0.008),
    wood,
    parent,
    x,
    top - 0.0175,
    (z0 + z1) / 2,
  );
  for (const z of [z0 + 0.14, z1 - 0.14])
    for (const s of [-1, 1])
      rod(
        [x + s * 0.11, 0, z],
        [x + s * 0.035, top - 0.03, z],
        0.014,
        wood,
        parent,
        8,
      );
}

function nearStation(): Part {
  const group = new THREE.Group();
  const lens = v3(NEAR.lens);
  const aim = v3(NEAR.aim);
  const torch = torchOnStool(group, NEAR, "near", "#f2b705");
  const haze = new Haze(group);
  bench(group, lens.x, BENCH_Z0, BENCH_Z1, BENCH_TOP);

  // the teddy rides a little skateboard along the bench
  const rider = new THREE.Group();
  group.add(rider);
  const deck = std("#6a4fd6", { roughness: 0.5 });
  mesh(box(0.1, 0.014, 0.24, 0.007), deck, rider, 0, 0.022, 0);
  for (const sx of [-1, 1])
    for (const sz of [-1, 1]) {
      const w = mesh(
        new THREE.CylinderGeometry(0.012, 0.012, 0.014, 12),
        std("#f6f1e6"),
        rider,
        sx * 0.04,
        0.012,
        sz * 0.08,
      );
      w.rotation.z = Math.PI / 2;
    }
  const bear = teddy(rider);
  bear.position.y = 0.029;
  bear.traverse((o) => o instanceof THREE.Mesh && picks.set(o, "teddy-near"));

  let z = TEDDY_FAR;
  const head = new THREE.Vector3();
  const shadowAt = new THREE.Vector3();

  return {
    group,
    update: ({ dt }: Frame) => {
      const on = lit("near");
      torch.power(on);
      if (rig.owner === "near") shine(lens, aim, NEAR.angle, on);
      haze.set(lens, aim, NEAR.angle, on * 0.22);
      const cl = stepClock("near");
      const want =
        cl >= 0 ? lerp(TEDDY_FAR, TEDDY_NEAR, swing(cl, 7.4, 0.17)) : TEDDY_FAR;
      z = timeline.reducedMotion || !live.started ? want : ease(z, want, 8, dt);
      rider.position.set(lens.x, BENCH_TOP, z);
      bear.rotation.z = wobble("teddy-near") * 0.15;

      if (storyName() === "near") {
        head.set(lens.x, BENCH_TOP + 0.4, z);
        onWall(lens, head, shadowAt);
        at("big", shadowAt, [0, 0.1, 0]);
        at("small", shadowAt, [0, 0.1, 0]);
        const u = (z - TEDDY_FAR) / (TEDDY_NEAR - TEDDY_FAR);
        seen.big = smooth(clamp01((u - 0.6) / 0.3));
        seen.small = 1 - smooth(clamp01((u - 0.1) / 0.3));
      }
    },
  };
}

function longStation(): Part {
  const group = new THREE.Group();
  const mat = mesh(
    new THREE.PlaneGeometry(1.5, 2.7),
    std("#ffffff", { map: matTexture(), roughness: 1 }),
    group,
    DOLL[0],
    0.004,
    1.4,
  );
  mat.rotation.x = -Math.PI / 2;
  mat.userData.noShadow = true;
  const doll = pegDoll(group);
  doll.position.set(...DOLL);
  doll.traverse((o) => o instanceof THREE.Mesh && picks.set(o, "doll"));

  // the arch the torch rides along, beside the torch so it never gets in the light's way
  const side = 0.085;
  const path = new THREE.CatmullRomCurve3(
    Array.from({ length: 33 }, (_, i) => {
      const a = (i / 32) * Math.PI;
      return new THREE.Vector3(
        DOLL[0] + side,
        Math.sin(a) * ARCH_R,
        DOLL[2] + Math.cos(a) * ARCH_R,
      );
    }),
  );
  const arch = mesh(
    new THREE.TubeGeometry(path, 96, 0.012, 8),
    std("#e9edf5", { metalness: 0.7, roughness: 0.3 }),
    group,
  );
  arch.userData.noShadow = true;
  for (const z of [DOLL[2] + ARCH_R, DOLL[2] - ARCH_R])
    mesh(
      box(0.08, 0.03, 0.08, 0.01),
      std("#9aa3b8"),
      group,
      DOLL[0] + side,
      0.015,
      z,
    ).userData.noShadow = true;

  const torch = new Torch(group, "#ff7a45");
  torch.group.traverse(
    (o) => o instanceof THREE.Mesh && picks.set(o, "torch-long"),
  );
  const clamp = mesh(
    box(0.08, 0.03, 0.03, 0.008),
    std("#9aa3b8"),
    torch.group,
    side / 2,
    0,
    -0.12,
  );
  clamp.userData.noShadow = true;
  const haze = new Haze(group);

  const lensArr = [0, 0, 0];
  const lens = new THREE.Vector3();
  const aim = new THREE.Vector3(DOLL[0], DOLL_H / 2, DOLL[2]);
  const top = new THREE.Vector3(DOLL[0], DOLL_H, DOLL[2]);
  const tip = new THREE.Vector3();
  let deg = ARCH_HIGH;

  return {
    group,
    update: ({ dt }: Frame) => {
      const on = lit("long");
      const cl = stepClock("long");
      const want =
        cl >= 0 ? lerp(ARCH_HIGH, ARCH_LOW, swing(cl, 7.6, 0.17)) : ARCH_HIGH;
      deg =
        timeline.reducedMotion || !live.started ? want : ease(deg, want, 8, dt);
      lens.fromArray(archLens(deg, lensArr));
      torch.place(lens, aim);
      torch.power(on);
      if (rig.owner === "long") shine(lens, aim, LONG_ANGLE, on);
      haze.set(lens, aim, LONG_ANGLE, on * 0.16);
      doll.rotation.z = wobble("doll") * 0.1;

      if (storyName() === "long") {
        // the tip of the doll's shadow: on the mat, or up the wall when the torch is low
        const t = lens.y / Math.max(lens.y - top.y, 1e-3);
        tip.subVectors(top, lens).multiplyScalar(t).add(lens);
        if (tip.z < 0) onWall(lens, top, tip);
        at("short", tip, [0, 0.08, 0.05]);
        at("long", tip, [0, 0.08, 0.05]);
        const u = (ARCH_HIGH - deg) / (ARCH_HIGH - ARCH_LOW);
        seen.short = 1 - smooth(clamp01((u - 0.15) / 0.3));
        seen.long = smooth(clamp01((u - 0.55) / 0.3));
      }
    },
  };
}

/* ------------------------------------------------------------------ light bounces */

function bounceStation(env: THREE.Texture): Part {
  const group = new THREE.Group();
  const lens = v3(BOUNCE.lens);
  const mirrorAt = v3(MIRROR);
  const torch = torchOnStool(group, BOUNCE, "bounce", "#9b5de5", 2);

  // the mirror on the wall
  const frame = std("#f2e6cf", { roughness: 0.5 });
  const t = 0.035;
  for (const [w, h, x, y] of [
    [MIRROR_W + 2 * t, t, 0, MIRROR_H / 2 + t / 2],
    [MIRROR_W + 2 * t, t, 0, -MIRROR_H / 2 - t / 2],
    [t, MIRROR_H, MIRROR_W / 2 + t / 2, 0],
    [t, MIRROR_H, -MIRROR_W / 2 - t / 2, 0],
  ] as const)
    mesh(
      box(w, h, 0.03, 0.01),
      frame,
      group,
      MIRROR[0] + x,
      MIRROR[1] + y,
      0.015,
    );
  const glassMat = new THREE.MeshStandardMaterial({
    color: "#e6edf7",
    metalness: 1,
    roughness: 0.05,
    envMap: env,
    envMapIntensity: 0.55,
  });
  const glass = mesh(
    new THREE.PlaneGeometry(MIRROR_W, MIRROR_H),
    glassMat,
    group,
    MIRROR[0],
    MIRROR[1],
    MIRROR[2],
  );
  const sheen = mesh(
    new THREE.PlaneGeometry(MIRROR_W, MIRROR_H),
    new THREE.MeshBasicMaterial({
      map: glintTexture(),
      transparent: true,
      opacity: 0.16,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    }),
    group,
    MIRROR[0],
    MIRROR[1],
    MIRROR[2] + 0.002,
  );
  glass.userData.noShadow = sheen.userData.noShadow = true;
  picks.set(glass, "mirror");
  // Behind the wall, a hidden sheet with a hole the size of the mirror. The bounced light comes from where the
  // torch appears in the mirror, behind the wall, so this lets it through the mirror and nowhere else.
  const outer = new THREE.Shape();
  outer.moveTo(-1.6, -1.2);
  outer.lineTo(1.6, -1.2);
  outer.lineTo(1.6, 1.4);
  outer.lineTo(-1.6, 1.4);
  outer.closePath();
  const hole = new THREE.Path();
  hole.moveTo(-MIRROR_W / 2, -MIRROR_H / 2);
  hole.lineTo(-MIRROR_W / 2, MIRROR_H / 2);
  hole.lineTo(MIRROR_W / 2, MIRROR_H / 2);
  hole.lineTo(MIRROR_W / 2, -MIRROR_H / 2);
  hole.closePath();
  outer.holes.push(hole);
  const blocker = mesh(
    new THREE.ShapeGeometry(outer),
    new THREE.MeshBasicMaterial({
      colorWrite: false,
      depthWrite: false,
      side: THREE.DoubleSide,
    }),
    group,
    MIRROR[0],
    MIRROR[1],
    -0.05,
  );
  blocker.userData.alwaysShadow = true;

  // the box the teddy hides behind
  const card = std("#ffffff", { map: cardboardTexture(), roughness: 0.85 });
  const [bw, bh, bd] = HIDE_SIZE;
  mesh(box(bw, bh, bd, 0.01), card, group, HIDE_BOX[0], bh / 2, HIDE_BOX[2]);
  for (const s of [-1, 1]) {
    const flap = mesh(
      box(bw, 0.008, bd / 2, 0.003),
      card,
      group,
      HIDE_BOX[0],
      bh + 0.04,
      HIDE_BOX[2] + (s * bd) / 2 + s * 0.03,
    );
    flap.rotation.x = s * 0.9;
  }
  const tape = mesh(
    box(0.06, 0.004, bd + 0.01, 0.002),
    std("#e8d9a8", { roughness: 0.5 }),
    group,
    HIDE_BOX[0],
    bh + 0.002,
    HIDE_BOX[2],
  );
  tape.userData.noShadow = true;

  // the teddy on its stool, looking towards the mirror
  const seat = stool(STOOL_H, group, "#e07a5f", 0.15);
  seat.position.set(STOOL[0], 0, STOOL[2]);
  const bear = teddy(group, true);
  bear.position.set(STOOL[0], STOOL_H, STOOL[2]);
  bear.rotation.y =
    Math.atan2(MIRROR[0] - STOOL[0], MIRROR[2] - STOOL[2]) + 0.5;
  bear.traverse((o) => o instanceof THREE.Mesh && picks.set(o, "teddy"));
  const turnBear = bear.rotation.y;

  // where the torch appears in the mirror, the bounced beam, and the rays
  const image = new THREE.Vector3(lens.x, lens.y, 2 * MIRROR[2] - lens.z);
  const target = new THREE.Vector3(STOOL[0], STOOL_H + 0.22, STOOL[2]);
  const inHaze = new Haze(group);
  const outHaze = new Haze(group);
  const toMirror = new Ray(group);
  const toTeddy = new Ray(group);
  const toEye = new Ray(group, "#ffe2b0");
  const flash = glow("#fff2cc", 0.34);
  flash.position.set(MIRROR[0], MIRROR[1], MIRROR[2] + 0.03);
  group.add(flash);
  const startAt = image.distanceTo(mirrorAt) / image.distanceTo(target);
  const outAngle =
    (Math.atan2(
      Math.hypot(MIRROR_W, MIRROR_H) / 2,
      image.distanceTo(mirrorAt),
    ) *
      180) /
    Math.PI;
  const eyeAt = new THREE.Vector3();
  const mid = new THREE.Vector3();
  let power = 1;

  return {
    group,
    update: ({ dt }: Frame) => {
      const name = storyName();
      const instant = timeline.reducedMotion || !live.started;
      // in the last step the torch goes off for a moment, and on again
      const see = stepClock("see");
      const cycle = see >= 0 ? Math.floor(see / 6.4) : -1;
      const phase = see >= 0 ? see - cycle * 6.4 : 0;
      const switchedOn = see < 0 || phase < 3.8;
      power = instant ? +switchedOn : ease(power, +switchedOn, 10, dt);
      const on = lit("bounce") * power;
      torch.power(on);
      if (rig.owner === "bounce") {
        // the torch itself, and the light that bounces off the mirror as if from the torch's image behind it
        const d = lens.distanceTo(mirrorAt) / REFERENCE;
        rig.a.pos.copy(lens);
        rig.a.aim.copy(mirrorAt);
        rig.a.angle = BOUNCE.angle;
        rig.a.power = on * d * d;
        const e = image.distanceTo(target) / REFERENCE;
        rig.b.pos.copy(image);
        rig.b.aim.copy(target);
        rig.b.angle = outAngle + 1;
        rig.b.power = on * e * e * 0.8;
        if (name === "see") {
          rig.dim = lerp(0.3, 1, power);
          flick.shine = 1 - power;
        }
      }
      inHaze.set(lens, mirrorAt, BOUNCE.angle, on * 0.32);
      outHaze.set(image, target, outAngle, on * 0.4, startAt, 1);
      flash.material.opacity = on * 0.9;
      flash.visible = on > 0.01;

      // the rays: to the mirror, then bounced to the teddy, then (in the last step) from the teddy to Flick's eyes
      const clock = name === "see" ? phase : stepClock("mirror");
      const g1 = instant ? 1 : clamp01((clock - 0.3) / 0.6);
      const g2 = instant ? 1 : clamp01((clock - 0.9) / 0.6);
      const g3 = instant ? 1 : clamp01((clock - 1.5) / 0.6);
      const rays = inKeys("mirror", "see") ? on : 0;
      toMirror.set(lens, mirrorAt, g1, rays);
      toTeddy.set(mirrorAt, target, g2, rays);
      eyeAt.copy(flick.pos).add(tmp.c.set(0, 0.06, 0));
      toEye.set(target, eyeAt, g3, name === "see" ? rays : 0);
      bear.rotation.y = turnBear + wobble("teddy") * 0.2;
      glassMat.envMapIntensity = 0.55 + wobble("mirror") * 0.4;

      if (name === "see") flick.face = target;
      if (inKeys("mirror", "see")) {
        at("mirror", mirrorAt, [MIRROR_W / 2 + 0.05, MIRROR_H / 2 + 0.08, 0]);
        at("teddy", target, [0, 0.24, 0]);
        at("bounce", mid.lerpVectors(mirrorAt, target, 0.55), [0, 0.12, 0]);
        seen.teddy = name === "see" ? power : 1;
        seen.bounce = g2;
        seen.flick = 1;
      }
      if (inKeys("hero", "finale")) seen.flick = 1;
    },
  };
}

/* ------------------------------------------------------------------ the playground */

function starGeometry() {
  const s = new THREE.Shape();
  for (let i = 0; i < 10; i++) {
    const a = Math.PI / 2 + (i * Math.PI) / 5;
    const r = i % 2 ? STAR_R * 0.46 : STAR_R;
    if (i) s.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    else s.moveTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  s.closePath();
  const g = new THREE.ExtrudeGeometry(s, {
    depth: 0.012,
    bevelEnabled: true,
    bevelThickness: 0.003,
    bevelSize: 0.003,
    bevelSegments: 2,
  });
  g.translate(0, 0, -0.006);
  return g;
}

function playStation(env: THREE.Texture): Part {
  const group = new THREE.Group();
  const lens = v3(PLAY_TORCH.lens);
  const aim = v3(PLAY_TORCH.aim);
  const torch = torchOnStool(group, PLAY_TORCH, "play", "#ff5c8a");
  const haze = new Haze(group);
  bench(group, lens.x, BENCH_Z0, BENCH_Z1 + 0.1, BENCH_TOP);
  // three marks on the bench for the three places the star can stand
  for (const [i, z] of Object.values(STAR_Z).entries()) {
    const mark = mesh(
      new THREE.CylinderGeometry(0.03, 0.03, 0.004, 20),
      std(["#ffd166", "#7fd8ff", "#b8a6ff"][i]),
      group,
      lens.x,
      BENCH_TOP + 0.002,
      z,
    );
    mark.userData.noShadow = true;
  }

  const slider = new THREE.Group();
  group.add(slider);
  const wood = std("#8a5a3c", { roughness: 0.6 });
  mesh(box(0.1, 0.04, 0.09, 0.01), wood, slider, 0, 0.02, 0);
  const stickH = PLAY_TORCH.lens[1] - BENCH_TOP - STAR_R * 0.6;
  rod([0, 0.03, 0], [0, stickH, 0], 0.008, wood, slider);
  const geo = starGeometry();
  const stars: Record<MaterialId, THREE.Mesh> = {
    glass: mesh(
      geo,
      new THREE.MeshStandardMaterial({
        color: "#e2f7ff",
        transparent: true,
        opacity: 0.2,
        roughness: 0.04,
        envMap: env,
        envMapIntensity: 1.6,
        depthWrite: false,
      }),
      slider,
    ),
    paper: mesh(
      geo,
      new THREE.MeshStandardMaterial({
        map: paperTexture(),
        transparent: true,
        opacity: 0.9,
        roughness: 1,
      }),
      slider,
    ),
    wood: mesh(
      geo,
      std("#ffffff", { map: boardTexture([4, 4], 1), roughness: 0.7 }),
      slider,
    ),
  };
  stars.glass.userData.noShadow = true;
  stars.paper.layers.set(PAPER_LAYER);
  for (const s of Object.values(stars)) {
    s.position.y = PLAY_TORCH.lens[1] - BENCH_TOP;
    picks.set(s, "star");
  }

  let z: number = STAR_Z[play.spot];
  const centre = new THREE.Vector3();
  const shadowAt = new THREE.Vector3();

  return {
    group,
    update: ({ dt }: Frame) => {
      const on = lit("play");
      torch.power(on);
      if (rig.owner === "play") shine(lens, aim, PLAY_TORCH.angle, on);
      haze.set(lens, aim, PLAY_TORCH.angle, on * 0.24);
      const want = STAR_Z[play.spot];
      z = timeline.reducedMotion || !live.started ? want : ease(z, want, 5, dt);
      slider.position.set(lens.x, BENCH_TOP, z);
      for (const [id, s] of Object.entries(stars)) {
        s.visible = id === play.material;
        s.rotation.z = wobble("star") * 0.3;
      }
      if (storyName() === "play") {
        centre.set(lens.x, PLAY_TORCH.lens[1], z);
        onWall(lens, centre, shadowAt);
        at("shadow", shadowAt, [0, 0, 0]);
        seen.shadow = play.material === "glass" ? 0 : 1;
      }
    },
  };
}

/* ------------------------------------------------------------------ the torch light and the night */

/** The two lights that play the switched-on torch (see `rig` in world.ts), and the room's dim night light. */
function lampsPart(mobile: boolean) {
  const group = new THREE.Group();
  const size = mobile ? 1024 : 2048;
  const make = (layer: number) => {
    const s = new THREE.SpotLight("#fff1d0", 0, 0, 0.3, 0.38, 2);
    s.castShadow = true;
    s.shadow.mapSize.set(size, size);
    s.shadow.camera.near = 0.05;
    s.shadow.camera.far = 9;
    s.shadow.bias = -0.0003;
    s.shadow.normalBias = 0.012;
    s.shadow.radius = 2;
    // a light's shadow ignores the main camera's layers once its own camera has any layer besides the first
    s.shadow.camera.layers.enable(layer);
    group.add(s, s.target);
    return s;
  };
  // the first is stopped by tracing paper; the second's extra layer holds nothing, so paper doesn't stop it
  const spots = [make(PAPER_LAYER), make(3)];
  const hemi = new THREE.HemisphereLight("#8290e8", "#3d2c40", 0.7);
  const moon = new THREE.DirectionalLight("#a7b8ff", 0.35);
  moon.position.set(-8, 7, 6);
  group.add(hemi, moon, moon.target);

  /** Brightness of a torch, in candela, when its light is `REFERENCE` from where it lands. */
  const TORCH_CD = 8;
  return {
    group,
    /** Before the stations: which torch is on, and how far it has come on. */
    begin(dt: number) {
      const owner = KEY_TORCH[storyName()];
      if (owner !== rig.owner) {
        rig.owner = owner;
        rig.on = timeline.reducedMotion || !live.started ? 1 : 0;
      } else rig.on = Math.min(1, rig.on + dt / 0.4);
      rig.a.power = rig.b.power = 0;
      rig.dim = 1;
    },
    /** After the stations: put the lights where they asked. */
    update: () => {
      for (const [i, l] of [rig.a, rig.b].entries()) {
        const s = spots[i];
        s.position.copy(l.pos);
        s.target.position.copy(l.aim);
        s.angle = (l.angle * Math.PI) / 180;
        s.intensity = l.power * TORCH_CD;
      }
      hemi.intensity = 0.7 * rig.dim;
      moon.intensity = 0.35 * rig.dim;
    },
  };
}

/* ------------------------------------------------------------------ the whole room */

export type Room = { root: THREE.Group; update: (f: Frame) => void };

/** Where each label points this frame. */
export const labelPoint = (id: LabelId) => anchor[id];

export function buildRoom(mobile: boolean, env: THREE.Texture): Room {
  const root = new THREE.Group();
  const lamps = lampsPart(mobile);
  // Flick goes after the stations, which may tell Flick where to look; the lights go last of all
  const parts: Part[] = [
    roomPart(),
    travelStation(),
    throughStation(env),
    shadowStation(),
    nearStation(),
    longStation(),
    bounceStation(env),
    playStation(env),
    flickPart(),
    lamps,
  ];
  for (const p of parts) root.add(p.group);
  // solid things cast shadows; glass, glows, the beam and the rays, the wall and the floor don't
  root.traverse((o) => {
    if (!(o instanceof THREE.Mesh || o instanceof THREE.InstancedMesh)) return;
    const m = (
      Array.isArray(o.material) ? o.material[0] : o.material
    ) as THREE.Material;
    const quiet = o.userData.noShadow === true;
    o.castShadow =
      o.userData.alwaysShadow === true ||
      (!quiet && !(m instanceof THREE.MeshBasicMaterial));
    o.receiveShadow =
      !(m instanceof THREE.MeshBasicMaterial) &&
      !(m instanceof THREE.ShaderMaterial);
  });
  return {
    root,
    update: (f) => {
      rayTime.value = f.t;
      flick.face = null;
      flick.shine = 0;
      lamps.begin(f.dt);
      for (const p of parts) p.update?.(f);
    },
  };
}
