import { siteContent as c } from "../data/siteContent.js";
import { services } from "../data/details.js";
import { voiced } from "../data/pageCopy.js";
import { projectArt } from "./ProjectCard.js";

/* Pieces shared by several pages. Each design restyles them in its own file. */

/** The opening of a page. Its words come from pageCopy.js and follow the design. */
export const hero = (page, actions = "") => `
    <section class="hero" id="section-hero">
      <div class="container">
        <p class="hero__kicker" data-animate="fade-up" ${voiced(`${page}.kicker`)}</p>
        <h1 class="hero__title animate-title" ${voiced(`${page}.title`)}</h1>
        <p class="hero__tagline" data-animate="fade-up" ${voiced(`${page}.tagline`)}</p>
        ${actions && `<div class="hero__actions" data-animate="fade-up">${actions}</div>`}
      </div>
    </section>`;

export const button = (href, label, kind = "primary", route = true) =>
  `<a href="${href}" class="btn btn--${kind} magnetic"${route ? " data-route" : ""}>${label}</a>`;

export const header = (label, title, sub = "") => `
        <header class="section-head">
          <p class="section-label" data-animate="fade-up">${label}</p>
          <h2 class="section-title animate-title">${title}</h2>
          ${sub && `<p class="section-sub" data-animate="fade-up">${sub}</p>`}
        </header>`;

export const serviceList = (items = services) => `
        <div class="services-list">
          ${items
            .map(
              (s) => `
          <article class="service-row js-service-row" style="--pc:${s.color}" data-animate="fade-up">
            <span class="service-row__index">${s.index}</span>
            <div class="service-row__body">
              <h3 class="service-row__title"><a class="service-row__link" href="${s.href}" data-route>${s.title}</a></h3>
              <p class="service-row__desc">${s.description}</p>
              <p class="service-row__for"><b>Good for</b> ${s.goodFor}</p>
            </div>
            ${projectArt(s, { className: "service-row__image-wrap js-image-reveal" })}
            <span class="service-row__arrow" aria-hidden="true">→</span>
          </article>`,
            )
            .join("")}
        </div>`;

export const processSteps = () => `
        <div class="process-steps js-process-steps">
          ${c.process
            .map(
              (step, i) => `
          <div class="process-step js-process-step" data-step="${i}" data-animate="fade-up">
            <span class="process-step__num">${step.step}</span>
            <div class="process-step__body">
              <h3 class="process-step__title">${step.title}</h3>
              <p class="process-step__desc">${step.description}</p>
            </div>
          </div>`,
            )
            .join("")}
        </div>`;

export const stats = () => `
        <div class="stats-grid">
          ${c.results.stats
            .map(
              (s) => `
          <div class="stat-card" data-animate="fade-up">
            <div class="stat-card__value js-counter">${s.value}</div>
            <div class="stat-card__label">${s.label}</div>
          </div>`,
            )
            .join("")}
        </div>
        <p class="results-disclaimer">${c.results.disclaimer}</p>`;

export const caseStudies = () =>
  c.caseStudies
    .map(
      (cs) => `
        <div class="case-block" data-animate="fade-up">
          <div class="case-block__meta">
            <span class="case-block__client">${cs.client}</span>
            <span class="case-block__industry">${cs.industry}</span>
          </div>
          <ol class="case-journey">
            ${[
              ["The problem", cs.challenge],
              ["The idea", cs.strategy],
              ["What we made", cs.creative],
              ["How it ran", cs.campaign],
            ]
              .map(
                ([label, text]) => `
            <li class="case-journey__step">
              <span class="case-journey__label">${label}</span>
              <p class="case-journey__text">${text}</p>
            </li>`,
              )
              .join("")}
          </ol>
          <div class="case-result">
            ${cs.metrics.map((m) => `<p class="case-metric"><b class="case-metric__value">${m.value}</b><span class="case-metric__label">${m.label}</span></p>`).join("")}
          </div>
        </div>`,
    )
    .join("");

export const experienceList = () => `
        <div class="experience-timeline">
          ${c.experience
            .map(
              (item) => `
          <article class="experience-item" data-animate="fade-up">
            <span class="experience-item__year">${item.year}</span>
            <div class="experience-item__body">
              <span class="experience-item__period">${item.period}</span>
              <h3 class="experience-item__company">${item.company}</h3>
              <p class="experience-item__role">${item.role}</p>
              <ul class="experience-item__list">${item.highlights.map((h) => `<li>${h}</li>`).join("")}</ul>
            </div>
          </article>`,
            )
            .join("")}
        </div>`;

export const credentials = () => `
        <div class="credentials-grid">
          ${[
            ["Education", c.education.map((e) => `<p><strong>${e.title}</strong><span>${e.year}</span></p>`)],
            ["Courses", c.certifications.map((e) => `<p>${e}</p>`)],
            ["Awards", c.awards.map((e) => `<p><strong>${e.title}</strong><span>${e.issuer}</span></p>`)],
          ]
            .map(
              ([label, rows]) => `
          <div class="credential-card" data-animate="fade-up">
            <span class="credential-card__label">${label}</span>
            ${rows.join("")}
          </div>`,
            )
            .join("")}
        </div>`;

export const closing = (title, sub, actions) => `
    <section class="cta-section" id="section-cta">
      <div class="container">
        <h2 class="cta-section__title animate-title">${title.join("<br>")}</h2>
        <p class="cta-section__sub">${sub}</p>
        <div class="cta-section__actions">${actions}</div>
      </div>
    </section>`;
