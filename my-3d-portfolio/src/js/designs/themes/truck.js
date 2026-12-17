import "../../../scss/designs/truck.scss";
import { createTruck } from "../stage/props/truck.js";

export default {
  fonts: {
    href: "https://fonts.googleapis.com/css2?family=Baloo+2:wght@400;500;700;800&family=Shrikhand&display=swap",
    faces: ["400 1em Shrikhand", '400 1em "Baloo 2"', '700 1em "Baloo 2"'],
  },
  orb: {
    colorA: "#ffc914", colorB: "#ff3d7f", glow: "#fff6e2", atmosphere: "#0a3524", base: "#14060a",
    clickBurstColors: ["#ffc914", "#ff3d7f", "#00958c", "#d3122f", "#fff6e2"],
  },
  orbLayout: {
    desktop: { hero: { x: 0.37, y: 0.08, scale: 0.27 }, back: { x: 0.95, y: -0.3, scale: 0.45 } },
    mobile: { hero: { x: -0.08, y: 0.36, scale: 0.17 }, back: { x: 1.7, y: 0.4, scale: 0.34 } },
  },
  world: { ground: ["#0a3524", "#ffe2a0"], fog: ["#0a3524", "#ffedc2"], path: "#ffc914", sign: "#ff3d7f" },
  stage: {
    backdrop: "truck", bloom: 0, layout: {}, createProp: createTruck,
    motes: { count: 60, color: "#ffc914", colorB: "#ff3d7f", light: "#e0432f", size: 2.4, rise: -0.05, sway: 0.5, shape: "petal", additive: false },
  },
  intro: { aura: "#c8102e", core: "#ffe27a" },
};
