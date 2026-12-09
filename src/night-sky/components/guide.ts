// Huk: a small, round brown owl with big yellow eyes. Huk flies from place to place with slow, deep wingbeats, then
// sits facing the reader, blinking now and then and turning its head to follow the camera. A tap makes Huk swivel its
// head all the way round, the way owls can.
import * as THREE from "three";
import { at, ball, mesh, std, type Frame, type Part } from "./parts";
import { live, since } from "./world";

export const huk = {
  pos: new THREE.Vector3().fromArray(live.key.guide),
};

/** Huk's body radius, in metres; Huk is about three of these tall. */
const R = 0.11;

const tmp = {
  goal: new THREE.Vector3(),
  dir: new THREE.Vector3(),
  look: new THREE.Vector3(),
  prev: new THREE.Vector3(),
};

/** Feathers: matte, and faintly lit from within so Huk never disappears into the dark. */
const feather = (color: string, glowAmount = 0.12) =>
  std(color, {
    roughness: 0.9,
    emissive: new THREE.Color(color),
    emissiveIntensity: glowAmount,
  });

export function guidePart(): Part {
  const root = new THREE.Group();
  /** turns the whole owl: towards the reader while sitting, along the way while flying */
  const body = new THREE.Group();
  root.add(body);

  const brown = feather("#8a6440");
  const dark = feather("#5b3f27");
  const cream = feather("#ecdcbc", 0.16);

  const trunk = mesh(ball(R, 28, 20), brown, body, 0, R, 0);
  trunk.scale.set(1, 1.18, 0.95);
  const belly = mesh(ball(R, 24, 16), cream, body, 0, R * 0.88, R * 0.36);
  belly.scale.set(0.74, 0.92, 0.62);
  // a few darker flecks across the chest
  for (let i = 0; i < 7; i++) {
    const fleck = mesh(ball(R * 0.06, 8, 6), dark, body);
    const a = (i / 6 - 0.5) * 1.6;
    fleck.position.set(
      Math.sin(a) * R * 0.52,
      R * (0.62 + (i % 2) * 0.28),
      Math.cos(a) * R * 0.72 + R * 0.24,
    );
    fleck.scale.set(1.4, 0.6, 0.5);
  }
  const tail = mesh(new THREE.ConeGeometry(R * 0.38, R * 0.7, 12), dark, body);
  tail.position.set(0, R * 0.1, -R * 0.78);
  tail.rotation.x = -2.3;

  // the head, which turns on its own
  const head = new THREE.Group();
  head.position.y = R * 2.05;
  body.add(head);
  const skull = mesh(ball(R * 0.86, 28, 20), brown, head);
  skull.scale.set(1.06, 0.92, 0.96);
  const eyes: THREE.Object3D[] = [];
  for (const side of [-1, 1]) {
    const disc = mesh(ball(R * 0.44, 22, 14), cream, head);
    disc.position.set(side * R * 0.33, R * 0.02, R * 0.6);
    disc.scale.set(1, 1, 0.42);
    const eye = new THREE.Group();
    eye.position.set(side * R * 0.33, R * 0.03, R * 0.74);
    head.add(eye);
    mesh(
      ball(R * 0.24, 20, 14),
      new THREE.MeshStandardMaterial({
        color: "#ffc83a",
        emissive: new THREE.Color("#ffb020"),
        emissiveIntensity: 0.55,
        roughness: 0.25,
      }),
      eye,
    ).scale.set(1, 1, 0.6);
    mesh(
      ball(R * 0.13, 16, 12),
      new THREE.MeshStandardMaterial({ color: "#120c08", roughness: 0.2 }),
      eye,
      0,
      0,
      R * 0.1,
    ).scale.set(1, 1, 0.5);
    // a glint, so the eyes look alive
    mesh(
      ball(R * 0.045, 8, 6),
      new THREE.MeshBasicMaterial({ color: "#ffffff" }),
      eye,
      side * R * -0.05,
      R * 0.06,
      R * 0.17,
    );
    eyes.push(eye);
    // the tufts that look like ears
    const tuft = mesh(
      new THREE.ConeGeometry(R * 0.16, R * 0.5, 10),
      dark,
      head,
    );
    tuft.position.set(side * R * 0.5, R * 0.74, -R * 0.05);
    tuft.rotation.z = -side * 0.45;
  }
  const beak = mesh(
    new THREE.ConeGeometry(R * 0.1, R * 0.26, 10),
    std("#e2a44a", { roughness: 0.5 }),
    head,
  );
  beak.position.set(0, -R * 0.2, R * 0.78);
  beak.rotation.x = Math.PI * 0.62;

  // wings, hinged at the shoulders
  const wings: THREE.Group[] = [];
  for (const side of [-1, 1]) {
    const hinge = new THREE.Group();
    hinge.position.set(side * R * 0.86, R * 1.55, -R * 0.05);
    body.add(hinge);
    const w = mesh(ball(R, 20, 14), dark, hinge);
    w.scale.set(0.3, 0.95, 0.72);
    w.position.set(side * R * 0.08, -R * 0.62, 0);
    wings.push(hinge);
  }
  // feet
  const toes = std("#e2a44a", { roughness: 0.6 });
  for (const side of [-1, 1]) {
    const foot = mesh(ball(R * 0.16, 10, 8), toes, body);
    foot.position.set(side * R * 0.36, R * 0.02, R * 0.4);
    foot.scale.set(1.2, 0.5, 1.5);
  }

  // the flight: where it started, where it's going, and how far through it is
  const from = new THREE.Vector3().copy(huk.pos);
  const to = new THREE.Vector3().copy(huk.pos);
  const bend = new THREE.Vector3();
  let fly = 1;
  let flyLen = 1;
  let turn = 0;
  root.position.copy(huk.pos);
  const prev = tmp.prev.copy(huk.pos);

  return {
    group: root,
    update: ({ t, dt, still }: Frame) => {
      const key = live.key;
      const goal = tmp.goal.fromArray(key.guide);
      const s = key.guideSize;
      const happy = key.happy * (still || 0);

      if (!live.started || still === 0) {
        huk.pos.copy(goal);
        from.copy(goal);
        to.copy(goal);
        fly = 1;
      } else if (
        to.distanceTo(goal) > 0.05 &&
        (fly >= 1 || to.distanceTo(goal) > 1.5)
      ) {
        // a new flight: up in a gentle arc, higher for longer flights
        from.copy(huk.pos);
        to.copy(goal);
        fly = 0;
        const d = from.distanceTo(to);
        flyLen = Math.min(2.2, 0.6 + d * 0.12);
        bend.set(0, Math.min(2.5, 0.3 + d * 0.25), 0);
      }
      prev.copy(huk.pos);
      if (fly < 1) {
        fly = Math.min(1, fly + dt / flyLen);
        const e = fly * fly * (3 - 2 * fly);
        huk.pos.lerpVectors(from, to, e);
        huk.pos.addScaledVector(bend, Math.sin(fly * Math.PI));
      } else huk.pos.copy(to);

      // sitting: breathing; happy: little hops
      const hop =
        happy > 0 ? Math.abs(Math.sin(t * 4.2)) * 0.12 * s * happy : 0;
      root.position.copy(huk.pos);
      root.position.y += hop;
      root.scale.setScalar(s * (1 + (still ? Math.sin(t * 2.1) * 0.012 : 0)));

      // face the way Huk flies; sitting, turn to the reader
      const moving = tmp.dir.copy(huk.pos).sub(prev);
      const speed = moving.length() / Math.max(dt, 1e-3);
      const flying = fly < 1 && speed > 0.15;
      const look = tmp.look.copy(live.eye).sub(root.position);
      const target = flying
        ? Math.atan2(moving.x, moving.z)
        : Math.atan2(look.x, look.z);
      let d = target - turn;
      d = Math.atan2(Math.sin(d), Math.cos(d));
      turn += d * (1 - Math.exp(-5 * dt));
      body.rotation.y = turn;
      body.rotation.x = flying ? 0.5 : 0;

      // the head: follows the reader a little, and after a tap swivels right round
      const tap = since("huk");
      const swivel =
        tap < 1.6 ? Math.sin((tap / 1.6) * Math.PI) * Math.PI * 0.95 : 0;
      head.rotation.y =
        swivel + (still ? Math.sin(t * 0.35) * 0.25 : 0) * (flying ? 0 : 1);
      head.rotation.z = still && !flying ? Math.sin(t * 0.5 + 1) * 0.12 : 0;

      // blinking now and then
      const b = (t * 0.27) % 1;
      const blink = b > 0.96 ? 0.15 : 1;
      for (const e of eyes) e.scale.y = blink;

      // wings: deep beats in flight, a happy flutter, folded while sitting
      const flap = flying
        ? Math.sin(t * 9) * 0.9 + 0.5
        : happy > 0
          ? (Math.sin(t * 8.4) * 0.5 + 0.5) * 0.8 * happy
          : 0.04;
      wings[0].rotation.z = -flap;
      wings[1].rotation.z = flap;

      at("huk", root.position, [0, R * 3.4 * s + 0.06 * s, 0]);
    },
  };
}
