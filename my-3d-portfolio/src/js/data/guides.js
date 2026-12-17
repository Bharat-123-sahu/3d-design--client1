/**
 * Who walks visitors around the site. "auto" lets each design bring its own
 * guide; "none" hides the character and keeps a plain Explore button.
 *
 * To add one: write its builder in src/js/three/toys/characters.js, add a
 * 320 x 320 picture to public/assets/guides, then list it here.
 */
export const guides = [
  { id: "bolt", name: "Bolt", note: "Glossy little robot" },
  { id: "momo", name: "Momo", note: "Panda in a hoodie" },
  { id: "chick", name: "Chhota Garud", note: "Crowned baby Garud" },
  { id: "chai", name: "Chai", note: "Orange space cat" },
];

const byDesign = { original: "bolt", garud: "chick", eagle: "chai", phoenix: "chick", origami: "momo", pop: "momo", yantra: "bolt", rail: "chai", circuit: "bolt", truck: "chai", sea: "momo", arcade: "bolt", cinema: "momo" };
const STORAGE_KEY = "portfolio-guide";

export const findGuide = (id) => guides.find((guide) => guide.id === id);

const read = () => {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved === "none" || findGuide(saved) ? saved : "auto";
  } catch {
    return "auto";
  }
};

/** The visitor's choice and, for the current design, who that works out to be. */
export const guideState = {
  choice: read(),
  design: "original",
  get id() {
    return this.choice === "auto" ? (byDesign[this.design] ?? "bolt") : this.choice;
  },
  get name() {
    return findGuide(this.id)?.name ?? "your guide";
  },
  choose(choice) {
    this.choice = choice;
    try {
      localStorage.setItem(STORAGE_KEY, choice);
    } catch {
      /* Private browsing: the choice lasts for this visit. */
    }
    this.announce();
  },
  announce() {
    window.dispatchEvent(new CustomEvent("guideChanged", { detail: { id: this.id } }));
  },
};

window.addEventListener("designChanged", (event) => {
  guideState.design = event.detail.id;
  guideState.announce();
});
