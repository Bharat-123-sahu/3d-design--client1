import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { prefersReducedMotion, trackDisposer } from "../utils/animationRegistry.js";
import { outline, shapes } from "./filmShapes.js";

gsap.registerPlugin(ScrollTrigger);

const OPEN = 1.5; // screens of scrolling until the window fills the screen
const PAUSE = 0.35; // before the first scene gives way
const SCENE = 0.95; // for every scene after that
const REST = 0.5; // on the last one

const clamp = gsap.utils.clamp(0, 1);
const span = (p, a, b) => clamp((p - a) / (b - a));
const inOut = gsap.parseEase("power2.inOut");
const soft = gsap.parseEase("power1.in");

export function initScrollFilm() {
  const section = document.querySelector(".film");
  if (!section) return;
  const stage = section.querySelector(".film__stage");
  const view = section.querySelector(".film__window");
  const [left, right] = section.querySelectorAll(".film__title span");
  const [outer, inner] = section.querySelectorAll(".film__rim polygon");
  const scenes = [...section.querySelectorAll(".film__scene")];
  const dots = [...section.querySelectorAll(".film__dots li")];
  const video = section.querySelector("video");
  const sound = section.querySelector(".film__sound");
  const root = document.documentElement;
  const abort = new AbortController();
  const { signal } = abort;

  sound?.addEventListener(
    "click",
    () => {
      video.muted = !video.muted;
      sound.setAttribute("aria-pressed", String(!video.muted));
      sound.textContent = video.muted ? "Sound on" : "Sound off";
    },
    { signal },
  );

  if (prefersReducedMotion()) {
    section.classList.add("is-still"); // The scenes are laid out as ordinary pictures.
    if (video) video.controls = true;
    trackDisposer(() => abort.abort());
    return;
  }

  const last = scenes.length - 1;
  const total = OPEN + PAUSE + Math.max(0, last) * SCENE + REST;
  let table = [];
  let size = 1;
  let width = 1;
  let height = 1;

  const measure = () => {
    width = stage.clientWidth;
    height = stage.clientHeight;
    const points = shapes[root.dataset.design] ?? shapes.original;
    const widest = Math.max(...points.map(([x]) => Math.abs(x)));
    size = Math.min(height * 0.27, (width * 0.4) / widest);
    table = outline(points, width, height);
  };

  const drawWindow = (open) => {
    if (open >= 1) {
      view.style.clipPath = "none";
      return;
    }
    // The shape swells first, then its outline squares up into the screen.
    const swell = size * (0.72 + 0.28 * span(open, 0, 0.2)) * (1 + soft(open) * 2.6);
    const square = inOut(span(open, 0.35, 1));
    const trace = (grow) =>
      table.map(([x, y, r, edge]) => {
        const d = r * swell + grow;
        const at = d + (edge + 2 - d) * square;
        return [(width / 2 + x * at).toFixed(1), (height / 2 + y * at).toFixed(1)];
      });
    const line = (points) => points.map((p) => p.join(",")).join(" ");
    const path = trace(0);
    view.style.clipPath = `polygon(${path.map(([x, y]) => `${x}px ${y}px`).join(",")})`;
    outer.setAttribute("points", line(path));
    inner.setAttribute("points", line(trace(Math.min(16, width * 0.012))));
  };

  const drawScene = (scene, i, story, open) => {
    const enter = i === 0 ? 1 : inOut(span(story, i - 0.85, i - 0.15));
    const leave = i === last ? 0 : inOut(span(story, i + 0.15, i + 0.85));
    scene.style.visibility = enter > 0 && leave < 1 ? "visible" : "hidden";
    if (enter <= 0 || leave >= 1) return;
    const [, word, art, caption] = scene.children;
    const told = i === 0 ? span(open, 0.7, 1) : span(story, i - 0.4, i);
    const drift = Math.max(-1, Math.min(1, story - i));
    const scale = 0.86 + 0.14 * enter + (i === 0 ? (1 - open) * 0.1 : 0);
    scene.style.transform = `translate3d(0,${(1 - enter) * 100 - leave * 22}%,0)`;
    scene.style.filter = leave > 0.02 ? `brightness(${1 - leave * 0.45})` : "none";
    word.style.transform = `translate3d(${-drift * 5}%,0,0)`;
    art.style.transform = `translate3d(0,${(1 - enter) * 34}%,0) scale(${scale}) rotate(${(1 - enter) * 9 - drift * 2.4}deg)`;
    caption.style.opacity = told * (1 - leave);
    caption.style.transform = `translate3d(0,${(1 - told) * 44}px,0)`;
  };

  const draw = (progress) => {
    if (signal.aborted) return; // Killing the pin reports one last position.
    const at = progress * total;
    const open = span(at, 0, OPEN);
    const full = open >= 1;
    drawWindow(open);
    section.style.setProperty("--open", open.toFixed(3));
    section.classList.toggle("is-full", full);
    root.classList.toggle("is-film-full", full && progress < 1);

    const away = soft(span(open, 0.05, 0.8));
    const axis = width < 760 ? "y" : "x";
    const far = axis === "x" ? width * 0.62 : height * 0.5;
    gsap.set(left, { x: 0, y: 0, [axis]: -away * far });
    gsap.set(right, { x: 0, y: 0, [axis]: away * far });

    if (video) {
      if (progress > 0.02 && progress < 1) {
        if (video.paused) video.play().catch(() => {});
      } else if (!video.paused) video.pause();
      return;
    }
    const story = (at - OPEN - PAUSE) / SCENE;
    scenes.forEach((scene, i) => drawScene(scene, i, story, open));
    const now = full ? Math.round(clamp(story / Math.max(1, last)) * last) : -1;
    dots.forEach((dot, i) => dot.classList.toggle("is-on", i <= now));
  };

  measure();
  // Drawn a moment behind the scroll, so the window opens with some weight.
  const state = { p: 0 };
  const follow = gsap.quickTo(state, "p", { duration: 0.35, ease: "power3.out", onUpdate: () => draw(state.p) });
  const jump = (progress) => {
    follow(progress, progress);
    state.p = progress;
    draw(progress);
  };
  ScrollTrigger.create({
    id: "route:film",
    trigger: section,
    start: "top top",
    end: () => `+=${Math.round(window.innerHeight * total)}`,
    pin: stage,
    anticipatePin: 1,
    // Reveals further down were measured first; let this pin's length count.
    refreshPriority: 1,
    invalidateOnRefresh: true,
    onRefreshInit: measure,
    onRefresh: (self) => jump(self.progress),
    onUpdate: ({ progress }) => (Math.abs(progress - state.p) > 0.3 ? jump(progress) : follow(progress)),
  });
  draw(0);

  window.addEventListener(
    "designChanged",
    () => {
      measure();
      draw(state.p);
    },
    { signal },
  );
  trackDisposer(() => {
    abort.abort();
    gsap.killTweensOf(state);
    root.classList.remove("is-film-full");
    video?.pause();
  });
}
