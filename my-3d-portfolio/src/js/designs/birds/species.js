import * as THREE from "three";
import { ball, paint } from "./geometry.js";

const mix = (a, b, t) =>
  new THREE.Color(a).lerp(new THREE.Color(b), Math.min(1, Math.max(0, t)));

/* ── Garud: golden, crowned, jewelled ─────────────────────────────── */
const GOLD = "#e28412";
const RUBY = "#e0182d";
const EMERALD = "#0fa36b";
const metal = { metal: 0.92, gloss: 0.9 };

function garudOrnament(part) {
  const parts = [];
  if (part === "head") {
    // Mukut: a tiered crown with flame-shaped plates across the brow.
    const profile = [
      [0.084, 0.066], [0.09, 0.076], [0.09, 0.086], [0.074, 0.094], [0.076, 0.116], [0.066, 0.13],
      [0.052, 0.134], [0.054, 0.152], [0.044, 0.164], [0.032, 0.168], [0.034, 0.184], [0.022, 0.196],
      [0.012, 0.2], [0.014, 0.212], [0.008, 0.23], [0.0, 0.25],
    ].map(([x, y]) => new THREE.Vector2(x, y));
    const crown = new THREE.LatheGeometry(profile, 28);
    crown.rotateX(-0.16).translate(0, 0.012, 0.028);
    parts.push(paint(crown, GOLD, metal));
    for (let i = -2; i <= 2; i++) {
      const tilt = (g) => g.rotateY(i * 0.56).rotateX(-0.16).translate(0, 0.012, 0.028);
      const plate = new THREE.ConeGeometry(0.019, 0.085 - Math.abs(i) * 0.014, 4).scale(1, 1, 0.4);
      parts.push(
        paint(tilt(plate.translate(0, 0.122, 0.084)), GOLD, metal),
        paint(tilt(ball(0, 0.081, 0.092, 0.0095)), i % 2 ? EMERALD : RUBY, { gloss: 1, glow: 0.5 }),
      );
    }
  }
  if (part === "neck") {
    for (const [z, radius, tube] of [[0.03, 0.186, 0.014], [-0.02, 0.25, 0.013]]) {
      const ring = new THREE.TorusGeometry(radius, tube, 8, 40).scale(0.97, 1.14, 1).translate(0, -0.026, z);
      parts.push(paint(ring, GOLD, metal));
    }
    for (let i = -4; i <= 4; i++) {
      const a = -Math.PI / 2 + i * 0.27;
      const bead = ball(
        Math.cos(a) * 0.26, Math.sin(a) * 0.292 - 0.02, -0.04 - (4 - Math.abs(i)) * 0.012, i ? 0.018 : 0.034,
      );
      const gem = { gloss: 1, glow: 0.4 };
      parts.push(i % 2 ? paint(bead, GOLD, metal) : paint(bead, i ? EMERALD : RUBY, gem));
    }
  }
  if (part === "arm")
    for (const x of [0.012, 0.034]) {
      const band = new THREE.TorusGeometry(0.052, 0.008, 8, 22).rotateY(Math.PI / 2).translate(x, 0, 0);
      parts.push(paint(band, GOLD, metal));
    }
  if (part === "ankle") {
    const band = new THREE.TorusGeometry(0.024, 0.007, 8, 18).rotateX(Math.PI / 2).translate(0, -0.1, 0);
    parts.push(paint(band, GOLD, metal));
  }
  return parts;
}

/** Prabhamandal: a ring of sun flames behind the crown. */
function aureole() {
  const parts = [];
  const gold = { metal: 0.7, gloss: 0.9, glow: 0.35 };
  for (const [radius, tube] of [[0.245, 0.008], [0.275, 0.004], [0.2, 0.004]])
    parts.push(paint(new THREE.TorusGeometry(radius, tube, 8, 72), "#f2a92c", gold));
  for (let i = 0; i < 24; i++) {
    const long = i % 2 === 0;
    const ray = new THREE.ConeGeometry(long ? 0.021 : 0.013, long ? 0.13 : 0.07, 4).scale(1, 1, 0.3);
    ray.translate(0, long ? 0.345 : 0.315, 0).rotateZ((i / 24) * Math.PI * 2);
    parts.push(paint(ray, long ? "#ffc04a" : "#e0592a", gold));
  }
  return parts;
}

export const garud = () => ({
  pose: "bless",
  light: { key: "#ffe6b8", sky: "#3f9aa0", ground: "#2a0f05", rim: "#ffbf55", exposure: 1.02 },
  under: "#4a2006",
  arm: "#8a4a10",
  faceBase: "#e9dcc0",
  brow: "#f4ead2",
  beak: "#f0a012",
  cere: "#ffcf4a",
  beakMetal: 0.35,
  iris: "#ff9d00",
  irisGlow: 0.7,
  leg: "#eda525",
  claw: "#1b110a",
  span: 1.08,
  tailLength: 0.6,
  headScale: 1.04,
  ornament: garudOrnament,
  halo: aureole,
  // Bronze at the quill, gold at the tip: every feather reads on its own.
  body: (t, up, r) =>
    up > 0.2
      ? { colA: "#2c1103", colB: mix("#7c3d0c", "#c07a20", r), metal: 0.25, gloss: 0.6 }
      : { colA: mix("#5e2806", "#7a3a0a", t), colB: mix("#b56a17", "#f0b34a", r * 0.75 + t * 0.2), metal: 0.28, gloss: 0.6 },
  neck: (t, up, r) => ({
    colA: mix("#8a4c10", "#e6d3ac", t), colB: mix("#e8a63a", "#fffaf0", t * 1.1 + r * 0.25), metal: 0.1, gloss: 0.45,
  }),
  head: (t, up, r) => ({ colA: "#d2bd93", colB: mix("#fbf0da", "#ffffff", r), gloss: 0.35 }),
  wing: (role, u, face, r) => {
    if (role === "flight")
      return { colA: mix("#e08a1c", "#c22a14", u * 1.2), colB: mix("#7d0f12", "#1c0a1e", u * 0.8 + r * 0.2), metal: 0.16, gloss: 0.6, bars: 0.16 };
    if (role === "greater") return { colA: "#053a3c", colB: mix("#0c7f74", "#2bb79d", r), metal: 0.3, gloss: 0.7 };
    if (role === "median") return { colA: "#6d1410", colB: mix("#c32c18", "#ee5c28", r), metal: 0.14, gloss: 0.55 };
    return { colA: "#4c2106", colB: mix("#b86f18", "#f6bb52", r), metal: 0.32, gloss: 0.7 };
  },
  tail: (u, r) => ({ colA: mix("#e08a1c", "#a52212", u), colB: mix("#0c6b62", "#04282e", u * 0.8 + r * 0.2), metal: 0.2, gloss: 0.6, bars: 0.2 }),
  crest: [
    { x: 0.03, y: 0.06, z: -0.05, rise: 0.12, splay: 0.14, length: 0.24, width: 0.06, colA: "#e8a63a", colB: "#fff3d6" },
    { x: 0.055, y: 0.035, z: -0.04, rise: -0.06, splay: 0.28, length: 0.22, width: 0.06, colA: "#c97a1c", colB: "#ffe2a0" },
  ],
});

/* ── Himalayan eagle: dark umber, white head and tail ──────────────── */
export const eagle = () => ({
  pose: "carry",
  headScale: 0.9,
  neckLength: 0.25,
  light: { key: "#ffd9b0", sky: "#8fb4dc", ground: "#463a3a", rim: "#ffb27a" },
  under: "#22150d",
  arm: "#4a301c",
  faceBase: "#e6e1d6",
  brow: "#efeae0",
  beak: "#f5ab1b",
  cere: "#ffc93c",
  iris: "#ffd24a",
  irisGlow: 0.35,
  leg: "#f3b31f",
  claw: "#15110f",
  span: 1.16,
  body: (t, up, r) => ({ colA: "#1f130b", colB: mix("#4a2f1c", "#7a5230", r * 0.8), gloss: 0.3 }),
  neck: (t, up, r) =>
    t + r * 0.35 > 0.42
      ? { colA: "#b9b2a4", colB: mix("#f3efe6", "#ffffff", r), gloss: 0.3 }
      : { colA: "#2b1b10", colB: mix("#5d3d25", "#8a6038", r), gloss: 0.3 },
  head: (t, up, r) => ({ colA: "#c9c2b4", colB: mix("#f6f3ec", "#ffffff", r), gloss: 0.3 }),
  wing: (role, u, face, r) => {
    if (role === "flight")
      return { colA: "#4a3524", colB: mix("#23170f", "#0f0a07", u * 0.6 + r * 0.4), bars: 0.32, gloss: 0.4 };
    if (role === "greater") return { colA: "#2c1c11", colB: mix("#5c4029", "#7d5a3a", r), gloss: 0.3 };
    if (role === "median") return { colA: "#2a1a10", colB: mix("#6b4a2e", "#93683f", r), gloss: 0.3 };
    return { colA: "#2a1a0f", colB: mix("#7a5433", "#b0824f", r * 0.9), gloss: 0.3 };
  },
  tail: (u, r) => ({ colA: "#a9a294", colB: mix("#f7f4ee", "#ffffff", r), gloss: 0.3 }),
});

/* ── Phoenix: self-luminous, long trailing plumes ──────────────────── */
export const phoenix = () => ({
  pose: "strike",
  light: { key: "#ffb169", sky: "#7a1f3c", ground: "#4a0c02", rim: "#ff6a1f" },
  under: "#7a1204",
  arm: "#d9480a",
  faceBase: "#ffb52e",
  brow: "#ff7a14",
  beak: "#ffe2a0",
  beakMetal: 0.4,
  cere: "#ffb02e",
  iris: "#1fa8ff",
  irisGlow: 0.9,
  leg: "#ffb02e",
  legMetal: 0.4,
  claw: "#3a0d04",
  span: 1.1,
  tailLength: 0.6,
  body: (t, up, r) => ({ colA: "#9c1703", colB: mix("#ff5a0a", "#ffb326", t * 0.7 + r * 0.3), glow: 0.28, gloss: 0.5 }),
  neck: (t, up, r) => ({ colA: "#d43a04", colB: mix("#ff8a14", "#ffe07a", t * 0.6 + r * 0.4), glow: 0.4, gloss: 0.5 }),
  head: (t, up, r) => ({ colA: "#ff7a10", colB: mix("#ffc23a", "#fff0ad", r), glow: 0.45, gloss: 0.5 }),
  wing: (role, u, face, r) => {
    if (role === "flight")
      return { colA: mix("#ffb21f", "#ff5a08", u), colB: mix("#e01f10", "#a3064a", u * 0.8 + r * 0.2), glow: 0.5, gloss: 0.5 };
    if (role === "greater") return { colA: "#ff9a1a", colB: mix("#ff4a0a", "#e2200c", r), glow: 0.42, gloss: 0.5 };
    if (role === "median") return { colA: "#ff6a0a", colB: mix("#ffa51f", "#ffcb4a", r), glow: 0.42, gloss: 0.5 };
    return { colA: "#d42a04", colB: mix("#ff8a1a", "#ffdf7c", r), glow: 0.4, gloss: 0.6 };
  },
  tail: (u) => ({ colA: "#ff8a12", colB: mix("#e8260c", "#a8084a", u), glow: 0.5, gloss: 0.5 }),
  crest: [
    { x: 0, y: 0.1, z: 0.02, rise: 0.9, length: 0.3, width: 0.045, colA: "#ff7a10", colB: "#fff0ad", glow: 0.7 },
    { x: 0.02, y: 0.098, z: 0, rise: 0.62, splay: 0.16, length: 0.32, width: 0.04, colA: "#ff5a0a", colB: "#ffd75e", glow: 0.7 },
    { x: 0.04, y: 0.088, z: -0.02, rise: 0.36, splay: 0.28, length: 0.28, width: 0.04, colA: "#e2300a", colB: "#ffae2c", glow: 0.6 },
  ],
  plumes: [0, 0.42, -0.42, 0.85, -0.85, 1.3, -1.3].map((x, i) => ({
    x, splay: 0.34, rise: 0.06, length: 1.9 - Math.abs(x) * 0.36, width: 0.12 - Math.abs(x) * 0.02,
    colA: "#ff9a1c", colB: i % 2 ? "#c40d3c" : "#ff3d0a", glow: 0.75, bars: 0.35,
  })),
});
