import * as THREE from "three";
import { Parts, heart, star } from "./parts.js";

/**
 * One instantly readable object per page: a house for Home, a post box for
 * Contact, and so on. Origin is where the guide stands, facing +Z; the object
 * sits behind it, within about 2 units wide and 1.8 high so the corner view
 * can frame both. Each builder returns moving pieces as `animate(time)`.
 */
const metal = { metal: 0.85, gloss: 1 };
const matte = { gloss: 0.15 };
const lit = (glow = 0.8) => ({ glow, gloss: 0.3 });
const HALF = Math.PI / 2;

const base = (p, color, accent, radius = 1.22, z = -0.55) =>
  p.drum([0, 0.022, z], radius, 0.044, color, { ...matte, sides: 64 })
    .ring([0, 0.046, z], radius - 0.035, 0.016, accent, { turn: [HALF], sides: 72, glow: 0.6 });

const bush = (p, x, z, s, color = "#3fa05a") =>
  p.blob([x, s * 0.72, z], [s, s * 0.86, s], color, matte)
    .blob([x + s * 0.7, s * 0.55, z + s * 0.2], [s * 0.66, s * 0.6, s * 0.66], "#56b86c", matte);

function home(p, piece) {
  base(p, "#5f9c68", "#ffd98a");
  const wall = "#fff1dc";
  const roof = "#e4573d";
  const z = -1.05;
  // Path to the door.
  for (const [x, dz] of [[0, 0.5], [0.04, 0.74], [-0.03, 0.97]]) p.drum([x, 0.05, z + dz], 0.13 - dz * 0.02, 0.022, "#e9dcc4", matte);
  p.box([0, 0.44, z], [1.16, 0.8, 0.8], wall, { round: 0.04, ...matte })
    .plate([0, 0.82, z], (s) => { s.moveTo(-0.57, 0); s.lineTo(0, 0.5); s.lineTo(0.57, 0); s.closePath(); }, 0.74, wall, { bevel: 0.01, ...matte });
  for (const s of [-1, 1]) {
    p.box([s * 0.345, 1.1, z], [0.9, 0.09, 1.02], roof, { round: 0.04, turn: [0, 0, s * -0.715], gloss: 0.35 });
    for (let i = 0; i < 3; i++) {
      const t = 0.24 + i * 0.27;
      p.box([s * (0.035 + t * 0.755), 1.385 - t * 0.655, z], [0.035, 0.035, 1.03], "#c8432b", { round: 0.015, turn: [0, 0, s * -0.715] });
    }
  }
  p.box([0.36, 1.4, z - 0.12], [0.17, 0.42, 0.17], "#b9674a", matte).box([0.36, 1.62, z - 0.12], [0.22, 0.06, 0.22], "#fff1dc", matte)
    .box([0, 0.32, z + 0.4], [0.31, 0.56, 0.05], "#2f7f86", { round: 0.03, gloss: 0.5 })
    .blob([0.1, 0.31, z + 0.44], [0.02, 0.02, 0.02], "#ffd24a", metal)
    .box([0, 0.06, z + 0.5], [0.46, 0.06, 0.2], "#d8c7a8", matte);
  for (const s of [-1, 1])
    p.box([s * 0.36, 0.47, z + 0.4], [0.27, 0.29, 0.04], "#ffffff", { round: 0.02 })
      .box([s * 0.36, 0.47, z + 0.418], [0.215, 0.235, 0.03], "#ffcf63", { round: 0.01, ...lit(1) })
      .box([s * 0.36, 0.47, z + 0.438], [0.018, 0.23, 0.014], "#ffffff", { round: 0.005 })
      .box([s * 0.36, 0.47, z + 0.438], [0.21, 0.018, 0.014], "#ffffff", { round: 0.005 })
      .box([s * 0.36, 0.31, z + 0.44], [0.3, 0.07, 0.09], "#a65a3c", matte)
      .blob([s * 0.3, 0.37, z + 0.45], [0.045, 0.04, 0.04], "#ff6f8d", matte)
      .blob([s * 0.38, 0.375, z + 0.45], [0.05, 0.04, 0.04], "#ffd24a", matte)
      .blob([s * 0.44, 0.37, z + 0.45], [0.04, 0.035, 0.04], "#ff6f8d", matte);
  p.drum([0, 1.02, z + 0.385], 0.11, 0.04, "#ffffff", { turn: [HALF] }).drum([0, 1.02, z + 0.405], 0.082, 0.03, "#ffcf63", { turn: [HALF], ...lit(1) });
  bush(p, -0.82, z + 0.4, 0.19);
  bush(p, 0.8, z + 0.35, 0.16);
  const smoke = [0, 1, 2].map((i) => {
    const puff = piece((q) => q.blob([0, 0, 0], [0.075, 0.065, 0.075], "#ffffff", matte));
    puff.userData.offset = i / 3;
    return puff;
  });
  return (t) =>
    smoke.forEach((puff) => {
      const k = (t * 0.28 + puff.userData.offset) % 1;
      puff.position.set(0.36 + Math.sin(k * 5) * 0.05, 1.68 + k * 0.42, z - 0.12);
      puff.scale.setScalar(Math.sin(k * Math.PI) * (0.5 + k));
    });
}

/** About: an armchair to sit in, beside a framed portrait and a reading lamp. */
function about(p, piece) {
  base(p, "#7d5aa8", "#ffb8d6", 1.18, -0.2);
  const seat = "#ff8a5c";
  const dark = "#e56d3f";
  p.drum([0, 0.05, -0.05], 0.86, 0.016, "#fbe7d2", matte).ring([0, 0.056, -0.05], 0.78, 0.018, "#ff8fb0", { turn: [HALF], ...matte })
    .box([0, 0.22, -0.12], [0.86, 0.2, 0.72], dark, { round: 0.08, ...matte })
    .box([0, 0.3, -0.04], [0.56, 0.12, 0.62], seat, { round: 0.058, ...matte })
    .box([0, 0.66, -0.43], [0.8, 0.86, 0.22], seat, { round: 0.1, turn: [-0.12], ...matte })
    .box([0, 0.64, -0.32], [0.52, 0.58, 0.12], "#ffa47e", { round: 0.058, turn: [-0.12], ...matte });
  for (const s of [-1, 1]) {
    p.box([s * 0.385, 0.42, -0.1], [0.17, 0.34, 0.72], seat, { round: 0.08, ...matte });
    for (const z of [0.16, -0.4]) p.rod([s * 0.34, 0.14, z], [s * 0.37, 0.04, z], 0.03, 0.018, "#6b3d22", matte);
  }
  // Framed "about me" portrait on an easel.
  const ex = -0.86;
  const ez = -0.66;
  for (const s of [-1, 1]) p.rod([ex + s * 0.05, 1.55, ez - 0.06], [ex + s * 0.26, 0.05, ez + 0.06], 0.02, 0.022, "#8a5a36", matte);
  p.box([ex, 0.62, ez + 0.06], [0.62, 0.05, 0.1], "#8a5a36", matte)
    .box([ex, 1.02, ez + 0.06], [0.64, 0.76, 0.06], "#ffd24a", { round: 0.03, ...metal })
    .box([ex, 1.02, ez + 0.09], [0.54, 0.66, 0.03], "#3d6bff", { round: 0.01, ...matte, glow: 0.2 })
    .blob([ex, 1.13, ez + 0.11], [0.115, 0.125, 0.025], "#fff6ea", { ...matte, glow: 0.2 })
    .plate([ex, 0.72, ez + 0.11], (s) => { s.moveTo(-0.22, 0); s.bezierCurveTo(-0.22, 0.24, -0.1, 0.26, 0, 0.26); s.bezierCurveTo(0.1, 0.26, 0.22, 0.24, 0.22, 0); s.closePath(); }, 0.02, "#fff6ea", { ...matte, glow: 0.2, bevel: 0.004 });
  // Lamp.
  p.drum([0.82, 0.06, -0.55], 0.15, 0.04, "#3a3550", { gloss: 0.6 }).rod([0.82, 0.06, -0.55], [0.82, 1.3, -0.55], 0.017, 0.017, "#3a3550", { gloss: 0.6 })
    .drum([0.82, 1.4, -0.55], 0.24, 0.3, "#fff0c4", { top: 0.14, ...lit(0.75) });
  const steam = piece((q) => q.drum([0, 0, 0], 0.075, 0.11, "#ffffff", { top: 0.085, gloss: 0.8 }).ring([0.09, 0, 0], 0.034, 0.011, "#ffffff", { gloss: 0.8 }).drum([0, 0.05, 0], 0.07, 0.012, "#7a4526"));
  steam.position.set(0.39, 0.64, 0.06);
  return () => {};
}

/** Work: a big studio screen showing a wall of projects. */
function work(p, piece) {
  base(p, "#2f3a63", "#ff9d4d");
  const z = -0.95;
  p.box([0, 0.5, z + 0.05], [1.66, 0.07, 0.66], "#f2c48d", { round: 0.03, ...matte });
  for (const s of [-1, 1]) p.box([s * 0.7, 0.26, z + 0.05], [0.07, 0.44, 0.56], "#c98d55", { round: 0.02, ...matte });
  p.box([0.5, 0.35, z + 0.08], [0.36, 0.24, 0.54], "#fff4e4", { round: 0.02, ...matte }).box([0.5, 0.38, z + 0.36], [0.12, 0.025, 0.03], "#c98d55", matte);
  // Monitor.
  p.box([0, 0.6, z - 0.06], [0.34, 0.03, 0.24], "#d7dcea", metal).box([0, 0.74, z - 0.13], [0.13, 0.3, 0.05], "#d7dcea", metal)
    .box([0, 1.2, z - 0.06], [1.38, 0.86, 0.07], "#e9ecf5", { round: 0.034, gloss: 0.8 })
    .box([0, 1.235, z - 0.014], [1.28, 0.7, 0.02], "#1b2140", { round: 0.006, gloss: 0.6 });
  // Project tiles: photo, chart, play button, palette, post and cart.
  const tile = (x, y, w, h, color, glow = 0.35) => p.box([x, y, z + 0.004], [w, h, 0.02], color, { round: 0.008, glow, gloss: 0.2 });
  tile(-0.4, 1.37, 0.38, 0.32, "#ff6b57");
  tile(0.02, 1.37, 0.38, 0.32, "#ffc43a");
  tile(0.43, 1.37, 0.36, 0.32, "#33c7b3");
  tile(-0.4, 1.06, 0.38, 0.22, "#7a5cff");
  tile(0.225, 1.06, 0.77, 0.22, "#f4f6ff", 0.3);
  const front = z + 0.022;
  p.plate([0.03, 1.37, front], (s) => { s.moveTo(-0.055, -0.07); s.lineTo(0.08, 0); s.lineTo(-0.055, 0.07); s.closePath(); }, 0.01, "#ffffff", { glow: 0.5, bevel: 0.003 })
    .blob([-0.48, 1.45, front], [0.032, 0.032, 0.008], "#fff0c4", { glow: 0.6 })
    .plate([-0.4, 1.225, front], (s) => { s.moveTo(-0.17, 0); s.lineTo(-0.07, 0.13); s.lineTo(0.0, 0.05); s.lineTo(0.07, 0.17); s.lineTo(0.17, 0); s.closePath(); }, 0.008, "#fff6ea", { glow: 0.3, bevel: 0.002 })
    .plate([0.43, 1.365, front], heart(0.075), 0.01, "#ffffff", { glow: 0.5, bevel: 0.003 });
  [0.05, 0.09, 0.07, 0.14, 0.17].forEach((h, i) => p.box([-0.07 + i * 0.075, 0.965 + h / 2, front], [0.045, h, 0.012], ["#ff6b57", "#ffc43a", "#33c7b3", "#7a5cff", "#ff6b57"][i], { round: 0.005, glow: 0.4 }));
  for (let i = 0; i < 3; i++) p.box([0.45, 1.12 - i * 0.055, front], [0.24 - i * 0.05, 0.022, 0.01], "#aab2cf", { round: 0.004, glow: 0.3 });
  ["#ffffff", "#ffc43a", "#33c7b3"].forEach((c, i) => p.blob([-0.5 + i * 0.1, 1.06, front], [0.034, 0.034, 0.008], c, { glow: 0.5 }));
  // Desk life.
  p.box([-0.06, 0.55, z + 0.26], [0.56, 0.03, 0.18], "#ffffff", { round: 0.012, gloss: 0.6 });
  for (let r = 0; r < 3; r++) for (let i = 0; i < 9; i++) p.box([-0.29 + i * 0.058, 0.57, z + 0.205 + r * 0.052], [0.044, 0.016, 0.038], i === 8 && !r ? "#ff9d4d" : "#cfd6ea", { round: 0.006, ...matte });
  p.drum([-0.66, 0.61, z + 0.14], 0.075, 0.15, "#33c7b3", { gloss: 0.7 });
  for (const [x, c, a] of [[-0.69, "#ff6b57", 0.18], [-0.655, "#ffc43a", -0.04], [-0.63, "#7a5cff", -0.22]]) p.rod([x, 0.64, z + 0.14], [x - a * 0.5, 0.86, z + 0.12], 0.013, 0.013, c, matte);
  p.drum([0.64, 0.6, z + 0.18], 0.085, 0.13, "#ffffff", { top: 0.1, gloss: 0.8 }).blob([0.64, 0.76, z + 0.18], [0.11, 0.12, 0.11], "#49b36a", matte);
  const cursor = piece((q) => q.plate([0, 0, 0], (s) => { [[0, 0], [0, -0.17], [0.04, -0.13], [0.07, -0.195], [0.1, -0.18], [0.07, -0.12], [0.12, -0.12]].forEach(([x, y], i) => s[i ? "lineTo" : "moveTo"](x, y)); s.closePath(); }, 0.02, "#ffffff", { glow: 0.5, bevel: 0.004 }));
  return (t) => cursor.position.set(Math.sin(t * 0.7) * 0.34, 1.28 + Math.sin(t * 1.1) * 0.14, z + 0.07);
}

/** Services: a megaphone, a growing chart and a target. */
function services(p, piece) {
  base(p, "#127a73", "#8ff5dc");
  const z = -1.0;
  // Chart.
  ["#ffc43a", "#ff9d4d", "#ff6b57", "#e0316f"].forEach((c, i) => {
    const h = 0.26 + i * 0.25;
    p.box([0.1 + i * 0.235, 0.05 + h / 2, z - 0.1], [0.17, h, 0.2], c, { round: 0.04, gloss: 0.6 });
  });
  p.wire([[-0.02, 0.52, z + 0.04], [0.28, 0.78, z + 0.04], [0.5, 0.86, z + 0.04], [0.86, 1.4, z + 0.04]], 0.026, "#ffffff", { glow: 0.3 })
    .plate([0.885, 1.43, z + 0.04], (s) => { s.moveTo(0, 0.15); s.lineTo(0.11, -0.05); s.lineTo(-0.11, -0.05); s.closePath(); }, 0.05, "#ffffff", { glow: 0.3, turn: [0, 0, -0.6], bevel: 0.01 });
  // Target with an arrow in it.
  ["#e0316f", "#ffffff", "#e0316f", "#ffffff", "#e0316f"].forEach((c, i) => p.drum([-0.72, 0.42, z + 0.16 + i * 0.013], 0.3 - i * 0.06, 0.05, c, { turn: [HALF - 0.12], ...matte }));
  p.rod([-0.72, 0.42, z + 0.22], [-0.5, 0.62, z + 0.56], 0.014, 0.014, "#ffd24a", metal).blob([-0.485, 0.635, z + 0.585], [0.04, 0.04, 0.05], "#33c7b3", matte)
    .box([-0.72, 0.1, z + 0.14], [0.08, 0.14, 0.06], "#8a5a36", matte);
  // Megaphone.
  const horn = piece((q) =>
    q.spin([0, 0, 0], [[0.075, 0], [0.1, 0.1], [0.15, 0.26], [0.24, 0.42], [0.33, 0.5], [0.345, 0.515], [0.32, 0.51], [0.2, 0.4], [0.0, 0.3]], "#ffffff", { turn: [0, 0, -HALF], gloss: 0.9, crisp: true })
      .ring([0.505, 0, 0], 0.335, 0.026, "#ff6b57", { turn: [0, HALF, 0], gloss: 0.8 })
      .drum([-0.08, 0, 0], 0.105, 0.2, "#ff6b57", { turn: [0, 0, HALF], gloss: 0.8 })
      .blob([0.33, 0, 0], [0.07, 0.07, 0.07], "#ffc43a", { gloss: 0.8 })
      .box([-0.05, -0.2, 0], [0.085, 0.26, 0.1], "#3a3550", { round: 0.03, turn: [0, 0, -0.2] }));
  horn.position.set(-0.56, 1.22, z + 0.2);
  const waves = [0, 1, 2].map((i) => {
    const wave = piece((q) => q.ring([0, 0, 0], 0.3, 0.022, "#8ff5dc", { arc: 1.5, turn: [0, 0, -0.75], glow: 0.9 }));
    wave.userData.offset = i / 3;
    return wave;
  });
  return (t) => {
    const punch = Math.max(0, Math.sin(t * 2.6)) * 0.04;
    horn.rotation.set(0.05, -0.55, 0.22 + punch);
    horn.scale.setScalar(1 + punch);
    waves.forEach((wave) => {
      const k = (t * 0.5 + wave.userData.offset) % 1;
      wave.position.set(-0.1 + k * 0.4, 1.36 + k * 0.14, z + 0.5);
      wave.rotation.set(0, -0.35, 0.22);
      wave.scale.setScalar(Math.max(0.001, Math.sin(k * Math.PI)) * (0.45 + k * 0.6));
    });
  };
}

/** Experience: steps that climb to a trophy. */
function experience(p, piece) {
  base(p, "#3b3f9e", "#b9c6ff");
  const z = -1.05;
  ["#6ee0ff", "#5aa8ff", "#7a7bff", "#9a5cff"].forEach((c, i) => {
    const h = 0.18 + i * 0.2;
    p.box([-0.75 + i * 0.4, 0.05 + h / 2, z], [0.4, h, 0.6], c, { round: 0.035, gloss: 0.6 });
    if (i < 3) p.blob([-0.75 + i * 0.4, 0.14 + h, z + 0.05], [0.055, 0.055, 0.055], ["#ffc43a", "#ff6b57", "#33c7b3"][i], { gloss: 0.9, glow: 0.15 });
    for (let d = 0; d <= i; d++) p.blob([-0.75 + i * 0.4 + (d - i / 2) * 0.075, 0.05 + h * 0.5, z + 0.3], [0.023, 0.023, 0.012], "#ffffff", { glow: 0.6 });
  });
  const cup = piece((q) => {
    const gold = "#f5a81e";
    q.box([0, 0.05, 0], [0.26, 0.1, 0.26], "#4a2d1c", { round: 0.02, gloss: 0.6 })
      .spin([0, 0.1, 0], [[0.09, 0], [0.08, 0.03], [0.03, 0.07], [0.028, 0.15], [0.07, 0.19], [0.16, 0.27], [0.2, 0.4], [0.205, 0.52], [0.19, 0.525], [0.17, 0.42], [0.0, 0.3]], gold, { ...metal, crisp: false })
      .plate([0, 0.46, 0.195], star(0.085), 0.02, "#fff3c0", { ...lit(0.5), turn: [-0.16], bevel: 0.005 });
    for (const s of [-1, 1]) q.ring([s * 0.205, 0.48, 0], 0.092, 0.02, gold, metal);
  });
  cup.position.set(0.45, 0.83, z);
  const flag = piece((q) => {
    const g = new THREE.PlaneGeometry(0.44, 0.26, 16, 1).translate(0.22, 0, 0);
    q.add(g, "#ff6b57", { gloss: 0.2, glow: 0.1 });
  });
  p.rod([-0.92, 0.2, z - 0.2], [-0.92, 1.56, z - 0.2], 0.018, 0.016, "#f2f4fb", { gloss: 0.8 }).blob([-0.92, 1.58, z - 0.2], [0.035, 0.035, 0.035], "#ffc43a", metal);
  flag.position.set(-0.91, 1.39, z - 0.2);
  const at = flag.geometry.attributes.position;
  const rest = at.array.slice();
  const sparks = [0, 1, 2].map(() => piece((q) => q.plate([0, 0, 0], star(0.06, 0.02, 4), 0.012, "#fff0a8", { glow: 1, bevel: 0.002 })));
  return (t) => {
    cup.rotation.y = Math.sin(t * 0.8) * 0.5;
    for (let i = 0; i < at.count; i++) at.setZ(i, Math.sin(t * 4 - rest[i * 3] * 11) * 0.05 * (rest[i * 3] / 0.44));
    at.needsUpdate = true;
    sparks.forEach((spark, i) => {
      const a = t * 0.9 + (i * Math.PI * 2) / 3;
      spark.position.set(0.45 + Math.cos(a) * 0.36, 1.3 + Math.sin(t * 1.7 + i * 2) * 0.16, z + Math.sin(a) * 0.3);
      spark.scale.setScalar(0.6 + 0.5 * Math.sin(t * 3 + i * 2));
    });
  };
}

/** Contact: a red post box, a letter flying in and a ringing phone. */
function contact(p, piece) {
  base(p, "#2b5d9c", "#ffd98a");
  const z = -0.98;
  const red = "#e23a2e";
  const x = -0.46;
  p.drum([x, 0.1, z], 0.33, 0.12, "#2a2433", { gloss: 0.5 })
    .drum([x, 0.68, z], 0.28, 1.1, red, { gloss: 0.8 })
    .drum([x, 1.22, z], 0.325, 0.07, red, { gloss: 0.9 })
    .spin([x, 1.25, z], [[0.31, 0], [0.29, 0.07], [0.2, 0.15], [0.08, 0.195], [0, 0.2]], red, { gloss: 0.9 })
    .blob([x, 1.46, z], [0.045, 0.045, 0.045], "#ffd24a", metal)
    .ring([x, 0.2, z], 0.283, 0.018, "#ffd24a", { turn: [HALF], ...metal })
    .box([x, 1.05, z + 0.262], [0.36, 0.09, 0.07], "#a92219", { round: 0.02 }).box([x, 1.045, z + 0.29], [0.28, 0.035, 0.03], "#140a0c", { round: 0.008, ...matte })
    .box([x, 0.72, z + 0.272], [0.3, 0.32, 0.03], "#fff4e0", { round: 0.015, ...matte });
  // Envelope mark on the plate.
  p.box([x, 0.73, z + 0.29], [0.2, 0.14, 0.012], red, { round: 0.004, ...matte })
    .wire([[x - 0.095, 0.79, z + 0.3], [x, 0.715, z + 0.3], [x + 0.095, 0.79, z + 0.3]], 0.0075, "#fff4e0", matte);
  bush(p, -0.96, z + 0.28, 0.13);
  // Phone.
  const phone = piece((q) => {
    q.box([0, 0, 0], [0.54, 1.0, 0.07], "#1c2036", { round: 0.034, gloss: 1 }).box([0, 0, 0.032], [0.47, 0.9, 0.016], "#e9f1ff", { round: 0.006, glow: 0.35, gloss: 0.4 })
      .box([0, 0.405, 0.044], [0.14, 0.03, 0.01], "#1c2036", { round: 0.004 })
      // Chat bubbles and a green call button.
      .box([-0.07, 0.24, 0.044], [0.26, 0.11, 0.014], "#ffffff", { round: 0.006, glow: 0.3 }).box([0.07, 0.09, 0.044], [0.26, 0.11, 0.014], "#3d8bff", { round: 0.006, glow: 0.3 })
      .box([-0.09, 0.245, 0.053], [0.15, 0.02, 0.008], "#9fb2d4", { round: 0.003 }).box([0.06, 0.095, 0.053], [0.16, 0.02, 0.008], "#e3efff", { round: 0.003, glow: 0.2 })
      .drum([0, -0.22, 0.05], 0.125, 0.024, "#2ecf6b", { turn: [HALF], glow: 0.35 });
    q.wire([[-0.052, -0.175, 0.07], [-0.05, -0.215, 0.07], [0.005, -0.27, 0.07], [0.045, -0.272, 0.07]], 0.0165, "#ffffff", { glow: 0.5 })
      .blob([-0.05, -0.172, 0.07], [0.026, 0.026, 0.014], "#ffffff", { glow: 0.5 }).blob([0.048, -0.27, 0.07], [0.026, 0.026, 0.014], "#ffffff", { glow: 0.5 });
  });
  const letter = piece((q) => {
    q.box([0, 0, 0], [0.42, 0.28, 0.035], "#fff8ea", { round: 0.014, ...matte })
      .plate([0, 0.13, 0.02], (s) => { s.moveTo(-0.2, 0); s.lineTo(0, -0.16); s.lineTo(0.2, 0); s.closePath(); }, 0.01, "#ffe3b8", { bevel: 0.003, ...matte })
      .plate([0, -0.01, 0.034], heart(0.032), 0.012, red, { bevel: 0.004 });
  });
  const rings = [0, 1].map((i) => {
    const ring = piece((q) => q.ring([0, 0, 0], 0.17, 0.02, "#ffd98a", { arc: 1.4, turn: [0, 0, -0.7], glow: 0.8 }));
    ring.userData.offset = i / 2;
    return ring;
  });
  return (t) => {
    const buzz = t % 3 < 1.1 ? Math.sin(t * 46) * 0.03 : 0;
    phone.position.set(0.52, 0.64, z + 0.1);
    phone.rotation.set(-0.06, -0.22, -0.07 + buzz);
    letter.position.set(x + 0.04 + Math.sin(t * 0.9) * 0.05, 1.72 + Math.sin(t * 1.6) * 0.05, z + 0.34);
    letter.rotation.set(0.12, 0.2 + Math.sin(t) * 0.2, 0.14 + Math.sin(t * 1.3) * 0.08);
    rings.forEach((ring) => {
      const k = (t * 0.9 + ring.userData.offset) % 1;
      ring.position.set(0.74 + k * 0.14, 1.14 + k * 0.14, z + 0.12);
      ring.rotation.z = 0.8;
      ring.scale.setScalar(t % 3 < 1.3 ? Math.max(0.001, Math.sin(k * Math.PI)) : 0.001);
    });
  };
}

/** Feedback: a speech bubble with five stars. */
function feedback(p, piece) {
  base(p, "#a0457a", "#ffd166");
  const z = -1.0;
  const bubble = piece((q) => {
    q.box([0, 0, 0], [1.56, 0.82, 0.16], "#ffffff", { round: 0.078, gloss: 0.7, glow: 0.06 })
      .plate([-0.36, -0.4, 0], (s) => { s.moveTo(-0.14, 0.06); s.lineTo(0.16, 0.06); s.lineTo(-0.16, -0.22); s.closePath(); }, 0.1, "#ffffff", { bevel: 0.02, gloss: 0.7, glow: 0.06 });
    for (const [w, y] of [[0.86, -0.1], [0.56, -0.21]]) q.box([(w - 1.16) / 2, y, 0.085], [w, 0.055, 0.016], "#c9cfe2", { round: 0.006, ...matte });
  });
  const stars = [0, 1, 2, 3, 4].map(() => piece((q) => q.plate([0, 0, 0], star(0.125, 0.06), 0.05, "#ffb21c", { glow: 0.35, gloss: 1, bevel: 0.014 })));
  const love = piece((q) => q.plate([0, 0, 0], heart(0.15), 0.09, "#ff4d6d", { gloss: 1, bevel: 0.04, glow: 0.15 }));
  const thumb = piece((q) => {
    q.box([0, 0, 0], [0.3, 0.3, 0.2], "#ffc98f", { round: 0.07, ...matte }).box([-0.02, 0.2, 0], [0.12, 0.26, 0.13], "#ffc98f", { round: 0.055, turn: [0, 0, -0.18], ...matte })
      .box([-0.2, -0.02, 0], [0.12, 0.32, 0.24], "#3d8bff", { round: 0.03, gloss: 0.5 });
    for (let i = 0; i < 3; i++) q.box([0.15, 0.095 - i * 0.09, 0.02], [0.1, 0.082, 0.19], "#ffd7a8", { round: 0.036, ...matte });
  });
  bush(p, -0.88, z + 0.3, 0.14);
  return (t) => {
    const lift = Math.sin(t * 1.3) * 0.03;
    bubble.position.set(0, 1.28 + lift, z);
    stars.forEach((item, i) => {
      const hop = Math.max(0, Math.sin(t * 2.4 - i * 0.5)) ** 6;
      item.position.set(-0.54 + i * 0.27, 1.42 + lift + hop * 0.06, z + 0.12);
      item.rotation.z = hop * 0.5;
      item.scale.setScalar(1 + hop * 0.14);
    });
    love.position.set(0.8, 0.82 + Math.sin(t * 2) * 0.05, z + 0.25);
    love.scale.setScalar(1 + Math.max(0, Math.sin(t * 5)) * 0.1);
    thumb.position.set(-0.78, 0.5 + Math.sin(t * 1.7 + 1) * 0.04, z + 0.3);
    thumb.rotation.set(0, 0.35, 0.1 + Math.sin(t * 1.7) * 0.08);
  };
}

const builders = { home, about, work, value: services, experience, contact, feedback };

/** Build the landmark for a destination id as one group sharing `material`. */
export function createLandmark(id, material) {
  const group = new THREE.Group();
  group.name = `${id}Landmark`;
  const piece = (draw) => {
    const part = new Parts();
    draw(part);
    const mesh = part.build(material);
    group.add(mesh);
    return mesh;
  };
  const still = new Parts();
  const animate = builders[id](still, piece);
  group.add(still.build(material));
  group.userData.animate = animate;
  animate(0);
  return group;
}
