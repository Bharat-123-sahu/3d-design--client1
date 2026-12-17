import "../../../scss/designs/origami.scss";
import { OrigamiBird } from "../birds/OrigamiBird.js";

export default {
  fonts: {
    href: "https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,400;12..96,600;12..96,800&display=swap",
    faces: ['800 1em "Bricolage Grotesque"', '400 1em "Bricolage Grotesque"'],
  },
  orb: {
    colorA: "#f2401f", colorB: "#8fd3e0", glow: "#fffaf2", atmosphere: "#24367f", base: "#111c4d",
    clickBurstColors: ["#f2401f", "#fffaf2", "#8fd3e0", "#ffc23a"],
  },
  orbLayout: {
    desktop: { hero: { x: -0.52, y: -0.6, scale: 0.22 }, back: { x: -0.5, y: -1.5, scale: 0.1 } },
    mobile: { hero: { x: 0, y: 0.08, scale: 0.12 }, back: { x: 0, y: -1.5, scale: 0.08 } },
  },
  world: { ground: ["#16245c", "#cfe9ee"], fog: ["#1b2b6c", "#d3edf2"], path: "#f2401f", sign: "#ff6a4a" },
  stage: {
    backdrop: "origami",
    createBird: () => new OrigamiBird(),
    pose: "hover",
    footing: 1.5,
    angle: [-0.04, 0.42, 0],
    layout: { desktop: { bird: 0.74 }, mobile: { bird: 0.38 } },
    bloom: 0,
    fade: ["#1b2b6c", "#cfe9ee"],
    motes: { count: 42, color: "#fffaf2", colorB: "#f2401f", light: "#f2401f", size: 1.7, rise: -0.035, sway: 0.4, shape: "shard", additive: false },
  },
  intro: { aura: "#f2401f", core: "#fffaf2" },
};
