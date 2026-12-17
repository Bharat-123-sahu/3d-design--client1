import { siteContent as c } from "../data/siteContent.js";
import { siteMap } from "../data/siteMap.js";
import { projectArt } from "./ProjectCard.js";

const id = (item) => item.label.toLowerCase();
const number = (i) => String(i + 1).padStart(2, "0");

/** One dropdown: the links on the left, and a stage showing whichever is pointed at. */
const panel = (item) => `
        <div class="nav-drop" id="nav-drop-${id(item)}" data-drop="${id(item)}" data-count="${item.children.length}" inert>
          <div class="nav-drop__sheet">
            <div class="nav-drop__links">
              <a class="nav-drop__all" href="${item.href}" data-route><b>${item.name}</b><span>${item.line}</span></a>
              <ul>
                ${item.children
                  .map(
                    (child, i) => `
                <li style="--i:${i};--pc:${child.color}"><a class="nav-drop__link" href="${child.href}" data-route data-show="${i}">
                  <i class="nav-drop__no" aria-hidden="true">${number(i)}</i>
                  <span><b>${child.label}</b><small>${child.note}</small></span>
                </a></li>`,
                  )
                  .join("")}
              </ul>
            </div>
            <div class="nav-drop__stage" aria-hidden="true">
              ${item.children
                .map(
                  (child, i) => `
              <div class="nav-drop__slide${i ? "" : " is-shown"}" style="--pc:${child.color}">
                ${projectArt({ color: child.color }, { className: "nav-drop__art" })}
                <img data-src="${child.art}" alt="" width="960" height="720" decoding="async">
                <p>${child.label}</p>
              </div>`,
                )
                .join("")}
            </div>
          </div>
        </div>`;

export function Navbar() {
  const { brand, contact } = c;
  return `
    <header class="navbar" id="navbar">
      <div class="container navbar__inner">

        <a href="/" class="navbar__logo magnetic" data-route>
          <span class="navbar__logo-text">${brand.name}</span>
          <span class="navbar__logo-dot"></span>
        </a>

        <nav class="navbar__nav" aria-label="Primary navigation" id="navbar-nav">
          <!-- Active pill: slides between nav items via GSAP -->
          <span class="navbar__active-pill" id="navbar-active-pill" aria-hidden="true"></span>
          ${siteMap
            .map(
              (item) => `
          <div class="navbar__item" data-nav-item="${id(item)}">
            <a href="${item.href}" class="navbar__link" data-route data-nav-scene="${item.scene}">${item.label}</a>
            <button class="navbar__more" type="button" aria-expanded="false" aria-controls="nav-drop-${id(item)}" aria-label="${item.name}: show ${item.children.length} pages"><i aria-hidden="true"></i></button>
          </div>`,
            )
            .join("")}
        </nav>

        <div class="navbar__right">
          <button class="navbar__designs magnetic" type="button" data-design-toggle aria-controls="design-tray" aria-expanded="false" aria-label="Change design">
            <span class="navbar__designs-icon" aria-hidden="true"><i></i><i></i><i></i></span>
            <span class="navbar__designs-label">Designs</span>
          </button>
          <button class="navbar__theme-toggle magnetic" type="button" data-theme-toggle aria-label="Switch theme" aria-pressed="false">
            <span class="navbar__theme-icon navbar__theme-icon--sun" aria-hidden="true"></span>
            <span class="navbar__theme-icon navbar__theme-icon--moon" aria-hidden="true"></span>
          </button>

          <button class="navbar__hamburger magnetic" type="button" id="hamburger-btn" aria-controls="mobile-menu" aria-label="Toggle menu" aria-expanded="false">
            <span class="navbar__hamburger-line"></span>
            <span class="navbar__hamburger-line"></span>
            <span class="navbar__hamburger-line"></span>
          </button>
        </div>

        ${siteMap.map(panel).join("")}
      </div>

      <div class="navbar__mobile-menu" id="mobile-menu" role="dialog" aria-modal="true" inert data-lenis-prevent aria-label="Mobile navigation" aria-hidden="true">
        <button class="navbar__mobile-close" id="mobile-close" aria-label="Close menu">✕</button>
        <nav class="navbar__mobile-nav" aria-label="Mobile navigation">
          ${siteMap
            .map(
              (item) => `
          <div class="mobile-group">
            <div class="mobile-group__head">
              <a href="${item.href}" class="navbar__mobile-link" data-route>${item.label}</a>
              <button class="mobile-group__more" type="button" aria-expanded="false" aria-controls="mobile-${id(item)}" aria-label="${item.name}: show ${item.children.length} pages"><i aria-hidden="true"></i></button>
            </div>
            <div class="mobile-group__list" id="mobile-${id(item)}" inert><ul>
              ${item.children.map((child) => `<li style="--pc:${child.color}"><a href="${child.href}" data-route><img data-src="${child.art}" alt="" width="64" height="48" decoding="async"><span>${child.label}</span></a></li>`).join("")}
            </ul></div>
          </div>`,
            )
            .join("")}
        </nav>
        <div class="navbar__mobile-footer">
          <a href="${contact.instagram}" target="_blank" rel="noopener">Instagram</a>
          <a href="${contact.linkedin}"  target="_blank" rel="noopener">LinkedIn</a>
          <a href="${contact.twitter}"   target="_blank" rel="noopener">X</a>
        </div>
      </div>
    </header>
  `;
}
