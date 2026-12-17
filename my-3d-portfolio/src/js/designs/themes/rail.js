import "../../../scss/designs/rail.scss";

export default {
  fonts: {
    href: "https://fonts.googleapis.com/css2?family=Anek+Latin:wdth,wght@75..125,400..800&family=Doto:ROND,wght@100,900&display=swap",
    faces: ['900 1em "Doto"', '400 1em "Anek Latin"', '800 1em "Anek Latin"'],
  },
  orb: {
    colorA: "#ffcb05", colorB: "#2f6fe0", glow: "#ffe9a0", atmosphere: "#06122e", base: "#050d22",
    clickBurstColors: ["#ffcb05", "#e0301e", "#2f6fe0", "#36d17c", "#ffffff"],
  },
  orbLayout: {
    desktop: { hero: { x: 0.64, y: -0.3, scale: 0.42 }, back: { x: 0.95, y: -0.3, scale: 0.5 } },
    mobile: { hero: { x: 0, y: 0.16, scale: 0.3 }, back: { x: 1.6, y: 0.4, scale: 0.34 } },
  },
  world: { ground: ["#071536", "#efe4c8"], fog: ["#071536", "#f8eed6"], path: "#ffcb05", sign: "#ffcb05" },
  stage: { backdrop: "rail", bloom: 0.1, fade: ["#071536", "#fbf3df"], layout: {} },
  intro: { aura: "#8a6a00", core: "#ffe27a" },
};
