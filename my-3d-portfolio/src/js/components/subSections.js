import { findPage } from "../data/siteMap.js";
import { button } from "./sections.js";
import { projectArt } from "./ProjectCard.js";
import { voiced } from "../data/pageCopy.js";

/* Pieces for the pages behind the dropdowns. */

const lines = (title) => (Array.isArray(title) ? title.join("<br>") : title);

/**
 * The opening of an inner page: words on the left, artwork stepping out of a
 * frame on the right. The frame takes the shape of the open design (--shape).
 * With `voice`, the words come from pageCopy.js and follow the design.
 */
export const subHero = ({ parent, name, title, lead, art, color, actions = "", extra = "", voice = "" }) => `
    <section class="sub-hero" style="--pc:${color}" data-sub-hero>
      <div class="container sub-hero__grid">
        <div class="sub-hero__copy">
          ${parent ? `<nav class="crumbs" aria-label="You are here"><a href="${parent[1]}" data-route>${parent[0]}</a><span aria-current="page">${name}</span></nav>` : `<p class="hero__kicker" ${voiced(`${voice}.kicker`)}</p>`}
          <h1 class="sub-hero__title hero__title animate-title" ${voice ? voiced(`${voice}.title`) : `>${lines(title)}`}</h1>
          <p class="sub-hero__lead" ${voice ? voiced(`${voice}.tagline`) : `>${lead}`}</p>
          ${actions && `<div class="hero__actions">${actions}</div>`}
        </div>
        ${extra || `<div class="sub-hero__stage" aria-hidden="true">
          <i class="sub-hero__echo"></i>
          <i class="sub-hero__frame"><i class="project-art__pattern"></i></i>
          <img class="sub-hero__art" src="${art}" alt="" width="960" height="720" decoding="async" fetchpriority="high">
        </div>`}
      </div>
    </section>`;

/** A link to another page, shown as a little lit stage. */
export const door = ({ label, href, note, art, color }, kicker = "") => `
          <a class="door-card" href="${href}" data-route style="--pc:${color}" data-animate="fade-up">
            ${projectArt({ art, color }, { className: "door-card__art" })}
            <span class="door-card__body">${kicker && `<small>${kicker}</small>`}<b>${label}</b><span>${note}</span></span>
            <i class="door-card__go" aria-hidden="true"></i>
          </a>`;

export const doors = (paths, kickers = []) =>
  `<div class="door-grid">${paths.map((path, i) => door(typeof path === "string" ? findPage(path) : path, kickers[i])).join("")}</div>`;

/** Numbered cards; every design already dresses .capability-card. */
export const pointCards = (points) => `
        <div class="capabilities-grid point-grid">
          ${points.map(([title, text], i) => `<article class="capability-card point-card" data-animate="fade-up"><b class="point-card__no" aria-hidden="true">${i + 1}</b><h3 class="capability-card__title">${title}</h3><p class="capability-card__desc">${text}</p></article>`).join("")}
        </div>`;

export const signList = (signs) => `
        <ul class="sign-list">${signs.map((sign) => `<li data-animate="fade-up"><span>${sign}</span></li>`).join("")}</ul>`;

export const checkList = (items) => `
        <ul class="check-list">${items.map((item) => `<li data-animate="fade-up"><label><input type="checkbox"><i aria-hidden="true"></i><span>${item}</span></label></li>`).join("")}</ul>`;

export const stepList = (steps) => `
        <div class="process-steps js-process-steps">
          ${steps
            .map(
              (step, i) => `
          <div class="process-step js-process-step" data-step="${i}" data-animate="fade-up">
            <span class="process-step__num">${String(i + 1).padStart(2, "0")}</span>
            <div class="process-step__body">${Array.isArray(step) ? `<h3 class="process-step__title">${step[0]}</h3><p class="process-step__desc">${step[1]}</p>` : `<h3 class="process-step__title">${step}</h3>`}</div>
          </div>`,
            )
            .join("")}
        </div>`;

export const talk = button("/contact", "Start a conversation");
