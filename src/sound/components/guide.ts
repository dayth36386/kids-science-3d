// Chirp the cricket: a round brown body, golden wing cases on its back, long feelers and big jumping legs. Chirp
// flutters from station to station on clear wings and hovers beside each one, and now and then rubs its wing cases
// together to chirp, the way real crickets sing.
import * as THREE from "three";
import {
  at,
  ball,
  curve,
  mesh,
  std,
  taperTube,
  type Frame,
  type Part,
} from "./parts";
import { live, since } from "./world";

export const chirp = {
  pos: new THREE.Vector3().fromArray(live.key.guide),
  vel: new THREE.Vector3(),
  /** where Chirp looks while hovering; null turns Chirp to the reader */
  face: null as THREE.Vector3 | null,
  /** a spot a station sends Chirp to this frame instead of the key's */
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

/** A cricket, built facing +z: the body, and the parts that move. Chirp, and the friends listening by the drums. */
export function cricketModel() {
  const group = new THREE.Group();
  const body = new THREE.Group();
  group.add(body);
  const v = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

  const brown = std("#7a4a24", { roughness: 0.45, metalness: 0.05 });
  const dark = std("#4a2c16", { roughness: 0.4 });
  const gold = new THREE.MeshPhysicalMaterial({
    color: "#d9a35a",
    roughness: 0.35,
    clearcoat: 0.6,
    side: THREE.DoubleSide,
  });
  const eyeMat = new THREE.MeshPhysicalMaterial({
    color: "#1d120a",
    roughness: 0.1,
    clearcoat: 1,
  });
  const white = std("#ffffff", { roughness: 0.3 });

  // a plump body: the abdomen behind, the thorax in the middle and a round head in front
  const belly = mesh(ball(0.034, 20, 14), brown, body, 0, 0, -0.03);
  belly.scale.set(0.95, 0.85, 1.55);
  mesh(ball(0.028, 18, 12), dark, body, 0, 0.004, 0.022).scale.set(1, 0.9, 0.9);
  const head = new THREE.Group();
  head.position.set(0, 0.008, 0.05);
  body.add(head);
  mesh(ball(0.026, 18, 14), dark, head);
  for (const s of [-1, 1]) {
    mesh(ball(0.011, 14, 10), eyeMat, head, s * 0.018, 0.008, 0.012);
    mesh(ball(0.0035, 8, 6), white, head, s * 0.021, 0.013, 0.02);
  }
  // two long feelers that sweep back over the body
  const feelers: THREE.Group[] = [];
  for (const s of [-1, 1]) {
    const hinge = new THREE.Group();
    hinge.position.set(s * 0.01, 0.02, 0.016);
    head.add(hinge);
    const c = curve([
      v(0, 0, 0),
      v(s * 0.03, 0.05, 0.03),
      v(s * 0.07, 0.08, 0.0),
      v(s * 0.1, 0.07, -0.06),
    ]);
    mesh(taperTube(c, 16, 0.0022, 0.0008, 5), dark, hinge);
    feelers.push(hinge);
  }

  // the wing cases: two golden plates on the back that rub to and fro when Chirp chirps
  const cases: THREE.Group[] = [];
  for (const s of [-1, 1]) {
    const hinge = new THREE.Group();
    hinge.position.set(0, 0.03, 0.025);
    body.add(hinge);
    const shape = new THREE.Shape();
    shape.moveTo(0, 0);
    shape.quadraticCurveTo(s * 0.04, -0.01, s * 0.036, -0.07);
    shape.quadraticCurveTo(s * 0.02, -0.095, 0, -0.085);
    shape.closePath();
    const geo = new THREE.ShapeGeometry(shape, 8);
    geo.rotateX(-Math.PI / 2);
    const plate = mesh(geo, gold, hinge);
    plate.rotation.z = s * 0.25;
    // a dark vein down each case
    const vein = mesh(
      new THREE.BoxGeometry(0.002, 0.002, 0.07),
      dark,
      hinge,
      s * 0.018,
      0.002,
      -0.042,
    );
    vein.rotation.y = s * 0.12;
    cases.push(hinge);
  }

  // clear wings for flying, that flutter under the cases
  const wingMat = new THREE.MeshPhysicalMaterial({
    color: "#f4ecff",
    roughness: 0.15,
    transmission: 0,
    transparent: true,
    opacity: 0.45,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const wings: THREE.Group[] = [];
  for (const s of [-1, 1]) {
    const hinge = new THREE.Group();
    hinge.position.set(s * 0.01, 0.028, 0.01);
    body.add(hinge);
    const geo = new THREE.CircleGeometry(0.06, 20);
    geo.scale(1, 0.45, 1);
    geo.translate(0.055, 0, 0);
    geo.rotateX(-Math.PI / 2);
    const w = mesh(geo, wingMat, hinge);
    w.scale.x = s;
    w.renderOrder = 4;
    wings.push(hinge);
  }

  // big jumping legs at the back, bent like a Z, and four small legs in front
  for (const s of [-1, 1]) {
    const thigh = curve([
      v(s * 0.024, -0.008, -0.01),
      v(s * 0.04, 0.03, -0.05),
      v(s * 0.042, 0.035, -0.07),
    ]);
    mesh(taperTube(thigh, 10, 0.009, 0.004, 8), brown, body);
    const shin = curve([
      v(s * 0.042, 0.035, -0.07),
      v(s * 0.044, -0.01, -0.06),
      v(s * 0.046, -0.045, -0.055),
    ]);
    mesh(taperTube(shin, 8, 0.0028, 0.0018, 5), dark, body);
    for (const z of [0.04, 0.018]) {
      const c = curve([
        v(s * 0.012, -0.012, z),
        v(s * 0.028, -0.03, z + 0.006),
        v(s * 0.032, -0.048, z + 0.01),
      ]);
      mesh(taperTube(c, 6, 0.0025, 0.0016, 5), dark, body);
    }
  }

  // ear defenders, for the loudspeaker: a band over the head and a soft cup on each side
  const muffs = new THREE.Group();
  head.add(muffs);
  const band = mesh(
    new THREE.TorusGeometry(0.03, 0.004, 8, 24, Math.PI),
    std("#2f3d6b", { roughness: 0.5 }),
    muffs,
  );
  band.rotation.y = Math.PI / 2;
  for (const s of [-1, 1]) {
    const cup = mesh(
      new THREE.CylinderGeometry(0.014, 0.014, 0.012, 16),
      std("#e8475b", { roughness: 0.6 }),
      muffs,
      s * 0.031,
      0,
      0,
    );
    cup.rotation.z = Math.PI / 2;
  }

  return { group, body, head, feelers, cases, wings, muffs };
}

export function guidePart(): Part {
  // the body turns to face where Chirp is going
  const { group, body, feelers, cases, wings, muffs } = cricketModel();
  group.traverse((o) => (o.userData.noShadow = true));

  let yaw = 0;
  let pitch = 0;
  let roll = 0;
  group.position.copy(chirp.pos);

  return {
    group,
    update: ({ t, dt, still }: Frame) => {
      const key = live.key;
      const goal = tmp.goal.copy(chirp.goal ?? tmp.goal.fromArray(key.guide));
      // a happy Chirp hops round in a little circle
      if (key.happy > 0.01 && !chirp.goal) {
        const a = t * 2.6 * (still || 0.3);
        goal.x += Math.cos(a) * 0.22 * key.happy;
        goal.y += Math.sin(a) * 0.16 * key.happy;
      }

      // fly towards the goal like a spring that settles without overshooting, but no faster than a cricket can
      const w = 4.2;
      const acc = tmp.acc
        .subVectors(goal, chirp.pos)
        .multiplyScalar(w * w)
        .addScaledVector(chirp.vel, -2 * w);
      chirp.vel.addScaledVector(acc, dt);
      const speed = chirp.vel.length();
      if (speed > 3.5) chirp.vel.multiplyScalar(3.5 / speed);
      // the first frame, and less motion, go straight there
      if (!live.started || still === 0) {
        chirp.pos.copy(goal);
        chirp.vel.set(0, 0, 0);
      } else chirp.pos.addScaledVector(chirp.vel, dt);

      // a gentle bob while hovering, and a lift over long trips
      const bob = Math.sin(t * 2.4) * 0.025 * still;
      group.position.copy(chirp.pos);
      group.position.y += bob + Math.min(speed * 0.06, 0.25);
      group.scale.setScalar(key.guideSize);
      at("chirp", group.position, [0, 0.14 * key.guideSize, 0]);

      // face the way it flies; while hovering, face the reader or what it is visiting
      const moving = speed > 0.35;
      const look = tmp.look;
      if (moving) look.copy(chirp.vel);
      else look.copy(chirp.face ?? live.eye).sub(group.position);
      const want = Math.atan2(look.x, look.z);
      const wantPitch = moving
        ? -Math.atan2(chirp.vel.y, Math.hypot(chirp.vel.x, chirp.vel.z)) * 0.5
        : -Math.atan2(look.y, Math.hypot(look.x, look.z)) * 0.6;
      yaw = turn(yaw, want, moving ? 6 : 3, dt);
      pitch += (wantPitch - pitch) * (1 - Math.exp(-4 * dt));
      // bank into turns
      const off = Math.atan2(Math.sin(want - yaw), Math.cos(want - yaw));
      const bank = moving ? Math.max(-0.5, Math.min(0.5, off * 0.8)) : 0;
      roll += (bank - roll) * (1 - Math.exp(-5 * dt));

      // a tap sends Chirp into a spin
      const tap = since("chirp");
      const spin = tap < 0.7 ? (tap / 0.7) * Math.PI * 2 : 0;
      body.rotation.set(pitch, yaw + spin, roll, "YXZ");

      // the clear wings flutter; the wing cases rub to and fro in bursts, and fast after a tap
      const flutter = still ? Math.sin(t * 70) : 0;
      for (const [i, w] of wings.entries()) {
        const s = i === 0 ? -1 : 1;
        w.rotation.z = s * (0.25 + 0.45 * flutter);
      }
      const song = tap < 1.2 ? 1 : Math.max(0, Math.sin(t * 1.3)) ** 8;
      const rub = Math.sin(t * 55) * 0.18 * song * (still || 0);
      for (const [i, c] of cases.entries()) {
        const s = i === 0 ? -1 : 1;
        c.rotation.set(-0.12 - 0.2 * song, s * (0.05 + rub), 0);
      }
      for (const [i, f] of feelers.entries())
        f.rotation.z = Math.sin(t * 2.1 + i * 1.7) * 0.15 * (still || 0);
      muffs.scale.setScalar(Math.max(key.muffs, 0.001));
      muffs.visible = key.muffs > 0.02;
    },
  };
}
