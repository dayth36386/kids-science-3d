// Flick the firefly: a little beetle with big eyes and a glowing lantern for a tail. Flick follows the story from
// station to station, hovering beside each one, and makes its own light, so you can always see Flick in the dark.
import * as THREE from "three";
import { at, glow, mesh, std, type Frame, type Part } from "./parts";
import { live, picks, since } from "./world";

const ball = (r: number, w = 20, h = 14) => new THREE.SphereGeometry(r, w, h);

export const flick = {
  pos: new THREE.Vector3().fromArray(live.key.flick),
  vel: new THREE.Vector3(),
  /** where Flick looks while hovering; null turns Flick to the reader */
  face: null as THREE.Vector3 | null,
  /** how brightly the lantern glows, on top of its gentle pulse */
  shine: 0,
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

export function flickPart(): Part {
  const group = new THREE.Group();
  // body turns to face where Flick is going; it is built facing +z
  const body = new THREE.Group();
  group.add(body);

  const shell = std("#3b3f78", { roughness: 0.45 });
  const shield = std("#ef6a3a", { roughness: 0.45 });
  const white = std("#ffffff", { roughness: 0.3 });
  const ink = std("#15172e", { roughness: 0.3 });
  const cheek = std("#ff9bb0", { roughness: 0.6 });
  const lanternMat = new THREE.MeshStandardMaterial({
    color: "#f4ffa6",
    emissive: "#e6ff5c",
    emissiveIntensity: 2.6,
    roughness: 0.35,
  });

  const thorax = mesh(ball(0.055), shell, body, 0, 0.0, -0.005);
  thorax.scale.set(1, 0.9, 1.1);
  // the red-orange shield just behind the head, like a real firefly's
  mesh(ball(0.05), shield, body, 0, 0.022, 0.03).scale.set(1.15, 0.6, 0.9);
  const head = mesh(ball(0.06), shell, body, 0, 0.03, 0.075);
  const lantern = mesh(ball(0.07, 24, 16), lanternMat, body, 0, -0.015, -0.11);
  lantern.scale.set(0.95, 0.85, 1.25);
  // stripes over the lantern's top, so it reads as a tail and not a ball
  for (const z of [-0.075, -0.115]) {
    const band = mesh(
      new THREE.TorusGeometry(0.058, 0.009, 6, 20, Math.PI),
      shell,
      body,
      0,
      -0.012,
      z,
    );
    band.rotation.y = Math.PI / 2;
  }
  // big friendly eyes
  for (const s of [-1, 1]) {
    mesh(ball(0.026), white, body, s * 0.029, 0.045, 0.118);
    mesh(ball(0.015), ink, body, s * 0.031, 0.046, 0.137);
    mesh(ball(0.005, 8, 6), white, body, s * 0.027, 0.053, 0.15);
    mesh(ball(0.011, 10, 8), cheek, body, s * 0.045, 0.014, 0.118).scale.z =
      0.4;
  }
  const smile = mesh(
    new THREE.TorusGeometry(0.014, 0.0035, 6, 16, Math.PI),
    ink,
    body,
    0,
    0.02,
    0.131,
  );
  smile.rotation.z = Math.PI;
  // antennae with little bobbles
  const feelers: THREE.Group[] = [];
  for (const s of [-1, 1]) {
    const f = new THREE.Group();
    f.position.set(s * 0.022, 0.08, 0.1);
    body.add(f);
    const curve = new THREE.QuadraticBezierCurve3(
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(s * 0.01, 0.06, 0.01),
      new THREE.Vector3(s * 0.04, 0.085, 0.045),
    );
    mesh(new THREE.TubeGeometry(curve, 10, 0.004, 5), ink, f);
    mesh(ball(0.01, 10, 8), ink, f, s * 0.04, 0.085, 0.045);
    feelers.push(f);
  }
  // see-through wings that flutter, hinged on Flick's back
  const wingMat = new THREE.MeshStandardMaterial({
    color: "#e6f0ff",
    transparent: true,
    opacity: 0.5,
    roughness: 0.2,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const wingGeo = new THREE.CircleGeometry(0.075, 24);
  wingGeo.scale(0.55, 1, 1);
  wingGeo.translate(0, 0.075, 0);
  const wings: THREE.Group[] = [];
  for (const s of [-1, 1]) {
    const hinge = new THREE.Group();
    hinge.position.set(s * 0.02, 0.05, -0.01);
    body.add(hinge);
    const w = mesh(wingGeo, wingMat, hinge);
    w.rotation.set(-0.9, 0, s * -0.5);
    wings.push(hinge);
  }
  const halo = glow("#e9ff6a", 0.5);
  halo.position.set(0, -0.015, -0.11);
  body.add(halo);

  for (const m of [thorax, head, lantern]) picks.set(m, "flick");
  group.traverse((o) => (o.userData.noShadow = true));

  let yaw = 0;
  let pitch = 0;
  let roll = 0;
  let spin = 0;
  group.position.copy(flick.pos);

  return {
    group,
    update: ({ t, dt, still }: Frame) => {
      const key = live.key;
      const goal = tmp.goal.fromArray(key.flick);
      // a happy Flick loops the loop
      if (key.happy > 0.01) {
        const a = t * 2.6 * (still || 0.3);
        goal.x += Math.cos(a) * 0.22 * key.happy;
        goal.y += Math.sin(a) * 0.16 * key.happy;
      }

      // fly towards the goal like a spring that settles without overshooting, but no faster than a firefly can
      const w = 4.2;
      const acc = tmp.acc
        .subVectors(goal, flick.pos)
        .multiplyScalar(w * w)
        .addScaledVector(flick.vel, -2 * w);
      flick.vel.addScaledVector(acc, dt);
      const speed = flick.vel.length();
      if (speed > 3.5) flick.vel.multiplyScalar(3.5 / speed);
      // the first frame, and less motion, go straight there
      if (!live.started || still === 0) {
        flick.pos.copy(goal);
        flick.vel.set(0, 0, 0);
      } else flick.pos.addScaledVector(flick.vel, dt);

      // a gentle bob while hovering, and a lift over long trips
      const bob = Math.sin(t * 2.1) * 0.03 * still;
      group.position.copy(flick.pos);
      group.position.y += bob + Math.min(speed * 0.06, 0.25);
      at("flick", group.position, [0, 0.2, 0]);

      // face the way Flick flies; while hovering, face the reader or what Flick is watching
      const moving = speed > 0.35;
      const look = tmp.look;
      if (moving) look.copy(flick.vel);
      else look.copy(flick.face ?? live.eye).sub(group.position);
      const want = Math.atan2(look.x, look.z);
      const wantPitch = moving
        ? -Math.atan2(flick.vel.y, Math.hypot(flick.vel.x, flick.vel.z)) * 0.5
        : -Math.atan2(look.y, Math.hypot(look.x, look.z)) * 0.6;
      yaw = turn(yaw, want, moving ? 6 : 3, dt);
      pitch += (wantPitch - pitch) * (1 - Math.exp(-4 * dt));
      // bank into turns
      const off = Math.atan2(Math.sin(want - yaw), Math.cos(want - yaw));
      const bank = moving ? Math.max(-0.5, Math.min(0.5, off * 0.8)) : 0;
      roll += (bank - roll) * (1 - Math.exp(-5 * dt));

      // a tap sends Flick into a spin
      const tap = since("flick");
      spin = tap < 0.7 ? (tap / 0.7) * Math.PI * 2 : 0;
      body.rotation.set(pitch, yaw + spin, roll, "YXZ");

      // wings flutter fast; feelers sway
      const flap = Math.sin(t * (still ? 52 : 6)) * 0.55;
      wings[0].rotation.y = flap;
      wings[1].rotation.y = -flap;
      for (const [i, f] of feelers.entries())
        f.rotation.x = Math.sin(t * 3 + i) * 0.12 * still;

      // the lantern breathes, and flares on a tap
      const flare = tap < 1.2 ? (1 - tap / 1.2) * 2 : 0;
      const pulse = 0.82 + 0.18 * Math.sin(t * 2.4);
      lanternMat.emissiveIntensity = (2.2 + flick.shine * 1.6 + flare) * pulse;
      halo.material.opacity = Math.min(
        1,
        (0.55 + flick.shine * 0.35 + flare * 0.3) * pulse,
      );
      halo.scale.setScalar(0.42 + flick.shine * 0.18 + flare * 0.15);
    },
  };
}
