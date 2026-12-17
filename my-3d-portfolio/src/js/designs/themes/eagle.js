import "../../../scss/designs/eagle.scss";
import { RaptorRig } from "../birds/RaptorRig.js";
import { eagle } from "../birds/species.js";

export default {
  fonts: {
    href: "https://fonts.googleapis.com/css2?family=Barlow:wght@400;500;700&family=Big+Shoulders+Display:wght@700;900&display=swap",
    faces: ['900 1em "Big Shoulders Display"', '400 1em "Barlow"', '700 1em "Barlow"'],
  },
  orb: {
    colorA: "#f27f4b", colorB: "#8fb4dc", glow: "#ffd3b0", atmosphere: "#141b3c", base: "#0a0f22",
    clickBurstColors: ["#f27f4b", "#ffd3b0", "#8fb4dc", "#ffffff"],
  },
  orbLayout: {
    desktop: { hero: { x: 0.36, y: -0.5, scale: 0.2 }, back: { x: 0.36, y: -1.5, scale: 0.1 } },
    mobile: { hero: { x: 0.05, y: 0.14, scale: 0.11 }, back: { x: 0, y: -1.5, scale: 0.08 } },
  },
  world: { ground: ["#0b1026", "#dfeaf2"], fog: ["#141b3c", "#e3eef6"], path: "#f27f4b", sign: "#ff9a6a" },
  stage: {
    backdrop: "eagle",
    createBird: (options) => new RaptorRig(eagle(), options),
    pose: "carry",
    angle: [-0.1, -0.62, 0.04],
    footing: 0.93,
    layout: { desktop: { bird: 0.86 }, mobile: { bird: 0.38 } },
    bloom: 0.1,
    fade: ["#161d3e", "#e3eef6"],
    motes: { count: 150, color: "#ffffff", colorB: "#cfe0f5", light: "#ffffff", size: 0.7, rise: -0.03, sway: 0.22 },
  },
  intro: { aura: "#b3471d", core: "#ffc9a6" },
};
