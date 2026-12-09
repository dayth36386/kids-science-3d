// Kit the kite: a red paper diamond with a smiling face, two bamboo sticks across its back, and a long tail of
// paper bows. Kit flies from station to station, leans and bobs in the wind, and its tail always streams the way
// the wind is blowing, so wherever Kit is, it shows the wind. A tap sends Kit into a loop-the-loop.
import * as THREE from "three";
import { kiteTexture } from "./textures";
import { at, mesh, std, type Frame, type Part } from "./parts";
import { air, live, since } from "./world";

export const kit = {
  pos: new THREE.Vector3().fromArray(live.key.guide),
  vel: new THREE.Vector3(),
  /** a spot a station sends Kit to this frame instead of the key's */
  goal: null as THREE.Vector3 | null,
};
const tmp = {
  goal: new THREE.Vector3(),
  acc: new THREE.Vector3(),
  look: new THREE.Vector3(),
  pull: new THREE.Vector3(),
  d: new THREE.Vector3(),
};

/** Half the kite's height and width, in metres. */
const H = 0.26;
const W = 0.19;
/** The tail: how many links, and how long each one is. */
const LINKS = 9;
const LINK = 0.07;

/** The kite, facing +z with its nose up: the paper diamond, its sticks, and the bows for its tail. */
export function kiteModel() {
  const group = new THREE.Group();
  const body = new THREE.Group();
  group.add(body);

  // the diamond, its texture's square cut to the four points
  const shape = new THREE.Shape();
  shape.moveTo(0, H);
  shape.lineTo(W, H * 0.18);
  shape.lineTo(0, -H);
  shape.lineTo(-W, H * 0.18);
  shape.closePath();
  const geo = new THREE.ShapeGeometry(shape);
  const uv = geo.attributes.uv;
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++)
    uv.setXY(i, (pos.getX(i) + W) / (2 * W), (pos.getY(i) + H) / (2 * H));
  const paper = new THREE.MeshStandardMaterial({
    map: kiteTexture(),
    roughness: 0.75,
    side: THREE.DoubleSide,
  });
  // a little bow outwards, as the wind fills the paper
  const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i) / W;
    p.setZ(i, -0.03 * x * x);
  }
  geo.computeVertexNormals();
  mesh(geo, paper, body);

  // two bamboo sticks across the back
  const bamboo = std("#c9a46a", { roughness: 0.6 });
  const spine = mesh(
    new THREE.CylinderGeometry(0.0045, 0.0045, H * 2, 6),
    bamboo,
    body,
    0,
    0,
    -0.008,
  );
  spine.userData.noShadow = true;
  const cross = new THREE.Mesh(
    new THREE.CylinderGeometry(0.0045, 0.0045, W * 2, 6),
    bamboo,
  );
  cross.rotation.z = Math.PI / 2;
  cross.position.set(0, H * 0.18, -0.02);
  body.add(cross);

  // the tail: a thin line through little paper bows, in the room's own frame so it can trail behind
  const tail = new THREE.Group();
  const bowMat = std("#ffd23f", {
    roughness: 0.7,
    side: THREE.DoubleSide,
  });
  const bowMat2 = std("#2f7fd6", {
    roughness: 0.7,
    side: THREE.DoubleSide,
  });
  const bowGeo = new THREE.BufferGeometry();
  bowGeo.setAttribute(
    "position",
    new THREE.Float32BufferAttribute(
      [
        0, 0, 0, -0.045, 0.022, 0, -0.045, -0.022, 0, 0, 0, 0, 0.045, -0.022, 0,
        0.045, 0.022, 0,
      ],
      3,
    ),
  );
  bowGeo.computeVertexNormals();
  const bows: THREE.Mesh[] = [];
  for (let i = 0; i < LINKS; i++) {
    const b = new THREE.Mesh(bowGeo, i % 2 ? bowMat2 : bowMat);
    b.scale.setScalar(0.8 + 0.2 * (1 - i / LINKS));
    tail.add(b);
    bows.push(b);
  }
  const lineGeo = new THREE.BufferGeometry();
  lineGeo.setAttribute(
    "position",
    new THREE.BufferAttribute(new Float32Array((LINKS + 1) * 3), 3),
  );
  const line = new THREE.Line(
    lineGeo,
    new THREE.LineBasicMaterial({ color: "#5a4a3a" }),
  );
  line.frustumCulled = false;
  tail.add(line);

  return { group, body, tail, bows, line };
}

export function guidePart(): Part {
  const { group, body, tail, bows, line } = kiteModel();
  const root = new THREE.Group();
  root.add(group, tail);
  root.traverse((o) => (o.userData.noShadow = true));

  // the tail's links, in room space: where each was and where it is
  const links = Array.from({ length: LINKS + 1 }, () => new THREE.Vector3());
  const prev = links.map((v) => v.clone());
  let settled = false;
  let roll = 0;
  let yaw = 0;
  group.position.copy(kit.pos);

  return {
    group: root,
    update: ({ t, dt, still }: Frame) => {
      const key = live.key;
      const goal = tmp.goal.copy(kit.goal ?? tmp.goal.fromArray(key.guide));
      // a happy Kit swoops round in a figure of eight
      if (key.happy > 0.01 && !kit.goal) {
        const a = t * 1.8 * (still || 0.3);
        goal.x += Math.sin(a) * 0.5 * key.happy;
        goal.y += Math.sin(a * 2) * 0.18 * key.happy;
      }

      // fly towards the goal like a spring that settles without overshooting, but no faster than a kite can
      const w = 3.2;
      const acc = tmp.acc
        .subVectors(goal, kit.pos)
        .multiplyScalar(w * w)
        .addScaledVector(kit.vel, -2 * w);
      kit.vel.addScaledVector(acc, dt);
      const speed = kit.vel.length();
      if (speed > 9) kit.vel.multiplyScalar(9 / speed);
      if (!live.started || still === 0) {
        kit.pos.copy(goal);
        kit.vel.set(0, 0, 0);
      } else kit.pos.addScaledVector(kit.vel, dt);

      // the wind tugs Kit about: a sway that grows with the wind, and a gentle bob even in a calm
      const gust = Math.abs(air.wind);
      const sway = still ? Math.sin(t * 1.3) * (0.04 + 0.08 * gust) : 0;
      const bob = still ? Math.sin(t * 2.1) * 0.03 : 0;
      group.position.copy(kit.pos);
      group.position.x += sway * key.guideSize;
      group.position.y += bob * key.guideSize + Math.min(speed * 0.04, 0.3);
      group.scale.setScalar(key.guideSize);
      at("kit", group.position, [0, (H + 0.1) * key.guideSize, 0]);

      // face the reader, leaning over with the wind and the way Kit is flying
      const look = tmp.look.copy(live.eye).sub(group.position);
      const want = Math.atan2(look.x, look.z);
      yaw += (want - yaw) * (1 - Math.exp(-4 * dt));
      const lean =
        -air.wind * 0.35 -
        kit.vel.x * 0.06 +
        (still ? Math.sin(t * 1.7) * 0.08 : 0);
      roll += (lean - roll) * (1 - Math.exp(-3 * dt));
      // a tap sends Kit round in a loop-the-loop
      const tap = since("kit");
      const loop = tap < 1 ? smoothstep(tap) * Math.PI * 2 : 0;
      body.rotation.set(-0.25 + loop, yaw, roll, "YXZ");

      // the tail hangs from the kite's bottom point and streams downwind
      const s = key.guideSize;
      const tipLocal = tmp.d.set(0, -H, 0).applyEuler(body.rotation);
      const tip = tipLocal.multiplyScalar(s).add(group.position);
      if (!settled || still === 0) {
        for (let i = 0; i <= LINKS; i++) {
          links[i].copy(tip).y -= i * LINK * s;
          links[i].x += air.wind * i * LINK * s * 0.8;
          prev[i].copy(links[i]);
        }
        settled = live.started;
      }
      links[0].copy(tip);
      prev[0].copy(tip);
      const drag = tmp.pull.set(
        air.wind * 2.6 + Math.sin(t * 3.1) * 0.6 * gust,
        -3.2 + gust * 1.5,
        Math.sin(t * 2.3) * 0.5,
      );
      for (let i = 1; i <= LINKS; i++) {
        const v = links[i];
        const vel = tmp.acc.subVectors(v, prev[i]).multiplyScalar(0.9);
        prev[i].copy(v);
        v.add(vel).addScaledVector(drag, dt * dt * s);
      }
      for (let k = 0; k < 3; k++)
        for (let i = 1; i <= LINKS; i++) {
          const d = tmp.d.subVectors(links[i], links[i - 1]);
          const len = d.length() || 1;
          links[i].copy(links[i - 1]).addScaledVector(d, (LINK * s) / len);
        }
      const p = line.geometry.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i <= LINKS; i++)
        p.setXYZ(i, links[i].x, links[i].y, links[i].z);
      p.needsUpdate = true;
      line.geometry.computeBoundingSphere();
      for (let i = 0; i < LINKS; i++) {
        const b = bows[i];
        b.position.copy(links[i + 1]);
        b.scale.setScalar(s * (0.8 + 0.2 * (1 - i / LINKS)));
        b.lookAt(live.eye);
        b.rotateZ(Math.sin(t * 6 + i) * 0.4 * (still || 0));
      }
    },
  };
}

function smoothstep(x: number) {
  const t = Math.min(1, Math.max(0, x));
  return t * t * (3 - 2 * t);
}
