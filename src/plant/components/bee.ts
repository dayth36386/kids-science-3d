// Bumble the bumblebee: round, fuzzy and striped, with big friendly eyes. Bumble follows the story from station to
// station, hovering beside each one, and at the tomatoes flies from flower to flower carrying pollen.
import * as THREE from "three";
import { at, ball, mesh, std, type Frame, type Part } from "./parts";
import { stripeTexture } from "./textures";
import { live, picks, since } from "./world";

export const bee = {
  pos: new THREE.Vector3().fromArray(live.key.bee),
  vel: new THREE.Vector3(),
  /** where Bumble looks while hovering; null turns her to the reader */
  face: null as THREE.Vector3 | null,
  /** a spot a station sends Bumble to this frame instead of her key's, such as the flower she is visiting */
  goal: null as THREE.Vector3 | null,
  /** how much pollen is packed in the baskets on her back legs (0..1) */
  pollen: 0,
};

const tmp = {
  goal: new THREE.Vector3(),
  acc: new THREE.Vector3(),
  look: new THREE.Vector3(),
};

/** Turns `from` towards `to` (radians) the short way round, at `rate` per second. */
function turn(from: number, to: number, rate: number, dt: number) {
  let d = to - from;
  d = Math.atan2(Math.sin(d), Math.cos(d));
  return from + d * (1 - Math.exp(-rate * dt));
}

export function beePart(): Part {
  const group = new THREE.Group();
  // the body turns to face where Bumble is going; it is built facing +z
  const body = new THREE.Group();
  group.add(body);

  const black = std("#2a2117", { roughness: 0.55 });
  const white = std("#ffffff", { roughness: 0.3 });
  const ink = std("#15120d", { roughness: 0.3 });
  const cheek = std("#ff9bb0", { roughness: 0.6 });
  const fuzz = new THREE.MeshPhysicalMaterial({
    map: stripeTexture(),
    roughness: 0.85,
    sheen: 1,
    sheenRoughness: 0.45,
    sheenColor: new THREE.Color("#fff1c2"),
  });

  // one round fuzzy body, banded yellow and black from head to tail
  const coatGeo = ball(0.075, 28, 20);
  coatGeo.rotateX(Math.PI / 2);
  const coat = mesh(coatGeo, fuzz, body, 0, 0, -0.01);
  coat.scale.set(1, 0.92, 1.22);
  const stinger = mesh(
    new THREE.ConeGeometry(0.009, 0.026, 8),
    black,
    body,
    0,
    -0.004,
    -0.106,
  );
  stinger.rotation.x = -Math.PI / 2;
  const head = mesh(ball(0.05), black, body, 0, 0.012, 0.088);
  head.scale.set(1.05, 0.95, 0.9);

  // big friendly eyes, rosy cheeks and a smile
  for (const s of [-1, 1]) {
    const eye = mesh(ball(0.022), white, body, s * 0.024, 0.03, 0.122);
    eye.scale.set(0.9, 1.1, 0.7);
    mesh(ball(0.013), ink, body, s * 0.026, 0.03, 0.136);
    mesh(ball(0.0045, 8, 6), white, body, s * 0.022, 0.037, 0.147);
    mesh(ball(0.01, 10, 8), cheek, body, s * 0.038, 0.005, 0.122).scale.z = 0.4;
  }
  const smile = mesh(
    new THREE.TorusGeometry(0.012, 0.003, 6, 16, Math.PI),
    white,
    body,
    0,
    0.004,
    0.134,
  );
  smile.rotation.z = Math.PI;

  // antennae, bent like elbows
  const feelers: THREE.Group[] = [];
  for (const s of [-1, 1]) {
    const f = new THREE.Group();
    f.position.set(s * 0.018, 0.05, 0.11);
    body.add(f);
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(s * 0.008, 0.035, 0.004),
      new THREE.Vector3(s * 0.03, 0.05, 0.03),
    ]);
    mesh(new THREE.TubeGeometry(curve, 10, 0.0035, 5), black, f);
    mesh(ball(0.007, 10, 8), black, f, s * 0.03, 0.05, 0.03);
    feelers.push(f);
  }

  // six short legs, and on the back pair the baskets where she packs pollen
  const baskets: THREE.Mesh[] = [];
  const pollenMat = std("#ffb21f", { roughness: 0.9 });
  for (const s of [-1, 1])
    for (const [z, back] of [
      [0.05, false],
      [0.005, false],
      [-0.04, true],
    ] as const) {
      const leg = new THREE.Group();
      leg.position.set(s * 0.04, -0.05, z);
      leg.rotation.z = s * 0.5;
      body.add(leg);
      mesh(
        new THREE.CylinderGeometry(0.004, 0.003, 0.05, 6),
        black,
        leg,
        0,
        -0.022,
        0,
      );
      if (back) {
        const b = mesh(ball(0.014, 12, 8), pollenMat, leg, 0, -0.03, 0);
        baskets.push(b);
      }
    }

  // see-through wings that blur when she flies
  const wingMat = new THREE.MeshStandardMaterial({
    color: "#eef6ff",
    transparent: true,
    opacity: 0.45,
    roughness: 0.15,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const wingGeo = new THREE.CircleGeometry(0.07, 24);
  wingGeo.scale(0.5, 1, 1);
  wingGeo.translate(0, 0.07, 0);
  const wings: THREE.Group[] = [];
  for (const s of [-1, 1]) {
    const hinge = new THREE.Group();
    hinge.position.set(s * 0.025, 0.06, 0.02);
    body.add(hinge);
    const w = mesh(wingGeo, wingMat, hinge);
    w.rotation.set(-1.15, 0, s * -0.55);
    wings.push(hinge);
  }

  for (const m of [coat, head]) picks.set(m, "bumble");
  group.traverse((o) => (o.userData.noShadow = true));

  let yaw = 0;
  let pitch = 0;
  let roll = 0;
  group.position.copy(bee.pos);

  return {
    group,
    update: ({ t, dt, still }: Frame) => {
      const key = live.key;
      const goal = tmp.goal.copy(bee.goal ?? tmp.goal.fromArray(key.bee));
      // a happy Bumble loops the loop
      if (key.happy > 0.01 && !bee.goal) {
        const a = t * 2.6 * (still || 0.3);
        goal.x += Math.cos(a) * 0.22 * key.happy;
        goal.y += Math.sin(a) * 0.16 * key.happy;
      }

      // fly towards the goal like a spring that settles without overshooting, but no faster than a bee can
      const w = 4.2;
      const acc = tmp.acc
        .subVectors(goal, bee.pos)
        .multiplyScalar(w * w)
        .addScaledVector(bee.vel, -2 * w);
      bee.vel.addScaledVector(acc, dt);
      const speed = bee.vel.length();
      if (speed > 3.5) bee.vel.multiplyScalar(3.5 / speed);
      // the first frame, and less motion, go straight there
      if (!live.started || still === 0) {
        bee.pos.copy(goal);
        bee.vel.set(0, 0, 0);
      } else bee.pos.addScaledVector(bee.vel, dt);

      // a gentle bob while hovering, and a lift over long trips
      const bob = Math.sin(t * 2.4) * 0.025 * still;
      group.position.copy(bee.pos);
      group.position.y += bob + Math.min(speed * 0.06, 0.25);
      group.scale.setScalar(key.beeSize);
      at("bumble", group.position, [0, 0.17 * key.beeSize, 0]);

      // face the way she flies; while hovering, face the reader or what she is visiting
      const moving = speed > 0.35;
      const look = tmp.look;
      if (moving) look.copy(bee.vel);
      else look.copy(bee.face ?? live.eye).sub(group.position);
      const want = Math.atan2(look.x, look.z);
      const wantPitch = moving
        ? -Math.atan2(bee.vel.y, Math.hypot(bee.vel.x, bee.vel.z)) * 0.5
        : -Math.atan2(look.y, Math.hypot(look.x, look.z)) * 0.6;
      yaw = turn(yaw, want, moving ? 6 : 3, dt);
      pitch += (wantPitch - pitch) * (1 - Math.exp(-4 * dt));
      // bank into turns
      const off = Math.atan2(Math.sin(want - yaw), Math.cos(want - yaw));
      const bank = moving ? Math.max(-0.5, Math.min(0.5, off * 0.8)) : 0;
      roll += (bank - roll) * (1 - Math.exp(-5 * dt));

      // a tap sends Bumble into a spin
      const tap = since("bumble");
      const spin = tap < 0.7 ? (tap / 0.7) * Math.PI * 2 : 0;
      body.rotation.set(pitch, yaw + spin, roll, "YXZ");

      // wings buzz fast; antennae sway
      const flap = Math.sin(t * (still ? 70 : 6)) * 0.5;
      wings[0].rotation.y = flap;
      wings[1].rotation.y = -flap;
      for (const [i, f] of feelers.entries())
        f.rotation.x = Math.sin(t * 3 + i) * 0.12 * still;

      // the pollen in her baskets
      for (const b of baskets) {
        b.visible = bee.pollen > 0.02;
        b.scale.setScalar(0.3 + bee.pollen * 0.9);
      }
    },
  };
}
