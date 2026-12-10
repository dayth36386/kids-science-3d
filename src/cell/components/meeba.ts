// Meeba, a little amoeba with big friendly eyes: a soft, see-through blob of sea-green jelly that never quite keeps
// its shape, with her round nucleus floating inside. She drifts beside each bench, and wobbles when tapped.
import * as THREE from "three";
import { mergeVertices } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { at, ball, mesh, std, type Frame, type Part } from "./parts";
import { live, picks, since } from "./world";

const meeba = {
  pos: new THREE.Vector3().fromArray(live.key.meeba),
  vel: new THREE.Vector3(),
};

const tmp = {
  goal: new THREE.Vector3(),
  acc: new THREE.Vector3(),
  look: new THREE.Vector3(),
  v: new THREE.Vector3(),
};

/** Turns `from` towards `to` (radians) the short way round, at `rate` per second. */
function turn(from: number, to: number, rate: number, dt: number) {
  let d = to - from;
  d = Math.atan2(Math.sin(d), Math.cos(d));
  return from + d * (1 - Math.exp(-rate * dt));
}

const R = 0.17;

export function meebaPart(): Part {
  const group = new THREE.Group();
  const body = new THREE.Group();
  group.add(body);

  // the jelly: a blob whose surface ripples, drawn after what's inside it
  // welded, so the ripples shade smoothly
  const geo = mergeVertices(
    new THREE.IcosahedronGeometry(R, 4)
      .deleteAttribute("normal")
      .deleteAttribute("uv"),
  );
  const rest = Float32Array.from(geo.attributes.position.array);
  const jelly = new THREE.MeshPhysicalMaterial({
    color: "#7fdcc4",
    roughness: 0.18,
    clearcoat: 1,
    clearcoatRoughness: 0.2,
    transparent: true,
    opacity: 0.72,
    depthWrite: false,
  });
  const blob = mesh(geo, jelly, body);
  blob.renderOrder = 2;
  // her nucleus and a few food bubbles, seen through the jelly
  mesh(
    ball(0.055),
    std("#3d8f86", { roughness: 0.4 }),
    body,
    -0.04,
    -0.03,
    -0.03,
  );
  const bubbles = [
    mesh(
      ball(0.02, 10, 8),
      std("#f7d77a", { roughness: 0.4 }),
      body,
      0.06,
      -0.07,
      -0.02,
    ),
    mesh(
      ball(0.014, 10, 8),
      std("#f3a2a0", { roughness: 0.4 }),
      body,
      -0.08,
      0.04,
      -0.05,
    ),
  ];

  const white = std("#ffffff", { roughness: 0.3 });
  const ink = std("#17322f", { roughness: 0.3 });
  const cheek = std("#ff9aa8", { roughness: 0.6 });
  for (const s of [-1, 1]) {
    const eye = mesh(ball(0.036), white, body, s * 0.055, 0.045, R * 0.86);
    eye.scale.set(0.85, 1.1, 0.5);
    mesh(ball(0.021), ink, body, s * 0.055, 0.042, R * 0.86 + 0.016);
    mesh(ball(0.007, 8, 6), white, body, s * 0.049, 0.054, R * 0.86 + 0.03);
    mesh(ball(0.018, 10, 8), cheek, body, s * 0.1, -0.005, R * 0.8).scale.z =
      0.35;
  }
  const smile = mesh(
    new THREE.TorusGeometry(0.024, 0.006, 6, 16, Math.PI),
    ink,
    body,
    0,
    -0.0,
    R * 0.93,
  );
  smile.rotation.z = Math.PI;

  body.traverse((o) => {
    if (o instanceof THREE.Mesh) picks.set(o, "meeba");
  });
  group.traverse((o) => (o.userData.noShadow = true));

  const pos = geo.attributes.position as THREE.BufferAttribute;
  let yaw = 0;
  group.position.copy(meeba.pos);

  return {
    group,
    update: ({ t, dt, still }: Frame) => {
      const key = live.key;
      const goal = tmp.goal.fromArray(key.meeba);
      if (key.happy > 0.01) {
        const a = t * 2.2 * (still || 0.3);
        goal.x += Math.cos(a) * 0.3 * key.happy;
        goal.y += Math.sin(a) * 0.2 * key.happy;
      }
      // drift towards the goal like a spring that settles without overshooting
      const w = 3.4;
      const acc = tmp.acc
        .subVectors(goal, meeba.pos)
        .multiplyScalar(w * w)
        .addScaledVector(meeba.vel, -2 * w);
      meeba.vel.addScaledVector(acc, dt);
      const speed = meeba.vel.length();
      if (speed > 6) meeba.vel.multiplyScalar(6 / speed);
      if (!live.started || still === 0) {
        meeba.pos.copy(goal);
        meeba.vel.set(0, 0, 0);
      } else meeba.pos.addScaledVector(meeba.vel, dt);

      group.position.copy(meeba.pos);
      group.position.y += Math.sin(t * 1.7) * 0.03 * still;
      group.scale.setScalar(key.meebaSize);
      at("meeba", group.position, [0, 0.26 * key.meebaSize, 0]);

      // the jelly ripples, more after a tap, and stretches the way she drifts
      const tap = since("meeba");
      const shake = tap < 1.6 ? Math.exp(-tap * 2.5) : 0;
      const amp = 0.06 * still + 0.25 * shake;
      const lead = tmp.v.copy(meeba.vel).multiplyScalar(0.12);
      for (let i = 0; i < pos.count; i++) {
        const x = rest[i * 3];
        const y = rest[i * 3 + 1];
        const z = rest[i * 3 + 2];
        const n =
          Math.sin(x * 19 + t * 2.1) * Math.sin(y * 17 + t * 1.7) +
          Math.sin(z * 23 - t * 2.6 + tap * 14 * shake) * 0.6;
        // the side she drifts towards bulges out: a pseudopod
        const reach = Math.max(0, (x * lead.x + y * lead.y + z * lead.z) / R);
        const k = 1 + amp * n + Math.min(reach, 0.4);
        pos.setXYZ(i, x * k, y * k * 0.92, z * k);
      }
      pos.needsUpdate = true;
      geo.computeVertexNormals();
      bubbles[0].position.y = -0.07 + Math.sin(t * 1.3) * 0.015 * still;
      bubbles[1].position.x = -0.08 + Math.sin(t * 1.1 + 1) * 0.015 * still;

      // face the reader
      const look = tmp.look.copy(live.eye).sub(group.position);
      yaw = turn(yaw, Math.atan2(look.x, look.z), 4, dt);
      body.rotation.set(
        Math.sin(t * 1.3) * 0.06 * still,
        yaw,
        Math.sin(t * 1.1) * 0.05 * still - meeba.vel.x * 0.15,
        "YXZ",
      );
      const squash = 1 + Math.sin(tap * 18) * 0.15 * shake;
      body.scale.set(squash, 1 / squash, squash);
    },
  };
}
