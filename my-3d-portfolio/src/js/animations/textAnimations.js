import gsap from "gsap";
import { SplitText } from "gsap/SplitText";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { speak } from "../data/pageCopy.js";
import { createRouteTrigger, prefersReducedMotion, trackDisposer, trackSplit } from "../utils/animationRegistry.js";

gsap.registerPlugin(SplitText, ScrollTrigger);

const flip = (char) => gsap.fromTo(char, { scaleY: 0.35 }, { scaleY: 1, duration: 0.06, ease: "none", overwrite: "auto" });

/**
 * How a heading arrives in each design. `by` says which pieces move (lines,
 * words or chars), `from` is the state they wait in, `rest` where they end up.
 * `spin` runs every letter through other characters before it settles.
 */
const effects = {
  original: {
    by: "lines", from: { yPercent: 115 }, rest: { yPercent: 0 },
    to: { duration: 1.15, stagger: 0.1, ease: "power4.out" },
  },
  // Letters settle like feathers, each from its own side.
  garud: {
    by: "chars", from: { yPercent: 70, rotation: (i) => (i % 2 ? 14 : -14) }, rest: { yPercent: 0, rotation: 0 },
    to: { duration: 1, stagger: 0.028, ease: "power3.out" },
  },
  // Whole words swoop in on a slant.
  eagle: {
    by: "words", from: { xPercent: -60, skewX: 24 }, rest: { xPercent: 0, skewX: 0 },
    to: { duration: 0.75, stagger: 0.1, ease: "expo.out" },
  },
  // Letters rise out of the heat and cool down to the text colour.
  phoenix: {
    by: "chars", from: { yPercent: 55, scale: 1.35, color: "#ffd25a" }, rest: { yPercent: 0, scale: 1 },
    to: { duration: 0.9, stagger: { each: 0.026, from: "center" }, ease: "power2.out" },
  },
  // Each letter unfolds from a crease.
  origami: {
    by: "chars", from: { rotationX: -100, transformOrigin: "50% 0%", transformPerspective: 500 }, rest: { rotationX: 0 },
    to: { duration: 0.85, stagger: 0.032, ease: "back.out(1.6)" },
  },
  // Stamped on, a little crooked.
  pop: {
    by: "chars", from: { scale: 0, rotation: () => gsap.utils.random(-40, 40) }, rest: { scale: 1, rotation: 0 },
    to: { duration: 0.6, stagger: 0.03, ease: "back.out(2.6)" },
  },
  // Machine read-out: hunts through codes and locks letter by letter.
  yantra: {
    by: "chars", from: {}, rest: {}, to: { duration: 0.1, stagger: 0.02, ease: "none" },
    spin: { set: "0123456789/#+=<>[]", hold: 260, spread: 620, step: 45 },
  },
  // A station board: letters flap over until the right one comes up.
  rail: {
    by: "chars", from: {}, rest: {}, to: { duration: 0.05, stagger: 0.012, ease: "none" },
    spin: { set: "ABCDEFGHIJKLMNOPQRSTUVWXYZ", hold: 320, spread: 700, step: 62, onFlip: flip },
  },
  // Typed at a prompt.
  circuit: { by: "chars", from: {}, rest: {}, to: { duration: 0.01, stagger: 0.042, ease: "none" }, typed: true },
  // Dropped on the tailboard one letter at a time; each one bounces.
  truck: {
    by: "chars", from: { yPercent: -130, rotation: (i) => (i % 2 ? 10 : -10) }, rest: { yPercent: 0, rotation: 0 },
    to: { duration: 0.95, stagger: 0.034, ease: "bounce.out" },
  },
  // Bubbles up from below and bobs to a stop.
  sea: {
    by: "chars", from: { yPercent: 120, scale: 0.4, rotation: (i) => Math.sin(i * 1.7) * 24 }, rest: { yPercent: 0, scale: 1, rotation: 0 },
    to: { duration: 1.5, stagger: 0.03, ease: "elastic.out(1, 0.62)" },
  },
  // Falls into place in whole steps, like blocks.
  arcade: {
    by: "chars", from: { yPercent: -240 }, rest: { yPercent: 0 },
    to: { duration: 0.42, stagger: 0.04, ease: "steps(6)" },
  },
  // A title card: the line closes up from wide spacing while the lamp warms.
  cinema: {
    by: "chars", from: { xPercent: (i, _, all) => (i - all.length / 2) * 16, scale: 1.18, color: "#f2b93b" }, rest: { xPercent: 0, scale: 1 },
    to: { duration: 1.3, stagger: { each: 0.018, from: "center" }, ease: "power3.out" },
  },
};

/** Script and serif faces read badly in capitals; these designs soften them. */
const softCase = new Set(["truck", "sea", "cinema", "phoenix", "origami", "pop"]);
const originals = new WeakMap();
const kept = { SEO: "SEO", INR: "INR", MBA: "MBA", META: "Meta", I: "I", ANKIT: "Ankit", FACEBOOK: "Facebook", INSTAGRAM: "Instagram" };

/** Put a heading back as written, then set it in the open design's case. */
function setCase(element) {
  if (!element.dataset.voice) {
    if (!originals.has(element)) originals.set(element, element.innerHTML);
    else element.innerHTML = originals.get(element);
  }
  const text = element.textContent;
  if (!softCase.has(document.documentElement.dataset.design) || text !== text.toUpperCase()) return;
  let start = true;
  const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
  while (walker.nextNode())
    walker.currentNode.data = walker.currentNode.data.replace(/[A-Z]+|[.?!]/g, (word) => {
      if (!/[A-Z]/.test(word)) {
        start = true;
        return word;
      }
      const soft = kept[word] ?? (start ? word[0] + word.slice(1).toLowerCase() : word.toLowerCase());
      start = false;
      return soft;
    });
}

const currentEffect = () => effects[document.documentElement.dataset.design] ?? effects.original;

/** Cycle letters through `set`; each stops on its own character in turn. */
function spinLetters(chars, letters, { set, hold, spread, step, onFlip }) {
  // Letters keep their own width, so nothing jumps while they turn.
  const widths = chars.map((char) => char.getBoundingClientRect().width);
  chars.forEach((char, i) => gsap.set(char, { width: widths[i] || "auto", textAlign: "center" }));
  const clock = { t: 0 };
  let shown = -1;
  return gsap.to(clock, {
    t: hold + spread,
    duration: (hold + spread) / 1000,
    ease: "none",
    onUpdate() {
      const tick = Math.floor(clock.t / step);
      if (tick === shown) return;
      shown = tick;
      chars.forEach((char, i) => {
        const settled = clock.t >= hold + (i / Math.max(1, chars.length - 1)) * spread;
        const text = settled ? letters[i] : set[Math.floor(Math.random() * set.length)];
        if (char.textContent === text) return;
        char.textContent = text;
        char.classList.toggle("is-spinning", !settled);
        onFlip?.(char);
      });
    },
    onComplete: () => settle(chars, letters),
  });
}

function settle(chars, letters) {
  chars.forEach((char, i) => {
    if (char.textContent !== letters[i]) char.textContent = letters[i];
    char.classList.remove("is-spinning");
  });
  gsap.set(chars, { clearProps: "width,textAlign" });
}

/** One heading: split, hidden, and ready to arrive each time it scrolls in. */
class Title {
  constructor(element) {
    this.element = element;
    this.prepare();
    createRouteTrigger({
      id: "route:text-reveal",
      trigger: element,
      start: "top 88%",
      end: "bottom 12%",
      onEnter: () => this.show(),
      onLeave: () => this.hide(1),
      onEnterBack: () => this.show(),
      onLeaveBack: () => this.hide(-1),
    });
  }

  prepare() {
    setCase(this.element);
    this.effect = currentEffect();
    this.split = trackSplit(
      new SplitText(this.element, {
        type: this.effect.by === "chars" ? "lines,words,chars" : "lines,words",
        linesClass: "split-line",
        wordsClass: "split-word",
        charsClass: "split-char",
      }),
    );
    this.pieces = this.split[this.effect.by].length ? this.split[this.effect.by] : this.split.words;
    this.letters = this.pieces.map((piece) => piece.textContent);
    this.visible = false;
    gsap.set(this.element, { autoAlpha: 1, y: 0 });
    gsap.set(this.pieces, { yPercent: 0, ...this.effect.from, autoAlpha: 0 });
  }

  stop() {
    if (this.spin) {
      this.spin.kill();
      this.spin = null;
      settle(this.pieces, this.letters);
    }
    gsap.killTweensOf(this.pieces);
    this.element.classList.remove("is-typing");
  }

  show() {
    if (this.visible) return;
    this.stop();
    this.visible = true;
    const { from, rest, to, spin, typed } = this.effect;
    const heated = from.color && { color: getComputedStyle(this.element).color };
    if (typed) this.element.classList.add("is-typing");
    gsap.fromTo(
      this.pieces,
      { yPercent: 0, ...from, autoAlpha: 0 },
      {
        yPercent: 0,
        ...rest,
        ...to,
        ...heated,
        autoAlpha: 1,
        overwrite: "auto",
        onComplete: () => {
          // Leave the colour to the stylesheet, so light and dark still work.
          if (heated) gsap.set(this.pieces, { clearProps: "color" });
          this.element.classList.remove("is-typing");
        },
      },
    );
    if (spin) this.spin = spinLetters(this.pieces, this.letters, spin);
  }

  hide(direction) {
    if (!this.visible) return;
    this.stop();
    this.visible = false;
    gsap.to(this.pieces, { autoAlpha: 0, yPercent: direction > 0 ? -60 : 60, duration: 0.4, ease: "power2.in", overwrite: "auto" });
  }

  /** The design changed: use its words, and replay it in the new way. */
  restyle() {
    const { visible } = this;
    this.stop();
    this.split.revert();
    if (this.element.dataset.voice) speak(this.element);
    this.prepare();
    if (visible) this.show();
  }
}

export function initTextAnimations() {
  const still = prefersReducedMotion();
  const titles = [...document.querySelectorAll(".animate-title")];
  // CTA content shares its reveal with the orb; avoid competing hidden states.
  const managed = still ? [] : titles.filter((title) => !title.closest(".cta-section")).map((title) => new Title(title));
  const unmanaged = titles.filter((title) => still || title.closest(".cta-section"));
  unmanaged.forEach(setCase);
  if (still) gsap.set(titles, { autoAlpha: 1, y: 0, clearProps: "filter,transform" });

  const abort = new AbortController();
  window.addEventListener(
    "designChanged",
    () => {
      document.querySelectorAll(still ? "[data-voice]" : "[data-voice]:not(.animate-title)").forEach(speak);
      managed.forEach((title) => title.restyle());
      unmanaged.forEach(setCase);
    },
    { signal: abort.signal },
  );
  trackDisposer(() => {
    abort.abort();
    managed.forEach((title) => title.stop());
  });
}
