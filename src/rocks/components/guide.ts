// Pip the pebble: a smooth, round river pebble with a smiling face. Pip hops from station to station in little
// arcs, squashing as it lands and stretching as it jumps, and always turns to face the reader. A tap makes Pip do
// a spinning jump.
import * as THREE from "three";
import { pebbleTexture } from "./textures";
import { at, mesh, type Frame, type Part } from "./parts";
import { live, since } from "./world";

export const pip = {
  pos: new THREE.Vector3().fromArray(live.key.guide),
};

/** Pip's size: half its width, in metres. */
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
  // a pebble: a ball squashed a little flat, slightly egg-shaped
  const geo = new THREE.SphereGeometry(R, 40, 28);
  const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const y = p.getY(i);
    p.setY(i, y * 0.78);
    p.setX(i, p.getX(i) * (1 + 0.06 * (y / R)));
  }
  geo.computeVertexNormals();
  const stone = mesh(
    geo,
    new THREE.MeshStandardMaterial({
      map: pebbleTexture(),
      roughness: 0.45,
      metalness: 0,
    }),
    body,
    0,
    R * 0.78,
    0,
  );
  stone.userData.noShadow = false;
  stone.castShadow = true;

  // the hop: where it started, where it's going, and how far through it is
  const from = tmp.from.copy(pip.pos);
  const to = new THREE.Vector3().copy(pip.pos);
  let hop = 1;
  let hopLen = 0.5;
  let yaw = 0;
  root.position.copy(pip.pos);

  return {
    group: root,
    update: ({ t, dt, still }: Frame) => {
      const key = live.key;
      const goal = tmp.goal.fromArray(key.guide);
      // a happy Pip bounces on the spot
      const happy = key.happy * (still || 0);

      // start a new hop when the goal moves away; long trips are one long, high hop
      if (!live.started || still === 0) {
        pip.pos.copy(goal);
        from.copy(goal);
        to.copy(goal);
        hop = 1;
      } else if (
        to.distanceTo(goal) > 0.05 &&
        (hop >= 1 || to.distanceTo(goal) > 1.5)
      ) {
        from.copy(pip.pos);
        to.copy(goal);
        hop = 0;
        hopLen = Math.min(1.1, 0.35 + from.distanceTo(to) * 0.03);
      }
      let arc = 0;
      if (hop < 1) {
        hop = Math.min(1, hop + dt / hopLen);
        const e = hop * hop * (3 - 2 * hop);
        pip.pos.lerpVectors(from, to, e);
        arc =
          Math.sin(hop * Math.PI) *
          Math.min(3, 0.25 + from.distanceTo(to) * 0.18);
      } else pip.pos.copy(to);

      const bounce = happy > 0 ? Math.abs(Math.sin(t * 4.2)) * 0.22 * happy : 0;
      // a tap: a spinning jump
      const tap = since("pip");
      const jump = tap < 0.9 ? Math.sin((tap / 0.9) * Math.PI) * 0.5 : 0;
      const s = key.guideSize;
      root.position.copy(pip.pos);
      root.position.y += (arc + bounce + jump) * Math.max(s, 0.5);
      root.scale.setScalar(s);

      // squash on landing, stretch in the air
      const air = hop < 1 ? Math.sin(hop * Math.PI) : bounce / 0.22 || jump * 2;
      const land = hop < 1 && hop > 0.85 ? (hop - 0.85) / 0.15 : 0;
      const sy = 1 + 0.12 * air - 0.18 * Math.sin(land * Math.PI);
      body.scale.set(1 / Math.sqrt(sy), sy, 1 / Math.sqrt(sy));

      // turn to the reader, and spin round on a tapped jump
      const look = tmp.look.copy(live.eye).sub(root.position);
      const want = Math.atan2(look.x, look.z);
      yaw += (want - yaw) * (1 - Math.exp(-5 * dt));
      body.rotation.y = yaw + (tap < 0.9 ? (tap / 0.9) * Math.PI * 2 : 0);
      body.rotation.z = hop < 1 ? (to.x - from.x > 0 ? -1 : 1) * 0.15 * air : 0;
      at("pip", root.position, [0, (R * 1.6 + 0.12) * s, 0]);
    },
  };
}
