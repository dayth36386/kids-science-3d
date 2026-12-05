// The school playground, built once when the stage starts: the field and the school behind it, and one station for
// each part of the lesson. Each station reads the shared state in world.ts every frame and moves its own pieces;
// while its step is on, it moves Rolly too (rolly.ts gets Rolly there).
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import {
  FLOOR,
  FLOORS,
  PUSH,
  PUSH_S,
  pushSpeed,
  slideFor,
  slowing,
} from "@/force/lib/content";
import { AT, KEYS, type LabelId } from "@/force/lib/keys";
import { timeline } from "@/force/lib/timeline";
import {
  BALL_N,
  BALL_R as R,
  CART_PUSHED,
  CART_REST,
  CART_ROW,
  CARS,
  CHUTE_BOTTOM,
  CHUTE_END,
  CHUTE_TOP,
  CLAY,
  CLIPS,
  CRATE,
  HEAVY,
  HEAVY_S,
  LANE_LEN,
  LANE_W,
  LANE_X0,
  LANE_Z,
  ROPE_Y,
  SCALE,
  SCALE_BAR_H,
  SPRING_PER_N,
  SPRING_REST,
  TABLE,
  TABLE_H,
  TOWER,
  TOWER_H,
  TOWER_W,
  TUG,
  TURN_ROW,
  WALL_X,
  WHEEL_ROW,
} from "@/force/lib/yard";
import {
  anchor,
  arc,
  Arrow,
  at,
  Cart,
  crate,
  FORCE,
  mesh,
  rod,
  std,
  v3,
  type Frame,
  type Part,
} from "./parts";
import { actRolly, Friend, HELPER, rollyPart, SCALE_FRIEND } from "./rolly";
import {
  brickTexture,
  facadeTexture,
  grassTexture,
  iceTexture,
  letterTexture,
  plankTexture,
  puffTexture,
  rubberTexture,
  rulerTexture,
  sandTexture,
  signTexture,
  skyTexture,
} from "./textures";
import {
  actClock,
  clamp01,
  lerp,
  live,
  picks,
  ramp,
  range,
  rng,
  rolly,
  seen,
  smooth,
  storyName,
  wobble,
} from "./world";

/** Gravity in the playground, slowed down so a fall is easy to follow. */
const G = 4;

/** 0 → 1 → 0 over `w` seconds from 0: a quick bump, for squashes. */
const bump = (x: number, w: number) =>
  x < 0 || x > w ? 0 : Math.sin((x / w) * Math.PI);
/** Fades in over `a` seconds from `lo`, and out over `a` seconds before `hi`. */
const during = (x: number, lo: number, hi: number, a = 0.15) =>
  Math.min(range(x, lo, lo + a), 1 - range(x, hi - a, hi));

/**
 * Something pushed evenly up to speed `v0` over `push` seconds, then let go to slow down by `a` every second until it
 * stops: how far it has gone `t` seconds after the push began, and whether it is still moving.
 */
function pushGlide(t: number, push: number, v0: number, a: number) {
  if (t <= 0) return { d: 0, moving: false };
  if (t < push) return { d: (0.5 * v0 * t * t) / push, moving: true };
  const stop = v0 / a;
  const g = Math.min(t - push, stop);
  return {
    d: 0.5 * v0 * push + v0 * g - 0.5 * a * g * g,
    moving: t - push < stop,
  };
}
/** How hard something pushed that way has to be slowed to stop `d` from where it started. */
const decelFor = (v0: number, push: number, d: number) =>
  (v0 * v0) / (2 * Math.max(d - 0.5 * v0 * push, 0.02));
/** A friction arrow: the rougher the floor, the longer it is, however hard the push. */
const rubLength = (reach: number) => Math.min(0.18 + 0.2 / reach, 1);

/** Things that jump back to the start shrink away and grow again in their new place, rather than flick there. */
class Pop {
  private at = -99;
  private last = new THREE.Vector3();
  private first = true;
  /** Call with where the thing is this frame; returns how big to draw it, 0..1. */
  track(p: THREE.Vector3) {
    if (!this.first && p.distanceTo(this.last) > 0.3) this.at = live.now;
    this.first = false;
    this.last.copy(p);
    const a = (live.now - this.at) / 0.4;
    if (a >= 1) return 1;
    // a little overshoot, like something set down with a bounce
    const u = a - 1;
    return 1 + 2.7 * u * u * u + 1.7 * u * u;
  }
}

const tmp = {
  a: new THREE.Vector3(),
  b: new THREE.Vector3(),
  c: new THREE.Vector3(),
  d: new THREE.Vector3(),
  e: new THREE.Vector3(),
};
const X = new THREE.Vector3(1, 0, 0);
const NX = new THREE.Vector3(-1, 0, 0);
const DOWN = new THREE.Vector3(0, -1, 0);
const hand = [new THREE.Vector3(), new THREE.Vector3()] as const;
const face = new THREE.Vector3();
const spot = new THREE.Vector3();

/* ------------------------------------------------------------------ the field and the school */
function field(): Part {
  const g = new THREE.Group();
  mesh(
    new THREE.PlaneGeometry(90, 50).rotateX(-Math.PI / 2),
    std("#ffffff", { map: grassTexture([40, 22]), roughness: 0.95 }),
    g,
    3,
    0,
    -6,
  );
  // the soft rubber floor under the play things, drawn in x and -z and then laid flat
  const [x0, x1, z0, z1, r] = [-11.6, 22.6, -1.9, 3.35, 0.6];
  const [y0, y1] = [-z1, -z0];
  const pad = new THREE.Shape();
  pad.moveTo(x0 + r, y0);
  pad.lineTo(x1 - r, y0);
  pad.quadraticCurveTo(x1, y0, x1, y0 + r);
  pad.lineTo(x1, y1 - r);
  pad.quadraticCurveTo(x1, y1, x1 - r, y1);
  pad.lineTo(x0 + r, y1);
  pad.quadraticCurveTo(x0, y1, x0, y1 - r);
  pad.lineTo(x0, y0 + r);
  pad.quadraticCurveTo(x0, y0, x0 + r, y0);
  const padGeo = new THREE.ShapeGeometry(pad, 6).rotateX(-Math.PI / 2);
  // the shape's UVs are in metres: one tile of crumbs every two
  const uv = padGeo.attributes.uv;
  for (let i = 0; i < uv.count; i++)
    uv.setXY(i, uv.getX(i) / 2, uv.getY(i) / 2);
  mesh(
    padGeo,
    std("#ffffff", { map: rubberTexture([1, 1]), roughness: 0.92 }),
    g,
    0,
    0.006,
    0,
  );
  const line = std("#fff8ee", { roughness: 0.8 });
  for (const z of [z0 + 0.08, z1 - 0.08])
    mesh(
      new THREE.BoxGeometry(x1 - x0 - 2 * r, 0.004, 0.07),
      line,
      g,
      (x0 + x1) / 2,
      0.012,
      z,
    );

  // the school behind the field: two floors of classrooms under an orange roof
  const school = new THREE.Group();
  school.position.set(3, 0, -15);
  const cream = std("#f6ead2", { roughness: 0.9 });
  const front = std("#ffffff", {
    map: facadeTexture([9, 1]),
    roughness: 0.9,
  });
  mesh(
    new THREE.BoxGeometry(34, 4.2, 2.4),
    [cream, cream, cream, cream, front, cream],
    school,
    0,
    2.1,
    0,
  );
  const roof = new THREE.Shape();
  roof.moveTo(-1.6, 0);
  roof.lineTo(1.6, 0);
  roof.lineTo(0, 1.25);
  roof.closePath();
  mesh(
    new THREE.ExtrudeGeometry(roof, { depth: 35, bevelEnabled: false })
      .rotateY(Math.PI / 2)
      .translate(-17.5, 4.2, 0),
    std("#e06a2c", { roughness: 0.75 }),
    school,
  );
  g.add(school);

  // trees and bushes between the field and the school
  const trunk = std("#8a5a3a", { roughness: 0.9 });
  const leaves = [
    std("#4fa85a", { roughness: 0.85 }),
    std("#63bb62", { roughness: 0.85 }),
  ];
  const r2 = rng(41);
  for (const [x, z, s] of [
    [-12.5, -7.4, 1.2],
    [-6.5, -8.6, 1.0],
    [0.5, -7.8, 1.15],
    [7.5, -8.9, 1.05],
    [13.8, -7.6, 1.2],
    [20.5, -8.4, 1.0],
  ]) {
    const t = new THREE.Group();
    t.position.set(x, 0, z);
    rod([0, 0, 0], [0, 1.6 * s, 0], 0.13 * s, trunk, t);
    for (let i = 0; i < 4; i++)
      mesh(
        new THREE.IcosahedronGeometry((0.85 + r2() * 0.4) * s, 2),
        leaves[i % 2],
        t,
        (r2() - 0.5) * 1.2 * s,
        (1.9 + r2() * 0.8) * s,
        (r2() - 0.5) * 0.9 * s,
      );
    g.add(t);
  }
  for (let i = 0; i < 14; i++)
    mesh(
      new THREE.IcosahedronGeometry(0.42 + r2() * 0.3, 1),
      leaves[r2() > 0.5 ? 0 : 1],
      g,
      -14 + i * 2.6 + r2(),
      0.2,
      -9.2 + r2() * 0.6,
    );

  // the sky, and a few clouds
  const sky = mesh(
    new THREE.SphereGeometry(80, 32, 16),
    new THREE.MeshBasicMaterial({
      map: skyTexture(),
      side: THREE.BackSide,
      fog: false,
      depthWrite: false,
    }),
    g,
    3,
    0,
    0,
  );
  sky.renderOrder = -10;
  const cloud = new THREE.SpriteMaterial({
    map: puffTexture(),
    transparent: true,
    opacity: 0.95,
    depthWrite: false,
    fog: false,
  });
  for (const [x, y, z, s] of [
    [-18, 13, -45, 10],
    [-2, 16, -50, 13],
    [16, 12, -46, 11],
    [30, 15, -52, 12],
  ])
    for (let i = 0; i < 4; i++) {
      const c = new THREE.Sprite(cloud);
      c.position.set(x + (i - 1.5) * s * 0.32, y + (i % 2) * s * 0.12, z);
      c.scale.setScalar(s * (0.6 + (i % 3) * 0.15));
      g.add(c);
    }
  return { group: g };
}

/* ------------------------------------------------------------------ pushes and pulls: the cart, the wall, the clay */
function cartStation(world: THREE.Object3D): Part {
  const g = new THREE.Group();
  const cart = new Cart(g);
  picks.set(cart.group.children[0], "cart");
  const rope = new THREE.Mesh(
    new THREE.BufferGeometry(),
    std("#f4e3bf", { roughness: 0.8 }),
  );
  g.add(rope);
  const handle = mesh(
    new THREE.CylinderGeometry(0.025, 0.025, 0.2, 10).rotateX(Math.PI / 2),
    std("#2f6fd8", { roughness: 0.45 }),
    g,
  );
  const curve = new THREE.QuadraticBezierCurve3(
    new THREE.Vector3(),
    new THREE.Vector3(),
    new THREE.Vector3(),
  );
  const ROPE = 0.6;
  const back = new THREE.Vector3();
  const grip = new THREE.Vector3();
  const lying = new THREE.Vector3();
  const held = new THREE.Vector3();
  let ropeKey = "";
  const pushArrow = new Arrow(FORCE.push, world);
  const pullArrow = new Arrow(FORCE.push, world);

  // the low wall Rolly bounces off
  const wall = new THREE.Group();
  mesh(
    new THREE.BoxGeometry(0.3, 0.5, 1.7),
    std("#ffffff", { map: brickTexture([4, 1]), roughness: 0.85 }),
    wall,
    0,
    0.25,
    0,
  );
  mesh(
    new THREE.BoxGeometry(0.38, 0.06, 1.78),
    std("#f1e6d4", { roughness: 0.8 }),
    wall,
    0,
    0.53,
    0,
  );
  wall.position.set(WALL_X, 0, TURN_ROW);
  picks.set(wall.children[0], "wall");
  g.add(wall);
  const wallArrow = new Arrow(FORCE.wall, world);

  // a lump of modelling clay
  const clay = mesh(
    new THREE.SphereGeometry(0.17, 32, 20).translate(0, 0.17, 0),
    std("#41b8a8", { roughness: 0.55 }),
    g,
    ...CLAY,
  );
  picks.set(clay, "clay");
  const pressArrow = new Arrow(FORCE.push, world, 0.8);

  return {
    group: g,
    update: () => {
      /* the cart: pushed away, then pulled back on its rope */
      const tc = actClock("push", "pull");
      const T = tc < 0 ? 0 : tc % 6.4;
      const span = CART_PUSHED[0] - CART_REST[0];
      const home = AT.cart[0];
      // pushed for half a second, then rolling to a stop just where the cart is pushed to
      const shove = pushGlide(T - 0.4, 0.5, 1.8, decelFor(1.8, 0.5, span));
      const pull = range(T, 3.3, 5.3);
      const x =
        T > 3.3
          ? CART_PUSHED[0] - span * pull
          : CART_REST[0] + Math.min(shove.d, span);
      cart.place(x + wobble("cart") * 0.04, CART_ROW);
      back.set(x - Cart.LEN / 2 - 0.01, 0.24, CART_ROW);
      // where Rolly stands to hold the handle with the rope just tight
      const backPushed = CART_PUSHED[0] - Cart.LEN / 2 - 0.01;
      const ropeX = backPushed - ROPE - R - 0.08;
      let rx = home;
      if (T < 2.2) rx = home + Math.min(shove.d, 0.45);
      else if (T < 3.3) rx = lerp(home + 0.45, ropeX, range(T, 2.2, 3.0));
      else if (T < 5.4) rx = ropeX - span * pull;
      else rx = lerp(ropeX - span, home, range(T, 5.5, 6.2));
      // the handle lies on the ground behind the cart until Rolly picks it up
      const lift = tc >= 0 ? range(T, 2.8, 3.1) * (1 - range(T, 5.35, 5.6)) : 0;
      lying.set(back.x - ROPE * 0.9, 0.025, CART_ROW + 0.06);
      held.set(rx + R + 0.08, 0.2, CART_ROW);
      grip.lerpVectors(lying, held, lift);
      handle.position.copy(grip);
      if (tc >= 0) {
        hand[0].set(back.x - 0.03, 0.24, CART_ROW - 0.13);
        hand[1].set(back.x - 0.03, 0.24, CART_ROW + 0.13);
        const pushing = T > 0.05 && T < 0.95;
        const holding = lift > 0.5;
        actRolly(spot.set(rx, 0, CART_ROW), {
          face: X,
          hands: pushing
            ? hand
            : holding
              ? [
                  tmp.a.copy(grip).add(tmp.c.set(0, 0, -0.07)),
                  tmp.b.copy(grip).add(tmp.c.set(0, 0, 0.07)),
                ]
              : [null, null],
          squash: -0.07 * bump(T - 0.35, 0.6),
        });
      }
      // the rope: slack along the ground, or tight in Rolly's hands
      const slack = Math.max(0, ROPE - back.distanceTo(grip));
      curve.v0.copy(back);
      curve.v2.copy(grip);
      curve.v1.lerpVectors(back, grip, 0.5);
      curve.v1.y = Math.max(curve.v1.y - slack * 0.9, 0.02);
      curve.v1.z += slack * 0.3;
      const k = `${back.x.toFixed(3)}|${grip.x.toFixed(3)}|${grip.y.toFixed(3)}`;
      if (k !== ropeKey) {
        ropeKey = k;
        rope.geometry.dispose();
        rope.geometry = new THREE.TubeGeometry(curve, 20, 0.016, 6);
      }
      const showPush = tc >= 0 ? during(T, 0.35, 1.0, 0.12) : 0;
      pushArrow.set(
        tmp.c.set(back.x - 0.72, 0.62, CART_ROW),
        X,
        0.66,
        showPush,
      );
      const showPull = tc >= 0 ? during(T, 3.35, 5.3, 0.2) : 0;
      pullArrow.set(tmp.d.set(x + 0.15, 0.62, CART_ROW), NX, 0.66, showPull);
      if (storyName() !== "team") {
        seen.push = showPush;
        at("push", tmp.c, [0.33, 0.24, 0]);
      }
      seen.pull = showPull;
      at("pull", tmp.d, [-0.33, 0.24, 0]);

      /* the turn: Rolly rolls at the wall, the wall pushes back, and Rolly rolls the other way */
      const tt = actClock("turn");
      let hit = 0;
      let wallShow = 0;
      if (tt >= 0) {
        const T2 = tt % 5.2;
        const start = AT.turn[0];
        const touch = WALL_X - 0.15 - R;
        // out at 2.4 a second, slowing a little; back at half that, slowing more
        const tHit =
          0.3 + (2.4 - Math.sqrt(2.4 * 2.4 - 0.8 * (touch - start))) / 0.4;
        let px =
          T2 < tHit
            ? Math.min(start + pushGlide(T2 - 0.3, 0.001, 2.4, 0.4).d, touch)
            : touch - pushGlide(T2 - tHit, 0.001, 1.18, 0.9).d;
        hit = bump(T2 - tHit, 0.24);
        wallShow = during(T2, tHit - 0.04, tHit + 0.8, 0.1);
        // then two hops back to the start
        const rest = touch - (1.18 * 1.18) / 1.8;
        const hop = ramp(T2, 3.0, 4.4);
        let py = 0;
        if (hop > 0) {
          const h = hop < 0.5 ? hop * 2 : hop * 2 - 1;
          const mid = (rest + start) / 2;
          px = hop < 0.5 ? lerp(rest, mid, h) : lerp(mid, start, h);
          py = 0.32 * 4 * h * (1 - h);
        }
        actRolly(spot.set(px + R * 0.32 * hit, py, TURN_ROW), {
          face: T2 < 3.0 ? X : hop < 1 ? NX : null,
          squash: 0.12 * bump(T2, 0.3),
          squashX: 0.32 * hit,
        });
      }
      wallArrow.set(
        tmp.e.set(WALL_X - 0.16, 0.68, TURN_ROW),
        NX,
        0.62,
        wallShow,
      );
      seen.wall = wallShow;
      at("wall", tmp.e, [-0.31, 0.22, 0]);
      wall.position.x = WALL_X + wobble("wall") * 0.012 + hit * 0.012;

      /* the clay: pressed flat and staying flat, while Rolly squashes and springs back */
      const ts = actClock("shape");
      let flat = 0;
      if (ts >= 0) {
        const T3 = ts % 6.2;
        flat = range(T3, 0.45, 0.85) * (1 - range(T3, 3.7, 4.8));
        const top = 0.34 * (1 - 0.68 * flat);
        const up = clamp01(1 - range(T3, 0.25, 0.65) + range(T3, 0.95, 1.3));
        const hy = lerp(top + 0.06, 0.62, up);
        const rolling = T3 > 3.7 && T3 < 4.8;
        const a = (T3 - 3.7) * 9;
        if (rolling) {
          hand[0].set(
            CLAY[0] - Math.cos(a) * 0.22,
            0.16,
            CLAY[2] + Math.sin(a) * 0.22,
          );
          hand[1].set(
            CLAY[0] + Math.cos(a) * 0.22,
            0.16,
            CLAY[2] - Math.sin(a) * 0.22,
          );
        } else {
          hand[0].set(CLAY[0] - 0.08, hy, CLAY[2]);
          hand[1].set(CLAY[0] + 0.08, hy, CLAY[2]);
        }
        const busy = T3 < 1.35 || (T3 > 3.6 && T3 < 4.9);
        // a big bounce, squashed flat on landing and springing straight back
        const jump = ramp(T3, 1.6, 2.3);
        const land = T3 - 2.3;
        const spring =
          land > 0 && land < 1.2
            ? 0.38 * Math.exp(-land * 5) * Math.cos(land * 22)
            : 0;
        actRolly(
          spot.set(AT.clay[0], 0.75 * 4 * jump * (1 - jump), AT.clay[2]),
          {
            face: busy ? face.set(-1, 0, 0.6) : null,
            hands: busy ? hand : [null, null],
            squash: spring,
          },
        );
        pressArrow.set(
          tmp.c.set(CLAY[0], 0.98, CLAY[2]),
          DOWN,
          0.34,
          during(T3, 0.25, 0.95, 0.12),
        );
      } else pressArrow.hide();
      const poke = wobble("clay") * 0.12;
      clay.scale.set(
        1 + flat * 0.75 + poke / 2,
        1 - flat * 0.68 - poke,
        1 + flat * 0.75 + poke / 2,
      );
      at("clay", CLAY, [-0.36, 0.24 - flat * 0.1, 0.1]);
    },
  };
}

/* ------------------------------------------------------------------ gravity: the slide tower */
/** Rolly rolls off the tower's left edge, falls, and bounces to a stop. Worked out once. */
const FALL = (() => {
  const home = v3(AT.edge);
  const edge = TOWER[0] - TOWER_W / 2;
  const roll = 0.55;
  const ta = (home.x - edge) / roll;
  const tf = Math.sqrt((2 * TOWER_H) / G);
  // each bounce comes back up at half the speed it came down
  const bounces: { at: number; v: number; vx: number; x: number }[] = [];
  let v = G * tf * 0.5;
  let vx = roll * 0.6;
  let when = ta + tf;
  let x = edge - roll * tf;
  for (let i = 0; i < 3; i++) {
    bounces.push({ at: when, v, vx, x });
    const dur = (2 * v) / G;
    when += dur;
    x -= vx * dur;
    v *= 0.5;
    vx *= 0.6;
  }
  return { home, edge, roll, ta, tf, bounces, rest: when, end: x };
})();
/** A dot every 0.14 s of the fall, from the middle of the ball: the gaps grow as gravity speeds Rolly up. */
const GHOSTS = 6;
const GHOST_DT = 0.14;

/** Where Rolly is (the bottom of the ball) `T` seconds into the fall. */
function fallAt(T: number, out: THREE.Vector3) {
  const F = FALL;
  const z = F.home.z;
  if (T < F.ta) return out.set(F.home.x - F.roll * T, TOWER_H, z);
  const s = T - F.ta;
  if (s < F.tf)
    return out.set(F.edge - F.roll * s, TOWER_H - 0.5 * G * s * s, z);
  for (const b of F.bounces) {
    const u = T - b.at;
    if (u < (2 * b.v) / G)
      return out.set(b.x - b.vx * u, b.v * u - 0.5 * G * u * u, z);
  }
  return out.set(F.end, 0, z);
}

/** Down the slide: worked out once from how steep and how long it is. */
const SLIDE = (() => {
  const top = v3(CHUTE_TOP);
  const bottom = v3(CHUTE_BOTTOM);
  const L = top.distanceTo(bottom);
  const a = 1.5;
  const t0 = 0.47;
  const t1 = t0 + Math.sqrt((2 * L) / a);
  const v = a * (t1 - t0);
  const t2 = t1 + (CHUTE_END[0] - CHUTE_BOTTOM[0]) / v;
  const drop = Math.sqrt((2 * CHUTE_END[1]) / G);
  const t3 = t2 + drop;
  const dec = 4;
  const t4 = t3 + v / dec;
  const stopX = CHUTE_END[0] + v * drop + (v * v) / (2 * dec);
  return { top, bottom, L, a, t0, t1, v, t2, drop, t3, dec, t4, stopX };
})();
const SLIDE_HOPS = [
  new THREE.Vector3(SLIDE.stopX, 0, CHUTE_TOP[2]),
  new THREE.Vector3(-5.6, 0, 0.15),
  new THREE.Vector3(-7.1, 0, 0.55),
  v3(AT.chute),
];

function towerStation(world: THREE.Object3D): Part {
  const g = new THREE.Group();
  const yellow = std("#f6c23a", { roughness: 0.4 });
  const blue = std("#3f86e8", { roughness: 0.45 });
  const [tx, , tz] = TOWER;
  const W = TOWER_W / 2;
  for (const sx of [-1, 1])
    for (const sz of [-1, 1])
      rod(
        [tx + sx * W, 0, tz + sz * W],
        [tx + sx * W, TOWER_H + 0.75, tz + sz * W],
        0.055,
        yellow,
        g,
      );
  mesh(
    new RoundedBoxGeometry(TOWER_W + 0.08, 0.08, TOWER_W + 0.08, 2, 0.02),
    blue,
    g,
    tx,
    TOWER_H - 0.04,
    tz,
  );
  mesh(
    new THREE.ConeGeometry(0.85, 0.5, 4).rotateY(Math.PI / 4),
    std("#e2412f", { roughness: 0.5 }),
    g,
    tx,
    TOWER_H + 1.0,
    tz,
  );
  rod(
    [tx - W, TOWER_H + 0.5, tz - W],
    [tx + W, TOWER_H + 0.5, tz - W],
    0.035,
    yellow,
    g,
  );
  // a ladder up the back
  for (const sx of [-0.25, 0.25])
    rod(
      [tx + sx, 0, tz - W - 0.32],
      [tx + sx, TOWER_H + 0.3, tz - W - 0.02],
      0.03,
      blue,
      g,
    );
  for (let i = 1; i < 6; i++) {
    const f = i / 6;
    rod(
      [tx - 0.25, TOWER_H * f + 0.02, tz - W - 0.32 + 0.3 * f],
      [tx + 0.25, TOWER_H * f + 0.02, tz - W - 0.32 + 0.3 * f],
      0.022,
      yellow,
      g,
    );
  }
  // the slide: a long chute with raised sides, flattening out at the bottom
  const chute = std("#ff9b3d", { roughness: 0.3 });
  const run = (a: THREE.Vector3, b: THREE.Vector3) => {
    const len = a.distanceTo(b);
    const s = new THREE.Group();
    s.position.lerpVectors(a, b, 0.5);
    s.quaternion.setFromUnitVectors(X, tmp.a.subVectors(b, a).normalize());
    mesh(new THREE.BoxGeometry(len, 0.04, 0.5), chute, s, 0, -0.02, 0);
    for (const sz of [-1, 1])
      mesh(
        new RoundedBoxGeometry(len, 0.14, 0.05, 2, 0.02),
        chute,
        s,
        0,
        0.05,
        sz * 0.26,
      );
    g.add(s);
  };
  run(SLIDE.top, SLIDE.bottom);
  run(SLIDE.bottom, v3(CHUTE_END));
  for (const x of [-7.1, CHUTE_END[0] - 0.1]) {
    const f = clamp01((x - CHUTE_TOP[0]) / (CHUTE_BOTTOM[0] - CHUTE_TOP[0]));
    rod(
      [x, 0, tz - 0.2],
      [x, lerp(TOWER_H, CHUTE_BOTTOM[1], f) - 0.03, tz - 0.2],
      0.035,
      yellow,
      g,
    );
  }

  // dots along the fall, drawn over everything like marks on a diagram
  const dotMat = new THREE.MeshBasicMaterial({
    color: "#f07a1a",
    transparent: true,
    depthTest: false,
    depthWrite: false,
  });
  const dotRim = new THREE.MeshBasicMaterial({
    color: "#ffffff",
    transparent: true,
    side: THREE.BackSide,
    depthTest: false,
    depthWrite: false,
  });
  const dotGeo = new THREE.SphereGeometry(0.075, 16, 10);
  const ghosts = Array.from({ length: GHOSTS }, () => {
    const m = mesh(dotGeo, dotMat, g);
    m.renderOrder = 19;
    const rim = mesh(dotGeo, dotRim, m);
    rim.scale.setScalar(1.35);
    rim.renderOrder = 18;
    m.visible = false;
    return m;
  });
  const pull = new Arrow(FORCE.gravity, world, 1, true);
  const p = new THREE.Vector3();
  const z = CHUTE_TOP[2];

  return {
    group: g,
    update: () => {
      let show = 0;
      /* off the edge */
      const tf = actClock("fall");
      if (tf >= 0) {
        const T = tf % 5.2;
        const back = range(T, 3.75, 4.55);
        if (back > 0)
          arc(tmp.b.set(FALL.end, 0, FALL.home.z), FALL.home, 0.65, back, p);
        else fallAt(T, p);
        let squash = bump(T - 4.55, 0.2) * 0.18;
        for (const b of FALL.bounces)
          squash += bump(T - b.at, 0.16) * b.v * 0.2;
        actRolly(p, {
          face: T < FALL.rest ? face.set(-1, 0, 0.5) : null,
          squash: Math.min(squash, 0.4),
        });
        // the dots fill in as Rolly falls past them, and go before the next fall
        const fade = 1 - range(T, 3.4, 3.8);
        ghosts.forEach((m, i) => {
          const tg = FALL.ta + (i + 1) * GHOST_DT;
          m.visible = T >= tg + 0.02 && fade > 0.01;
          if (!m.visible) return;
          fallAt(tg, m.position);
          m.position.y += R;
          m.scale.setScalar(Math.max(fade, 0.01));
        });
        show =
          T > FALL.ta && T < FALL.rest ? range(T, FALL.ta, FALL.ta + 0.12) : 0;
        at("gravity", [FALL.edge - 0.62, 0.95, z], [0, 0, 0]);
      } else for (const m of ghosts) m.visible = false;

      /* down the slide */
      const tsl = actClock("slide");
      if (tsl >= 0) {
        const S = SLIDE;
        const T = tsl % 6.6;
        let squash = 0;
        if (T < S.t0) p.set(lerp(AT.chute[0], S.top.x, T / S.t0), TOWER_H, z);
        else if (T < S.t1) {
          p.lerpVectors(S.top, S.bottom, (0.5 * S.a * (T - S.t0) ** 2) / S.L);
          // a ball on a slope sits a little higher than the slope's line
          p.y += 0.06;
        } else if (T < S.t2)
          p.set(S.bottom.x + S.v * (T - S.t1), CHUTE_END[1], z);
        else if (T < S.t3) {
          const u = T - S.t2;
          p.set(CHUTE_END[0] + S.v * u, CHUTE_END[1] - 0.5 * G * u * u, z);
        } else if (T < S.t4) {
          const u = T - S.t3;
          p.set(
            CHUTE_END[0] + S.v * S.drop + S.v * u - 0.5 * S.dec * u * u,
            0,
            z,
          );
          squash = bump(u, 0.18) * 0.2;
        } else p.set(S.stopX, 0, z);
        // then three bounces back up to the top of the tower
        const back = ramp(T, S.t4 + 0.5, S.t4 + 2.3);
        if (back > 0) {
          const [s1, s2, s3, home] = SLIDE_HOPS;
          if (back < 0.28) arc(s1, s2, 0.35, back / 0.28, p);
          else if (back < 0.56) arc(s2, s3, 0.35, (back - 0.28) / 0.28, p);
          else arc(s3, home, 0.95, (back - 0.56) / 0.44, p);
          squash = 0;
        }
        actRolly(p, {
          face:
            T < S.t4 ? face.set(1, 0, 0.4) : back > 0 && back < 1 ? NX : null,
          squash,
        });
        show = during(T, S.t0, S.t3, 0.15);
        at("gravity", [-7.3, 1.55, z], [0, 0, 0]);
      }
      // gravity pulls from the middle of the ball, straight down
      if (show > 0) pull.set(tmp.c.set(p.x, p.y + R, p.z), DOWN, 0.58, show);
      else pull.hide();
      const name = storyName();
      if (name === "fall" || name === "slide") seen.gravity = show;
    },
  };
}

/* ------------------------------------------------------------------ gravity: the spring scale */
function scaleStation(world: THREE.Object3D): Part {
  const g = new THREE.Group();
  const [sx, , sz] = SCALE;
  const H = SCALE_BAR_H;
  const frame = std("#3f86e8", { roughness: 0.45 });
  for (const dx of [-0.62, 0.62]) {
    rod([sx + dx, 0, sz - 0.3], [sx + dx, H, sz], 0.045, frame, g);
    rod([sx + dx, 0, sz + 0.3], [sx + dx, H, sz], 0.045, frame, g);
  }
  rod([sx - 0.7, H, sz], [sx + 0.7, H, sz], 0.05, frame, g);
  const steel = std("#c9cfd6", { roughness: 0.25, metalness: 0.85 });
  rod([sx, H, sz], [sx, H - 0.08, sz], 0.012, steel, g);
  const top = H - 0.08;
  // the spring: a coil one unit long, stretched every frame
  const turns = 11;
  const pts: THREE.Vector3[] = [];
  for (let i = 0; i <= turns * 24; i++) {
    const a = (i / 24) * Math.PI * 2;
    pts.push(
      new THREE.Vector3(
        Math.cos(a) * 0.065,
        -i / (turns * 24),
        Math.sin(a) * 0.065,
      ),
    );
  }
  const coil = mesh(
    new THREE.TubeGeometry(
      new THREE.CatmullRomCurve3(pts),
      turns * 24,
      0.011,
      6,
    ),
    steel,
    g,
    sx,
    top,
    sz,
  );
  // the scale, hanging beside the spring and read by a red needle on the spring's end; 0 is level with the needle
  // when the basket is empty
  const MAXN = 6;
  const L = MAXN * SPRING_PER_N + 0.3;
  const zeroY = top - SPRING_REST;
  const ruler = mesh(
    new THREE.PlaneGeometry(0.17, L),
    std("#ffffff", {
      map: rulerTexture(MAXN, SPRING_PER_N, L),
      roughness: 0.6,
    }),
    g,
    sx + 0.42,
    zeroY - L / 2 + (40 / 1024) * L,
    sz,
  );
  rod(
    [sx + 0.42, H, sz - 0.01],
    [sx + 0.42, ruler.position.y + L / 2, sz - 0.01],
    0.012,
    steel,
    g,
  );
  picks.set(ruler, "scale");
  const needle = mesh(
    new THREE.BoxGeometry(0.4, 0.014, 0.014).translate(0.2, 0, 0),
    std("#e2412f", { roughness: 0.4 }),
    g,
  );
  // the basket hangs from the spring on a stiff arm round the back, so two balls fit in it, one on top of the other
  const hanger = new THREE.Group();
  const DROP = 1.1;
  mesh(new THREE.TorusGeometry(0.03, 0.008, 6, 14), steel, hanger, 0, -0.03, 0);
  rod([0, -0.05, 0], [0, -0.05, -0.38], 0.014, steel, hanger);
  rod([0, -0.05, -0.38], [0, -DROP + 0.17, -0.38], 0.014, steel, hanger);
  rod([0, -DROP + 0.17, -0.38], [0, -DROP + 0.17, -0.31], 0.014, steel, hanger);
  const bowl = new THREE.LatheGeometry(
    [
      [0.0, 0],
      [0.26, 0.0],
      [0.34, 0.17],
      [0.32, 0.19],
      [0.24, 0.03],
      [0, 0.03],
    ].map(([r, y]) => new THREE.Vector2(r, y)),
    36,
  );
  mesh(
    bowl,
    std("#f6c23a", { roughness: 0.45, side: THREE.DoubleSide }),
    hanger,
    0,
    -DROP - 0.03,
    0,
  );
  g.add(hanger);
  const weight = new Arrow(FORCE.gravity, world);
  // a friend who hops in on top of Rolly
  const friend = new Friend("#3f86e8", world, 3);
  let fin = 0;
  let ext = 0;
  let vel = 0;

  return {
    group: g,
    update: (f) => {
      const name = storyName();
      const here = name === "weigh" || name === "heavier";
      const rollyIn = here && rolly.arrived >= 0;
      const want = name === "heavier" && actClock("heavier") > 0.7 ? 1 : 0;
      fin = timeline.reducedMotion
        ? want
        : fin +
          Math.sign(want - fin) * Math.min(Math.abs(want - fin), f.dt / 0.7);
      const load = (rollyIn ? BALL_N : 0) + (fin > 0.98 ? BALL_N : 0);
      // the spring overshoots and settles, the way a real one does
      const goal = load * SPRING_PER_N;
      const dt = Math.min(f.dt, 1 / 30);
      vel += ((goal - ext) * 70 - vel * 5.5) * dt;
      ext += vel * dt;
      if (timeline.reducedMotion) {
        ext = goal;
        vel = 0;
      }
      const len = SPRING_REST + ext + wobble("scale") * 0.03;
      coil.scale.set(1, len, 1);
      const end = top - len;
      needle.position.set(sx, end, sz);
      hanger.position.set(sx, end, sz);
      const floor = end - DROP;
      if (rollyIn)
        actRolly(spot.set(sx, floor, sz), { squash: fin > 0.98 ? 0.1 : 0 });
      // the friend: from the grass up on top of Rolly, and back down when the step is over
      arc(
        SCALE_FRIEND,
        tmp.e.set(sx, floor + 2 * R * 0.9, sz),
        0.6,
        smooth(fin),
        friend.pose.pos,
      );
      friend.pose.squash = fin > 0.98 ? -0.03 : 0;
      friend.draw(f, tmp.a.set(0.2, 0, 1));
      // what pulls the basket down: as long as the load is heavy
      weight.set(
        tmp.c.set(sx - 0.5, floor + R, sz + 0.05),
        DOWN,
        0.16 * load,
        here ? clamp01(load) : 0,
      );
      at("scale", [sx + 0.42, zeroY + 0.2, sz], [0, 0, 0]);
      if (here) {
        at("gravity", tmp.c, [-0.3, -0.08 * load, 0]);
        seen.gravity = 1;
      }
    },
  };
}

/* ------------------------------------------------------------------ friction: the lanes */
/** The race: one push from a bar for all four crates. */
const RACE_V0 = 1.56;
const BAR_PUSH = 0.45;
const BAR_TRAVEL = 0.5 * RACE_V0 * BAR_PUSH;

function laneStation(world: THREE.Object3D): Part {
  const g = new THREE.Group();
  const len = LANE_LEN + 1.1;
  const cx = LANE_X0 - 0.55 + len / 2;
  const looks = {
    ice: std("#ffffff", {
      map: iceTexture([6, 1]),
      roughness: 0.08,
      metalness: 0.05,
    }),
    wood: std("#ffffff", { map: plankTexture([3, 1]), roughness: 0.55 }),
    grass: std("#ffffff", { map: grassTexture([10, 1]), roughness: 0.95 }),
    sand: std("#ffffff", { map: sandTexture([10, 1]), roughness: 1 }),
  };
  for (const id of FLOORS)
    mesh(
      new THREE.BoxGeometry(len, 0.03, LANE_W - 0.05),
      looks[id],
      g,
      cx,
      0.015,
      LANE_Z[id],
    );
  // tufts on the grass and little heaps on the sand, so those floors look rough
  const r = rng(9);
  const m4 = new THREE.Matrix4();
  const tufts = new THREE.InstancedMesh(
    new THREE.ConeGeometry(0.018, 0.07, 4).translate(0, 0.035, 0),
    std("#5fae4f", { roughness: 0.9 }),
    420,
  );
  for (let i = 0; i < 420; i++)
    tufts.setMatrixAt(
      i,
      m4.makeTranslation(
        LANE_X0 - 0.5 + r() * len,
        0.03,
        LANE_Z.grass + (r() - 0.5) * (LANE_W - 0.12),
      ),
    );
  g.add(tufts);
  const heaps = new THREE.InstancedMesh(
    new THREE.SphereGeometry(0.05, 8, 5).scale(1, 0.32, 1),
    looks.sand,
    90,
  );
  for (let i = 0; i < 90; i++)
    heaps.setMatrixAt(
      i,
      m4.makeTranslation(
        LANE_X0 - 0.5 + r() * len,
        0.03,
        LANE_Z.sand + (r() - 0.5) * (LANE_W - 0.14),
      ),
    );
  g.add(heaps);
  // low white kerbs between the lanes
  const kerb = std("#fbf7ef", { roughness: 0.7 });
  for (const z of [-1.4, -0.7, 0, 0.7, 1.4])
    mesh(new THREE.BoxGeometry(len, 0.06, 0.05), kerb, g, cx, 0.03, z);
  // the start line, and a line and a sign at every metre
  const paint = std("#ffffff", { roughness: 0.5 });
  mesh(
    new THREE.BoxGeometry(0.05, 0.005, 2.8),
    paint,
    g,
    LANE_X0 - CRATE / 2 - 0.01,
    0.034,
    0,
  );
  const faint = std("#ffffff", {
    roughness: 0.5,
    transparent: true,
    opacity: 0.55,
  });
  for (let m = 1; m <= LANE_LEN; m++) {
    const x = LANE_X0 + m;
    mesh(new THREE.BoxGeometry(0.03, 0.006, 2.8), faint, g, x, 0.034, 0);
    const sign = mesh(
      new THREE.PlaneGeometry(0.4, 0.2),
      std("#ffffff", { map: signTexture(`${m} m`), roughness: 0.6 }),
      g,
      x,
      0.34,
      -1.52,
    );
    sign.rotation.x = -0.2;
    rod([x, 0, -1.56], [x, 0.24, -1.54], 0.015, kerb, g);
  }
  // the soft mat at the end
  const mat = mesh(
    new RoundedBoxGeometry(0.22, 0.55, 2.8, 3, 0.07),
    std("#2f6fd8", { roughness: 0.75 }),
    g,
  );
  const MAT_X = LANE_X0 + LANE_LEN + CRATE / 2 + 0.11;
  // the bar that pushes all four crates at once
  const bar = mesh(
    new RoundedBoxGeometry(0.12, 0.14, 2.75, 2, 0.03),
    std("#f6c23a", { roughness: 0.45 }),
    g,
  );
  const BAR_X = LANE_X0 - CRATE / 2 - 0.015;
  const crates = FLOORS.map((id, i) => ({
    id,
    box: crate(CRATE, g, i % 2),
    pop: new Pop(),
    arrow: new Arrow(FORCE.friction, world),
  }));
  const raceArrow = new Arrow(FORCE.push, world);

  // the wheels: a crate and the cart side by side on the rubber floor in front
  const pairCrate = crate(CRATE, g, 1);
  const pairCart = new Cart(g);
  const pairArrows = [
    new Arrow(FORCE.friction, world),
    new Arrow(FORCE.friction, world),
  ];
  const pairPops = [new Pop(), new Pop()];
  const CRATE_Z = WHEEL_ROW - 0.33;
  const CART_Z = WHEEL_ROW + 0.36;

  // the playground's own crate: Rolly rides on it, and a friend pushes it
  const playCrate = crate(CRATE, g, 0);
  const playPop = new Pop();
  const pusher = new Friend("#3bb36a", world, 5);
  const pusherPop = new Pop();
  const playArrow = new Arrow(FORCE.push, world, 0.8);
  const playRub = new Arrow(FORCE.friction, world, 0.8);
  const flag = new THREE.Group();
  rod([0, 0, 0], [0, 0.62, 0], 0.012, std("#f4f1ea"), flag);
  const cloth = mesh(
    new THREE.PlaneGeometry(0.26, 0.15).translate(0.13, 0, 0),
    std("#e2412f", { side: THREE.DoubleSide, roughness: 0.6 }),
    flag,
    0,
    0.54,
    0,
  );
  g.add(flag);
  let lastPick = "";
  let stopAt = -1;
  let hopAt = -99;
  const hopFrom = new THREE.Vector3();

  return {
    group: g,
    update: (f) => {
      const name = storyName();

      /* the race */
      const tr = actClock("race");
      const T = name === "race" ? Math.max(tr, 0) : name === "wheels" ? 99 : 0;
      const pushT = T - 0.35;
      const barD = Math.min(
        pushGlide(pushT, BAR_PUSH, RACE_V0, 1e9).d,
        BAR_TRAVEL,
      );
      const barX = BAR_X + barD;
      bar.position.set(barX - 0.06, 0.13, 0);
      let rubbing = 0;
      let sandX = LANE_X0;
      for (const c of crates) {
        const reach = FLOOR[c.id].reach;
        const D = reach * PUSH.medium.scale;
        const s = pushGlide(
          pushT,
          BAR_PUSH,
          RACE_V0,
          decelFor(RACE_V0, BAR_PUSH, D),
        );
        const x = LANE_X0 + Math.min(s.d, D);
        if (c.id === "sand") sandX = x;
        tmp.a.set(x, 0, LANE_Z[c.id]);
        const k = c.pop.track(tmp.a) * live.key.crates;
        c.box.position.copy(tmp.a);
        c.box.scale.setScalar(Math.max(k, 0.001));
        c.box.visible = k > 0.01;
        const rub =
          name === "race" && s.moving && pushT > BAR_PUSH
            ? range(pushT - BAR_PUSH, 0, 0.12)
            : 0;
        rubbing = Math.max(rubbing, rub);
        c.arrow.set(
          tmp.b.set(x - CRATE / 2 - 0.02, 0.09, LANE_Z[c.id]),
          NX,
          rubLength(reach),
          rub,
        );
        // each floor's name rides just ahead of its crate, so it ends up beside where the crate stopped
        at(c.id, [x + CRATE / 2 + 0.42, 0.12, LANE_Z[c.id]], [0, 0, 0]);
      }
      if (name === "race") {
        seen.friction = rubbing;
        at("friction", [sandX - 0.5, 0.3, LANE_Z.sand + 0.2], [0, 0, 0]);
      }
      if (tr >= 0) {
        const pushing = pushT > -0.3 && pushT < BAR_PUSH + 0.25;
        hand[0].set(barX - 0.12, 0.17, -0.18);
        hand[1].set(barX - 0.12, 0.17, 0.18);
        actRolly(spot.set(AT.bar[0] + barD, 0, 0), {
          face: pushT < 3 ? X : null,
          hands: pushing ? hand : [null, null],
          squash: -0.06 * bump(pushT + 0.2, 0.7),
        });
        raceArrow.set(
          tmp.d.set(barX - 0.75, 0.62, 0),
          X,
          0.6,
          during(pushT, -0.1, BAR_PUSH + 0.05, 0.1),
        );
      } else raceArrow.hide();

      /* the wheels: the same push for a crate and for the cart */
      const tw = actClock("wheels");
      const wT = (name === "wheels" ? Math.max(tw, 0) : 0) - 0.35;
      const v0 = 1.33;
      const crateA = decelFor(v0, BAR_PUSH, 0.55);
      const cartA = decelFor(v0, BAR_PUSH, 2.4);
      const cs = pushGlide(wT, BAR_PUSH, v0, crateA);
      const ks = pushGlide(wT, BAR_PUSH, v0, cartA);
      tmp.a.set(LANE_X0 + cs.d, 0, CRATE_Z);
      pairCrate.position.copy(tmp.a);
      const pairK = live.key.crates;
      pairCrate.scale.setScalar(
        Math.max(pairPops[0].track(tmp.a) * pairK, 0.001),
      );
      pairCrate.visible = pairK > 0.01;
      const cartX = LANE_X0 - CRATE / 2 + Cart.LEN / 2 + ks.d;
      pairCart.place(cartX, CART_Z);
      pairCart.group.scale.setScalar(
        Math.max(pairPops[1].track(tmp.b.set(cartX, 0, CART_Z)) * pairK, 0.001),
      );
      pairCart.group.visible = pairK > 0.01;
      // friction on each while it slides, and a moment after
      const linger = (s: { moving: boolean }, a: number) =>
        name !== "wheels" || wT < BAR_PUSH
          ? 0
          : s.moving
            ? 1
            : 1 - range(wT - BAR_PUSH - v0 / a, 0, 0.8);
      pairArrows[0].set(
        tmp.c.set(tmp.a.x - CRATE / 2 - 0.02, 0.09, CRATE_Z),
        NX,
        0.62,
        linger(cs, crateA),
      );
      pairArrows[1].set(
        tmp.d.set(cartX - Cart.LEN / 2 - 0.02, 0.09, CART_Z),
        NX,
        0.22,
        linger(ks, cartA),
      );
      if (name === "wheels") {
        at("friction", tmp.c, [-0.32, 0.22, 0]);
        seen.friction = pairArrows[0].group.visible ? 1 : 0;
      }
      at("wheels", [cartX + 0.2, 0.1, CART_Z + 0.3], [0, 0, 0]);
      if (tw >= 0) {
        const pushing = wT > -0.3 && wT < BAR_PUSH + 0.1;
        hand[0].set(LANE_X0 - CRATE / 2 - 0.05 + cs.d, 0.22, CRATE_Z);
        hand[1].set(cartX - Cart.LEN / 2 - 0.05, 0.26, CART_Z);
        actRolly(spot.set(AT.pair[0] + Math.min(cs.d, 0.25), 0, WHEEL_ROW), {
          face: wT < 3 ? X : null,
          hands: pushing ? hand : [null, null],
        });
      }

      /* the playground */
      const user = live.key.user;
      const run = live.run;
      const lz = LANE_Z[run.floor];
      // a new floor, a new push, or another go puts the crate back at the start, and Rolly hops back on
      const pick = `${run.floor}|${run.push}|${run.n}`;
      if (pick !== lastPick) {
        lastPick = pick;
        stopAt = -1;
        hopAt = -99;
        if (name === "play" && rolly.acting) {
          hopFrom.copy(rolly.pos);
          hopAt = live.now;
        }
      }
      const scale = PUSH[run.push].scale;
      const pv = pushSpeed(run.push);
      const pa = slowing(run.floor, run.push);
      const going = user > 0.5 && run.at > -50 && rolly.arrived >= 0;
      const t0 = going
        ? Math.max(run.at + 0.5, rolly.arrived + 0.3, hopAt + 0.75)
        : Infinity;
      const s = pushGlide(live.now - t0, PUSH_S, pv, pa);
      const px = LANE_X0 + Math.min(s.d, LANE_LEN);
      const atMat = s.d >= LANE_LEN;
      const moving = s.moving && !atMat;
      const pushing = going
        ? during(live.now - t0, -0.05, PUSH_S + 0.1, 0.08)
        : 0;
      const gliding = moving && live.now - t0 > PUSH_S;
      if (going && live.now > t0 + PUSH_S && !moving && stopAt < 0)
        stopAt = live.now;
      const back = px - CRATE / 2;
      const pushL = 0.28 + 0.2 * scale;
      playArrow.set(
        tmp.a.set(back - pushL - 0.02, 0.24, lz),
        X,
        pushL,
        pushing,
      );
      playRub.set(
        tmp.b.set(back - 0.02, 0.08, lz),
        NX,
        rubLength(FLOOR[run.floor].reach),
        gliding ? range(live.now - t0 - PUSH_S, 0, 0.12) : 0,
      );
      tmp.c.set(px, 0, lz);
      const pk = playPop.track(tmp.c) * user;
      playCrate.position.copy(tmp.c);
      playCrate.scale.setScalar(Math.max(pk, 0.001));
      playCrate.visible = pk > 0.01;
      // the mat gives a little when the crate runs into it
      const thud = stopAt > 0 && atMat ? bump(live.now - stopAt, 0.3) : 0;
      mat.position.set(MAT_X + thud * 0.04, 0.275, 0);
      // Rolly sits on the crate, hops back on after a reset, and bounces when it stops
      if (name === "play" && rolly.arrived >= 0 && user > 0.5) {
        const seat = tmp.d.set(px, CRATE, lz);
        const h =
          hopAt > rolly.arrived ? ramp(live.now, hopAt, hopAt + 0.55) : 1;
        if (h < 1) arc(hopFrom, seat, 0.5, smooth(h), seat);
        else if (stopAt > 0) seat.y += bump(live.now - stopAt, 0.45) * 0.22;
        actRolly(seat, {
          face: gliding ? X : null,
          squash: gliding ? 0.04 * Math.sin(live.now * 30) : 0,
        });
      }
      // the friend pushes from beside the crate's back corner, and follows it only as far as the push goes
      const fx = Math.min(px, LANE_X0 + 0.5 * pv * PUSH_S) - CRATE / 2 - 0.1;
      pusher.pose.pos.set(fx, 0, lz + 0.42);
      pusher.pose.scale = Math.max(pusherPop.track(pusher.pose.pos) * user, 0);
      const reaching = pushing > 0.05;
      pusher.pose.hands = reaching
        ? [
            hand[0].set(back - 0.03, 0.24, lz + 0.08),
            hand[1].set(back - 0.03, 0.3, lz + 0.18),
          ]
        : [null, null];
      pusher.draw(f, reaching ? tmp.e.set(1, 0, -0.6) : tmp.e.set(0.3, 0, 1));
      // a flag where the crate stopped
      const fk = stopAt > 0 ? range(live.now - stopAt, 0, 0.35) * user : 0;
      flag.visible = fk > 0.01;
      flag.position.set(px + CRATE / 2 + 0.04, 0, lz + LANE_W / 2 - 0.05);
      flag.scale.setScalar(Math.max(fk, 0.001));
      cloth.rotation.y = Math.sin(f.t * 3) * 0.2 * f.still;
    },
  };
}

/** Where the playground's camera leans, and how close it comes (0..1), for the push the reader has run. */
export function runFocus(out: THREE.Vector3) {
  const r = live.run;
  if (r.at < -50) {
    out.fromArray(KEYS.play.look);
    return 0;
  }
  // a long slide keeps the whole lane in view; a short one comes in on the stretch it covers
  const m = slideFor(r.floor, r.push).m;
  const [wx, , wz] = KEYS.play.look;
  const whole = wx - LANE_X0;
  const zoom = Math.max(0, 1 - m / (2 * (whole - 0.2)));
  out.set(
    LANE_X0 + Math.min(m / 2 + 0.2, whole),
    0.25,
    wz + (LANE_Z[r.floor] + 0.1 - wz) * Math.min(1, 2 * zoom),
  );
  return zoom;
}

/* ------------------------------------------------------------------ magnets: the picnic table */
/** A paper clip: one bent wire, a long loop inside a longer one. */
function clipGeometry() {
  const s = 1.45;
  const pts = [
    [0.0, 0.0],
    [0.11, 0.0],
    [0.11, 0.045],
    [-0.02, 0.045],
    [-0.02, 0.012],
    [0.085, 0.012],
    [0.085, 0.034],
    [0.02, 0.034],
  ].map(([x, z]) => new THREE.Vector3((x - 0.045) * s, 0, (z - 0.022) * s));
  const path = new THREE.CurvePath<THREE.Vector3>();
  for (let i = 0; i < pts.length - 1; i++)
    path.add(new THREE.LineCurve3(pts[i], pts[i + 1]));
  return new THREE.TubeGeometry(path, 80, 0.0065, 5);
}

/** A horseshoe magnet, standing on its two ends: red, with steel tips. */
function horseshoe() {
  const U = new THREE.CurvePath<THREE.Vector3>();
  const p = (x: number, y: number) => new THREE.Vector3(x, y, 0);
  U.add(new THREE.LineCurve3(p(-0.08, -0.16), p(-0.08, 0)));
  U.add(new THREE.QuadraticBezierCurve3(p(-0.08, 0), p(-0.08, 0.1), p(0, 0.1)));
  U.add(new THREE.QuadraticBezierCurve3(p(0, 0.1), p(0.08, 0.1), p(0.08, 0)));
  U.add(new THREE.LineCurve3(p(0.08, 0), p(0.08, -0.16)));
  const g = new THREE.Group();
  const body = mesh(
    new THREE.TubeGeometry(U, 48, 0.032, 12),
    std("#e2412f", { roughness: 0.4 }),
    g,
  );
  const tip = std("#d5dbe2", { roughness: 0.22, metalness: 0.9 });
  for (const x of [-0.08, 0.08])
    mesh(
      new THREE.CylinderGeometry(0.033, 0.033, 0.05, 12),
      tip,
      g,
      x,
      -0.17,
      0,
    );
  return { group: g, body };
}

/** The toy cars are built at a toy's size, then drawn bigger so they read next to Rolly. */
const CAR_SCALE = 1.4;

/** A toy car with a bar magnet on its roof: the north half red, the south half blue, each with its letter. */
function toyCar(body: string, parent: THREE.Object3D) {
  const c = new THREE.Group();
  mesh(
    new RoundedBoxGeometry(0.34, 0.1, 0.2, 2, 0.03),
    std(body, { roughness: 0.4 }),
    c,
    0,
    0.07,
    0,
  );
  const tyre = std("#2a2c33", { roughness: 0.7 });
  const wheel = new THREE.CylinderGeometry(0.035, 0.035, 0.03, 14).rotateX(
    Math.PI / 2,
  );
  for (const x of [-0.11, 0.11])
    for (const z of [-0.105, 0.105]) mesh(wheel, tyre, c, x, 0.035, z);
  const bar = new THREE.Group();
  bar.position.y = 0.155;
  const half = new THREE.BoxGeometry(0.17, 0.065, 0.08);
  mesh(half, std("#e2412f", { roughness: 0.35 }), bar, 0.085, 0, 0);
  mesh(half, std("#2f6fd8", { roughness: 0.35 }), bar, -0.085, 0, 0);
  for (const [l, s] of [
    ["N", 1],
    ["S", -1],
  ] as const) {
    const mat = new THREE.MeshBasicMaterial({
      map: letterTexture(l),
      transparent: true,
      depthWrite: false,
    });
    const flat = mesh(
      new THREE.PlaneGeometry(0.06, 0.06),
      mat,
      bar,
      s * 0.1,
      0.034,
      0,
    );
    flat.rotation.x = -Math.PI / 2;
    const end = mesh(
      new THREE.PlaneGeometry(0.055, 0.055),
      mat,
      bar,
      s * 0.171,
      0,
      0,
    );
    end.rotation.y = (s * Math.PI) / 2;
  }
  c.add(bar);
  c.scale.setScalar(CAR_SCALE);
  parent.add(c);
  return c;
}

function magnetStation(world: THREE.Object3D): Part {
  const g = new THREE.Group();
  const [tx, , tz] = TABLE;
  const wood = std("#ffffff", { map: plankTexture([2, 1], 1), roughness: 0.7 });
  mesh(
    new RoundedBoxGeometry(2.5, 0.07, 1.3, 2, 0.02),
    wood,
    g,
    tx,
    TABLE_H - 0.035,
    tz,
  );
  const legs = std("#8a5a3a", { roughness: 0.8 });
  for (const sx of [-1, 1])
    for (const sz of [-1, 1])
      rod(
        [tx + sx * 0.95, 0, tz + sz * 0.62],
        [tx + sx * 0.95, TABLE_H - 0.07, tz + sz * 0.42],
        0.04,
        legs,
        g,
      );
  // the bench behind
  mesh(
    new RoundedBoxGeometry(2.5, 0.06, 0.32, 2, 0.02),
    wood,
    g,
    tx,
    0.42,
    tz - 0.95,
  );
  for (const sx of [-1, 1])
    rod(
      [tx + sx * 0.95, 0, tz - 0.95],
      [tx + sx * 0.95, 0.4, tz - 0.95],
      0.035,
      legs,
      g,
    );

  // paper clips, an eraser and a plastic ruler
  const steel = std("#d5dbe2", { roughness: 0.22, metalness: 0.9 });
  const clipGeo = clipGeometry();
  const r = rng(13);
  const clips = Array.from({ length: 6 }, (_, i) => {
    const m = mesh(clipGeo, steel, g);
    const home = new THREE.Vector3(
      CLIPS[0] - 0.15 + (i % 3) * 0.15 + (r() - 0.5) * 0.04,
      TABLE_H + 0.007,
      CLIPS[2] - 0.07 + Math.floor(i / 3) * 0.15 + (r() - 0.5) * 0.04,
    );
    const yaw = r() * Math.PI;
    m.position.copy(home);
    m.rotation.y = yaw;
    return { m, home, yaw, delay: r() * 0.12 };
  });
  const eraser = mesh(
    new RoundedBoxGeometry(0.16, 0.06, 0.08, 2, 0.015),
    std("#f48fb1", { roughness: 0.7 }),
    g,
    CLIPS[0] - 0.42,
    TABLE_H + 0.03,
    CLIPS[2] + 0.02,
  );
  eraser.rotation.y = 0.3;
  const ruler = mesh(
    new THREE.BoxGeometry(0.42, 0.012, 0.07),
    std("#9be08a", { roughness: 0.2, transparent: true, opacity: 0.7 }),
    g,
    CLIPS[0] - 0.36,
    TABLE_H + 0.006,
    CLIPS[2] + 0.22,
  );
  ruler.rotation.y = -0.15;

  const magnet = horseshoe();
  g.add(magnet.group);
  picks.set(magnet.body, "magnet");
  const rest = new THREE.Vector3(
    CLIPS[0] + 0.38,
    TABLE_H + 0.035,
    CLIPS[2] + 0.12,
  );
  const path = [
    rest,
    new THREE.Vector3(CLIPS[0] + 0.02, TABLE_H + 0.5, CLIPS[2] + 0.04),
    new THREE.Vector3(CLIPS[0] + 0.02, TABLE_H + 0.36, CLIPS[2] + 0.04),
    new THREE.Vector3(CLIPS[0] - 0.4, TABLE_H + 0.36, CLIPS[2] + 0.12),
    new THREE.Vector3(CLIPS[0] - 0.05, TABLE_H + 0.55, CLIPS[2]),
  ];
  const clipArrows = clips
    .slice(0, 3)
    .map(() => new Arrow(FORCE.magnet, world, 0.45));
  const tip = new THREE.Vector3();
  const rollyClips = v3(AT.clips);
  const rollyCars = v3(AT.cars);

  // two toy cars, each with a bar magnet; car A's north end faces car B
  const carA = toyCar("#f6c23a", g);
  const carB = toyCar("#3bb36a", g);
  const carArrows = [
    new Arrow(FORCE.magnet, world, 0.6),
    new Arrow(FORCE.magnet, world, 0.6),
  ];
  const HALF = 0.17 * CAR_SCALE;
  const grabA = new THREE.Vector3();
  const grabB = new THREE.Vector3();

  return {
    group: g,
    update: () => {
      /* the clips jump to the magnet; the eraser and the ruler don't */
      const tr = actClock("reach");
      const T = tr < 0 ? -1 : tr % 6.4;
      const mag = magnet.group.position;
      let held = false;
      if (T >= 0) {
        const [p0, p1, p2, p3, p4] = path;
        if (T < 0.5) mag.lerpVectors(p0, p1, range(T, 0.05, 0.5));
        else if (T < 1.3) mag.lerpVectors(p1, p2, range(T, 0.5, 1.3));
        else if (T < 2.9) mag.lerpVectors(p2, p3, range(T, 1.6, 2.7));
        else if (T < 3.6) mag.lerpVectors(p3, p4, range(T, 2.9, 3.6));
        else if (T < 5.1) mag.lerpVectors(p4, p0, range(T, 4.6, 5.1));
        else mag.copy(p0);
        held = T > 0.05 && T < 5.2;
      } else mag.copy(rest);
      // it lies on its side on the table, and stands up in Rolly's hand
      const upright =
        T >= 0 ? range(T, 0.05, 0.3) * (1 - range(T, 4.85, 5.15)) : 0;
      magnet.group.rotation.set(
        (-Math.PI / 2) * (1 - upright),
        0,
        wobble("magnet") * 0.3 +
          (T > 2.9 && T < 3.6 ? Math.sin((T - 2.9) * 9) * 0.08 : 0),
      );
      tip.copy(mag).add(tmp.a.set(0, -0.2, 0));
      clips.forEach((c, i) => {
        // each clip leaps once the magnet is near enough, and hangs on until it is brushed off
        const near = T >= 0 ? range(T, 0.95 + c.delay, 1.15 + c.delay) : 0;
        const off = T >= 0 ? range(T, 4.0 + c.delay, 4.35 + c.delay) : 1;
        if (near > 0 && off < 1) {
          const hang = tmp.b
            .copy(tip)
            .add(
              tmp.c.set(
                (i % 3) * 0.035 - 0.035,
                -0.03 - Math.floor(i / 3) * 0.05,
                0,
              ),
            );
          if (off > 0) arc(hang, c.home, 0.12, off, c.m.position);
          else c.m.position.lerpVectors(c.home, hang, near);
          c.m.rotation.set(near * 1.2, c.yaw, 0);
        } else {
          c.m.position.copy(c.home);
          c.m.rotation.set(0, c.yaw, 0);
        }
        // the pull, just before they jump
        if (i < 3)
          clipArrows[i].set(
            tmp.b.copy(c.home).add(tmp.c.set(0, 0.03, 0)),
            tmp.d.subVectors(tip, c.home),
            0.16,
            T >= 0 ? during(T, 0.6 + c.delay, 1.15 + c.delay, 0.1) : 0,
          );
      });
      if (T >= 0) {
        // one hand carries the magnet; the other brushes the clips off
        const brush = T > 3.7 && T < 4.6;
        actRolly(rollyClips, {
          face: face.set(-1, 0, 0.5),
          hands: [
            brush
              ? tmp.a
                  .copy(tip)
                  .add(
                    tmp.c.set(-0.25 + range(T, 3.8, 4.4) * 0.35, -0.02, 0.05),
                  )
              : null,
            held ? tmp.b.copy(mag).add(tmp.c.set(0, 0.09, 0.02)) : null,
          ],
        });
      }
      at("magnet", mag, [0.05, 0.22, 0]);
      at("clips", CLIPS, [0, 0.1, 0.12]);

      /* the cars: opposite poles pull together, the same poles push apart */
      const tp = actClock("poles");
      const P = tp < 0 ? 0 : tp % 7.2;
      // the gap between the two magnets' facing ends
      let gap = 0.42;
      let turned = 0;
      let grabbing = false;
      if (tp >= 0) {
        if (P < 0.6) gap = 0.42;
        else if (P < 1.5) gap = 0.42 * (1 - ((P - 0.6) / 0.9) ** 2.4);
        else if (P < 2.5) gap = 0;
        else if (P < 4.6) gap = 0.42 * range(P, 2.5, 3.2);
        else if (P < 5.6)
          gap = 0.42 + 0.62 * (1 - (1 - range(P, 4.6, 5.6)) ** 2);
        else gap = 1.04 - 0.62 * range(P, 6.0, 6.8);
        turned = range(P, 3.4, 4.3) * (1 - range(P, 6.0, 6.9));
        grabbing = (P > 2.4 && P < 4.5) || (P > 5.8 && P < 7.0);
      }
      const ax = CARS[0] - gap / 2 - HALF;
      const bx = CARS[0] + gap / 2 + HALF;
      carA.position.set(ax, TABLE_H, CARS[2]);
      carB.position.set(bx, TABLE_H, CARS[2]);
      // car B starts with its south end towards car A; turned round, its north end faces A's north
      const turn = turned * Math.PI;
      carB.rotation.y = turn;
      const pulling = tp >= 0 && P > 0.6 && P < 1.5;
      const pushing = tp >= 0 && P > 4.5 && P < 5.6;
      const size = pulling
        ? 0.12 + 0.4 * (1 - gap / 0.42)
        : pushing
          ? 0.5 * (1 - range(P, 4.6, 5.6)) + 0.08
          : 0;
      const on = pulling || pushing ? 1 : 0;
      carArrows[0].set(
        tmp.a.set(ax, TABLE_H + 0.42, CARS[2]),
        pulling ? X : NX,
        size,
        on,
      );
      carArrows[1].set(
        tmp.b.set(bx, TABLE_H + 0.42, CARS[2]),
        pulling ? NX : X,
        size,
        on,
      );
      if (tp >= 0) {
        grabA.set(ax - HALF - 0.04, TABLE_H + 0.14, CARS[2]);
        grabB.set(bx + HALF + 0.04, TABLE_H + 0.14, CARS[2]);
        actRolly(rollyCars, {
          hands: grabbing ? [grabA, grabB] : [null, null],
        });
      }
      const end = 0.14 * CAR_SCALE;
      at("north", [ax + end, TABLE_H + 0.34, CARS[2]], [0, 0, 0]);
      at(
        "south",
        [
          bx - end * Math.cos(turn),
          TABLE_H + 0.34,
          CARS[2] + end * Math.sin(turn),
        ],
        [0, 0, 0],
      );
    },
  };
}

/* ------------------------------------------------------------------ several forces: tug of war and the heavy crate */
function tugStation(world: THREE.Object3D): Part {
  const g = new THREE.Group();
  const rope = new THREE.Group();
  g.add(rope);
  const x0 = TUG[0] - 2.2;
  const x1 = TUG[0] + 2.6;
  const pts = Array.from({ length: 24 }, (_, i) => {
    const f = i / 23;
    return new THREE.Vector3(
      lerp(x0, x1, f),
      ROPE_Y - Math.sin(f * Math.PI) * 0.04,
      TUG[2],
    );
  });
  mesh(
    new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 80, 0.032, 8),
    std("#e9d3a2", { roughness: 0.85 }),
    rope,
  );
  // a ribbon on the middle of the rope
  const ribbon = mesh(
    new THREE.PlaneGeometry(0.12, 0.3).translate(0, -0.15, 0),
    std("#e2412f", { side: THREE.DoubleSide, roughness: 0.6 }),
    rope,
    TUG[0],
    ROPE_Y,
    TUG[2],
  );
  // the middle line on the ground, with a cone at each end
  mesh(
    new THREE.BoxGeometry(0.06, 0.006, 1.6),
    std("#ffffff", { roughness: 0.5 }),
    g,
    TUG[0],
    0.012,
    TUG[2],
  );
  for (const dz of [-0.85, 0.85])
    mesh(
      new THREE.ConeGeometry(0.08, 0.22, 16).translate(0, 0.11, 0),
      std("#f07a1a", { roughness: 0.5 }),
      g,
      TUG[0],
      0,
      TUG[2] + dz,
    );
  // two teams of two, either side of the rope
  const team = [
    { ball: new Friend("#3f86e8", world, 1), x: -1.55, side: 0.32 },
    { ball: new Friend("#8f62e6", world, 2), x: -1.0, side: -0.32 },
    { ball: new Friend("#3bb36a", world, 4), x: 1.0, side: 0.32 },
    { ball: new Friend("#f5c330", world, 6), x: 1.55, side: -0.32 },
  ];
  const grips = team.map(
    () => [new THREE.Vector3(), new THREE.Vector3()] as const,
  );
  const left = new Arrow(FORCE.push, world);
  const right = new Arrow(FORCE.push, world);
  const net = new Arrow(FORCE.net, world);

  // the heavy crate, and a friend who comes over to help push it
  const heavy = crate(HEAVY_S, g, 1);
  const heavyPop = new Pop();
  const helper = new Friend("#f0739b", world, 7);
  const pushes = [new Arrow(FORCE.push, world), new Arrow(FORCE.push, world)];
  const resist = new Arrow(FORCE.friction, world);
  const rz = AT.heavy[2];

  return {
    group: g,
    update: (f) => {
      const name = storyName();
      /* the tug: level while the teams are even; once Rolly joins, the rope goes right */
      const tu = actClock("unbalanced");
      const won = tu < 0 ? 0 : range(tu, 0.9, 3.4);
      const dx = won * 0.5 + Math.sin(f.t * 1.7) * 0.025 * f.still * (1 - won);
      rope.position.x = dx;
      ribbon.rotation.z = Math.sin(f.t * 2.3) * 0.08 * f.still;
      team.forEach((m, i) => {
        const x = TUG[0] + m.x + dx + Math.sin(f.t * 5 + i) * 0.012 * f.still;
        // leaning back, away from the middle
        m.ball.pose.pos.set(x + Math.sign(m.x) * 0.04, 0, TUG[2] + m.side);
        const [a, b] = grips[i];
        a.set(x - 0.12, ROPE_Y + 0.02, TUG[2] + m.side * 0.12);
        b.set(x + 0.12, ROPE_Y + 0.02, TUG[2] + m.side * 0.12);
        m.ball.pose.hands = [a, b];
        m.ball.pose.squash = -0.05;
        m.ball.draw(f, tmp.a.set(-Math.sign(m.x), 0, 0.5));
      });
      const here = name === "balanced" || name === "unbalanced";
      const extra = tu >= 0 ? range(tu, 0.4, 0.9) : 0;
      left.set(
        tmp.a.set(TUG[0] - 0.7 + dx, 1.0, TUG[2]),
        NX,
        0.85,
        here ? 1 : 0,
      );
      right.set(
        tmp.b.set(TUG[0] + 0.7 + dx, 1.0, TUG[2]),
        X,
        0.85 + 0.45 * extra,
        here ? 1 : 0,
      );
      net.set(tmp.c.set(TUG[0] + dx, 1.42, TUG[2]), X, 0.45, extra);
      at("zero", [TUG[0] + dx, 1.25, TUG[2]], [0, 0, 0]);
      at("net", tmp.c, [0.22, 0.26, 0]);
      seen.net = extra;
      if (tu >= 0) {
        // Rolly takes the end of the rope and pulls too
        const rx = AT.rope[0] + dx;
        actRolly(spot.set(rx, 0, AT.rope[2]), {
          face: face.set(1, 0, 0.4),
          hands: [
            hand[0].set(rx - 0.14, ROPE_Y + 0.02, TUG[2] - 0.04),
            hand[1].set(rx + 0.1, ROPE_Y + 0.02, TUG[2] - 0.04),
          ],
          squash: -0.05,
        });
      }

      /* the heavy crate: one push isn't enough to beat friction; two together are */
      const th = actClock("team");
      const H = name === "team" ? Math.max(th, 0) : 0;
      const join = range(H, 2.2, 2.9);
      const crateX = HEAVY[0] + range(H, 3.1, 5.0) * 0.7;
      tmp.a.set(crateX, 0, HEAVY[2]);
      heavy.position.copy(tmp.a);
      heavy.scale.setScalar(Math.max(heavyPop.track(tmp.a), 0.001));
      const backX = crateX - HEAVY_S / 2;
      const pushing = H > 0.25 && H < 5.1;
      const strain = pushing ? Math.sin(f.t * 28) * 0.012 * f.still : 0;
      if (th >= 0)
        actRolly(spot.set(backX - R - 0.12 + strain, 0, rz), {
          face: H < 5.4 ? X : null,
          hands: pushing
            ? [
                hand[0].set(backX - 0.04, 0.32, rz - 0.15),
                hand[1].set(backX - 0.04, 0.32, rz + 0.03),
              ]
            : [null, null],
          squash: pushing ? -0.06 : 0,
        });
      // the helper rolls over and pushes alongside
      const hz = HEAVY[2] - 0.27;
      arc(
        HELPER,
        tmp.b.set(backX - R - 0.12, 0, hz),
        0.25,
        join,
        helper.pose.pos,
      );
      const helping = join >= 1 && H < 5.1;
      if (helping) helper.pose.pos.x += strain;
      helper.pose.hands = helping
        ? [
            tmp.c.set(backX - 0.04, 0.32, hz - 0.03),
            tmp.d.set(backX - 0.04, 0.32, hz + 0.15),
          ]
        : [null, null];
      helper.draw(f, join > 0 && H < 5.1 ? X : tmp.e.set(0.3, 0, 1));
      const show = name === "team" && pushing ? 1 : 0;
      pushes[0].set(tmp.a.set(backX - 0.62, 0.62, rz), X, 0.5, show);
      pushes[1].set(
        tmp.b.set(backX - 0.62, 0.62, hz),
        X,
        0.5,
        show * range(H, 2.9, 3.1),
      );
      // friction pushes back along the bottom, on the side facing the reader
      resist.set(
        tmp.c.set(crateX + 0.25, 0.07, HEAVY[2] + HEAVY_S / 2 + 0.08),
        NX,
        0.5,
        show,
      );
      if (name === "team") {
        at("push", tmp.a, [0.25, 0.22, 0]);
        seen.push = show;
      }
    },
  };
}

/* ------------------------------------------------------------------ the whole playground */
export type Yard = { root: THREE.Group; update: (f: Frame) => void };

/** Where a label points this frame. */
export const labelPoint = (id: LabelId) => anchor[id];

export function buildYard(): Yard {
  const root = new THREE.Group();
  // Rolly goes last, after every act has had its say this frame
  const parts = [
    field(),
    cartStation(root),
    towerStation(root),
    scaleStation(root),
    laneStation(root),
    magnetStation(root),
    tugStation(root),
    rollyPart(root),
  ];
  for (const p of parts) root.add(p.group);
  // everything solid casts a shadow; see-through things and the sky don't
  root.traverse((o) => {
    if (!(o instanceof THREE.Mesh)) return;
    const m = (
      Array.isArray(o.material) ? o.material[0] : o.material
    ) as THREE.Material;
    const basic = m instanceof THREE.MeshBasicMaterial;
    o.castShadow = !m.transparent && !basic && m.depthTest;
    o.receiveShadow = !basic;
  });
  return {
    root,
    update: (f) => {
      for (const p of parts) p.update?.(f);
    },
  };
}
