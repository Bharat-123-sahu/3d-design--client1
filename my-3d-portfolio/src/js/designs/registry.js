/**
 * The design catalogue. Metadata only: each design's styles, fonts and 3D code
 * live in its own chunk and download the first time it is chosen.
 *
 * To add a design, copy a folder in ./themes, then add an entry here.
 * To change what new visitors see first, edit DEFAULT_DESIGN.
 */
export const DEFAULT_DESIGN = "original";

export const designs = [
  {
    id: "original",
    name: "Cosmic Orb",
    note: "The original: dark space and the glass sticker orb",
    swatches: ["#050505", "#29d9ff", "#f84f8f"],
    load: null,
  },
  {
    id: "garud",
    name: "Garud",
    note: "Crowned golden Garud before a turning mandala",
    swatches: ["#04262a", "#e9a93f", "#d8321f"],
    load: () => import("./themes/garud.js"),
  },
  {
    id: "yantra",
    name: "Yantra Garud",
    note: "Garud as a steel machine, gears and all",
    swatches: ["#1a1e21", "#d4ff3a", "#c3ced3"],
    load: () => import("./themes/yantra.js"),
  },
  {
    id: "rail",
    name: "Rail Board",
    note: "Station LED board, train tickets for cards",
    swatches: ["#071536", "#ffcb05", "#e0301e"],
    load: () => import("./themes/rail.js"),
  },
  {
    id: "circuit",
    name: "Circuit",
    note: "Purple circuit board with live signals",
    swatches: ["#1d0833", "#edb352", "#6bffc8"],
    load: () => import("./themes/circuit.js"),
  },
  {
    id: "eagle",
    name: "Shikhar Eagle",
    note: "A Himalayan eagle above misty ridgelines",
    swatches: ["#141b3c", "#f27f4b", "#f4efe6"],
    load: () => import("./themes/eagle.js"),
  },
  {
    id: "phoenix",
    name: "Agni Phoenix",
    note: "A burning phoenix with streaming tail plumes",
    swatches: ["#16050a", "#ff5a0f", "#ffc23a"],
    load: () => import("./themes/phoenix.js"),
  },
  {
    id: "origami",
    name: "Paper Baaz",
    note: "A folded-paper hawk on one big creased sheet",
    swatches: ["#24367f", "#fffaf2", "#f2401f"],
    load: () => import("./themes/origami.js"),
  },
  {
    id: "pop",
    name: "Dhamaal Pop",
    note: "Loud poster type, halftone dots and stickers",
    swatches: ["#0b0a0b", "#ff5c12", "#fff6e6"],
    load: () => import("./themes/pop.js"),
  },
  {
    id: "truck",
    name: "Truck Art",
    note: "A hand-painted highway truck carries the orb",
    swatches: ["#0a3524", "#ffc914", "#ff3d7f"],
    load: () => import("./themes/truck.js"),
  },
  {
    id: "sea",
    name: "Samudra",
    note: "The orb turns into a jellyfish among fish",
    swatches: ["#032a42", "#ff8a6b", "#7df5e0"],
    load: () => import("./themes/sea.js"),
  },
  {
    id: "arcade",
    name: "Arcade",
    note: "Pixel world with a claw machine and prizes",
    swatches: ["#241623", "#ff4d5e", "#ffd93b"],
    load: () => import("./themes/arcade.js"),
  },
  {
    id: "cinema",
    name: "Talkies",
    note: "Velvet curtains, film reel and marquee lights",
    swatches: ["#1d0b10", "#f2b93b", "#d8273c"],
    load: () => import("./themes/cinema.js"),
  },
];

export const findDesign = (id) => designs.find((design) => design.id === id);
