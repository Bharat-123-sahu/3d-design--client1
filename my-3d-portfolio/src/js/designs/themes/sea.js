import "../../../scss/designs/sea.scss";
import { createJelly } from "../stage/props/jelly.js";

export default {
  fonts: {
    href: "https://fonts.googleapis.com/css2?family=Caprasimo&family=Figtree:wght@400;500;700&display=swap",
    faces: ["400 1em Caprasimo", "400 1em Figtree", "700 1em Figtree"],
  },
  orb: {
    colorA: "#ff8a6b", colorB: "#37d6c8", glow: "#dffcf5", atmosphere: "#032033", base: "#04121f",
    clickBurstColors: ["#ff8a6b", "#7df5e0", "#ffd7a8", "#4fb8ff", "#ffffff"],
  },
  orbLayout: {
    desktop: { hero: { x: 0.45, y: 0.3, scale: 0.36 }, back: { x: 0.95, y: -0.1, scale: 0.45 } },
    mobile: { hero: { x: 0.1, y: 0.46, scale: 0.2 }, back: { x: 1.7, y: 0.4, scale: 0.34 } },
  },
  world: { ground: ["#04293f", "#c5ece4"], fog: ["#04293f", "#dff6f2"], path: "#7df5e0", sign: "#ff8a6b" },
  stage: {
    backdrop: "sea", bloom: 0.12, layout: {}, createProp: createJelly,
    motes: { count: 170, color: "#bdfbf0", colorB: "#7df5e0", light: "#4fa9ab", size: 1.5, rise: 0.07, sway: 0.16 },
  },
  intro: { aura: "#0f8f9c", core: "#c9fff4" },
};
