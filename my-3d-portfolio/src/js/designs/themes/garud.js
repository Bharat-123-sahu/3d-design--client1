import "../../../scss/designs/garud.scss";
import { RaptorRig } from "../birds/RaptorRig.js";
import { garud } from "../birds/species.js";
import { ornament } from "../DesignManager.js";

export default {
  fonts: {
    href: "https://fonts.googleapis.com/css2?family=Mukta:wght@400;600;800&family=Rozha+One&display=swap",
    faces: ['400 1em "Rozha One"', '400 1em "Mukta"', '800 1em "Mukta"'],
  },
  orb: {
    colorA: "#0fa38f", colorB: "#e9a93f", glow: "#ffd98a", atmosphere: "#04262a", base: "#041417",
    clickBurstColors: ["#e9a93f", "#ffd98a", "#12a08c", "#d8321f", "#ffffff"],
  },
  orbLayout: {
    desktop: { hero: { x: 0.5, y: -0.66, scale: 0.27 }, back: { x: 0.5, y: -1.5, scale: 0.1 } },
    mobile: { hero: { x: 0, y: 0.05, scale: 0.13 }, back: { x: 0, y: -1.5, scale: 0.08 } },
  },
  world: { ground: ["#04181b", "#dfeee6"], fog: ["#04181b", "#e6f2ea"], path: "#e9a93f", sign: "#e9a93f" },
  stage: {
    backdrop: "garud",
    createBird: (options) => new RaptorRig(garud(), options),
    pose: "bless",
    angle: [0.02, -0.42, 0],
    layout: { desktop: { bird: 0.8 }, mobile: { bird: 0.4 } },
    bloom: 0.16,
    fade: ["#04191c", "#e6f2ea"],
    motes: { count: 130, color: "#ffd27a", colorB: "#e9a93f", light: "#b9822a", size: 0.8, rise: 0.035, sway: 0.1 },
  },
  intro: { aura: "#b3620f", core: "#ffd27a" },
  decorate: ({ hero, scene }) =>
    scene === "home" && ornament(hero, "garud-mark", "<span lang=\"hi\">गरुड</span>"),
};
