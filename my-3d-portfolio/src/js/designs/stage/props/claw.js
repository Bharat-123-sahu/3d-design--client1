import * as THREE from "three";
import { Parts } from "../../../three/toys/parts.js";
import { createToyMaterial } from "../../../three/toys/toyMaterial.js";
import { dials, release } from "./kit.js";

const STEEL = "#dfe6f2", RED = "#ff4d5e", YELLOW = "#ffd93b";

const sprites = {
  heart: [["0110110", "1211111", "1111111", "0111110", "0011100", "0001000"], { 1: "#ff3b57", 2: "#ffc2cb" }],
  star: [["000010000", "000111000", "000111000", "111111111", "011211210", "001111100", "011111110", "011101110", "110000011"], { 1: "#ffd21f", 2: "#4a2a00" }],
  coin: [["011110", "122221", "121121", "121121", "122221", "011110"], { 1: "#ffb300", 2: "#ffe680" }],
  gem: [["0111110", "1213121", "1121211", "0112110", "0011100", "0001000"], { 1: "#24b6ff", 2: "#a5ecff", 3: "#ffffff" }],
  key: [["011100", "110111", "011100", "001000", "001100", "001000", "001110"], { 1: "#31d17a" }],
  ghost: [["0111110", "1111111", "1231231", "1221221", "1111111", "1111111", "1010101"], { 1: "#a98bff", 2: "#ffffff", 3: "#1d1030" }],
};
/** A sprite given thickness: one cube per pixel. */
function voxels([rows, colors], material) {
  const p = new Parts();
  const w = rows[0].length;
  rows.forEach((row, y) =>
    [...row].forEach((c, x) => {
      if (!+c) return;
      const cube = new THREE.BoxGeometry(0.98, 0.98, 1.5).translate(x - (w - 1) / 2, (rows.length - 1) / 2 - y, 0);
      p.add(cube, colors[c], { gloss: 0.35, glow: 0.4 });
    }),
  );
  const mesh = p.build(material);
  mesh.scale.setScalar(0.082);
  return mesh;
}

/** A claw machine: steel fingers hold the orb, prizes float round it. */
export function createClaw() {
  const group = new THREE.Group();
  const material = createToyMaterial();
  const crane = new THREE.Group();
  crane.position.y = 1.5;
  group.add(crane);

  const head = new Parts();
  for (let i = 0; i < 26; i++) head.ring([0, 0.62 + i * 0.16, 0], 0.085, 0.03, i % 2 ? STEEL : "#aeb8ca", { metal: 0.6, sides: 14, turn: [0, (i % 2) * 1.57, 0] });
  head.drum([0, 0.36, 0], 0.34, 0.3, RED);
  head.drum([0, 0.53, 0], 0.22, 0.1, YELLOW);
  head.drum([0, 0.2, 0], 0.48, 0.12, YELLOW);
  head.drum([0, 0.06, 0], 0.4, 0.18, STEEL, { metal: 0.7 });
  for (let i = 0; i < 10; i++) head.blob([Math.cos(i * 0.628) * 0.48, 0.2, Math.sin(i * 0.628) * 0.48], [0.045, 0.045, 0.045], i % 2 ? "#fffbe0" : RED, { detail: 8, glow: i % 2 ? 0.8 : 0.2 });
  crane.add(head.build(material));

  const f = new Parts();
  f.drum([0, 0, 0], 0.12, 0.2, RED, { turn: [Math.PI / 2, 0, 0] });
  // A finger hugs the orb: out over the shoulder, then back under.
  const points = Array.from({ length: 13 }, (_, i) => {
    const a = 1.25 - (i / 12) * 1.9;
    return [Math.cos(a) * 1.2 - 0.36, Math.sin(a) * 1.2 - 1.2, 0];
  });
  f.wire([[0, 0, 0], ...points], 0.075, STEEL, { metal: 0.75, steps: 40 });
  f.blob(points.at(-1), [0.15, 0.12, 0.14], RED, { turn: [0, 0, 0.5] });
  f.blob(points[5], [0.11, 0.11, 0.11], YELLOW);
  const finger = f.build(material);
  const fingers = [0.5, 1.5, 2.5, 3.5].map((k) => {
    const hinge = new THREE.Group();
    hinge.rotation.y = (k * Math.PI) / 2;
    const arm = finger.clone();
    arm.position.x = 0.36;
    hinge.add(arm);
    crane.add(hinge);
    return arm;
  });

  const prizes = Object.values(sprites).map((sprite, i) => {
    const mesh = voxels(sprite, material);
    mesh.userData = { a: (i / 6) * Math.PI * 2, r: 1.75 + (i % 2) * 0.35, y: ((i * 0.37) % 1) * 1.5 - 0.75 };
    group.add(mesh);
    return mesh;
  });

  let grip = 0;
  let turn = 0;
  return {
    group,
    angle: [0.1, 0.35, 0],
    fade: dials(group),
    update(delta, elapsed, push) {
      turn += delta * (0.28 + push * 1.4);
      // A hard knock loosens the fingers for a moment.
      grip += (Math.min(1, push * 0.6) - grip) * (1 - Math.exp(-delta * 7));
      crane.rotation.z = Math.sin(elapsed * 1.3) * 0.035;
      fingers.forEach((arm, i) => (arm.rotation.z = 0.03 + Math.sin(elapsed * 1.7 + i) * 0.012 + grip * 0.26));
      for (const prize of prizes) {
        const { a, r, y } = prize.userData;
        // Twelve frames a second, like the hardware it came from.
        const t = Math.floor((turn + a) * 12) / 12;
        prize.position.set(Math.cos(t) * r * 1.2, y + Math.round(Math.sin(elapsed * 2 + a * 3) * 3) * 0.04, Math.sin(t) * r);
        // Rocks instead of spinning, so it can always be read.
        prize.rotation.y = Math.round(Math.sin(elapsed * 1.6 + a) * 5) * 0.13;
      }
    },
    dispose: () => release(group),
  };
}
