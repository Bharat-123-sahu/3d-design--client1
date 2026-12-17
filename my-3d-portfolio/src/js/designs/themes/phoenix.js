import "../../../scss/designs/phoenix.scss";
import { RaptorRig } from "../birds/RaptorRig.js";
import { phoenix } from "../birds/species.js";

export default {
  fonts: {
    href: "https://fonts.googleapis.com/css2?family=Sora:wght@400;600;700&family=Unbounded:wght@500;800&display=swap",
    faces: ['800 1em "Unbounded"', '400 1em "Sora"', '700 1em "Sora"'],
  },
  orb: {
    colorA: "#ff5a0f", colorB: "#ffc23a", glow: "#ffe0a0", atmosphere: "#16050a", base: "#160407",
    clickBurstColors: ["#ff5a0f", "#ffc23a", "#c40d3c", "#fff0ad", "#ffffff"],
  },
  orbLayout: {
    desktop: { hero: { x: 0, y: -0.12, scale: 0.16 }, back: { x: 0, y: -1.5, scale: 0.1 } },
    mobile: { hero: { x: 0, y: 0.06, scale: 0.12 }, back: { x: 0, y: -1.5, scale: 0.08 } },
  },
  world: { ground: ["#140408", "#ffe6d8"], fog: ["#16050a", "#ffeee4"], path: "#ff5a0f", sign: "#ff8a1a" },
  stage: {
    backdrop: "phoenix",
    createBird: (options) => new RaptorRig(phoenix(), options),
    pose: "strike",
    angle: [0.02, 0.3, 0],
    footing: 0.8,
    layout: { desktop: { bird: 0.6 }, mobile: { bird: 0.42 } },
    bloom: 0.42,
    fade: ["#1c060b", "#ffeee4"],
    motes: { count: 320, color: "#ffc23a", colorB: "#ff4a0a", light: "#e8480c", size: 1, rise: 0.11, sway: 0.24 },
  },
  intro: { aura: "#c4200a", core: "#ffb62e" },
};
