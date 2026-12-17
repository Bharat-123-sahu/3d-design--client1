import "../../../scss/designs/circuit.scss";

export default {
  fonts: {
    href: "https://fonts.googleapis.com/css2?family=Martian+Mono:wdth,wght@75..112.5,400..800&family=Red+Hat+Mono:wght@400;600;700&display=swap",
    faces: ['800 1em "Martian Mono"', '400 1em "Red Hat Mono"', '700 1em "Red Hat Mono"'],
  },
  orb: {
    colorA: "#6bffc8", colorB: "#edb352", glow: "#d9ffef", atmosphere: "#1d0833", base: "#10041d",
    clickBurstColors: ["#6bffc8", "#edb352", "#c79bff", "#ffffff"],
  },
  orbLayout: {
    desktop: { hero: { x: 0.5, y: 0.02, scale: 0.46 }, back: { x: 0.9, y: 0, scale: 0.4 } },
    mobile: { hero: { x: 0, y: 0.34, scale: 0.32 }, back: { x: 1.6, y: 0.4, scale: 0.3 } },
  },
  world: { ground: ["#1d0833", "#e9e0f2"], fog: ["#1d0833", "#f1ebf7"], path: "#6bffc8", sign: "#edb352" },
  stage: {
    backdrop: "circuit", bloom: 0.16, fade: ["#1d0833", "#f1ebf7"], layout: {},
    motes: { count: 46, color: "#6bffc8", colorB: "#edb352", light: "#00785a", size: 0.6, rise: 0.05, sway: 0.02 },
  },
  intro: { aura: "#1c7a5c", core: "#d9ffef" },
};
