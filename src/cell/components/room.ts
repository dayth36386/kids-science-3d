// The school lab: pale tiled floor, a long bench with cupboards underneath, a mint-green wall with tall windows,
// and shelves of glassware and pot plants. Built once; nothing in it moves.
import * as THREE from "three";
import { BENCH_D, BENCH_FROM, BENCH_TO, BENCH_Y } from "@/cell/lib/lab";
import { box, mesh, std, type Part } from "./parts";
import { tileTexture, worktopTexture } from "./textures";

/** The colour beyond the room: the wall fades into it in the distance. */
export const HORIZON = "#e4f1ec";

const WALL_Z = -1.55;
const WALL_H = 4.2;

export function roomPart(): Part {
  const group = new THREE.Group();
  const len = BENCH_TO - BENCH_FROM;
  const mid = (BENCH_TO + BENCH_FROM) / 2;

  // floor
  const floor = mesh(
    new THREE.PlaneGeometry(len + 24, 26),
    std("#ffffff", {
      map: tileTexture([(len + 24) / 1.2, 26 / 1.2]),
      roughness: 0.5,
    }),
    group,
    mid,
    0,
    WALL_Z + 13,
  );
  floor.rotation.x = -Math.PI / 2;
  floor.userData.noShadow = true;

  // the wall, a darker band along its foot, and windows full of soft daylight
  const wall = mesh(
    new THREE.PlaneGeometry(len + 24, WALL_H),
    std("#d5ebe2", { roughness: 0.95 }),
    group,
    mid,
    WALL_H / 2,
    WALL_Z,
  );
  wall.userData.noShadow = true;
  mesh(
    box(len + 24, 0.9, 0.04, 0.01),
    std("#a9d3c4", { roughness: 0.9 }),
    group,
    mid,
    0.45,
    WALL_Z + 0.02,
  );
  const frame = std("#ffffff", { roughness: 0.5 });
  const sky = new THREE.MeshBasicMaterial({ color: "#f4fbff" });
  for (let x = BENCH_FROM + 1.6; x < BENCH_TO; x += 3.6) {
    mesh(box(1.9, 1.7, 0.06, 0.02), frame, group, x, 2.65, WALL_Z + 0.03);
    const pane = mesh(
      new THREE.PlaneGeometry(1.75, 1.55),
      sky,
      group,
      x,
      2.65,
      WALL_Z + 0.07,
    );
    pane.userData.noShadow = true;
    mesh(box(0.04, 1.55, 0.04), frame, group, x, 2.65, WALL_Z + 0.08);
    mesh(box(1.75, 0.04, 0.04), frame, group, x, 2.9, WALL_Z + 0.08);
  }

  // the bench: a worktop over a row of cupboards with little round handles
  const top = mesh(
    box(len, 0.06, BENCH_D, 0.02),
    std("#ffffff", { map: worktopTexture([len / 1.5, 1]), roughness: 0.4 }),
    group,
    mid,
    BENCH_Y - 0.03,
    0,
  );
  top.userData.bench = true;
  const body = std("#f4f1ea", { roughness: 0.7 });
  const door = std("#8fc7b5", { roughness: 0.6 });
  const knob = std("#e8e2d4", { roughness: 0.3, metalness: 0.4 });
  mesh(
    box(len - 0.1, BENCH_Y - 0.14, BENCH_D - 0.14, 0.02),
    body,
    group,
    mid,
    (BENCH_Y - 0.06) / 2 + 0.02,
    -0.04,
  );
  const doors = Math.floor(len / 0.62);
  const dw = (len - 0.2) / doors;
  for (let i = 0; i < doors; i++) {
    const x = BENCH_FROM + 0.1 + dw * (i + 0.5);
    mesh(
      box(dw - 0.04, BENCH_Y - 0.24, 0.03, 0.015),
      door,
      group,
      x,
      (BENCH_Y - 0.06) / 2 + 0.02,
      BENCH_D / 2 - 0.08,
    );
    mesh(
      new THREE.SphereGeometry(0.022, 10, 8),
      knob,
      group,
      x + (i % 2 ? -1 : 1) * (dw / 2 - 0.08),
      BENCH_Y - 0.25,
      BENCH_D / 2 - 0.05,
    );
  }

  // shelves between the windows, with glassware and pot plants
  const shelf = std("#ffffff", { roughness: 0.6 });
  const glass = new THREE.MeshPhysicalMaterial({
    color: "#e8f6ff",
    roughness: 0.05,
    transparent: true,
    opacity: 0.35,
    depthWrite: false,
  });
  const liquids = ["#7cc7f0", "#f5a3c0", "#b5e27c", "#ffd27a"].map((c) =>
    std(c, { roughness: 0.3, transparent: true, opacity: 0.8 }),
  );
  const pot = std("#d9825b", { roughness: 0.8 });
  const leaf = std("#5ab26b", { roughness: 0.7 });
  let n = 0;
  for (let x = BENCH_FROM + 3.4; x < BENCH_TO - 0.5; x += 3.6) {
    for (const y of [2.05, 2.75]) {
      mesh(box(1.1, 0.04, 0.28, 0.01), shelf, group, x, y, WALL_Z + 0.16);
      for (let j = 0; j < 3; j++) {
        const px = x - 0.38 + j * 0.38;
        const k = n++ % 5;
        if (k === 4) {
          mesh(
            new THREE.CylinderGeometry(0.07, 0.055, 0.12, 14),
            pot,
            group,
            px,
            y + 0.08,
            WALL_Z + 0.16,
          );
          for (let a = 0; a < 5; a++) {
            const l = mesh(
              new THREE.SphereGeometry(0.06, 10, 8),
              leaf,
              group,
              px + Math.cos(a * 1.3) * 0.05,
              y + 0.2 + (a % 2) * 0.04,
              WALL_Z + 0.16 + Math.sin(a * 1.3) * 0.04,
            );
            l.scale.set(0.6, 1.2, 0.4);
            l.rotation.z = Math.cos(a * 1.3) * 0.6;
          }
        } else if (k % 2 === 0) {
          // a conical flask
          const h = 0.2;
          mesh(
            new THREE.CylinderGeometry(0.03, 0.09, h, 18, 1, true),
            glass,
            group,
            px,
            y + 0.02 + h / 2,
            WALL_Z + 0.16,
          );
          mesh(
            new THREE.CylinderGeometry(0.045, 0.085, 0.07, 18),
            liquids[k % 4],
            group,
            px,
            y + 0.06,
            WALL_Z + 0.16,
          );
        } else {
          // a beaker
          mesh(
            new THREE.CylinderGeometry(0.06, 0.06, 0.16, 18, 1, true),
            glass,
            group,
            px,
            y + 0.1,
            WALL_Z + 0.16,
          );
          mesh(
            new THREE.CylinderGeometry(0.056, 0.056, 0.08, 18),
            liquids[(k + 1) % 4],
            group,
            px,
            y + 0.06,
            WALL_Z + 0.16,
          );
        }
      }
    }
  }
  return { group };
}
