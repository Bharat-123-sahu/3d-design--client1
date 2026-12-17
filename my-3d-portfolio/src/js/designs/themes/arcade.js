import "../../../scss/designs/arcade.scss";
import { createClaw } from "../stage/props/claw.js";

export default {
  fonts: {
    href: "https://fonts.googleapis.com/css2?family=Jersey+10&family=Press+Start+2P&family=Sometype+Mono:wght@400..700&display=swap",
    faces: ['400 1em "Jersey 10"', '400 1em "Press Start 2P"', '400 1em "Sometype Mono"', '700 1em "Sometype Mono"'],
  },
  orb: {
    colorA: "#ff4d5e", colorB: "#ffd93b", glow: "#ffffff", atmosphere: "#241623", base: "#150b16",
    clickBurstColors: ["#ff4d5e", "#ffd93b", "#31c96e", "#2aa7ff", "#a98bff"],
  },
  orbLayout: {
    desktop: { hero: { x: 0.52, y: 0.04, scale: 0.34 }, back: { x: 0.95, y: -0.2, scale: 0.45 } },
    mobile: { hero: { x: 0.04, y: 0.4, scale: 0.19 }, back: { x: 1.7, y: 0.4, scale: 0.34 } },
  },
  world: { ground: ["#2d1a30", "#8fdc9c"], fog: ["#3a1b40", "#bfe6ff"], path: "#ffd93b", sign: "#ff4d5e" },
  stage: { backdrop: "arcade", bloom: 0, layout: {}, createProp: createClaw },
  intro: { aura: "#8f3ea0", core: "#ffe680" },
};
