import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { navigationNodes } from "../data/navigationData.js";
import { prefersReducedMotion } from "../utils/animationRegistry.js";
import { DEFAULT_DESIGN, findDesign } from "./registry.js";
import { cssShape } from "../animations/filmShapes.js";
import { DesignCurtain } from "./DesignCurtain.js";

const STORAGE_KEY = "portfolio-design";
const ORB_KEYS = ["colorA", "colorB", "glow", "atmosphere", "base", "clickBurstColors"];

const read = () => {
  try {
    return localStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
};

/** Which design to open with: ?design=garud wins, then the last choice. */
function initialDesign() {
  const requested = new URLSearchParams(window.location.search).get("design");
  return (findDesign(requested) ?? findDesign(read()) ?? findDesign(DEFAULT_DESIGN)).id;
}

// Ask for the opening design straight away, while the 3D scene is still building.
const openingDesign = initialDesign();
findDesign(openingDesign).load?.().catch(() => {});

/** Frames, menus and doors are cut in the shape the design's film opens through. */
function wearShape(id) {
  const { clip, ratio } = cssShape(id);
  document.documentElement.style.setProperty("--shape", clip);
  document.documentElement.style.setProperty("--shape-ratio", ratio);
}
wearShape(openingDesign);

/** Forget ?design= once the visitor picks for themselves, or a reload undoes it. */
function dropRequestedDesign() {
  const url = new URL(window.location.href);
  if (!url.searchParams.has("design")) return;
  url.searchParams.delete("design");
  window.history.replaceState(window.history.state, "", url);
}

/**
 * Remember which section the visitor is reading. Section heights differ between
 * designs, so a pixel offset or page percentage would land somewhere else.
 */
function holdPlace() {
  const middle = window.innerHeight / 2;
  const top = window.scrollY;
  const box = (section) => (section.closest(".pin-spacer") ?? section).getBoundingClientRect();
  const section = [...document.querySelectorAll("main section, #app section")].find((item) => {
    const { top: start, bottom } = box(item);
    return start <= middle && bottom > middle;
  });
  if (!section || top < middle) return () => top;
  const before = box(section);
  const depth = (middle - before.top) / Math.max(1, before.height);
  return () => {
    const after = box(section);
    return Math.max(0, Math.round(window.scrollY + after.top + after.height * depth - middle));
  };
}

const timeout = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const frames = (count) =>
  new Promise((resolve) => {
    const tick = () => (count-- > 0 ? requestAnimationFrame(tick) : resolve());
    tick();
  });

/**
 * Owns the active design. A switch never reloads or re-renders the page: the
 * route, scroll position, form input, stickers and sound state all survive.
 */
export class DesignManager {
  constructor() {
    this.current = null;
    this.loaded = new Map();
    this.stages = new Map();
    this.fonts = new Map();
    this.listeners = new Set();
    this.switching = false;
    this.curtain = new DesignCurtain();
    this.orbDefaults = {};
    for (const [id, node] of Object.entries(navigationNodes))
      if (node.ball)
        this.orbDefaults[id] = Object.fromEntries(ORB_KEYS.map((key) => [key, node.ball[key]]));
    window.addEventListener("chooseDesign", (event) => this.switchTo(event.detail.id));
    window.addEventListener("routeChanged", (event) => this.decorate(event.detail.scene));
    window.addEventListener("routeTransition", (event) => {
      if (event.detail.busy) this.undecorate();
    });
  }

  attach({ threeScene, sceneController, lenis }) {
    this.three = threeScene;
    this.sceneController = sceneController;
    this.lenis = lenis;
  }

  /** Resolves once the opening design can be shown without a flash. */
  async start() {
    const id = openingDesign;
    if (id === "original") return this.commit(id);
    document.documentElement.classList.add("is-design-loading");
    const full = this.load(id);
    full.catch(() => {});
    try {
      this.theme = (await findDesign(id).load()).default; // The intro reads its colours.
    } catch (error) {
      console.warn("[design] falling back to the original design", error);
      document.documentElement.classList.remove("is-design-loading");
      return this.commit("original");
    }
    // If the visitor has already picked another design, leave theirs alone.
    const untouched = () => this.current === null && !this.switching;
    this.opening = full
      .then(async () => {
        if (!untouched()) return;
        await this.commit(id);
        this.stages.get(id)?.enter();
      })
      .catch(() => untouched() && this.commit("original"))
      .finally(() => document.documentElement.classList.remove("is-design-loading"));
    return undefined;
  }

  /** Fetch code, styles and fonts, then build and compile the 3D stage. */
  load(id) {
    if (this.loaded.has(id)) return this.loaded.get(id);
    const design = findDesign(id);
    const job = (async () => {
      if (!design.load) return null;
      const { default: theme } = await design.load();
      const fonts = this.loadFonts(theme.fonts);
      this.fonts.set(id, fonts);
      if (this.three && !this.stages.has(id)) {
        const { DesignStage } = await import("./stage/DesignStage.js");
        const stage = new DesignStage(this.three, theme.stage);
        this.stages.set(id, stage);
        await stage.prepare();
      }
      await Promise.race([fonts, timeout(1200)]);
      return theme;
    })();
    this.loaded.set(id, job);
    job.catch(() => this.loaded.delete(id)); // Allow a retry after a dropped connection.
    return job;
  }

  /** Behind a closed curtain a little more patience saves a visible font swap. */
  lettering(id) {
    return Promise.race([this.fonts.get(id), timeout(2500)]);
  }

  loadFonts({ href, faces } = {}) {
    if (!href) return Promise.resolve();
    return new Promise((resolve) => {
      const link = document.createElement("link");
      link.rel = "stylesheet";
      link.href = href;
      link.onload = () =>
        Promise.allSettled(faces.map((face) => document.fonts.load(face))).then(resolve);
      link.onerror = resolve;
      document.head.append(link);
    });
  }

  /**
   * START was pressed: cover the opening screen in the current design's way, let
   * the page open behind it, then reveal it.
   */
  async enterSite(reduced, openPage) {
    const design = findDesign(this.current ?? openingDesign);
    this.entering = true;
    const opened = new Promise((resolve) => window.addEventListener("routeChanged", resolve, { once: true }));
    await this.curtain.close(design, reduced, { grand: true });
    // On a slow connection the design may still be loading; let it finish here,
    // out of sight, rather than open on the wrong one.
    await Promise.race([this.opening, timeout(15000)]);
    await this.lettering(this.current);
    openPage();
    await Promise.race([opened, timeout(2500)]);
    await frames(3); // The page's first, heaviest frames stay hidden.
    this.entering = false;
    window.dispatchEvent(new CustomEvent("siteEntered"));
    this.stages.get(this.current)?.enter();
    await this.curtain.open(reduced);
    this.notify();
  }

  async switchTo(id) {
    const design = findDesign(id);
    if (!design) return false;
    if (this.switching) {
      this.queued = id; // The latest click wins once the curtain reopens.
      return false;
    }
    if (id === this.current || this.entering) return false;
    this.switching = true;
    this.notify();
    const reduced = prefersReducedMotion();
    try {
      const ready = this.load(id);
      ready.catch(() => {});
      await this.curtain.close(design, reduced);
      await ready;
      await this.lettering(id);
      await this.commit(id);
      dropRequestedDesign();
      await frames(3); // First heavy frames are spent behind the curtain.
      if (document.documentElement.dataset.appState !== "intro") this.stages.get(id)?.enter();
      return true;
    } catch (error) {
      console.warn(`[design] "${id}" could not load`, error);
      this.message = `${design.name} could not load. Check the connection and try again.`;
      return false;
    } finally {
      await this.curtain.open(reduced);
      this.switching = false;
      this.notify();
      this.message = "";
      const next = this.queued;
      this.queued = null;
      if (next && next !== this.current) this.switchTo(next);
    }
  }

  async commit(id) {
    const theme = (await this.loaded.get(id)) ?? null;
    const root = document.documentElement;
    const place = holdPlace();

    this.undecorate();
    if (this.current) this.stages.get(this.current)?.disable();
    this.current = id;
    this.theme = theme;
    root.dataset.design = id;
    wearShape(id);
    try {
      localStorage.setItem(STORAGE_KEY, id);
    } catch {
      /* Private browsing: the choice simply lasts for this visit. */
    }

    for (const [node, defaults] of Object.entries(this.orbDefaults))
      Object.assign(navigationNodes[node].ball, defaults, theme?.orb);

    const { three } = this;
    if (three) {
      const stage = this.stages.get(id) ?? null;
      three.setDesign(stage, theme?.world ?? null);
      three.liquidBlob.designLayout = theme?.orbLayout ?? null;
      three.liquidBlob.recolor();
      stage?.enable();
      root.classList.toggle("has-bird", Boolean(stage?.bird));
    }

    const scene = root.dataset.appState === "content" && this.sceneController?.destination;
    if (scene) {
      this.decorate(scene);
      ScrollTrigger.refresh();
      this.lenis?.resize();
      const top = place();
      if (this.lenis) this.lenis.scrollTo(top, { immediate: true, force: true });
      else window.scrollTo(0, top);
      ScrollTrigger.update();
    }
    window.dispatchEvent(new CustomEvent("designChanged", { detail: { id } }));
    this.notify();
  }

  /** Let the bird carry the visitor off; null when this design has no bird. */
  takeOff(from) {
    if (this.switching) return null;
    return this.stages.get(this.current)?.takeOff?.(from) ?? null;
  }

  /** Purely ornamental markup a theme adds to the open page. */
  decorate(scene) {
    this.undecorate();
    const hero = document.querySelector(".destination-hero");
    if (!hero || !this.theme) return;
    const removers = [this.theme.decorate?.({ hero, scene })];
    if (scene === "home" && this.stages.get(this.current)?.bird) {
      removers.push(ornament(hero, "design-hint", "Drag to turn, tap the orb to stick art"));
      removers.push(flightPaths(hero));
    }
    this.cleanup = () => removers.forEach((remove) => remove && remove());
  }

  undecorate() {
    this.cleanup?.();
    this.cleanup = null;
  }

  subscribe(listener) {
    this.listeners.add(listener);
    listener(this);
    return () => this.listeners.delete(listener);
  }

  notify() {
    this.listeners.forEach((listener) => listener(this));
  }
}

/** Places around the bird it will carry you to. They are ordinary links. */
function flightPaths(hero) {
  const nav = document.createElement("nav");
  nav.className = "flight-paths";
  nav.setAttribute("aria-label", "Fly to a page");
  nav.innerHTML = ["work", "services", "about", "experience", "contact"]
    .map((id) => Object.values(navigationNodes).find((node) => node.route === `/${id}`))
    .filter(Boolean)
    .map(({ route, label }) => `<a class="flight-path" href="${route}" data-route><span>${label}</span></a>`)
    .join("");
  hero.append(nav);
  if (!prefersReducedMotion())
    gsap.from(nav.children, { autoAlpha: 0, scale: 0.7, duration: 0.5, stagger: 0.09, delay: 0.9, ease: "back.out(1.8)", clearProps: "all" });
  return () => {
    gsap.killTweensOf(nav.children);
    nav.remove();
  };
}

/** Small helper for themes: add decorative nodes and return their remover. */
export function ornament(parent, className, html) {
  const node = document.createElement("div");
  node.className = className;
  node.setAttribute("aria-hidden", "true");
  node.innerHTML = html;
  parent.append(node);
  gsap.fromTo(node, { opacity: 0 }, { opacity: 1, duration: 0.8, delay: 0.5, clearProps: "opacity" });
  return () => {
    gsap.killTweensOf(node);
    node.remove();
  };
}
