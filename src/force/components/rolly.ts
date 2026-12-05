// Rolly, the ball who shows every force in the lesson, and Rolly's friends. Between stations Rolly bounces from spot to
// spot and round anything tall; at a station, the station's own act moves Rolly and the hands.
import * as THREE from "three";
import { KEYS, type KeyName } from "@/force/lib/keys";
import {
  BALL_R as R,
  CART_PUSHED,
  CART_REST,
  CART_ROW,
  CHUTE_END,
  CHUTE_TOP,
  HEAVY,
  HEAVY_S,
  LANE_LEN,
  LANE_X0,
  SCALE,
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
import { arc, at, Ball, type BallPose, type Frame, type Part } from "./parts";
import {
  lerp,
  live,
  picks,
  rolly,
  since,
  smooth,
  storyName,
  wobble,
} from "./world";

/** Where friends wait between their turns. Rolly's hops go round them. */
export const SCALE_FRIEND = new THREE.Vector3(
  SCALE[0] + 0.3,
  0,
  SCALE[2] + 1.75,
);
export const HELPER = new THREE.Vector3(HEAVY[0] - 1.3, 0, HEAVY[2] - 0.75);

/* ------------------------------------------------------------------ the ground Rolly hops over */
type Box = [x0: number, x1: number, z0: number, z1: number, h: number];
const box = (c: THREE.Vector3, r: number, h: number): Box => [
  c.x - r,
  c.x + r,
  c.z - r,
  c.z + r,
  h,
];

/** Things Rolly has to hop over, and how tall they are. */
const OBSTACLES: Box[] = [
  // the tower's platform: Rolly can land on it, under the roof
  [
    TOWER[0] - TOWER_W / 2 - 0.05,
    TOWER[0] + TOWER_W / 2 + 0.05,
    TOWER[2] - TOWER_W / 2 - 0.4,
    TOWER[2] + TOWER_W / 2 + 0.05,
    TOWER_H + 0.1,
  ],
  // the slide: high near the tower, low at the bottom
  [CHUTE_TOP[0], -7.5, CHUTE_TOP[2] - 0.32, CHUTE_TOP[2] + 0.32, TOWER_H],
  [-7.5, CHUTE_END[0], CHUTE_TOP[2] - 0.32, CHUTE_TOP[2] + 0.32, 0.9],
  [SCALE[0] - 0.7, SCALE[0] + 0.7, SCALE[2] - 0.4, SCALE[2] + 0.4, 1.1],
  box(SCALE_FRIEND, 0.3, 0.55),
  [
    CART_REST[0] - 0.45,
    CART_PUSHED[0] + 0.45,
    CART_ROW - 0.3,
    CART_ROW + 0.3,
    0.4,
  ],
  [WALL_X - 0.2, WALL_X + 0.2, TURN_ROW - 0.9, TURN_ROW + 0.9, 0.56],
  [LANE_X0 - 0.4, LANE_X0 + LANE_LEN + 0.6, -1.45, 1.45, 0.6],
  [LANE_X0 - 0.3, LANE_X0 + 3.5, WHEEL_ROW - 0.6, WHEEL_ROW + 0.65, 0.45],
  [
    TABLE[0] - 1.3,
    TABLE[0] + 1.3,
    TABLE[2] - 1.2,
    TABLE[2] + 0.7,
    TABLE_H + 0.1,
  ],
  [TUG[0] - 2.3, TUG[0] + 2.8, TUG[2] - 0.6, TUG[2] + 0.6, 0.6],
  [
    HEAVY[0] - 0.5,
    HEAVY[0] + 1.3,
    HEAVY[2] - 0.45,
    HEAVY[2] + 0.45,
    HEAVY_S + 0.05,
  ],
  box(HELPER, 0.3, 0.55),
];

/** Things Rolly can stand on top of. */
const SURFACES: Box[] = [
  [
    TOWER[0] - TOWER_W / 2,
    TOWER[0] + TOWER_W / 2,
    TOWER[2] - TOWER_W / 2,
    TOWER[2] + TOWER_W / 2,
    TOWER_H,
  ],
  [TABLE[0] - 1.25, TABLE[0] + 1.25, TABLE[2] - 0.65, TABLE[2] + 0.65, TABLE_H],
];

const inBox = (b: Box, x: number, z: number) =>
  x > b[0] && x < b[1] && z > b[2] && z < b[3];

/** How high the ground is here: the top of the tower or the table, or the field. */
export function groundAt(x: number, z: number) {
  let h = 0;
  for (const b of SURFACES) if (inBox(b, x, z)) h = Math.max(h, b[4]);
  return h;
}

/** How high a hop from a to b has to go to clear everything on the way, and at least `peak`. */
function clearance(a: THREE.Vector3, b: THREE.Vector3, peak: number) {
  let need = peak;
  for (let i = 1; i < 12; i++) {
    const u = i / 12;
    const x = lerp(a.x, b.x, u);
    const z = lerp(a.z, b.z, u);
    let h = 0;
    for (const o of OBSTACLES) if (inBox(o, x, z)) h = Math.max(h, o[4]);
    if (h <= 0) continue;
    const y = lerp(a.y, b.y, u);
    need = Math.max(need, (h + 0.08 - y) / (4 * u * (1 - u)));
  }
  return need;
}

/* ------------------------------------------------------------------ getting about */
/** The strip in front of everything, where Rolly travels between stations that are far apart. */
const STRIP = 3.0;
const next = new THREE.Vector3();

function hopTo(to: THREE.Vector3) {
  const P = rolly;
  P.to.copy(to);
  const d = Math.hypot(P.to.x - P.from.x, P.to.z - P.from.z);
  const base = 0.22 + d * 0.1 + Math.max(0, P.to.y - P.from.y) * 0.15;
  P.peak = clearance(P.from, P.to, base);
  P.dur = 0.28 + d * 0.07 + P.peak * 0.16;
  P.t = 0;
}

function startHop(goal: THREE.Vector3) {
  const P = rolly;
  P.from.copy(P.pos);
  const dx = goal.x - P.pos.x;
  const d = Math.hypot(dx, goal.z - P.pos.z);
  // near enough, with nothing tall in the way: straight there
  if (d <= 3.8 && clearance(P.from, goal, 0) < 1.3) return hopTo(goal);
  if (Math.abs(dx) > 1.2 && Math.abs(P.pos.z - STRIP) > 0.2)
    // out to the strip in front
    next.set(P.pos.x + Math.sign(dx) * Math.min(0.5, Math.abs(dx)), 0, STRIP);
  else if (Math.abs(dx) > 1.2) {
    // along it in long bounces
    const len = Math.min(Math.max(Math.abs(dx) * 0.45, 0.8), 2.1);
    next.set(
      P.pos.x + Math.sign(dx) * Math.min(len, Math.abs(dx) - 0.8),
      0,
      STRIP,
    );
  } else {
    // and in from the strip, as far as one bounce goes
    const k = Math.min(1, 3.4 / d);
    next.lerpVectors(P.pos, goal, k);
    if (k < 1) next.y = groundAt(next.x, next.z);
  }
  hopTo(next);
}

/** Steps where the station's act moves Rolly once Rolly is there. */
const ACTS = new Set<KeyName>([
  "push",
  "pull",
  "turn",
  "shape",
  "fall",
  "slide",
  "weigh",
  "heavier",
  "race",
  "wheels",
  "reach",
  "poles",
  "unbalanced",
  "team",
  "play",
]);

const goal = new THREE.Vector3();
const lastGoal = new THREE.Vector3(1e9, 0, 0);
/** Where the camera is: Rolly turns to the reader when there is nothing else to look at. */
const camera = new THREE.Vector3();

/**
 * Bounces Rolly towards the spot for the step the reader is on, one bounce at a time. Runs before the stations each
 * frame: once Rolly is there, the station's act takes over.
 */
export function moveRolly(dt: number, cam: THREE.Vector3, instant: boolean) {
  const P = rolly;
  const name = storyName();
  camera.copy(cam);
  goal.fromArray(KEYS[name].rolly);
  if (goal.distanceTo(lastGoal) > 0.05) {
    P.arrived = -1;
    lastGoal.copy(goal);
  }
  P.scale = live.key.shown;
  P.hands[0] = P.hands[1] = null;
  P.face = null;
  P.squash = 0;
  P.squashX = 0;
  P.acting = ACTS.has(name) && P.arrived >= 0;
  if (P.acting) return;
  if (instant) {
    P.pos.copy(goal);
    P.t = 1;
  }
  if (P.t >= 1 && P.pos.distanceTo(goal) > 0.02) startHop(goal);
  if (P.t < 1) {
    P.t = Math.min(1, P.t + dt / P.dur);
    arc(P.from, P.to, P.peak, P.t, P.pos);
    if (P.t >= 1) {
      P.pos.copy(P.to);
      P.land = 0;
    }
  }
  P.land += dt;
  if (P.t >= 1 && P.pos.distanceTo(goal) <= 0.02 && P.arrived < 0)
    P.arrived = live.now;
  // look the way the hop goes, or at the reader
  const tx = P.t < 1 ? P.to.x - P.from.x : camera.x - P.pos.x;
  const tz = P.t < 1 ? P.to.z - P.from.z : camera.z - P.pos.z;
  if (Math.abs(tx) + Math.abs(tz) > 1e-4) turnTo(Math.atan2(tx, tz), dt, 9);
}

function turnTo(yaw: number, dt: number, rate: number) {
  let d = yaw - rolly.yaw;
  d = Math.atan2(Math.sin(d), Math.cos(d));
  rolly.yaw += d * (1 - Math.exp(-dt * rate));
}

const handAt = [new THREE.Vector3(), new THREE.Vector3()];
const faceTo = new THREE.Vector3();

/** An act puts Rolly here this frame, with the hands and the face where it wants them. */
export function actRolly(
  p: THREE.Vector3,
  o: {
    face?: THREE.Vector3 | null;
    hands?: readonly [THREE.Vector3 | null, THREE.Vector3 | null];
    squash?: number;
    squashX?: number;
  } = {},
) {
  const P = rolly;
  P.acting = true;
  P.pos.copy(p);
  P.face = o.face ? faceTo.copy(o.face) : null;
  const [a, b] = o.hands ?? [null, null];
  P.hands[0] = a ? handAt[0].copy(a) : null;
  P.hands[1] = b ? handAt[1].copy(b) : null;
  P.squash = o.squash ?? 0;
  P.squashX = o.squashX ?? 0;
}

/* ------------------------------------------------------------------ the balls */
/** Turns a ball's skin as if it rolled from `last` to `now`, and remembers `now`. */
function rollSkin(
  spin: THREE.Quaternion,
  last: THREE.Vector3,
  now: THREE.Vector3,
  dq: THREE.Quaternion,
  axis: THREE.Vector3,
) {
  const dx = now.x - last.x;
  const dz = now.z - last.z;
  const d = Math.hypot(dx, dz);
  if (d > 1e-5 && d < 0.6) {
    // on the ground it rolls; in the air it only tumbles a little
    const k = now.y - groundAt(now.x, now.z) < 0.02 ? 1 : 0.4;
    axis.set(dz, 0, -dx).normalize();
    dq.setFromAxisAngle(axis, (d / R) * k);
    spin.premultiply(dq);
  }
  last.copy(now);
}

/** A friend: a ball whose skin rolls as it moves. Set `pose` each frame, then draw. */
export class Friend {
  readonly ball: Ball;
  readonly pose: BallPose = {
    pos: new THREE.Vector3(),
    yaw: 0,
    spin: new THREE.Quaternion(),
    squash: 0,
    squashX: 0,
    scale: 1,
    hands: [null, null],
  };
  private last = new THREE.Vector3();
  private dq = new THREE.Quaternion();
  private axis = new THREE.Vector3();
  private placed = false;
  constructor(color: string, world: THREE.Object3D, seed: number) {
    this.ball = new Ball(color, "#ffffff", world, seed);
  }
  /** Rolls the skin by how far the ball went since last frame, turns the face towards `face`, and shows it. */
  draw({ t, dt, still }: Frame, face?: THREE.Vector3) {
    if (!this.placed) this.last.copy(this.pose.pos);
    this.placed = true;
    rollSkin(this.pose.spin, this.last, this.pose.pos, this.dq, this.axis);
    if (face) this.pose.yaw = Math.atan2(face.x, face.z);
    this.ball.pose(this.pose, t, dt, still);
  }
}

/** Rolly's own ball: orange with a white band. It moves wherever moveRolly and the acts put Rolly. */
export function rollyPart(world: THREE.Object3D): Part {
  const ball = new Ball("#f07a1a", "#ffffff", world, 0);
  picks.set(ball.skin, "rolly");
  const pose: BallPose = {
    pos: new THREE.Vector3(),
    yaw: 0,
    spin: rolly.spin,
    squash: 0,
    squashX: 0,
    scale: 1,
    hands: [null, null],
  };
  const last = new THREE.Vector3().copy(rolly.pos);
  const dq = new THREE.Quaternion();
  const axis = new THREE.Vector3();
  return {
    group: new THREE.Group(),
    update: (f) => {
      const P = rolly;
      // a hop and a spin when tapped, and bouncing for joy at the end
      const age = since("rolly");
      const tap = age < 0.6 ? Math.sin((age / 0.6) * Math.PI) * 0.35 : 0;
      const bounce = Math.abs(Math.sin(f.t * 3.4));
      const joy = live.key.happy * bounce * 0.16 * f.still;
      pose.pos.copy(P.pos);
      pose.pos.y += tap + joy;
      rollSkin(P.spin, last, P.pos, dq, axis);
      if (P.acting)
        turnTo(
          P.face
            ? Math.atan2(P.face.x, P.face.z)
            : Math.atan2(camera.x - P.pos.x, camera.z - P.pos.z),
          f.dt,
          8,
        );
      pose.yaw = P.yaw + (age < 0.6 ? smooth(age / 0.6) * Math.PI * 2 : 0);
      const landing =
        !P.acting && P.land < 0.22
          ? Math.sin((P.land / 0.22) * Math.PI) * 0.2
          : 0;
      const stretch =
        !P.acting && P.t < 1 ? -Math.sin(P.t * Math.PI) * 0.12 : 0;
      const joyLand =
        live.key.happy * Math.max(0, 0.15 - bounce * 0.6) * f.still;
      pose.squash =
        P.squash + landing + stretch + joyLand + wobble("rolly") * 0.1;
      pose.squashX = P.squashX;
      pose.scale = P.scale;
      pose.hands = P.hands;
      ball.pose(pose, f.t, f.dt, f.still);
      at("rolly", P.pos, [0, 2 * R * P.scale + 0.12, 0]);
    },
  };
}
