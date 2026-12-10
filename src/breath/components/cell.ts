// Rosy the red blood cell: a round, dimpled red disc with big friendly eyes. Rosy follows the story from station to
// station, floating beside each one; in the loops she rides round the blood vessels, filling up with oxygen at the
// lungs (the pale blue bubbles she carries) and handing it out round the body.
import * as THREE from "three";
import {
  at,
  ball,
  discGeometry,
  mesh,
  std,
  type Frame,
  type Part,
} from "./parts";
import { live, picks, since } from "./world";

export const cell = {
  pos: new THREE.Vector3().fromArray(live.key.cell),
  vel: new THREE.Vector3(),
  /** a spot a station sends Rosy to this frame instead of her key's, such as a place along a blood vessel */
  goal: null as THREE.Vector3 | null,
  /** how much oxygen she carries (0..1); a station sets it while she rides a loop, else she drifts to half full */
  o2: null as number | null,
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

export function cellPart(): Part {
  const group = new THREE.Group();
  // the body turns to face the reader; it is built facing +z
  const body = new THREE.Group();
  group.add(body);

  const red = std("#e5303f", { roughness: 0.38 });
  const white = std("#ffffff", { roughness: 0.3 });
  const ink = std("#2a0c12", { roughness: 0.3 });
  const cheek = std("#ff8fa0", { roughness: 0.6 });

  // the disc stands up on its edge, its dimpled face to the reader
  const discGeo = discGeometry(0.16, 40);
  discGeo.rotateX(Math.PI / 2);
  const disc = mesh(discGeo, red, body);

  // big friendly eyes on the rim of the dimple, rosy cheeks and a smile
  for (const s of [-1, 1]) {
    const eye = mesh(ball(0.026), white, body, s * 0.045, 0.035, 0.045);
    eye.scale.set(0.9, 1.1, 0.6);
    mesh(ball(0.015), ink, body, s * 0.047, 0.033, 0.058);
    mesh(ball(0.005, 8, 6), white, body, s * 0.042, 0.041, 0.067);
    mesh(ball(0.013, 10, 8), cheek, body, s * 0.085, -0.01, 0.04).scale.z = 0.4;
  }
  const smile = mesh(
    new THREE.TorusGeometry(0.018, 0.004, 6, 16, Math.PI),
    ink,
    body,
    0,
    -0.012,
    0.052,
  );
  smile.rotation.z = Math.PI;

  // the oxygen she carries: little pale blue bubbles stuck round her rim
  const o2Mat = std("#8fe0ff", {
    roughness: 0.15,
    emissive: "#3fb8ff",
    emissiveIntensity: 0.6,
  });
  const bubbles: THREE.Mesh[] = [];
  for (let i = 0; i < 6; i++) {
    const a = Math.PI * 0.15 + (i / 5) * Math.PI * 0.7;
    const b = mesh(
      ball(0.032, 14, 10),
      o2Mat,
      body,
      Math.cos(a) * 0.175,
      Math.sin(a) * 0.175,
      0,
    );
    b.userData.noShadow = true;
    bubbles.push(b);
  }

  picks.set(disc, "rosy");
  group.traverse((o) => (o.userData.noShadow = true));

  let yaw = 0;
  let o2 = 0.5;
  group.position.copy(cell.pos);

  return {
    group,
    update: ({ t, dt, still }: Frame) => {
      const key = live.key;
      const goal = tmp.goal.copy(cell.goal ?? tmp.goal.fromArray(key.cell));
      // a happy Rosy loops the loop
      if (key.happy > 0.01 && !cell.goal) {
        const a = t * 2.2 * (still || 0.3);
        goal.x += Math.cos(a) * 0.25 * key.happy;
        goal.y += Math.sin(a) * 0.18 * key.happy;
      }

      // drift towards the goal like a spring that settles without overshooting; riding a vessel she keeps up closely
      const w = cell.goal ? 9 : 3.6;
      const acc = tmp.acc
        .subVectors(goal, cell.pos)
        .multiplyScalar(w * w)
        .addScaledVector(cell.vel, -2 * w);
      cell.vel.addScaledVector(acc, dt);
      const speed = cell.vel.length();
      if (speed > 4) cell.vel.multiplyScalar(4 / speed);
      if (!live.started || still === 0) {
        cell.pos.copy(goal);
        cell.vel.set(0, 0, 0);
      } else cell.pos.addScaledVector(cell.vel, dt);

      // a gentle bob while floating
      const bob = cell.goal ? 0 : Math.sin(t * 1.9) * 0.03 * still;
      group.position.copy(cell.pos);
      group.position.y += bob;
      group.scale.setScalar(key.cellSize);
      at("rosy", group.position, [0, 0.24 * key.cellSize, 0]);

      // face the reader, leaning into the way she drifts
      const look = tmp.look.copy(live.eye).sub(group.position);
      yaw = turn(yaw, Math.atan2(look.x, look.z), 4, dt);
      const lean = Math.max(-0.5, Math.min(0.5, cell.vel.x * 0.25));
      // a tap sends Rosy into a flip
      const tap = since("rosy");
      const flip = tap < 0.8 ? (tap / 0.8) * Math.PI * 2 : 0;
      body.rotation.set(
        Math.sin(t * 1.3) * 0.08 * still + flip,
        yaw,
        -lean + Math.sin(t * 1.1) * 0.06 * still,
        "YXZ",
      );

      // the oxygen bubbles fill up and empty
      const want = cell.o2 ?? 0.5;
      o2 += (want - o2) * (1 - Math.exp(-6 * dt));
      bubbles.forEach((b, i) => {
        const show = Math.min(1, Math.max(0, o2 * bubbles.length - i));
        b.visible = show > 0.02;
        b.scale.setScalar(0.3 + 0.7 * show);
      });
    },
  };
}
