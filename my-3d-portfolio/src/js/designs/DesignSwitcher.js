import { guides, guideState } from "../data/guides.js";
import { designs } from "./registry.js";

const guideOptions = [{ id: "auto", name: "Match design" }, ...guides, { id: "none", name: "No character" }];

/** "Designs" button in the navbar plus the tray: design cards, then the guide. */
export class DesignSwitcher {
  constructor(manager) {
    this.manager = manager;
    this.button = document.querySelector("[data-design-toggle]");
    if (!this.button) return;
    this.tray = document.createElement("section");
    this.tray.className = "design-tray";
    this.tray.id = "design-tray";
    this.tray.setAttribute("aria-label", "Choose a design");
    this.tray.dataset.lenisPrevent = "";
    this.tray.inert = true;
    this.tray.innerHTML = `
      <header class="design-tray__head">
        <h2>Choose a design</h2>
        <p role="status" aria-live="polite"></p>
        <button type="button" class="design-tray__close" aria-label="Close designs">Close</button>
      </header>
      <div class="design-tray__list" role="radiogroup" aria-label="Designs">
        ${designs
          .map(
            ({ id, name, note, swatches }) => `
          <button type="button" class="design-card" role="radio" aria-checked="false" data-design-id="${id}" style="--card-bg:${swatches[0]}">
            <span class="design-card__shot"><img data-src="/assets/designs/${id}.webp" alt="" width="320" height="200" decoding="async"></span>
            <span class="design-card__name">${name}</span>
            <span class="design-card__note">${note}</span>
          </button>`,
          )
          .join("")}
      </div>
      <div class="guide-picker" role="radiogroup" aria-labelledby="guide-picker-title">
        <h3 id="guide-picker-title">Your guide</h3>
        <div class="guide-picker__list">
          ${guideOptions
            .map(
              ({ id, name, note }) => `
            <button type="button" class="guide-chip" role="radio" aria-checked="false" data-guide-id="${id}"${note ? ` title="${note}"` : ""}>
              ${note ? `<img data-src="/assets/guides/${id}.webp" alt="" width="56" height="56" decoding="async">` : `<span class="guide-chip__mark" aria-hidden="true">${id === "auto" ? "Auto" : "Off"}</span>`}
              <span>${name}</span>
            </button>`,
            )
            .join("")}
        </div>
      </div>`;
    document.body.append(this.tray);
    this.cards = [...this.tray.querySelectorAll(".design-card")];
    this.status = this.tray.querySelector('[role="status"]');
    this.chips = [...this.tray.querySelectorAll(".guide-chip")];
    this.bind();
    window.addEventListener("guideChanged", () => this.syncGuide());
    this.syncGuide();
    manager.subscribe(() => this.sync());
  }

  bind() {
    this.button.addEventListener("click", () => (this.opened ? this.close() : this.open()));
    this.tray.querySelector(".design-tray__close").addEventListener("click", () => this.close(true));
    this.tray.addEventListener("click", (event) => {
      const card = event.target.closest(".design-card");
      if (card) this.manager.switchTo(card.dataset.designId);
      const chip = event.target.closest(".guide-chip");
      if (chip) guideState.choose(chip.dataset.guideId);
    });
    // Start fetching on intent, so most switches have nothing left to wait for.
    const preload = (event) => {
      const card = event.target.closest?.(".design-card");
      if (card && !this.manager.switching) this.prefetch(card.dataset.designId);
    };
    this.tray.addEventListener("pointerover", preload, { passive: true });
    this.tray.addEventListener("keydown", (event) => {
      const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[event.key];
      if (!step) return;
      event.preventDefault();
      const chip = this.chips.indexOf(document.activeElement);
      if (chip >= 0) {
        this.chips[(chip + step + this.chips.length) % this.chips.length].focus();
        return;
      }
      const index = this.cards.indexOf(document.activeElement);
      const next = this.cards[(index + step + this.cards.length) % this.cards.length];
      next.focus();
      this.prefetch(next.dataset.designId);
    });
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && this.opened) this.close(true);
    });
    document.addEventListener("pointerdown", (event) => {
      if (this.opened && !this.tray.contains(event.target) && !this.button.contains(event.target)) this.close();
    });
    window.addEventListener("routeTransition", (event) => {
      if (event.detail.busy) this.close();
    });
  }

  prefetch(id) {
    // Only the module chunk; geometry is built when the design is really chosen.
    designs.find((design) => design.id === id)?.load?.().catch(() => {});
  }

  open() {
    this.opened = true;
    for (const image of this.tray.querySelectorAll("img[data-src]")) {
      image.src = image.dataset.src;
      image.removeAttribute("data-src");
    }
    this.tray.inert = false;
    this.tray.classList.add("is-open");
    this.button.setAttribute("aria-expanded", "true");
    const active = this.cards.find((card) => card.dataset.designId === this.manager.current);
    active?.focus({ preventScroll: true });
    active?.scrollIntoView({ block: "nearest", inline: "center" });
  }

  close(focus = false) {
    if (!this.opened) return;
    this.opened = false;
    this.tray.inert = true;
    this.tray.classList.remove("is-open");
    this.button.setAttribute("aria-expanded", "false");
    if (focus) this.button.focus({ preventScroll: true });
  }

  syncGuide() {
    for (const chip of this.chips) {
      const active = chip.dataset.guideId === guideState.choice;
      chip.setAttribute("aria-checked", String(active));
      chip.tabIndex = active ? 0 : -1;
    }
  }

  sync() {
    const { current, switching, message } = this.manager;
    this.tray.classList.toggle("is-switching", switching);
    for (const card of this.cards) {
      const active = card.dataset.designId === current;
      card.setAttribute("aria-checked", String(active));
      card.tabIndex = active ? 0 : -1;
    }
    const name = designs.find((design) => design.id === current)?.name;
    this.status.textContent = message || (switching ? "Switching…" : name ? `${name} is on` : "");
  }
}
