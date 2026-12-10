// Mag, a little horseshoe magnet with big friendly eyes: his left leg is a red north pole and his right a blue south
// pole, each with a bright steel tip. He floats beside each stall, and a few iron filings ride along in the field
// between his tips.
import * as THREE from "three";
import { at, ball, mesh, std, type Frame, type Part } from "./parts";
import { live, picks, since } from "./world";

export const mag = {
  pos: new THREE.Vector3().fromArray(live.key.mag),
  vel: new THREE.Vector3(),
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

export function magPart(): Part {
  const group = new THREE.Group();
  // the body turns to face the reader; it is built facing +z, its arch at the top and its legs pointing down
  const body = new THREE.Group();
  group.add(body);

  const red = std("#d8333f", { roughness: 0.35, metalness: 0.15 });
  const blue = std("#2f5fd0", { roughness: 0.35, metalness: 0.15 });
  const steel = std("#d9dee6", { roughness: 0.25, metalness: 0.85 });
  const white = std("#ffffff", { roughness: 0.3 });
  const ink = std("#1c1420", { roughness: 0.3 });
  const cheek = std("#ff9aa8", { roughness: 0.6 });

  const R = 0.13;
  const T = 0.055;
  const LEG = 0.13;
  // the arch, half red and half blue; its right half (as Mag sees it) is the blue one
  const north = mesh(
    new THREE.TorusGeometry(R, T, 16, 28, Math.PI / 2),
    red,
    body,
  );
  // the red quarter turned round to the reader's left
  north.rotation.z = Math.PI / 2;
  // the blue quarter starts at +x, the reader's right, and needs no turning
  mesh(new THREE.TorusGeometry(R, T, 16, 28, Math.PI / 2), blue, body);
  for (const [s, mat] of [
    [1, red],
    [-1, blue],
  ] as const) {
    // the arch's halves meet at the top; the legs hang from its ends, the red one on the reader's left
    mesh(
      new THREE.CylinderGeometry(T, T, LEG, 16),
      mat,
      body,
      -s * R,
      -LEG / 2,
      0,
    );
    mesh(
      new THREE.CylinderGeometry(T * 1.02, T * 1.02, 0.05, 16),
      steel,
      body,
      -s * R,
      -LEG - 0.025,
      0,
    );
  }
  // big eyes on the top of the arch, rosy cheeks and a smile
  for (const s of [-1, 1]) {
    const eye = mesh(ball(0.034), white, body, s * 0.05, R + 0.005, T * 0.75);
    eye.scale.set(0.85, 1.1, 0.55);
    mesh(ball(0.019), ink, body, s * 0.05, R + 0.0, T * 0.75 + 0.016);
    mesh(ball(0.006, 8, 6), white, body, s * 0.045, R + 0.01, T * 0.75 + 0.03);
    mesh(
      ball(0.016, 10, 8),
      cheek,
      body,
      s * 0.1,
      R - 0.045,
      T * 0.72,
    ).scale.z = 0.35;
  }
  const smile = mesh(
    new THREE.TorusGeometry(0.022, 0.005, 6, 16, Math.PI),
    ink,
    body,
    0,
    R - 0.05,
    T * 0.98,
  );
  smile.rotation.z = Math.PI;

  // a few iron filings that float in the field between his tips
  const dust = new THREE.Group();
  dust.position.y = -LEG - 0.03;
  body.add(dust);
  const filingMat = std("#4a4f58", { roughness: 0.5, metalness: 0.6 });
  const bits: THREE.Mesh[] = [];
  for (let i = 0; i < 7; i++) {
    const b = mesh(new THREE.BoxGeometry(0.03, 0.008, 0.008), filingMat, dust);
    bits.push(b);
  }

  body.traverse((o) => {
    if (o instanceof THREE.Mesh) picks.set(o, "mag");
  });
  group.traverse((o) => (o.userData.noShadow = true));

  let yaw = 0;
  group.position.copy(mag.pos);

  return {
    group,
    update: ({ t, dt, still }: Frame) => {
      const key = live.key;
      const goal = tmp.goal.fromArray(key.mag);
      // a happy Mag loops the loop
      if (key.happy > 0.01) {
        const a = t * 2.2 * (still || 0.3);
        goal.x += Math.cos(a) * 0.3 * key.happy;
        goal.y += Math.sin(a) * 0.2 * key.happy;
      }

      // drift towards the goal like a spring that settles without overshooting
      const w = 3.6;
      const acc = tmp.acc
        .subVectors(goal, mag.pos)
        .multiplyScalar(w * w)
        .addScaledVector(mag.vel, -2 * w);
      mag.vel.addScaledVector(acc, dt);
      const speed = mag.vel.length();
      if (speed > 6) mag.vel.multiplyScalar(6 / speed);
      if (!live.started || still === 0) {
        mag.pos.copy(goal);
        mag.vel.set(0, 0, 0);
      } else mag.pos.addScaledVector(mag.vel, dt);

      const bob = Math.sin(t * 1.9) * 0.03 * still;
      group.position.copy(mag.pos);
      group.position.y += bob;
      group.scale.setScalar(key.magSize);
      at("mag", group.position, [0, 0.27 * key.magSize, 0]);

      // face the reader, leaning into the way he drifts
      const look = tmp.look.copy(live.eye).sub(group.position);
      yaw = turn(yaw, Math.atan2(look.x, look.z), 4, dt);
      const lean = Math.max(-0.5, Math.min(0.5, mag.vel.x * 0.25));
      // a tap sends Mag into a spin
      const tap = since("mag");
      const spin = tap < 0.9 ? (tap / 0.9) * Math.PI * 2 : 0;
      body.rotation.set(
        Math.sin(t * 1.3) * 0.08 * still,
        yaw + spin,
        -lean + Math.sin(t * 1.1) * 0.06 * still,
        "YXZ",
      );

      // the filings trace a little arc from tip to tip, shimmering
      bits.forEach((b, i) => {
        const u = (i + 0.5) / bits.length;
        const a = Math.PI * u;
        const x = -Math.cos(a) * R;
        const y =
          -Math.sin(a) * 0.07 - 0.01 + Math.sin(t * 3 + i) * 0.006 * still;
        b.position.set(x, y, 0);
        // each lies along the arc
        b.rotation.z = Math.atan2(-Math.cos(a) * 0.07, Math.sin(a) * R);
      });
    },
  };
}
