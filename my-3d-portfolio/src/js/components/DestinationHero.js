import { navigationNodes } from "../data/navigationData.js";
import { stickerLibrary } from "../data/stickerData.js";
import { trackDisposer } from "../utils/animationRegistry.js";

/** Route-owned input only. The preview and attached artwork are real 3D meshes. */
export function mountDestinationHero(root, destination, controller) {
  if (!controller?.threeScene) return;

  const config = navigationNodes[destination]?.ball;
  const hero = root.querySelector(".hero");
  const isHeroRoute =
    (destination === "home" || destination === "contact") &&
    Boolean(hero && config);

  // Inner pages of Home and Contact have no orb stage, so the orb stays behind.
  controller.threeScene.liquidBlob.hasStage = isHeroRoute;

  if (isHeroRoute) {
    hero.classList.add("destination-hero");
    hero.dataset.destinationHero = destination;
    hero.style.removeProperty("padding-top");
    hero.style.removeProperty("padding-bottom");
    root.classList.add("has-jelly-hero");
    if (config.glow) {
      root.style.setProperty("--jelly-accent", config.glow);
    }
    // Preserve the actual page copy and its reveal hooks, below the first viewport.
    const introduction = document.createElement("section");
    introduction.className = "destination-introduction";
    const content = hero.querySelector(":scope > .container");
    if (content) introduction.append(content);
    hero.after(introduction);
    const cue = document.createElement("span");
    cue.className = "destination-hero__cue";
    cue.setAttribute("aria-hidden", "true");
    hero.append(cue);
  }

  // A focus-only equivalent gives keyboard users direct placement, with no menu.
  const controls = document.createElement("aside");
  controls.className = "jelly-controls";
  controls.setAttribute("aria-label", "Interactive orb");
  controls.innerHTML =
    '<button class="jelly-controls__place" type="button">Place sticker on orb</button><p class="sr-only" aria-live="polite" data-status></p>';
  document.body.append(controls);
  const button = controls.querySelector("button");
  const status = controls.querySelector("[data-status]");
  const abort = new AbortController();
  const listen = (target, event, fn, options = {}) =>
    target.addEventListener(event, fn, { ...options, signal: abort.signal });
  let down = null,
    previous = null,
    alive = true,
    hover = null;
  const active = () =>
    document.documentElement.dataset.appState === "content" &&
    controller.threeScene?.liquidBlob?.interactive &&
    !document.documentElement.classList.contains("has-dialog");

  const cursorSticker = document.createElement("div");
  cursorSticker.className = "cursor-sticker-preview";
  Object.assign(cursorSticker.style, {
    position: "fixed",
    pointerEvents: "none",
    zIndex: "9999",
    width: "145px",
    height: "145px",
    left: "0",
    top: "0",
    transform: "translate(-50%, -50%) scale(0)",
    opacity: "0",
    transition:
      "opacity 0.18s cubic-bezier(0.16, 1, 0.3, 1), transform 0.22s cubic-bezier(0.34, 1.56, 0.64, 1)",
    filter:
      "drop-shadow(0 6px 14px rgba(0,0,0,0.55)) drop-shadow(0 0 16px rgba(255,255,255,0.3)) brightness(1.1)",
    willChange: "transform, opacity",
  });
  const cursorStickerImg = document.createElement("img");
  Object.assign(cursorStickerImg.style, {
    width: "100%",
    height: "100%",
    objectFit: "contain",
    display: "block",
  });
  cursorSticker.append(cursorStickerImg);
  document.body.append(cursorSticker);

  let activePreviewId = null;
  const updateCursorPreview = (id, x, y) => {
    if (!id || !stickerLibrary[id]) {
      cursorSticker.style.opacity = "0";
      cursorSticker.style.transform = "translate(-50%, -50%) scale(0)";
      return;
    }
    if (activePreviewId !== id) {
      activePreviewId = id;
      cursorStickerImg.src = stickerLibrary[id].src;
    }
    cursorSticker.style.left = `${x}px`;
    cursorSticker.style.top = `${y}px`;
    cursorSticker.style.opacity = "1";
    cursorSticker.style.transform = "translate(-50%, -50%) scale(1)";
  };
  const describe = () => {
    const id = controller.currentSticker();
    button.setAttribute(
      "aria-label",
      `Place ${stickerLibrary[id]?.label || "next sticker"} on orb`,
    );
  };
  describe();
  listen(window, "routeChanged", describe);
  listen(window, "orbRecovered", () => {
    status.textContent = "Pop! A fresh orb is ready for more stickers.";
  });
  const attach = async (hit) => {
    let id = controller.currentSticker();
    if (!id || !stickerLibrary[id]) {
      controller.targetSticker(0, 0);
      id = controller.currentSticker() || Object.keys(stickerLibrary)[0];
    }
    try {
      const pending = controller.attachSticker(id, hit);
      describe();
      if (hover) {
        const nextId = controller.currentSticker();
        updateCursorPreview(nextId, hover.x, hover.y);
      }
      if ((await pending) && alive) {
        const label = stickerLibrary[id]?.label || "Artwork";
        status.textContent = `${label} attached.`;
      }
    } catch {
      if (alive) status.textContent = "Artwork could not load. Try again.";
    }
  };
  listen(button, "click", () => {
    if (!active()) return;
    const center = controller.ballCenter();
    const hit = center && controller.hitBall(center.x, center.y);
    if (hit) {
      controller.targetSticker(center.x, center.y);
      attach(hit);
    }
  });
  const blocked = (target) =>
    target?.closest?.(
      'a,button,input,textarea,select,label,nav,.character-nav,.jelly-controls,[role="dialog"],.work-card,.gallery-card,.service-row,.work-cinematic',
    );
  listen(
    document,
    "pointerdown",
    (event) => {
      down =
        active() &&
        event.button === 0 &&
        event.isPrimary &&
        !blocked(event.target)
          ? {
              x: event.clientX,
              y: event.clientY,
              scroll: scrollY,
              id: event.pointerId,
            }
          : null;
    },
    { passive: true },
  );
  listen(document, "pointercancel", () => {
    down = null;
  });
  listen(
    document,
    "pointerup",
    (event) => {
      const start = down;
      down = null;
      if (
        !active() ||
        !start ||
        event.pointerId !== start.id ||
        blocked(event.target) ||
        Math.hypot(event.clientX - start.x, event.clientY - start.y) > 16 ||
        Math.abs(scrollY - start.scroll) > 12
      )
        return;
      const hit = controller.hitBall(event.clientX, event.clientY);
      if (hit) {
        controller.targetSticker(event.clientX, event.clientY);
        attach(hit);
      }
    },
    { passive: true },
  );
  const clearHover = () => {
    if (controller?.threeScene?.liquidBlob) {
      controller.threeScene.liquidBlob.hovered = false;
    }
    hover = previous = null;
    activePreviewId = null;
    cursorSticker.style.opacity = "0";
    cursorSticker.style.transform = "translate(-50%, -50%) scale(0)";
    controller.previewSticker(null);
  };
  listen(
    document,
    "pointermove",
    (event) => {
      if (!active() || event.pointerType !== "mouse" || blocked(event.target)) {
        clearHover();
        return;
      }
      const now = performance.now();
      if (previous && now - previous.time < 24) return;
      const speed = previous
        ? Math.hypot(event.clientX - previous.x, event.clientY - previous.y) /
          Math.max(16, now - previous.time)
        : 0;
      previous = { x: event.clientX, y: event.clientY, time: now };
      hover = { x: event.clientX, y: event.clientY };
      const hit = controller.hitBall(event.clientX, event.clientY);
      controller.targetSticker(event.clientX, event.clientY);
      if (hit) {
        if (controller?.threeScene?.liquidBlob) {
          controller.threeScene.liquidBlob.hovered = true;
        }
        const id = controller.currentSticker();
        updateCursorPreview(id, event.clientX, event.clientY);
        describe();
        controller.impactBall(hit, Math.min(0.2, 0.015 + speed * 0.05));
      } else {
        clearHover();
      }
    },
    { passive: true },
  );
  listen(document.documentElement, "pointerleave", clearHover);
  listen(window, "blur", clearHover);
  listen(window, "scroll", clearHover, { passive: true });
  trackDisposer(() => {
    alive = false;
    clearHover();
    abort.abort();
    controls.remove();
    cursorSticker.remove();
    root.classList.remove("has-jelly-hero");
    root.style.removeProperty("--jelly-accent");
  });
}
