import * as THREE from "three";
import { Parts } from "../../../three/toys/parts.js";
import { createToyMaterial } from "../../../three/toys/toyMaterial.js";
import { decal, dials, release } from "./kit.js";

const RED = "#d3122f", YELLOW = "#ffc914", TEAL = "#00958c", PINK = "#ff3d7f", BLUE = "#1f5fd0", WHITE = "#fff6e2", DARK = "#1c1a22";

function flower(pen, x, y, r, rings) {
  for (const [color, n, k] of rings) {
    pen.fillStyle = color;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      pen.beginPath();
      pen.ellipse(x + Math.cos(a) * r * k * 0.55, y + Math.sin(a) * r * k * 0.55, r * k * 0.46, (r * k * 1.8) / n, a, 0, Math.PI * 2);
      pen.fill();
    }
  }
  pen.fillStyle = YELLOW;
  pen.beginPath();
  pen.arc(x, y, r * 0.2, 0, Math.PI * 2);
  pen.fill();
}
const lotus = [[WHITE, 12, 1], [PINK, 12, 0.82], [YELLOW, 8, 0.52], [RED, 8, 0.32]];

/** The painted side board: flowers, vines and the line every truck carries. */
function board(pen, w, h) {
  pen.fillStyle = TEAL;
  pen.fillRect(0, 0, w, h);
  pen.fillStyle = RED;
  pen.fillRect(0, 0, w, h * 0.1);
  pen.fillRect(0, h * 0.9, w, h * 0.1);
  for (let i = 0; i < w / 32; i++) {
    pen.fillStyle = i % 2 ? YELLOW : WHITE;
    for (const y of [h * 0.1, h * 0.9]) {
      pen.beginPath();
      pen.arc(i * 32 + 16, y, 11, 0, Math.PI * 2);
      pen.fill();
    }
  }
  for (const x of [w * 0.09, w * 0.91]) {
    flower(pen, x, h * 0.5, h * 0.3, lotus);
    pen.fillStyle = "#7ede6a";
    for (const s of [-1, 1]) {
      pen.beginPath();
      pen.ellipse(x + s * h * 0.36, h * 0.72, h * 0.13, h * 0.05, s * 0.5, 0, Math.PI * 2);
      pen.fill();
    }
  }
  pen.font = `400 ${h * 0.46}px Shrikhand, "Arial Black", sans-serif`;
  pen.textAlign = "center";
  pen.textBaseline = "middle";
  pen.lineJoin = "round";
  for (const [color, width] of [[DARK, h * 0.13], [RED, h * 0.07]]) {
    pen.strokeStyle = color;
    pen.lineWidth = width;
    pen.strokeText("Horn OK Please", w / 2, h * 0.53, w * 0.66);
  }
  pen.fillStyle = YELLOW;
  pen.fillText("Horn OK Please", w / 2, h * 0.53, w * 0.66);
}
function visor(pen, w, h) {
  pen.fillStyle = YELLOW;
  pen.fillRect(0, 0, w, h);
  pen.fillStyle = RED;
  pen.fillRect(0, 0, w, h * 0.12);
  pen.fillRect(0, h * 0.88, w, h * 0.12);
  pen.font = `400 ${h * 0.56}px Shrikhand, "Arial Black", sans-serif`;
  pen.textAlign = "center";
  pen.textBaseline = "middle";
  pen.fillText("Shubh Yatra", w / 2, h * 0.54, w * 0.9);
}

/**
 * A hand-painted truck with the sticker orb as its load. The orb has radius 1 at
 * the origin; the truck faces +x.
 */
export function createTruck() {
  const group = new THREE.Group();
  const material = createToyMaterial();
  const body = new THREE.Group();
  group.add(body);

  const p = new Parts();
  // Chassis and the bed the orb sits in.
  p.box([0.45, -1.22, 0], [4.5, 0.2, 1.5], DARK, { round: 0.05 });
  p.box([-0.25, -1.04, 0], [3.1, 0.16, 2.1], RED, { round: 0.05 });
  for (const z of [-1.02, 1.02]) p.box([-0.25, -0.72, z], [3.1, 0.62, 0.1], TEAL, { round: 0.04 });
  p.box([-1.78, -0.72, 0], [0.1, 0.62, 2.1], YELLOW, { round: 0.04 });
  for (const x of [-1.76, -0.75, 0.25, 1.28]) for (const z of [-1.05, 1.05]) p.box([x, -0.66, z], [0.12, 0.86, 0.1], x === 0.25 || x === -0.75 ? PINK : YELLOW, { round: 0.04 });
  // Straw under the load, so it does not roll.
  for (let i = 0; i < 26; i++) {
    const a = (i / 26) * Math.PI * 2;
    p.blob([Math.cos(a) * (0.82 + (i % 3) * 0.16) - 0.05, -0.88, Math.sin(a) * 0.72], [0.24, 0.13, 0.17], i % 2 ? "#e8b23a" : "#f6cf62", { detail: 10, gloss: 0.1 });
  }
  // Cab: round-shouldered, with the crown board above the glass.
  p.box([2.02, -0.28, 0], [1.24, 1.7, 2.0], RED, { round: 0.2 });
  p.box([2.5, -0.78, 0], [0.62, 0.74, 1.84], RED, { round: 0.16 });
  p.box([1.98, 0.62, 0], [1.36, 0.16, 2.16], YELLOW, { round: 0.06 });
  p.box([2.66, 0.12, 0], [0.04, 0.62, 1.66], "#8fd6f0", { round: 0.02, gloss: 1 });
  p.box([2.685, 0.12, 0], [0.04, 0.62, 0.05], YELLOW, { round: 0.01 });
  for (const z of [-1.005, 1.005]) {
    p.box([2.12, 0.1, z], [0.66, 0.56, 0.03], "#8fd6f0", { round: 0.012, gloss: 1 });
    p.box([2.12, -0.25, z], [0.84, 0.07, 0.05], YELLOW, { round: 0.02 });
    p.plate([2.1, -0.66, z], (shape) => { for (let i = 0; i <= 48; i++) { const a = (i / 48) * Math.PI * 2; const r = 0.2 + 0.07 * Math.abs(Math.cos(a * 4)); shape[i ? "lineTo" : "moveTo"](Math.cos(a) * r, Math.sin(a) * r); } }, 0.03, YELLOW, { bevel: 0.01 });
    p.drum([2.1, -0.66, z], 0.11, 0.07, PINK, { turn: [Math.PI / 2, 0, 0] });
  }
  // Grille, lamps, bumper.
  for (let i = 0; i < 5; i++) p.box([2.83, -0.98 + i * 0.1, 0], [0.04, 0.045, 1.0], i % 2 ? YELLOW : WHITE, { round: 0.015 });
  for (const z of [-0.72, 0.72]) {
    p.drum([2.82, -0.78, z], 0.17, 0.09, YELLOW, { turn: [0, 0, Math.PI / 2] });
    p.drum([2.86, -0.78, z], 0.125, 0.07, "#fff7cf", { turn: [0, 0, Math.PI / 2], glow: 0.9 });
  }
  p.box([2.86, -1.2, 0], [0.16, 0.18, 2.1], YELLOW, { round: 0.06 });
  for (let i = 0; i < 6; i++) p.box([2.945, -1.2, -0.85 + i * 0.34], [0.02, 0.17, 0.12], DARK, { round: 0.01, turn: [0.5, 0, 0] });
  // Marigold garland across the front, horns and a flag or two on top.
  for (let i = 0; i <= 14; i++) {
    const v = i / 14;
    p.blob([2.76, 0.44 - Math.sin(v * Math.PI) * 0.22, -0.86 + v * 1.72], [0.075, 0.075, 0.075], i % 2 ? "#ff8a1a" : YELLOW, { detail: 10, gloss: 0.1 });
  }
  for (const z of [-0.3, 0.3]) p.rod([1.9, 0.78, z], [2.55, 0.84, z], 0.035, 0.11, "#f0c75a", { metal: 0.9 });
  for (const z of [-0.95, 0.95]) {
    p.rod([1.4, 0.68, z], [1.4, 1.28, z], 0.018, 0.018, WHITE);
    p.box([1.22, 1.16, z], [0.36, 0.2, 0.02], z > 0 ? PINK : BLUE, { round: 0.008 });
  }
  p.drum([0.5, -1.36, 0.86], 0.17, 0.6, "#8f97a3", { turn: [0, 0, Math.PI / 2], metal: 0.6 });
  body.add(p.build(material));

  const side = new THREE.PlaneGeometry(2.96, 0.5);
  const boards = [1.075, -1.075].map((z) => {
    const art = decal(1536, 260, board, side);
    art.mesh.position.set(-0.25, -0.71, z + Math.sign(z) * 0.03);
    if (z < 0) art.mesh.rotation.y = Math.PI;
    body.add(art.mesh);
    return art;
  });
  const crown = decal(640, 150, visor, new THREE.PlaneGeometry(1.9, 0.36));
  crown.mesh.position.set(2.69, 0.72, 0);
  crown.mesh.rotation.set(0, Math.PI / 2, 0);
  body.add(crown.mesh);
  document.fonts?.load("400 40px Shrikhand").then(() => [...boards, crown].forEach((art) => art.draw()), () => {});

  // Three axles that really turn.
  const w = new Parts();
  for (const z of [-0.86, 0.86]) {
    w.drum([0, 0, z], 0.43, 0.34, DARK, { turn: [Math.PI / 2, 0, 0], gloss: 0.2 });
    w.ring([0, 0, z + Math.sign(z) * 0.14], 0.33, 0.07, DARK, { gloss: 0.2 });
    w.drum([0, 0, z + Math.sign(z) * 0.1], 0.27, 0.2, YELLOW, { turn: [Math.PI / 2, 0, 0] });
    w.drum([0, 0, z + Math.sign(z) * 0.17], 0.1, 0.16, RED, { turn: [Math.PI / 2, 0, 0] });
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      w.blob([Math.cos(a) * 0.185, Math.sin(a) * 0.185, z + Math.sign(z) * 0.2], [0.055, 0.055, 0.03], i % 2 ? PINK : WHITE, { detail: 8 });
    }
  }
  const wheel = w.build(material);
  const wheels = [-1.12, -0.16, 2.1].map((x) => {
    const axle = wheel.clone();
    axle.position.set(x, -1.5, 0);
    group.add(axle);
    return axle;
  });

  let roll = 0;
  let speed = 0;
  return {
    group,
    angle: [0.1, -0.55, 0],
    fade: dials(group),
    /** `push` is how hard the visitor is scrolling or flicking the orb. */
    update(delta, elapsed, push) {
      speed += (1.6 + push * 5 - speed) * (1 - Math.exp(-delta * 4));
      roll -= speed * delta * 2;
      wheels.forEach((axle) => (axle.rotation.z = roll));
      const jolt = 0.012 + Math.min(0.05, Math.abs(push) * 0.02);
      body.position.y = Math.abs(Math.sin(elapsed * 9)) * jolt;
      body.rotation.z = Math.sin(elapsed * 5.3) * jolt * 0.5 + (speed - 1.6) * 0.004;
    },
    dispose: () => release(group),
  };
}
