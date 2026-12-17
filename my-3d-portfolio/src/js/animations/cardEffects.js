import gsap from "gsap";
import { trackDisposer } from "../utils/animationRegistry.js";

const CARDS =
  ".service-card, .service-row, .process-card, .campaign-card, .value-card, .work-card, .team-member, .signal-card, .info-block, .door-card, .capability-card, .credential-card, .look-card, .stat-card";

/**
 * Cards lean towards the pointer. Each also learns where the pointer is:
 * --mx/--my in percent for the foil, --rx/--ry from -1 to 1 for the artwork,
 * which floats in front of its card. The stylesheets decide what shows.
 */
export function initCardEffects() {
  if (!matchMedia("(hover: hover) and (pointer: fine)").matches || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const abort = new AbortController();
  const options = { signal: abort.signal, passive: true };

  document.querySelectorAll(CARDS).forEach((card) => {
    if (card.dataset.cardEffectsManaged === "true") return;
    card.dataset.cardEffectsManaged = "true";
    const glare = document.createElement("i");
    glare.className = "card-glare";
    glare.setAttribute("aria-hidden", "true");
    card.append(glare);

    let box = null;
    let lean = 0;
    const at = { x: 0, y: 0 };
    const paint = () => {
      card.style.setProperty("--rx", at.x.toFixed(3));
      card.style.setProperty("--ry", at.y.toFixed(3));
      gsap.set(card, { rotationX: -at.y * lean, rotationY: at.x * lean, transformPerspective: 900 });
    };
    const follow = (x, y, duration, ease) => gsap.to(at, { x, y, duration, ease, overwrite: true, onUpdate: paint });

    card.addEventListener("pointerenter", () => {
      box = card.getBoundingClientRect();
      // A wide row barely tips; a small card may lean properly.
      lean = gsap.utils.clamp(1.5, 10, 3400 / box.width);
      card.classList.add("is-lit");
    }, options);
    card.addEventListener("pointermove", (event) => {
      if (!box) return;
      const top = box.top - (window.scrollY - (box.scroll ??= window.scrollY));
      const x = (event.clientX - box.left) / box.width;
      const y = (event.clientY - top) / box.height;
      card.style.setProperty("--mx", `${(x * 100).toFixed(1)}%`);
      card.style.setProperty("--my", `${(y * 100).toFixed(1)}%`);
      follow(gsap.utils.clamp(-1, 1, x * 2 - 1), gsap.utils.clamp(-1, 1, y * 2 - 1), 0.45, "power2.out");
    }, options);
    card.addEventListener("pointerleave", () => {
      box = null;
      card.classList.remove("is-lit");
      follow(0, 0, 0.9, "elastic.out(1, 0.6)");
    }, options);
    trackDisposer(() => gsap.killTweensOf(at));
  });
  trackDisposer(() => abort.abort());
}
