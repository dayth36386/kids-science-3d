// Tao the turtle: a small green turtle with a round shell, who scoots from station to station in little hops and
// always turns to face the reader. A tap makes Tao tuck in head and legs, safe inside the shell, then peek out
// again: drop, cover and hold on, the way a turtle does it. Tao tucks in by itself when the ground shakes, too.
import * as THREE from "three";
import { shellTexture } from "./textures";
import { at, ball, mesh, std, type Frame, type Part } from "./parts";
import { live, since, weather } from "./world";

export const tao = {
  pos: new THREE.Vector3().fromArray(live.key.guide),
  /** where Tao should go instead of the key's spot (the safety drill sets it), or null */
  goal: null as THREE.Vector3 | null,
};

/** Tao's size: the shell's radius, in metres. */
const R = 0.26;

const tmp = {
  goal: new THREE.Vector3(),
  look: new THREE.Vector3(),
  from: new THREE.Vector3(),
};

export function guidePart(): Part {
  const root = new THREE.Group();
  const body = new THREE.Group();
  root.add(body);
  const skin = std("#9fcf6c", { roughness: 0.55 });
  const lift = R * 0.32;

  // the shell: a dome with its plates, on a pale belly
  const shell = mesh(
    new THREE.SphereGeometry(R, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2),
    new THREE.MeshStandardMaterial({
      map: shellTexture(),
      roughness: 0.4,
    }),
    body,
    0,
    lift,
    0,
  );
  shell.scale.set(1, 0.78, 1.08);
  mesh(
    new THREE.CylinderGeometry(R * 0.98, R * 0.9, R * 0.16, 40),
    std("#e8d39a", { roughness: 0.6 }),
    body,
    0,
    lift,
    0,
  ).scale.set(1, 1, 1.08);

  // head, legs and tail, each on a pivot so they can tuck in under the shell
  const head = new THREE.Group();
  head.position.set(0, lift + R * 0.1, R * 1.0);
  body.add(head);
  const skull = mesh(ball(R * 0.36, 24, 16), skin, head, 0, R * 0.05, R * 0.18);
  skull.scale.set(1, 0.9, 1.1);
  const eyeWhite = std("#ffffff", { roughness: 0.3 });
  const eyeDark = std("#1e2420", { roughness: 0.2 });
  for (const s of [-1, 1]) {
    mesh(
      ball(R * 0.12, 16, 12),
      eyeWhite,
      head,
      s * R * 0.17,
      R * 0.16,
      R * 0.4,
    );
    mesh(
      ball(R * 0.065, 12, 8),
      eyeDark,
      head,
      s * R * 0.17,
      R * 0.17,
      R * 0.5,
    );
  }
  const smile = mesh(
    new THREE.TorusGeometry(R * 0.09, R * 0.018, 6, 16, Math.PI),
    eyeDark,
    head,
    0,
    -R * 0.02,
    R * 0.5,
  );
  smile.rotation.z = Math.PI;
  const legs = [
    [-1, 1],
    [1, 1],
    [-1, -1],
    [1, -1],
  ].map(([sx, sz]) => {
    const g = new THREE.Group();
    g.position.set(sx * R * 0.68, lift * 0.9, sz * R * 0.62);
    body.add(g);
    const leg = mesh(ball(R * 0.2, 14, 10), skin, g, 0, -lift * 0.35, 0);
    leg.scale.set(1.1, 0.7, 1.3);
    return g;
  });
  const tail = mesh(
    new THREE.ConeGeometry(R * 0.08, R * 0.3, 8),
    skin,
    body,
    0,
    lift,
    -R * 1.12,
  );
  tail.rotation.x = -Math.PI / 2;
  for (const m of [shell, skull]) m.castShadow = true;

  // the hop: where it started, where it's going, and how far through it is
  const from = tmp.from.copy(tao.pos);
  const to = new THREE.Vector3().copy(tao.pos);
  let hop = 1;
  let hopLen = 0.5;
  let yaw = 0;
  let tuck = 0;
  root.position.copy(tao.pos);

  return {
    group: root,
    update: ({ t, dt, still }: Frame) => {
      const key = live.key;
      const goal = tao.goal ?? tmp.goal.fromArray(key.guide);
      const happy = key.happy * (still || 0);

      // start a new hop when the goal moves away; long trips are one long, high hop
      if (!live.started || still === 0) {
        tao.pos.copy(goal);
        from.copy(goal);
        to.copy(goal);
        hop = 1;
      } else if (
        to.distanceTo(goal) > 0.05 &&
        (hop >= 1 || to.distanceTo(goal) > 1.5)
      ) {
        from.copy(tao.pos);
        to.copy(goal);
        hop = 0;
        hopLen = Math.min(1.1, 0.35 + from.distanceTo(to) * 0.03);
      }
      let arc = 0;
      if (hop < 1) {
        hop = Math.min(1, hop + dt / hopLen);
        const e = hop * hop * (3 - 2 * hop);
        tao.pos.lerpVectors(from, to, e);
        arc =
          Math.sin(hop * Math.PI) *
          Math.min(2.6, 0.18 + from.distanceTo(to) * 0.16);
      } else tao.pos.copy(to);

      const bounce = happy > 0 ? Math.abs(Math.sin(t * 4.2)) * 0.18 * happy : 0;
      const s = key.guideSize;
      root.position.copy(tao.pos);
      root.position.y += (arc + bounce) * Math.max(s, 0.5);
      root.scale.setScalar(s);

      // tuck in: after a tap for a moment, and whenever the ground shakes
      const tap = since("tao");
      const want = tap < 1.4 || weather.shake > 0.15 ? 1 : 0;
      tuck += (want - tuck) * (1 - Math.exp(-(want ? 14 : 5) * dt));
      const out = 1 - tuck;
      head.scale.setScalar(Math.max(0.001, out));
      head.position.z = R * (0.55 + 0.45 * out);
      for (const l of legs)
        l.scale.setScalar(Math.max(0.001, 0.35 + 0.65 * out));
      // paddling legs while scooting along
      const paddle = hop < 1 ? Math.sin(t * 22) * 0.5 : 0;
      legs.forEach((l, i) => (l.rotation.x = (i % 3 === 0 ? 1 : -1) * paddle));
      // a little head bob while waiting, and a shiver when the ground shakes
      head.rotation.x = still ? Math.sin(t * 1.6) * 0.08 : 0;
      body.position.x =
        weather.shake > 0.05 ? Math.sin(t * 47) * 0.02 * weather.shake : 0;

      // squash on landing, stretch in the air
      const air = hop < 1 ? Math.sin(hop * Math.PI) : bounce / 0.18 || 0;
      const land = hop < 1 && hop > 0.85 ? (hop - 0.85) / 0.15 : 0;
      const sy = 1 + 0.1 * air - 0.15 * Math.sin(land * Math.PI);
      body.scale.set(1 / Math.sqrt(sy), sy, 1 / Math.sqrt(sy));

      // turn to the reader, or towards where Tao is going while on the way
      const look = tmp.look.copy(live.eye).sub(root.position);
      let wantYaw = Math.atan2(look.x, look.z);
      if (hop < 0.8 && from.distanceTo(to) > 0.3)
        wantYaw = Math.atan2(to.x - from.x, to.z - from.z);
      let d = wantYaw - yaw;
      d = Math.atan2(Math.sin(d), Math.cos(d));
      yaw += d * (1 - Math.exp(-6 * dt));
      body.rotation.y = yaw;
      at("tao", root.position, [0, (R * 1.4 + 0.12) * s, 0]);
    },
  };
}
