


/**
 * The guide characters. All share one skeleton (see CharacterModel), so every
 * one of them can walk, sit, wave and celebrate.
 *
 * Each `build` receives empty Parts for body, head, armL, armR, legL, legR and
 * tail, in that joint's own space. `side` is -1 for left, 1 for right.
 * Legs must end at y = -0.337 with a foot about 0.32 long, or the walk floats.
 */
const SIDES = [["L", -1], ["R", 1]];
const INK = "#15131d";

/** Big friendly eye; separate from the head so it can blink. */
function eye(parts, side, { x, y, z, r = 0.062, color = INK, glow = 0 }) {
  parts.blob([0, 0, 0], [r, r * 1.18, r * 0.5], color, { gloss: 1, glow });
  parts.blob([-r * 0.3, r * 0.45, r * 0.42], [r * 0.34, r * 0.36, r * 0.18], "#ffffff", { glow: 0.9 });
  parts.blob([r * 0.32, -r * 0.4, r * 0.42], [r * 0.16, r * 0.17, r * 0.12], "#ffffff", { glow: 0.5 });
  return [side * x, y, z];
}

const smile = (head, y, z, width = 0.05, color = INK, drop = 0.022) =>
  head.wire([[-width, y, z - 0.012], [-width * 0.5, y - drop, z], [0, y - drop * 1.25, z + 0.003], [width * 0.5, y - drop, z], [width, y, z - 0.012]], 0.0075, color, { gloss: 0.3 });

const blush = (head, x, y, z, color = "#ff8f9c") => {
  for (const s of [-1, 1]) head.blob([s * x, y, z], [0.048, 0.03, 0.016], color, { gloss: 0.1, turn: [0, s * 0.62, 0] });
};

/* ── Bolt: a glossy little robot with a screen for a face ──────────── */
function bolt(j) {
  const shell = "#f4f6fb";
  const blue = "#2f6bff";
  const dark = "#171b2b";
  const light = { glow: 1.5, gloss: 0.2 };
  j.body.spin([0, 0.3, 0], [[0, 0], [0.13, 0.01], [0.215, 0.07], [0.25, 0.17], [0.235, 0.3], [0.175, 0.41], [0.1, 0.46], [0, 0.47]], shell, { gloss: 0.9 })
    .ring([0, 0.5, 0], 0.247, 0.014, blue, { turn: [Math.PI / 2], gloss: 0.8 })
    .drum([0, 0.6, 0.205], 0.074, 0.09, dark, { turn: [Math.PI / 2 - 0.16], gloss: 1 })
    .plate([0, 0.606, 0.254], (s) => { [[0.012, 0.045], [-0.03, -0.006], [-0.004, -0.006], [-0.012, -0.045], [0.03, 0.008], [0.004, 0.008]].forEach(([x, y], i) => s[i ? "lineTo" : "moveTo"](x, y)); }, 0.006, "#58f0ff", { ...light, turn: [-0.16], bevel: 0 })
    .drum([0, 0.79, 0], 0.085, 0.09, dark, { gloss: 0.6 });
  j.head.box([0, 0.06, 0], [0.68, 0.52, 0.5], shell, { round: 0.22, gloss: 0.95 })
    .box([0, 0.05, 0.165], [0.54, 0.36, 0.2], "#0a0d18", { round: 0.098, gloss: 1.5 })
    .rod([0, 0.3, 0], [0, 0.41, 0], 0.016, 0.012, dark)
    .blob([0, 0.45, 0], [0.046, 0.046, 0.046], blue, { glow: 0.5, gloss: 1 });
  for (const [, s] of SIDES) {
    j.head.drum([s * 0.345, 0.06, 0], 0.105, 0.07, blue, { turn: [0, 0, Math.PI / 2], gloss: 0.9 })
      .drum([s * 0.385, 0.06, 0], 0.058, 0.04, shell, { turn: [0, 0, Math.PI / 2], gloss: 0.9 });
  }
  j.head.wire([[-0.062, -0.035, 0.268], [-0.03, -0.062, 0.27], [0.03, -0.062, 0.27], [0.062, -0.035, 0.268]], 0.0115, "#58f0ff", light);
  for (const [k, s] of SIDES) {
    j[`arm${k}`].blob([s * 0.01, -0.02, 0], [0.066, 0.066, 0.066], dark, { gloss: 0.7 })
      .rod([s * 0.01, -0.03, 0], [s * 0.04, -0.22, 0.01], 0.056, 0.062, shell, { gloss: 0.9 })
      .ring([s * 0.04, -0.215, 0.01], 0.058, 0.012, blue, { turn: [Math.PI / 2] })
      .blob([s * 0.045, -0.285, 0.015], [0.074, 0.074, 0.07], dark, { gloss: 0.8 });
    j[`leg${k}`].rod([0, 0.02, 0], [0, -0.2, 0], 0.06, 0.066, dark, { gloss: 0.6 })
      .box([0, -0.272, 0.05], [0.2, 0.13, 0.28], shell, { round: 0.06, gloss: 0.9 })
      .box([0, -0.322, 0.05], [0.205, 0.03, 0.285], blue, { round: 0.014 });
    j[`eye${k}`].blob([0, 0, 0], [0.048, 0.068, 0.02], "#58f0ff", light)
      .blob([-0.014, 0.026, 0.014], [0.014, 0.018, 0.008], "#ffffff", { glow: 1 });
  }
  return { eyeL: [-0.12, 0.07, 0.262], eyeR: [0.12, 0.07, 0.262] };
}

/* ── Momo: a panda in a hoodie, always with headphones on ──────────── */
function momo(j) {
  const white = "#fdfaf3";
  const black = "#26232e";
  const hoodie = "#ff7a45";
  const soft = { gloss: 0.22 };
  j.body.spin([0, 0.26, 0], [[0, 0], [0.15, 0.005], [0.235, 0.06], [0.262, 0.16], [0.25, 0.29], [0.195, 0.43], [0.12, 0.53], [0, 0.56]], hoodie, { gloss: 0.25 })
    .ring([0, 0.35, 0], 0.243, 0.024, "#e45f2b", { turn: [Math.PI / 2], gloss: 0.2 })
    .box([0, 0.465, 0.232], [0.23, 0.12, 0.1], "#ffa06b", { round: 0.045, turn: [-0.08], gloss: 0.2 })
    .blob([0, 0.79, -0.03], [0.215, 0.085, 0.19], "#e45f2b", { gloss: 0.2 })
    .blob([0, 0.79, 0.04], [0.16, 0.07, 0.16], "#c94f20", { gloss: 0.15 });
  for (const s of [-1, 1])
    j.body.wire([[s * 0.05, 0.77, 0.19], [s * 0.058, 0.7, 0.236], [s * 0.055, 0.63, 0.252]], 0.0095, "#fff4e2", soft)
      .blob([s * 0.055, 0.618, 0.254], [0.015, 0.019, 0.015], "#fff4e2", soft);
  j.head.blob([0, 0.06, 0], [0.365, 0.315, 0.3], white, soft)
    .blob([0, -0.045, 0.235], [0.13, 0.092, 0.09], "#ffffff", soft)
    .blob([0, 0.005, 0.315], [0.044, 0.03, 0.026], INK, { gloss: 1 });
  smile(j.head, -0.058, 0.318);
  blush(j.head, 0.225, -0.035, 0.2);
  for (const [k, s] of SIDES) {
    j.head.blob([s * 0.25, 0.305, -0.03], [0.115, 0.11, 0.07], black, soft)
      .blob([s * 0.25, 0.3, 0.018], [0.064, 0.06, 0.03], "#4a4354", soft)
      .blob([s * 0.142, 0.06, 0.234], [0.088, 0.112, 0.06], black, { ...soft, turn: [-0.08, s * 0.44, s * 0.46] })
      .drum([s * 0.365, 0.05, 0], 0.105, 0.075, "#2ec4b6", { turn: [0, 0, Math.PI / 2], gloss: 0.8 })
      .drum([s * 0.405, 0.05, 0], 0.07, 0.03, "#f7fffd", { turn: [0, 0, Math.PI / 2], gloss: 0.8 });
    j[`arm${k}`].rod([0, 0.01, 0], [s * 0.04, -0.2, 0.01], 0.072, 0.078, hoodie, { gloss: 0.2 })
      .ring([s * 0.041, -0.21, 0.01], 0.068, 0.019, "#e45f2b", { turn: [Math.PI / 2], gloss: 0.2 })
      .blob([s * 0.046, -0.28, 0.015], [0.077, 0.08, 0.074], black, soft);
    j[`leg${k}`].rod([0, 0.03, 0], [0, -0.23, 0.005], 0.094, 0.086, black, soft)
      .blob([0, -0.265, 0.06], [0.1, 0.072, 0.155], black, soft)
      .blob([0, -0.262, 0.208], [0.052, 0.042, 0.016], "#5a5266", soft);
  }
  j.head.ring([0, 0.05, 0], 0.372, 0.021, "#2ec4b6", { arc: Math.PI, gloss: 0.8 });
  j.tail.blob([0, 0.36, -0.25], [0.07, 0.065, 0.065], black, soft);
  return {
    eyeL: eye(j.eyeL, -1, { x: 0.128, y: 0.072, z: 0.283, r: 0.044 }),
    eyeR: eye(j.eyeR, 1, { x: 0.128, y: 0.072, z: 0.283, r: 0.044 }),
  };
}

/* ── Chhota Garud: the crowned chick, for the bird designs ─────────── */
function chick(j) {
  const gold = "#f79a16";
  const deep = "#d96a08";
  const cream = "#fff6e0";
  const metal = { metal: 0.85, gloss: 1 };
  const soft = { gloss: 0.25 };
  j.body.spin([0, 0.24, 0], [[0, 0], [0.16, 0.01], [0.25, 0.09], [0.272, 0.2], [0.24, 0.35], [0.17, 0.48], [0, 0.56]], gold, soft)
    .blob([0, 0.5, 0.125], [0.2, 0.235, 0.17], cream, { ...soft, detail: 40 })
    .blob([0, 0.79, 0.0], [0.165, 0.12, 0.15], cream, soft)
    .ring([0, 0.755, 0.02], 0.188, 0.018, "#ffcf4a", { turn: [Math.PI / 2 + 0.2], ...metal });
  // Three rows of belly scallops.
  for (let r = 0; r < 3; r++)
    for (let i = -1; i <= 1 - (r % 2); i++)
      j.body.blob([(i + (r % 2 ? 0.5 : 0)) * 0.095, 0.58 - r * 0.078, 0.286 - Math.abs(i + (r % 2 ? 0.5 : 0)) * 0.03 - r * 0.004], [0.036, 0.02, 0.012], "#ffd98a", soft);
  j.body.blob([0, 0.725, 0.2], [0.036, 0.043, 0.026], "#e0182d", { gloss: 1.2, glow: 0.35 });
  for (const s of [-1, 1]) j.body.blob([s * 0.07, 0.742, 0.186], [0.02, 0.022, 0.016], "#0fa36b", { gloss: 1.2, glow: 0.3 });
  j.head.blob([0, 0.06, 0], [0.33, 0.305, 0.29], cream, { ...soft, detail: 48 })
    .blob([0, 0.115, -0.062], [0.34, 0.275, 0.27], gold, { ...soft, detail: 48 })
    .blob([0, 0.2, 0.2], [0.06, 0.1, 0.1], gold, { ...soft, turn: [-0.5] });
  // Beak: rounded top with a small hook.
  j.head.blob([0, 0.045, 0.285], [0.078, 0.052, 0.055], "#ffc53a", { gloss: 0.9 })
    .blob([0, 0.016, 0.318], [0.062, 0.062, 0.085], "#f27d0c", { gloss: 1, turn: [0.5] })
    .blob([0, -0.042, 0.376], [0.036, 0.062, 0.034], "#d95f06", { gloss: 1, turn: [-0.16] })
    .blob([0, -0.05, 0.3], [0.046, 0.022, 0.05], "#b94d05", { gloss: 0.6 });
  for (const s of [-1, 1])
    j.head.blob([s * 0.125, 0.172, 0.252], [0.078, 0.021, 0.034], deep, { gloss: 0.4, turn: [0, s * 0.42, s * 0.14] });
  blush(j.head, 0.205, -0.025, 0.2, "#ffa08c");
  for (const a of [-0.5, 0, 0.5])
    j.head.blob([Math.sin(a) * 0.16, 0.2 - Math.abs(a) * 0.08, -0.3], [0.055, 0.04, 0.15], a ? "#d8321f" : deep, { gloss: 0.4, turn: [0.5, a, 0] });
  // Mukut.
  j.head.spin([0, 0.3, 0.0], [[0.185, 0], [0.2, 0.012], [0.2, 0.05], [0.165, 0.06], [0.168, 0.085], [0.135, 0.1], [0.138, 0.122], [0.1, 0.14], [0.102, 0.16], [0.06, 0.18], [0.03, 0.2], [0.042, 0.222], [0.03, 0.245], [0, 0.275]], "#f2a71b", { ...metal, turn: [-0.08], crisp: true })
    .ring([0, 0.315, 0.0], 0.2, 0.014, "#fff0a8", { turn: [Math.PI / 2 - 0.08], ...metal });
  for (let i = -2; i <= 2; i++) {
    const a = i * 0.5;
    j.head.plate([Math.sin(a) * 0.19, 0.378, Math.cos(a) * 0.19], (s) => { s.moveTo(-0.04, -0.04); s.quadraticCurveTo(-0.045, 0.03, 0, 0.1 - Math.abs(i) * 0.014); s.quadraticCurveTo(0.045, 0.03, 0.04, -0.04); }, 0.012, "#f2a71b", { ...metal, turn: [-0.1, a, 0] })
      .blob([Math.sin(a) * 0.205, 0.365, Math.cos(a) * 0.205], [0.017, 0.02, 0.014], i % 2 ? "#0fa36b" : "#e0182d", { gloss: 1.2, glow: 0.4 });
  }
  for (const [k, s] of SIDES) {
    // Wings for arms: three overlapping feathers, red then green then gold.
    [["#0d8f78", 0.31, 0.0], ["#d8321f", 0.25, 0.024], [deep, 0.185, 0.046]].forEach(([color, length, out]) =>
      j[`arm${k}`].blob([s * (0.035 + out * 0.6), -length * 0.62, -0.01], [0.04 + out * 0.3, length * 0.72, 0.12 - out * 0.8], color, { gloss: 0.35, turn: [0.1, 0, s * 0.16] }));
    j[`arm${k}`].blob([s * 0.012, -0.02, 0], [0.072, 0.08, 0.1], gold, soft);
    j[`leg${k}`].blob([0, -0.01, 0], [0.092, 0.1, 0.094], gold, soft)
      .rod([0, -0.06, 0], [0, -0.29, 0], 0.03, 0.027, "#ff9a1c", { gloss: 0.6 })
      .ring([0, -0.2, 0], 0.036, 0.011, "#ffcf4a", { turn: [Math.PI / 2], ...metal });
    for (const a of [-0.5, 0, 0.5])
      j[`leg${k}`].rod([0, -0.3, 0], [Math.sin(a) * 0.17, -0.312, 0.02 + Math.cos(a) * 0.17], 0.032, 0.024, "#ff9a1c", { gloss: 0.6 })
        .blob([Math.sin(a) * 0.17, -0.312, 0.02 + Math.cos(a) * 0.17], [0.025, 0.025, 0.028], "#ff9a1c", { gloss: 0.6 });
  }
  [["#d8321f", -0.34], ["#0d8f78", 0], ["#d8321f", 0.34]].forEach(([color, a]) =>
    j.tail.blob([Math.sin(a) * 0.12, 0.36, -0.3], [0.056, 0.028, 0.17], color, { gloss: 0.4, turn: [0.5, a, 0] }));
  return {
    eyeL: eye(j.eyeL, -1, { x: 0.135, y: 0.085, z: 0.262, r: 0.056 }),
    eyeR: eye(j.eyeR, 1, { x: 0.135, y: 0.085, z: 0.262, r: 0.056 }),
  };
}

/* ── Chai: an orange space cat ─────────────────────────────────────── */
function chai(j) {
  const fur = "#ff9a3d";
  const stripe = "#e0701a";
  const cream = "#fff3df";
  const suit = "#eef1f8";
  const trim = "#6a4bff";
  const soft = { gloss: 0.25 };
  j.body.spin([0, 0.28, 0], [[0, 0], [0.14, 0.005], [0.225, 0.06], [0.25, 0.16], [0.235, 0.29], [0.18, 0.41], [0.13, 0.5], [0, 0.53]], suit, { gloss: 0.6 })
    .ring([0, 0.42, 0], 0.25, 0.02, trim, { turn: [Math.PI / 2], gloss: 0.6 })
    .box([0, 0.6, 0.205], [0.19, 0.13, 0.06], "#cfd5e6", { round: 0.025, turn: [-0.2], gloss: 0.7 })
    .box([0, 0.63, -0.235], [0.32, 0.36, 0.16], "#d7dcea", { round: 0.06, gloss: 0.6 })
    .ring([0, 0.8, 0], 0.2, 0.036, trim, { turn: [Math.PI / 2], gloss: 0.9 });
  [["#ff4d6d", -0.055], ["#ffd21f", 0], ["#2ecf8f", 0.055]].forEach(([c, x]) => j.body.blob([x, 0.612, 0.238], [0.018, 0.018, 0.012], c, { glow: 0.5 }));
  j.head.blob([0, 0.06, 0], [0.335, 0.285, 0.27], fur, soft)
    .blob([0, -0.04, 0.2], [0.15, 0.1, 0.1], cream, soft)
    .blob([0, 0.012, 0.296], [0.026, 0.019, 0.017], "#ff6f8d", { gloss: 0.9 });
  smile(j.head, -0.028, 0.298, 0.042, "#7a3208", 0.026);
  blush(j.head, 0.21, -0.02, 0.195, "#ff7f6a");
  for (const x of [-0.07, 0, 0.07]) j.head.blob([x, 0.268, 0.145 - Math.abs(x) * 0.2], [0.017, 0.052, 0.03], stripe, { ...soft, turn: [-0.7, 0, -x * 2] });
  const ear = (w, h) => (s) => { s.moveTo(-w, 0); s.quadraticCurveTo(-w * 0.6, h * 0.8, 0, h); s.quadraticCurveTo(w * 0.6, h * 0.8, w, 0); };
  for (const [k, s] of SIDES) {
    j.head.plate([s * 0.205, 0.22, 0], ear(0.105, 0.22), 0.05, fur, { ...soft, turn: [0, 0, s * -0.3] })
      .plate([s * 0.21, 0.232, 0.034], ear(0.062, 0.14), 0.02, "#ffb3b8", { ...soft, turn: [0, 0, s * -0.3] });
    for (const dy of [-0.012, 0.022])
      j.head.wire([[s * 0.13, -0.035 + dy, 0.27], [s * 0.24, -0.035 + dy * 2.4, 0.25], [s * 0.35, -0.045 + dy * 3.6, 0.2]], 0.0045, "#fff8ec", { glow: 0.2 });
    j[`arm${k}`].rod([0, 0.01, 0], [s * 0.04, -0.2, 0.01], 0.068, 0.07, suit, { gloss: 0.6 })
      .ring([s * 0.041, -0.215, 0.01], 0.064, 0.016, trim, { turn: [Math.PI / 2] })
      .blob([s * 0.046, -0.28, 0.015], [0.07, 0.076, 0.07], fur, soft);
    j[`leg${k}`].rod([0, 0.03, 0], [0, -0.22, 0], 0.084, 0.082, suit, { gloss: 0.6 })
      .box([0, -0.27, 0.05], [0.185, 0.134, 0.28], trim, { round: 0.06, gloss: 0.8 })
      .box([0, -0.322, 0.05], [0.19, 0.03, 0.285], "#e6e9f4", { round: 0.014 });
  }
  j.tail.wire([[0, 0.36, -0.2], [0.14, 0.3, -0.38], [0.32, 0.38, -0.4], [0.36, 0.58, -0.33]], 0.04, fur, { ...soft, steps: 28 })
    .blob([0.36, 0.6, -0.328], [0.046, 0.06, 0.046], cream, soft);
  return {
    eyeL: eye(j.eyeL, -1, { x: 0.128, y: 0.075, z: 0.243, r: 0.054, color: "#1c3b2e" }),
    eyeR: eye(j.eyeR, 1, { x: 0.128, y: 0.075, z: 0.243, r: 0.054, color: "#1c3b2e" }),
  };
}

export const builders = { bolt, momo, chick, chai };
