import { prefersReducedMotion, trackDisposer } from "../utils/animationRegistry.js";
import { designs } from "../designs/registry.js";
import { briefChoices } from "../pages/sub/MorePages.js";

const BRIEF = "portfolio-brief";

/** The artwork on an inner page leans away from the pointer. */
function initStage(signal) {
  const hero = document.querySelector("[data-sub-hero]");
  if (!hero || prefersReducedMotion() || !matchMedia("(hover: hover) and (pointer: fine)").matches) return;
  hero.addEventListener("pointermove", (event) => {
    hero.style.setProperty("--px", ((event.clientX / window.innerWidth) * 2 - 1).toFixed(3));
    hero.style.setProperty("--py", ((event.clientY / window.innerHeight) * 2 - 1).toFixed(3));
  }, { passive: true, signal });
}

/** Choose a look: the big cards and the button that picks one for you. */
function initLooks(signal) {
  const cards = [...document.querySelectorAll("[data-design-pick]")];
  if (!cards.length) return;
  const current = () => document.documentElement.dataset.design;
  const sync = () => cards.forEach((card) => card.setAttribute("aria-pressed", String(card.dataset.designPick === current())));
  const choose = (id) => window.dispatchEvent(new CustomEvent("chooseDesign", { detail: { id } }));
  cards.forEach((card) => card.addEventListener("click", () => choose(card.dataset.designPick), { signal }));
  document.querySelector("[data-design-random]")?.addEventListener("click", () => {
    const others = designs.filter(({ id }) => id !== current());
    choose(others[Math.floor(Math.random() * others.length)].id);
  }, { signal });
  window.addEventListener("designChanged", sync, { signal });
  sync();
}

/** Taps become a letter; the Contact form picks it up from session storage. */
function initBrief(signal) {
  const root = document.querySelector(".js-brief");
  if (!root) return;
  const text = root.querySelector("[data-brief-text]");
  const send = root.querySelector("[data-brief-send]");
  const sell = root.querySelector("#brief-sell");
  const empty = text.textContent;
  const picked = (key) => {
    const input = root.querySelector(`[name="brief-${key}"]:checked`);
    return input && briefChoices[key].options[Number(input.value)];
  };
  const letter = () => {
    const what = sell.value.trim().replace(/\.+$/, "");
    const parts = [what && `We sell ${what}.`, ...Object.keys(briefChoices).map((key) => picked(key)?.[1])];
    return parts.filter(Boolean).join(" ");
  };
  const write = () => {
    const words = letter();
    text.textContent = words || empty;
    send.disabled = !words;
  };
  root.addEventListener("change", write, { signal });
  sell.addEventListener("input", write, { signal });
  send.addEventListener("click", () => {
    try {
      sessionStorage.setItem(BRIEF, JSON.stringify({ text: letter(), type: picked("goal")?.[2] ?? "" }));
    } catch {
      /* Private browsing: the visitor can still type the message. */
    }
    window.dispatchEvent(new CustomEvent("openPage", { detail: { path: "/contact" } }));
  }, { signal });
}

/** On Contact: drop the waiting letter into the form, once. */
export function takeBrief() {
  try {
    const saved = JSON.parse(sessionStorage.getItem(BRIEF));
    sessionStorage.removeItem(BRIEF);
    return saved;
  } catch {
    return null;
  }
}

export function initSubPages() {
  const abort = new AbortController();
  initStage(abort.signal);
  initLooks(abort.signal);
  initBrief(abort.signal);
  trackDisposer(() => abort.abort());
}
