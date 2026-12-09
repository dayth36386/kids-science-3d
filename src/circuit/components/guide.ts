// Glim the firefly: a slim dark body, an orange shield over its head, and a tail that glows yellow-green. Glim
// buzzes from station to station on clear wings, hovers beside each one, and its lantern pulses softly the way a
// real firefly's does, flashing bright when the reader taps it.
import * as THREE from "three";
import {
  at,
  ball,
  curve,
  glow,
  mesh,
  std,
  taperTube,
  type Frame,
  type Part,
} from "./parts";
import { live, since } from "./world";

export const glim = {
  pos: new THREE.Vector3().fromArray(live.key.guide),
  vel: new THREE.Vector3(),
  /** where Glim looks while hovering; null turns Glim to the reader */
  face: null as THREE.Vector3 | null,
  /** a spot a station sends Glim to this frame instead of the key's */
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

/** A firefly, built facing +z: the body, and the parts that move. */
export function fireflyModel() {
  const group = new THREE.Group();
  const body = new THREE.Group();
  group.add(body);
  const v = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

  const dark = std("#2a2420", { roughness: 0.4, metalness: 0.05 });
  const shell = new THREE.MeshPhysicalMaterial({
    color: "#3a3128",
    roughness: 0.3,
    clearcoat: 0.8,
    side: THREE.DoubleSide,
  });
  const shield = new THREE.MeshPhysicalMaterial({
    color: "#f08a3c",
    roughness: 0.35,
    clearcoat: 0.6,
  });
  const eyeMat = new THREE.MeshPhysicalMaterial({
    color: "#120d0a",
    roughness: 0.1,
    clearcoat: 1,
  });
  const white = std("#ffffff", { roughness: 0.3 });
  // the lantern: the glowing tip of the tail, bright enough to bloom
  const lantern = new THREE.MeshStandardMaterial({
    color: "#f4ff9a",
    emissive: "#d6ff4a",
    emissiveIntensity: 2,
    roughness: 0.4,
  });

  // a long body: the tail behind with its lantern, and an orange shield over the head
  const belly = mesh(ball(0.026, 18, 12), dark, body, 0, -0.004, -0.03);
  belly.scale.set(1, 0.8, 1.9);
  const tail = mesh(ball(0.024, 18, 12), lantern, body, 0, -0.008, -0.072);
  tail.scale.set(1, 0.85, 1.2);
  const plate = mesh(ball(0.03, 20, 12), shield, body, 0, 0.008, 0.03);
  plate.scale.set(1.05, 0.45, 0.95);
  mesh(ball(0.011, 10, 8), dark, body, 0, 0.02, 0.028).scale.set(1, 0.5, 1.3);
  const head = new THREE.Group();
  head.position.set(0, -0.002, 0.055);
  body.add(head);
  mesh(ball(0.016, 16, 12), dark, head);
  for (const s of [-1, 1]) {
    mesh(ball(0.011, 14, 10), eyeMat, head, s * 0.012, 0.004, 0.008);
    mesh(ball(0.0035, 8, 6), white, head, s * 0.015, 0.009, 0.015);
  }
  // two feelers that wave up and forward
  const feelers: THREE.Group[] = [];
  for (const s of [-1, 1]) {
    const hinge = new THREE.Group();
    hinge.position.set(s * 0.007, 0.01, 0.012);
    head.add(hinge);
    const c = curve([
      v(0, 0, 0),
      v(s * 0.015, 0.025, 0.025),
      v(s * 0.035, 0.04, 0.05),
      v(s * 0.05, 0.045, 0.065),
    ]);
    mesh(taperTube(c, 12, 0.0022, 0.0012, 5), dark, hinge);
    feelers.push(hinge);
  }

  // hard wing cases, held open while flying, and clear wings that buzz under them
  const cases: THREE.Group[] = [];
  for (const s of [-1, 1]) {
    const hinge = new THREE.Group();
    hinge.position.set(s * 0.006, 0.018, 0.012);
    body.add(hinge);
    const shape = new THREE.Shape();
    shape.moveTo(0, 0);
    shape.quadraticCurveTo(s * 0.032, -0.006, s * 0.03, -0.07);
    shape.quadraticCurveTo(s * 0.016, -0.09, 0, -0.08);
    shape.closePath();
    const geo = new THREE.ShapeGeometry(shape, 8);
    geo.rotateX(-Math.PI / 2);
    mesh(geo, shell, hinge);
    // a pale edge down each case
    const edge = mesh(
      new THREE.BoxGeometry(0.002, 0.002, 0.07),
      std("#c9a86a", { roughness: 0.5 }),
      hinge,
      s * 0.026,
      0.001,
      -0.04,
    );
    edge.rotation.y = s * 0.08;
    cases.push(hinge);
  }
  const wingMat = new THREE.MeshPhysicalMaterial({
    color: "#f2f6ff",
    roughness: 0.15,
    transparent: true,
    opacity: 0.42,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const wings: THREE.Group[] = [];
  for (const s of [-1, 1]) {
    const hinge = new THREE.Group();
    hinge.position.set(s * 0.008, 0.016, 0.0);
    body.add(hinge);
    const geo = new THREE.CircleGeometry(0.06, 20);
    geo.scale(1, 0.38, 1);
    geo.translate(0.055, 0, 0);
    geo.rotateX(-Math.PI / 2);
    const w = mesh(geo, wingMat, hinge);
    w.scale.x = s;
    w.renderOrder = 4;
    wings.push(hinge);
  }

  // six thin legs tucked under
  for (const s of [-1, 1])
    for (const z of [0.03, 0.012, -0.008]) {
      const c = curve([
        v(s * 0.01, -0.01, z),
        v(s * 0.026, -0.02, z + 0.004),
        v(s * 0.03, -0.036, z + 0.008),
      ]);
      mesh(taperTube(c, 6, 0.002, 0.0013, 5), dark, body);
    }

  // the soft halo round the lantern
  const halo = glow("#e4ff6a", 0.22);
  halo.position.set(0, -0.008, -0.075);
  body.add(halo);

  return { group, body, head, feelers, cases, wings, lantern, halo };
}

export function guidePart(): Part {
  // the body turns to face where Glim is going
  const { group, body, feelers, cases, wings, lantern, halo } = fireflyModel();
  group.traverse((o) => (o.userData.noShadow = true));

  let yaw = 0;
  let pitch = 0;
  let roll = 0;
  group.position.copy(glim.pos);

  return {
    group,
    update: ({ t, dt, still }: Frame) => {
      const key = live.key;
      const goal = tmp.goal.copy(glim.goal ?? tmp.goal.fromArray(key.guide));
      // a happy Glim loops round in a little circle
      if (key.happy > 0.01 && !glim.goal) {
        const a = t * 2.6 * (still || 0.3);
        goal.x += Math.cos(a) * 0.22 * key.happy;
        goal.y += Math.sin(a) * 0.16 * key.happy;
      }

      // fly towards the goal like a spring that settles without overshooting, but no faster than a firefly can
      const w = 4.2;
      const acc = tmp.acc
        .subVectors(goal, glim.pos)
        .multiplyScalar(w * w)
        .addScaledVector(glim.vel, -2 * w);
      glim.vel.addScaledVector(acc, dt);
      const speed = glim.vel.length();
      if (speed > 3.5) glim.vel.multiplyScalar(3.5 / speed);
      // the first frame, and less motion, go straight there
      if (!live.started || still === 0) {
        glim.pos.copy(goal);
        glim.vel.set(0, 0, 0);
      } else glim.pos.addScaledVector(glim.vel, dt);

      // a gentle bob while hovering, and a lift over long trips
      const bob = Math.sin(t * 2.4) * 0.025 * still;
      group.position.copy(glim.pos);
      group.position.y += bob + Math.min(speed * 0.06, 0.25);
      group.scale.setScalar(key.guideSize);
      at("glim", group.position, [0, 0.12 * key.guideSize, 0]);

      // face the way it flies; while hovering, face the reader or what it is visiting
      const moving = speed > 0.35;
      const look = tmp.look;
      if (moving) look.copy(glim.vel);
      else look.copy(glim.face ?? live.eye).sub(group.position);
      const want = Math.atan2(look.x, look.z);
      const wantPitch = moving
        ? -Math.atan2(glim.vel.y, Math.hypot(glim.vel.x, glim.vel.z)) * 0.5
        : -Math.atan2(look.y, Math.hypot(look.x, look.z)) * 0.6;
      yaw = turn(yaw, want, moving ? 6 : 3, dt);
      pitch += (wantPitch - pitch) * (1 - Math.exp(-4 * dt));
      // bank into turns
      const off = Math.atan2(Math.sin(want - yaw), Math.cos(want - yaw));
      const bank = moving ? Math.max(-0.5, Math.min(0.5, off * 0.8)) : 0;
      roll += (bank - roll) * (1 - Math.exp(-5 * dt));

      // a tap sends Glim into a spin, with a bright flash
      const tap = since("glim");
      const spin = tap < 0.7 ? (tap / 0.7) * Math.PI * 2 : 0;
      body.rotation.set(pitch, yaw + spin, roll, "YXZ");

      // the clear wings buzz with the wing cases held open; the lantern breathes slowly, and flashes after a tap
      const flutter = still ? Math.sin(t * 80) : 0;
      for (const [i, wg] of wings.entries()) {
        const s = i === 0 ? -1 : 1;
        wg.rotation.z = s * (0.3 + 0.5 * flutter);
      }
      for (const [i, c] of cases.entries()) {
        const s = i === 0 ? -1 : 1;
        c.rotation.set(-0.35, 0, s * 0.45);
      }
      const breathe = still ? 0.5 + 0.5 * Math.sin(t * 2.2) : 0.8;
      const flash = tap < 1 ? 1 - tap : 0;
      lantern.emissiveIntensity = 1.2 + 1.6 * breathe + 3 * flash;
      halo.material.opacity = 0.45 + 0.4 * breathe + 0.5 * flash;
      halo.scale.setScalar(0.18 + 0.06 * breathe + 0.12 * flash);
      for (const [i, f] of feelers.entries())
        f.rotation.z = Math.sin(t * 2.1 + i * 1.7) * 0.15 * (still || 0);
    },
  };
}
