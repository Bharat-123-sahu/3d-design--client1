import "../../../scss/designs/pop.scss";
import { ornament } from "../DesignManager.js";

const words = ["SOCIAL", "META ADS", "CONTENT", "SEO", "GROWTH"];

export default {
  fonts: {
    href: "https://fonts.googleapis.com/css2?family=Bowlby+One&family=Space+Grotesk:wght@400;500;700&display=swap",
    faces: ['400 1em "Bowlby One"', '400 1em "Space Grotesk"', '700 1em "Space Grotesk"'],
  },
  orb: {
    colorA: "#ff5c12", colorB: "#ffd21f", glow: "#fff6e6", atmosphere: "#0b0a0b", base: "#170a04",
    clickBurstColors: ["#ff5c12", "#ffd21f", "#fff6e6", "#19b8ff"],
  },
  orbLayout: {
    desktop: { hero: { x: 0, y: 0.2, scale: 0.5 }, back: { x: 0.95, y: -0.2, scale: 0.6 } },
    mobile: { hero: { x: 0, y: 0.24, scale: 0.4 }, back: { x: 1.7, y: 0.4, scale: 0.4 } },
    stickers: "all",
  },
  world: { ground: ["#0b0a0b", "#f6e9d4"], fog: ["#0b0a0b", "#fff1dc"], path: "#ff5c12", sign: "#ff7a3a" },
  stage: { backdrop: "pop", bloom: 0, fade: ["#0b0a0b", "#fff6e6"], layout: {} },
  intro: { aura: "#ff5c12", core: "#ffe9c9" },
  decorate: ({ hero, scene }) =>
    scene === "home" &&
    ornament(
      hero,
      "pop-roll",
      `<span>MARKETING IS</span><span class="pop-roll__box"><span class="pop-roll__reel">${[...words, words[0]]
        .map((word) => `<b>${word}</b>`)
        .join("")}</span></span>`,
    ),
};
