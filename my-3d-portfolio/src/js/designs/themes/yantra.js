import "../../../scss/designs/yantra.scss";
import { YantraGarud } from "../birds/yantra.js";
import { ornament } from "../DesignManager.js";

export default {
  fonts: {
    href: "https://fonts.googleapis.com/css2?family=Chakra+Petch:wght@400;600;700&family=Tektur:wght@600;800&display=swap",
    faces: ['800 1em "Tektur"', '400 1em "Chakra Petch"', '700 1em "Chakra Petch"'],
  },
  orb: {
    colorA: "#d4ff3a", colorB: "#8fa3ad", glow: "#eef7c8", atmosphere: "#15181b", base: "#0b0d0e",
    clickBurstColors: ["#d4ff3a", "#c3ced3", "#eef7c8", "#ffffff"],
  },
  orbLayout: {
    desktop: { hero: { x: 0.48, y: -0.68, scale: 0.25 }, back: { x: 0.5, y: -1.5, scale: 0.1 } },
    mobile: { hero: { x: 0, y: 0.05, scale: 0.13 }, back: { x: 0, y: -1.5, scale: 0.08 } },
  },
  world: { ground: ["#15181b", "#d3d8d9"], fog: ["#15181b", "#dfe3e4"], path: "#d4ff3a", sign: "#d4ff3a" },
  stage: {
    backdrop: "yantra",
    createBird: (options) => new YantraGarud(options),
    pose: "bless",
    angle: [0.02, -0.38, 0],
    layout: { desktop: { bird: 0.78 }, mobile: { bird: 0.4 } },
    bloom: 0.14,
    fade: ["#191d20", "#d6dbdc"],
    motes: { count: 60, color: "#d4ff3a", colorB: "#ffffff", light: "#6b8f00", size: 0.55, rise: 0.16, sway: 0.05 },
  },
  intro: { aura: "#5f7a12", core: "#eaffa0" },
  // A call-out on the machine drawing.
  decorate: ({ hero, scene }) =>
    scene === "home" &&
    ornament(
      hero,
      "yantra-notes",
      "<p><b>Wingspan</b>Social + Ads</p>",
    ),
};
