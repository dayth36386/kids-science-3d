// Nova: a little rocket with a round window, and in the window a face. Nova flies from planet to planet in a long,
// curving swoop, nose first with its flame burning bright, then stands upright beside the planet, bobbing gently on
// a small flame and leaning towards the reader. A tap sends it into a barrel roll.
import * as THREE from "three";
import { at, ball, glow, mesh, std, type Frame, type Part } from "./parts";
import { live, since } from "./world";

export const nova = {
  pos: new THREE.Vector3().fromArray(live.key.guide),
};

/** Nova's body radius, in metres; it is about four of these tall. */
const R = 0.11;

const UP = new THREE.Vector3(0, 1, 0);
const tmp = {
  goal: new THREE.Vector3(),
  dir: new THREE.Vector3(),
  look: new THREE.Vector3(),
  q: new THREE.Quaternion(),
  q2: new THREE.Quaternion(),
  prev: new THREE.Vector3(),
};

export function guidePart(): Part {
  const root = new THREE.Group();
  /** turns to point the nose where Nova is going, or up while it waits */
  const body = new THREE.Group();
  root.add(body);
  /** the barrel roll, round the rocket's own length */
  const roll = new THREE.Group();
  body.add(roll);

  // the body: a smooth, round-shouldered shell, turned on a lathe
  const profile = [
    [0, -1.5],
    [0.62, -1.45],
    [0.92, -1.1],
    [1, -0.3],
    [0.96, 0.4],
    [0.8, 1.0],
    [0.5, 1.5],
    [0.18, 1.85],
    [0, 1.95],
  ].map(([x, y]) => new THREE.Vector2(x * R, y * R));
  const hull = mesh(
    new THREE.LatheGeometry(profile, 40),
    std("#f4f2ee", { roughness: 0.35, metalness: 0.1 }),
    roll,
  );
  hull.name = "hull";
  // a red nose and a red band at the bottom
  const red = std("#e8463a", { roughness: 0.4 });
  const nose = mesh(new THREE.LatheGeometry(profile.slice(5), 40), red, roll);
  nose.scale.setScalar(1.01);
  mesh(
    new THREE.CylinderGeometry(R * 0.64, R * 0.92, R * 0.36, 40),
    red,
    roll,
    0,
    -R * 1.27,
    0,
  );
  // three fins
  const fin = new THREE.Shape();
  fin.moveTo(0, 0);
  fin.lineTo(R * 0.85, -R * 0.55);
  fin.lineTo(R * 0.85, -R * 1.05);
  fin.lineTo(0, -R * 0.75);
  fin.closePath();
  const finGeo = new THREE.ExtrudeGeometry(fin, {
    depth: R * 0.12,
    bevelEnabled: true,
    bevelSize: R * 0.04,
    bevelThickness: R * 0.04,
    bevelSegments: 2,
  });
  finGeo.translate(R * 0.72, -R * 0.45, -R * 0.06);
  for (let i = 0; i < 3; i++) {
    const f = mesh(finGeo, red, roll);
    f.rotation.y = (i / 3) * Math.PI * 2 + Math.PI / 2;
  }
  // the nozzle
  mesh(
    new THREE.CylinderGeometry(R * 0.42, R * 0.58, R * 0.4, 24, 1, true),
    std("#5c6470", { roughness: 0.4, metalness: 0.6, side: THREE.DoubleSide }),
    roll,
    0,
    -R * 1.68,
    0,
  );

  // the round window, with a face looking out of it
  const porthole = new THREE.Group();
  porthole.position.set(0, R * 0.35, R * 0.93);
  roll.add(porthole);
  mesh(
    new THREE.TorusGeometry(R * 0.42, R * 0.08, 10, 32),
    std("#b9c3cf", { roughness: 0.3, metalness: 0.7 }),
    porthole,
  );
  mesh(
    new THREE.CircleGeometry(R * 0.42, 32),
    std("#2b4f8a", { roughness: 0.15, metalness: 0.1 }),
    porthole,
    0,
    0,
    0.002,
  );
  const white = new THREE.MeshBasicMaterial({ color: "#ffffff" });
  const dark = new THREE.MeshBasicMaterial({ color: "#14213b" });
  for (const s of [-1, 1]) {
    mesh(
      new THREE.CircleGeometry(R * 0.1, 16),
      white,
      porthole,
      s * R * 0.14,
      R * 0.04,
      0.004,
    );
    mesh(
      new THREE.CircleGeometry(R * 0.055, 16),
      dark,
      porthole,
      s * R * 0.14,
      R * 0.03,
      0.006,
    );
  }
  const smile = mesh(
    new THREE.TorusGeometry(R * 0.11, R * 0.022, 6, 16, Math.PI),
    white,
    porthole,
    0,
    -R * 0.1,
    0.005,
  );
  smile.rotation.z = Math.PI;
  // a shine on the glass
  mesh(
    new THREE.CircleGeometry(R * 0.07, 12),
    new THREE.MeshBasicMaterial({
      color: "#ffffff",
      transparent: true,
      opacity: 0.7,
    }),
    porthole,
    -R * 0.22,
    R * 0.2,
    0.006,
  );

  // the flame: two nested cones that burn bright (so they glow) and flicker
  const flame = new THREE.Group();
  flame.position.y = -R * 1.85;
  roll.add(flame);
  const outer = mesh(
    new THREE.ConeGeometry(R * 0.4, R * 1.6, 20, 1, true),
    new THREE.MeshBasicMaterial({
      color: new THREE.Color("#ff8a2a").multiplyScalar(2.2),
      transparent: true,
      opacity: 0.75,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      toneMapped: false,
    }),
    flame,
    0,
    -R * 0.8,
    0,
  );
  outer.rotation.x = Math.PI;
  const inner = mesh(
    new THREE.ConeGeometry(R * 0.22, R * 0.9, 16, 1, true),
    new THREE.MeshBasicMaterial({
      color: new THREE.Color("#fff3b0").multiplyScalar(2.6),
      depthWrite: false,
      toneMapped: false,
    }),
    flame,
    0,
    -R * 0.45,
    0,
  );
  inner.rotation.x = Math.PI;
  const halo = glow("#ffb25a", R * 3);
  halo.position.y = -R * 0.5;
  flame.add(halo);
  // a soft light round the rocket, so it never sits in the dark on a planet's night side
  const lamp = mesh(
    ball(R * 0.01),
    new THREE.MeshBasicMaterial({ visible: false }),
    root,
  );
  const fill = new THREE.PointLight("#ffd9a8", 0.6, R * 14, 2);
  lamp.add(fill);

  // the flight: where it started, where it's going, and how far through it is
  const from = new THREE.Vector3().copy(nova.pos);
  const to = new THREE.Vector3().copy(nova.pos);
  const bend = new THREE.Vector3();
  let fly = 1;
  let flyLen = 1;
  let rolled = 0;
  root.position.copy(nova.pos);
  const prev = tmp.prev.copy(nova.pos);

  return {
    group: root,
    update: ({ t, dt, still }: Frame) => {
      const key = live.key;
      const goal = tmp.goal.fromArray(key.guide);
      const s = key.guideSize;
      const happy = key.happy * (still || 0);

      if (!live.started || still === 0) {
        nova.pos.copy(goal);
        from.copy(goal);
        to.copy(goal);
        fly = 1;
      } else if (
        to.distanceTo(goal) > 0.05 &&
        (fly >= 1 || to.distanceTo(goal) > 2)
      ) {
        // a new trip: swoop up and round, further for longer trips
        from.copy(nova.pos);
        to.copy(goal);
        fly = 0;
        const d = from.distanceTo(to);
        flyLen = Math.min(2.4, 0.5 + d * 0.06);
        bend.set(0, Math.min(6, 0.5 + d * 0.22), Math.min(4, d * 0.12));
      }
      prev.copy(nova.pos);
      if (fly < 1) {
        fly = Math.min(1, fly + dt / flyLen);
        const e = fly * fly * (3 - 2 * fly);
        nova.pos.lerpVectors(from, to, e);
        nova.pos.addScaledVector(bend, Math.sin(fly * Math.PI));
      } else nova.pos.copy(to);

      // waiting: a gentle bob; happy: little loops
      const bob = still ? Math.sin(t * 1.8) * 0.04 * s : 0;
      root.position.copy(nova.pos);
      root.position.y += bob;
      if (happy > 0) {
        root.position.x += Math.cos(t * 2.4) * 0.35 * s * happy;
        root.position.y += Math.sin(t * 2.4) * 0.35 * s * happy;
      }
      root.scale.setScalar(s);

      // point the nose where Nova is going; upright, leaning to the reader, while it waits
      const moving = tmp.dir.copy(nova.pos).sub(prev);
      const speed = moving.length() / Math.max(dt, 1e-3);
      if (fly < 1 && speed > 0.2)
        tmp.q.setFromUnitVectors(UP, moving.normalize());
      else {
        const look = tmp.look.copy(live.eye).sub(root.position).normalize();
        tmp.q.setFromUnitVectors(
          UP,
          tmp.dir.copy(UP).addScaledVector(look, 0.25).normalize(),
        );
        // and turn the window to the reader
        tmp.q2.setFromAxisAngle(UP, Math.atan2(look.x, look.z));
        tmp.q.multiply(tmp.q2);
      }
      body.quaternion.slerp(tmp.q, 1 - Math.exp(-6 * dt));

      // a barrel roll after a tap
      const tap = since("nova");
      rolled = tap < 1.1 ? (tap / 1.1) * Math.PI * 2 : 0;
      roll.rotation.y = rolled;

      // the flame: bright and long in flight, small while hovering, always flickering
      const thrust = fly < 1 || tap < 1.1 ? 1 : 0.35 + 0.15 * happy;
      const flicker = 0.85 + 0.15 * Math.sin(t * 37) * Math.sin(t * 23);
      flame.scale.set(1, thrust * flicker, 1);
      halo.scale.setScalar(R * (2 + 3 * thrust) * flicker);
      fill.intensity = 0.4 + 0.6 * thrust;

      at("nova", root.position, [0, R * 2.6 * s + 0.08, 0]);
    },
  };
}
