import gsap from "gsap";
import { soundFX } from "../effects/SoundFX.js";
import { greetings, scenes } from "./entrances/scenes.js";

const wait = (seconds) => new Promise((resolve) => setTimeout(resolve, seconds * 1000));

/**
 * The grand entrance. Each design closes over the page in its own way, waits
 * while the page (or the next design) gets ready underneath, then opens.
 *
 * START and the design switcher share it: close(design) covers, open() reveals.
 * A click or a key press hurries it along; reduced motion gets a plain fade.
 */
export class DesignCurtain {
  constructor() {
    this.root = document.createElement("div");
    this.root.className = "design-curtain";
    this.root.setAttribute("aria-hidden", "true");
    this.canvas = document.createElement("canvas");
    this.root.append(this.canvas);
    document.body.append(this.root);
    this.pen = this.canvas.getContext("2d");
    this.paint = this.paint.bind(this);
    const hurry = () => this.tween?.timeScale(3);
    this.root.addEventListener("pointerdown", hurry);
    window.addEventListener("keydown", hurry);
  }

  /** Cover the page. Resolves when nothing of it can be seen. */
  async close(design, reduced, { grand = false } = {}) {
    const [ground, accent, second] = design.swatches;
    const style = greetings[design.id] ?? greetings.original;
    this.root.classList.add("is-active");
    gsap.killTweensOf(this.root);
    this.tween?.kill();
    this.reduced = reduced;
    if (reduced) {
      gsap.ticker.remove(this.paint);
      this.canvas.style.display = "none";
      this.root.style.background = ground;
      await gsap.fromTo(this.root, { opacity: 0 }, { opacity: 1, duration: 0.2 });
      return;
    }
    this.canvas.style.display = "";
    this.root.style.background = "none";
    gsap.set(this.root, { opacity: 1 });

    const ratio = Math.min(window.devicePixelRatio || 1, 1.25);
    const [w, h] = [window.innerWidth, window.innerHeight];
    this.canvas.width = Math.round(w * ratio);
    this.canvas.height = Math.round(h * ratio);
    this.pen.setTransform(ratio, 0, 0, ratio, 0, 0);
    this.size = [w, h];
    // While switching, the next design's typeface may still be on its way.
    const own = grand && getComputedStyle(document.documentElement);
    const family = (own && own.getPropertyValue("--display").trim()) || '"Segoe UI", system-ui, sans-serif';
    const weight = (own && own.getPropertyValue("--display-weight").trim()) || (own && own.getPropertyValue("--display").trim() ? 400 : 900);
    this.frame = {
      c: 0, o: 0, t: 0, ground, accent, second,
      word: grand || design.id === "truck" ? style.word : design.name,
      font: (size) => `${weight} ${Math.round(size)}px ${family}`,
    };
    this.draw = (scenes[design.id] ?? scenes.original)(w, h);
    this.style = style;
    this.began = performance.now();
    this.pace = grand ? 1 : 0.72; // Switching is an errand; START is an occasion.
    gsap.ticker.add(this.paint);
    if (grand || document.documentElement.dataset.appState === "content") soundFX.entrance?.(design.id);
    this.tween = gsap.to(this.frame, { c: 1, duration: style.close * this.pace, ease: "none" });
    await this.tween;
    await wait(((style.hold ?? 0.35) * this.pace) / (this.tween.timeScale() || 1));
  }

  async open(reduced = this.reduced) {
    if (!this.root.classList.contains("is-active")) return;
    const done = () => {
      gsap.ticker.remove(this.paint);
      this.root.classList.remove("is-active");
      this.draw = null;
      // Let go of the full-screen bitmap.
      this.canvas.width = this.canvas.height = 1;
    };
    if (reduced) {
      await gsap.to(this.root, { opacity: 0, duration: 0.2 });
      done();
      return;
    }
    this.tween = gsap.to(this.frame, { o: 1, duration: this.style.open * this.pace, ease: "none" });
    await this.tween;
    done();
  }

  paint() {
    if (!this.draw) return;
    const { pen, frame } = this;
    frame.t = (performance.now() - this.began) / 1000;
    pen.clearRect(0, 0, ...this.size);
    pen.save();
    this.draw(pen, frame);
    pen.restore();
  }
}
