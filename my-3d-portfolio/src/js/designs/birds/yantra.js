import * as THREE from "three";
import { RaptorRig } from "./RaptorRig.js";
import { ball, paint } from "./geometry.js";

const STEEL = { metal: 0.95, gloss: 0.92 };
const DARK = { metal: 0.85, gloss: 0.7 };
const LAMP = { glow: 2.6, gloss: 1 };
const HOT = "#d4ff3a";
const steel = (r, low = "#59646a", high = "#c3ced3") => new THREE.Color(low).lerp(new THREE.Color(high), r);

/** A spur gear lying in the XY plane. */
function gearGeometry(radius, teeth, depth) {
  const shape = new THREE.Shape();
  const tooth = (Math.PI * 2) / teeth;
  for (let i = 0; i < teeth; i++)
    for (const [k, r] of [[0, 0.84], [0.22, 0.84], [0.32, 1], [0.64, 1], [0.74, 0.84]]) {
      const a = (i + k) * tooth;
      shape[i || k ? "lineTo" : "moveTo"](Math.cos(a) * r * radius, Math.sin(a) * r * radius);
    }
  shape.closePath();
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    const hole = new THREE.Path();
    hole.absarc(Math.cos(a) * radius * 0.5, Math.sin(a) * radius * 0.5, radius * 0.15, 0, Math.PI * 2, true);
    shape.holes.push(hole);
  }
  return new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: true, bevelSize: radius * 0.03, bevelThickness: radius * 0.04, bevelSegments: 1, curveSegments: 10 }).translate(0, 0, -depth / 2);
}

/** Flat blade with a chamfered tip and a raised spine, in place of a feather. */
function bladeGeometry() {
  const outline = [[-0.3, 0], [0.3, 0], [0.5, 0.1], [0.5, 0.86], [0.12, 1], [-0.28, 1], [-0.5, 0.92], [-0.5, 0.1]];
  const position = [];
  const normal = [];
  const uv = [];
  const push = (x, y, z, n) => {
    position.push(x, y, z);
    normal.push(...n);
    uv.push(x * 2, y);
  };
  // Two sloping faces that meet along the spine give every blade a hard highlight.
  const spine = (y) => [0, y, 0.05];
  for (let i = 0; i < outline.length; i++) {
    const a = outline[i];
    const b = outline[(i + 1) % outline.length];
    const face = a[0] + b[0] >= 0 ? [0.42, 0, 0.9] : [-0.42, 0, 0.9];
    const middle = Math.min(0.94, Math.max(0.04, (a[1] + b[1]) / 2));
    push(a[0], a[1], 0, face);
    push(b[0], b[1], 0, face);
    push(...spine(middle), face);
    // Fill along the spine between neighbouring edges.
    const c = outline[(i + 2) % outline.length];
    const next = Math.min(0.94, Math.max(0.04, (b[1] + c[1]) / 2));
    push(b[0], b[1], 0, face);
    push(...spine(next), face);
    push(...spine(middle), face);
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(position, 3));
  geometry.setAttribute("normal", new THREE.Float32BufferAttribute(normal, 3));
  geometry.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  return geometry;
}

function fittings(part) {
  const parts = [];
  if (part === "head") {
    // A visor instead of feathers: brow plate, light bar, three cooling fins.
    const helmet = new THREE.SphereGeometry(0.118, 26, 16, 0, Math.PI * 2, 0, Math.PI * 0.56).scale(0.9, 0.86, 1.16).rotateX(-0.22).translate(0, 0.016, 0.028);
    parts.push(paint(helmet, "#aab6bc", STEEL));
    for (const x of [-0.034, 0, 0.034]) {
      const fin = new THREE.BoxGeometry(0.009, 0.09 - Math.abs(x) * 0.7, 0.2).rotateX(-0.36).translate(x, 0.128 - Math.abs(x) * 0.3, -0.014);
      parts.push(paint(fin, x ? "#59646a" : HOT, x ? DARK : { ...LAMP, glow: 1.1 }));
    }
    for (const side of [-1, 1]) {
      const ear = new THREE.CylinderGeometry(0.036, 0.036, 0.03, 18).rotateZ(Math.PI / 2).translate(side * 0.104, 0.02, 0.02);
      parts.push(paint(ear, "#59646a", DARK));
      parts.push(paint(new THREE.TorusGeometry(0.022, 0.005, 8, 20).rotateY(Math.PI / 2).translate(side * 0.121, 0.02, 0.02), HOT, LAMP));
      const aerial = new THREE.CylinderGeometry(0.003, 0.005, 0.17, 6).translate(0, 0.085, 0).rotateX(-0.75).translate(side * 0.108, 0.04, 0.01);
      parts.push(paint(aerial, "#c3ced3", STEEL));
    }
  }
  if (part === "neck") {
    // Stacked rings, like a flexible conduit, ending in a lit collar.
    for (let i = 0; i < 5; i++)
      parts.push(paint(new THREE.TorusGeometry(0.15 - i * 0.009, 0.013, 10, 34).translate(0, 0, 0.01 + i * 0.04), i % 2 ? "#59646a" : "#b5c1c7", STEEL));
    parts.push(paint(new THREE.TorusGeometry(0.176, 0.009, 8, 40).scale(1, 1.06, 1).translate(0, -0.006, -0.01), HOT, LAMP));
    // The reactor on the chest.
    const chest = (g) => g.rotateX(-0.12).translate(0, -0.222, -0.005);
    parts.push(
      paint(chest(new THREE.CylinderGeometry(0.07, 0.078, 0.034, 8)), "#59646a", DARK),
      paint(chest(new THREE.TorusGeometry(0.05, 0.009, 8, 28).rotateX(Math.PI / 2).translate(0, -0.018, 0)), "#dfe8ec", STEEL),
      paint(chest(ball(0, -0.016, 0, 0.036, 0.014, 0.036)), HOT, LAMP),
    );
  }
  if (part === "arm") {
    // Piston along the forearm.
    parts.push(
      paint(new THREE.CylinderGeometry(0.018, 0.018, 0.2, 12).rotateZ(Math.PI / 2).translate(0.12, 0.066, 0.03), "#59646a", DARK),
      paint(new THREE.CylinderGeometry(0.009, 0.009, 0.2, 10).rotateZ(Math.PI / 2).translate(0.28, 0.066, 0.03), "#eaf1f4", STEEL),
      paint(ball(0.382, 0.06, 0.03, 0.019), HOT, { ...LAMP, glow: 1.2 }),
    );
  }
  if (part === "ankle")
    for (const y of [-0.02, -0.07, -0.12]) parts.push(paint(new THREE.TorusGeometry(0.026, 0.007, 8, 18).rotateX(Math.PI / 2).translate(0, y, 0), "#b5c1c7", STEEL));
  return parts;
}

const look = () => ({
  pose: "bless",
  light: { key: "#f4fbff", sky: "#9db4bf", ground: "#15191b", rim: "#8ea33c", exposure: 1 },
  under: "#23292c",
  arm: "#4a545a",
  faceBase: "#3b4449",
  brow: "#8c989e",
  beak: "#dfe8ec",
  cere: "#59646a",
  beakMetal: 0.95,
  iris: HOT,
  irisGlow: 3,
  leg: "#9aa6ac",
  legMetal: 0.9,
  claw: "#e6eef1",
  span: 1.06,
  tailLength: 0.58,
  blade: bladeGeometry,
  ruffle: 0,
  ornament: fittings,
  body: (t, up, r) => ({ colA: "#30393d", colB: steel(0.2 + 0.5 * r, "#4c575d", "#b7c3c9"), metal: 0.9, gloss: 0.85 }),
  neck: (t, up, r) => ({ colA: "#23292c", colB: steel(r * 0.5, "#3b4449", "#8c989e"), metal: 0.85, gloss: 0.7 }),
  head: (t, up, r) => ({ colA: "#3b4449", colB: steel(0.5 + r * 0.5), metal: 0.9, gloss: 0.9 }),
  wing: (role, u, face, r) => {
    // Long dark blades with a lit tip, bright armour above them.
    if (role === "flight") return { colA: "#3b4449", colB: u > 0.5 ? "#a3b0b6" : "#7c888e", metal: 0.92, gloss: 0.7, flex: 0.02 };
    if (role === "greater") return { colA: "#2b3236", colB: steel(0.2 + r * 0.2), metal: 0.9, gloss: 0.85 };
    if (role === "median") return { colA: "#5a7410", colB: r > 0.5 ? "#cdf63a" : "#b5dc2c", metal: 0.2, gloss: 0.9, glow: 0.12 };
    return { colA: "#4c575d", colB: steel(0.55 + r * 0.45), metal: 0.94, gloss: 0.9 };
  },
  tail: (u, r) => ({ colA: "#3b4449", colB: u < 0.3 ? "#cdf63a" : steel(0.4 + r * 0.3), metal: u < 0.3 ? 0.2 : 0.92, gloss: 0.9 }),
});

/** Garud rebuilt in plate steel: gears at the shoulders turn with the wings. */
export class YantraGarud extends RaptorRig {
  constructor(options) {
    super(look(), options);
    this.gears = [];
    const gear = (parent, x, y, z, radius, teeth, color, finish, ratio) => {
      const mesh = new THREE.Mesh(paint(gearGeometry(radius, teeth, radius * 0.24), color, finish), this.solid);
      mesh.frustumCulled = false;
      mesh.position.set(x, y, z);
      parent.add(mesh);
      this.gears.push({ mesh, ratio });
      return mesh;
    };
    for (const { shoulder, elbow, wrist } of this.wings) {
      // Flat on the upper side of the wing, where the viewer sees them.
      for (const [joint, ...spec] of [
        [shoulder, 0.03, 0.075, 0.0, 0.098, 16, "#c3ced3", STEEL, 1],
        [shoulder, 0.168, 0.075, 0.034, 0.06, 10, HOT, { metal: 0.2, gloss: 0.9, glow: 0.35 }, -1.6],
        [elbow, 0.0, 0.07, 0.01, 0.066, 11, "#8c989e", STEEL, 1.4],
        [wrist, 0.0, 0.058, 0.01, 0.05, 9, "#dfe8ec", STEEL, -2],
      ]) {
        for (const face of [1, -1]) {
          const [x, y, z, ...rest] = spec;
          gear(joint, x, y * face, z, ...rest).rotation.x = -Math.PI / 2;
        }
      }
    }
  }

  apply() {
    super.apply();
    // Driven by the wing beat itself, with a slow idle underneath.
    const turn = this.time * 0.5 + Math.sin(this.phase) * 0.9;
    for (const { mesh, ratio } of this.gears ?? []) mesh.rotation.z = turn * ratio;
  }
}
