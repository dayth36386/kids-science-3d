// Zip the dragonfly: a long turquoise tail, four clear wings and big round eyes. Zip darts from station to station,
// hovering beside each one where it can see everything without getting in the way.
import * as THREE from "three";
import { at, ball, mesh, std, type Frame, type Part } from "./parts";
import { wingTexture } from "./textures";
import { live, since } from "./world";

export const zip = {
  pos: new THREE.Vector3().fromArray(live.key.guide),
  vel: new THREE.Vector3(),
  /** where Zip looks while hovering; null turns Zip to the reader */
  face: null as THREE.Vector3 | null,
  /** a spot a station sends Zip to this frame instead of the key's */
  goal: null as THREE.Vector3 | null,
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

export function guidePart(): Part {
  const group = new THREE.Group();
  // the body turns to face where Zip is going; it is built facing +z
  const body = new THREE.Group();
  group.add(body);

  const teal = std("#36c0c9", { roughness: 0.35, metalness: 0.15 });
  const deep = std("#1b5d8f", { roughness: 0.3, metalness: 0.1 });
  const eyeMat = new THREE.MeshPhysicalMaterial({
    color: "#2a8fbf",
    roughness: 0.15,
    clearcoat: 1,
    clearcoatRoughness: 0.1,
  });
  const white = std("#ffffff", { roughness: 0.3 });
  const ink = std("#0f1c24", { roughness: 0.3 });

  // the thorax, where the wings and legs join
  const chest = mesh(ball(0.032, 20, 14), teal, body, 0, 0, 0.0);
  chest.scale.set(0.9, 0.95, 1.25);

  // the long tail: beads that taper, banded turquoise and deep blue, hinged so it can sway
  const tail = new THREE.Group();
  tail.position.z = -0.03;
  body.add(tail);
  for (let i = 0; i < 9; i++) {
    const r = 0.016 - i * 0.0011;
    const seg = mesh(
      ball(r, 12, 8),
      i % 2 ? deep : teal,
      tail,
      0,
      0.002 * i,
      -0.017 * i,
    );
    seg.scale.z = 1.5;
  }

  // a round head with two big eyes that nearly meet on top, a glint in each, and a small smile
  const head = new THREE.Group();
  head.position.set(0, 0.006, 0.045);
  body.add(head);
  mesh(ball(0.02, 16, 12), teal, head, 0, -0.006, 0.006);
  for (const s of [-1, 1]) {
    mesh(ball(0.024, 20, 16), eyeMat, head, s * 0.019, 0.01, 0.006);
    mesh(ball(0.008, 10, 8), white, head, s * 0.022, 0.022, 0.024);
    mesh(ball(0.0035, 8, 6), white, head, s * 0.03, 0.006, 0.026);
  }
  const smile = mesh(
    new THREE.TorusGeometry(0.008, 0.0022, 6, 14, Math.PI),
    ink,
    head,
    0,
    -0.012,
    0.024,
  );
  smile.rotation.z = Math.PI;

  // six thin legs tucked under
  for (const s of [-1, 1])
    for (const z of [0.018, 0.004, -0.01]) {
      const leg = mesh(
        new THREE.CylinderGeometry(0.0018, 0.0014, 0.03, 5),
        ink,
        body,
        s * 0.012,
        -0.03,
        z,
      );
      leg.rotation.z = s * 0.35;
    }

  // four clear wings with fine veins, two each side, that whirr when Zip flies
  const map = wingTexture();
  const wingMat = new THREE.MeshStandardMaterial({
    map,
    transparent: true,
    roughness: 0.2,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const wings: THREE.Group[] = [];
  for (const [z, len] of [
    [0.012, 0.13],
    [-0.012, 0.12],
  ] as const)
    for (const s of [1, -1]) {
      const hinge = new THREE.Group();
      hinge.position.set(s * 0.008, 0.024, z);
      body.add(hinge);
      const geo = new THREE.PlaneGeometry(len, len * 0.25);
      geo.translate(len / 2, 0, 0);
      geo.rotateX(-Math.PI / 2);
      const w = mesh(geo, wingMat, hinge);
      w.scale.x = s;
      w.rotation.y = z > 0 ? -0.12 * s : 0.12 * s;
      w.renderOrder = 4;
      wings.push(hinge);
    }

  group.traverse((o) => (o.userData.noShadow = true));

  let yaw = 0;
  let pitch = 0;
  let roll = 0;
  group.position.copy(zip.pos);

  return {
    group,
    update: ({ t, dt, still }: Frame) => {
      const key = live.key;
      const goal = tmp.goal.copy(zip.goal ?? tmp.goal.fromArray(key.guide));
      // a happy Zip loops the loop
      if (key.happy > 0.01 && !zip.goal) {
        const a = t * 2.6 * (still || 0.3);
        goal.x += Math.cos(a) * 0.22 * key.happy;
        goal.y += Math.sin(a) * 0.16 * key.happy;
      }

      // fly towards the goal like a spring that settles without overshooting, but no faster than a dragonfly can
      const w = 4.2;
      const acc = tmp.acc
        .subVectors(goal, zip.pos)
        .multiplyScalar(w * w)
        .addScaledVector(zip.vel, -2 * w);
      zip.vel.addScaledVector(acc, dt);
      const speed = zip.vel.length();
      if (speed > 3.5) zip.vel.multiplyScalar(3.5 / speed);
      // the first frame, and less motion, go straight there
      if (!live.started || still === 0) {
        zip.pos.copy(goal);
        zip.vel.set(0, 0, 0);
      } else zip.pos.addScaledVector(zip.vel, dt);

      // a gentle bob while hovering, and a lift over long trips
      const bob = Math.sin(t * 2.4) * 0.025 * still;
      group.position.copy(zip.pos);
      group.position.y += bob + Math.min(speed * 0.06, 0.25);
      group.scale.setScalar(key.guideSize);
      at("zip", group.position, [0, 0.11 * key.guideSize, 0]);

      // face the way she flies; while hovering, face the reader or what she is visiting
      const moving = speed > 0.35;
      const look = tmp.look;
      if (moving) look.copy(zip.vel);
      else look.copy(zip.face ?? live.eye).sub(group.position);
      const want = Math.atan2(look.x, look.z);
      const wantPitch = moving
        ? -Math.atan2(zip.vel.y, Math.hypot(zip.vel.x, zip.vel.z)) * 0.5
        : -Math.atan2(look.y, Math.hypot(look.x, look.z)) * 0.6;
      yaw = turn(yaw, want, moving ? 6 : 3, dt);
      pitch += (wantPitch - pitch) * (1 - Math.exp(-4 * dt));
      // bank into turns
      const off = Math.atan2(Math.sin(want - yaw), Math.cos(want - yaw));
      const bank = moving ? Math.max(-0.5, Math.min(0.5, off * 0.8)) : 0;
      roll += (bank - roll) * (1 - Math.exp(-5 * dt));

      // a tap sends Zip into a spin
      const tap = since("zip");
      const spin = tap < 0.7 ? (tap / 0.7) * Math.PI * 2 : 0;
      body.rotation.set(pitch, yaw + spin, roll, "YXZ");

      // the wings whirr, the front pair a beat ahead of the back pair, and the tail sways a little
      const whirr = still ? Math.sin(t * 90) : 0;
      for (const [i, w] of wings.entries()) {
        const back = i >= 2 ? 1 : 0;
        const side = i % 2 === 0 ? 1 : -1;
        w.rotation.z =
          side *
            (0.12 + 0.35 * Math.sin(t * 90 + back * 1.6) * (still ? 1 : 0)) +
          side * 0.05 * whirr;
      }
      tail.rotation.x = Math.sin(t * 1.7) * 0.08 * still;
    },
  };
}
