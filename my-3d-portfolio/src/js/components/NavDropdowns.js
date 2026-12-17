/**
 * The navbar dropdowns.
 *
 * Pointing at a link opens its panel; the link itself still goes to its page.
 * The arrow beside it does the same for touch and keyboard. Escape closes and
 * hands focus back.
 */
const OPEN_DELAY = 90; // Passing over the bar on the way elsewhere opens nothing.
const CLOSE_DELAY = 240; // Cutting the corner between link and panel is forgiven.

const loadImages = (root) =>
  root.querySelectorAll("img[data-src]").forEach((image) => {
    image.src = image.dataset.src;
    image.removeAttribute("data-src");
  });

export function initNavDropdowns() {
  const bar = document.querySelector(".navbar__inner");
  const items = new Map(
    [...bar.querySelectorAll("[data-nav-item]")].map((item) => {
      const name = item.dataset.navItem;
      return [name, { name, item, button: item.querySelector("button"), panel: bar.querySelector(`[data-drop="${name}"]`) }];
    }),
  );
  let open = null;
  let timer;

  const close = (focus = false) => {
    clearTimeout(timer);
    if (!open) return;
    const { item, button, panel } = open;
    open = null;
    const held = panel.contains(document.activeElement);
    panel.classList.remove("is-open");
    panel.inert = true;
    item.classList.remove("is-open");
    button.setAttribute("aria-expanded", "false");
    document.documentElement.classList.remove("has-nav-drop");
    if (focus || held) button.focus({ preventScroll: true });
  };

  const show = (entry) => {
    clearTimeout(timer);
    if (open === entry) return;
    const swapping = Boolean(open);
    close();
    open = entry;
    const { item, button, panel } = entry;
    loadImages(panel);
    // Point the little notch at the link it belongs to.
    const from = item.getBoundingClientRect();
    const sheet = bar.getBoundingClientRect();
    panel.style.setProperty("--notch", `${from.left + from.width / 2 - sheet.left}px`);
    panel.classList.toggle("is-swap", swapping);
    panel.inert = false;
    panel.classList.add("is-open");
    item.classList.add("is-open");
    button.setAttribute("aria-expanded", "true");
    document.documentElement.classList.add("has-nav-drop");
  };
  const later = (action, delay) => {
    clearTimeout(timer);
    timer = setTimeout(action, delay);
  };

  for (const entry of items.values()) {
    const { item, button, panel } = entry;
    for (const zone of [item, panel]) {
      zone.addEventListener("pointerenter", (event) => {
        if (event.pointerType === "touch") return;
        if (zone === panel) clearTimeout(timer);
        else later(() => show(entry), open ? 40 : OPEN_DELAY);
      });
      zone.addEventListener("pointerleave", (event) => {
        if (event.pointerType !== "touch") later(() => close(), CLOSE_DELAY);
      });
    }
    // Fetch the pictures on the first sign of interest.
    item.addEventListener("pointerover", () => loadImages(panel), { once: true, passive: true });
    button.addEventListener("click", (event) => {
      const byKeyboard = event.detail === 0;
      if (open === entry && (byKeyboard || !button.matches(":hover") || button.dataset.pressed)) {
        delete button.dataset.pressed;
        return close(true);
      }
      show(entry);
      button.dataset.pressed = "1";
      if (byKeyboard) panel.querySelector("a").focus({ preventScroll: true });
      return undefined;
    });

    const slides = [...panel.querySelectorAll(".nav-drop__slide")];
    const reveal = (event) => {
      const link = event.target.closest?.("[data-show]");
      if (link) slides.forEach((slide, i) => slide.classList.toggle("is-shown", i === Number(link.dataset.show)));
    };
    panel.addEventListener("pointerover", reveal, { passive: true });
    panel.addEventListener("focusin", reveal);
    panel.addEventListener("focusout", (event) => {
      if (event.relatedTarget && !panel.contains(event.relatedTarget) && event.relatedTarget !== button) close();
    });
    panel.addEventListener("keydown", (event) => {
      const step = { ArrowDown: 1, ArrowUp: -1 }[event.key];
      if (!step) return;
      event.preventDefault();
      const links = [...panel.querySelectorAll("a")];
      links[(links.indexOf(document.activeElement) + step + links.length) % links.length].focus();
    });
  }

  document.addEventListener("keydown", (event) => event.key === "Escape" && open && close(true));
  document.addEventListener("pointerdown", (event) => {
    if (open && !open.item.contains(event.target) && !open.panel.contains(event.target)) close();
  });
  // A link was followed, or another layer opened on top.
  for (const name of ["routeTransition", "popstate", "designChanged"]) window.addEventListener(name, () => close());
  window.addEventListener("scroll", () => open && !open.panel.matches(":hover") && close(), { passive: true });
  bar.addEventListener("click", (event) => event.target.closest("a[data-route], [data-design-toggle]") && close());
}

/** The same tree on a phone: one group open at a time. */
export function initMobileGroups() {
  const menu = document.getElementById("mobile-menu");
  const groups = [...menu.querySelectorAll(".mobile-group")];
  const set = (group, open) => {
    group.classList.toggle("is-open", open);
    group.querySelector("button").setAttribute("aria-expanded", String(open));
    const list = group.querySelector(".mobile-group__list");
    list.inert = !open;
    if (open) loadImages(list);
  };
  for (const group of groups)
    group.querySelector("button").addEventListener("click", () => {
      const open = !group.classList.contains("is-open");
      groups.forEach((other) => set(other, other === group && open));
    });
}
