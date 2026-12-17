import "../../../scss/designs/cinema.scss";
import { createReel } from "../stage/props/reel.js";

export default {
  fonts: {
    href: "https://fonts.googleapis.com/css2?family=Josefin+Sans:wght@400;600;700&family=Limelight&display=swap",
    faces: ["400 1em Limelight", '400 1em "Josefin Sans"', '700 1em "Josefin Sans"'],
  },
  orb: {
    colorA: "#f2b93b", colorB: "#d8273c", glow: "#fff1d6", atmosphere: "#14090b", base: "#12070a",
    clickBurstColors: ["#f2b93b", "#d8273c", "#fff1d6", "#ff8a5c"],
  },
  orbLayout: {
    desktop: { hero: { x: 0.52, y: 0.12, scale: 0.3 }, back: { x: 0.95, y: -0.2, scale: 0.45 } },
    mobile: { hero: { x: 0, y: 0.42, scale: 0.19 }, back: { x: 1.7, y: 0.4, scale: 0.34 } },
  },
  world: { ground: ["#1d0b10", "#eec4b4"], fog: ["#1d0b10", "#f8ddd0"], path: "#f2b93b", sign: "#d8273c" },
  stage: {
    backdrop: "cinema", bloom: 0.1, layout: {}, createProp: createReel,
    motes: { count: 150, color: "#ffd98a", colorB: "#fff1d6", light: "#c98a2e", size: 0.9, rise: 0.025, sway: 0.4 },
  },
  intro: { aura: "#8a0f20", core: "#ffe3a1" },
};
