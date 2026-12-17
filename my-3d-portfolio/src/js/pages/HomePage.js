import { projectArt, projectCard, stackedProjectCard } from "../components/ProjectCard.js";
import { scrollFilm } from "../components/ScrollFilm.js";
import { button, caseStudies, closing, credentials, experienceList, header, hero, processSteps, serviceList, stats } from "../components/sections.js";
import { siteContent as c } from "../data/siteContent.js";

const pad = (n) => String(n).padStart(2, "0");

export const filters = () => `
        <div class="work-filters" role="tablist" aria-label="Filter work by category">
          ${[["all", "Everything"], ...c.projects.map((p) => [p.category, p.categoryLabel])]
            .map(
              ([id, label], i) =>
                `<button class="work-filter-btn js-filter-btn${i ? "" : " is-active"}" data-filter="${id}" role="tab" aria-selected="${!i}">${label}</button>`,
            )
            .join("")}
        </div>`;

export const sampleCard = (item, stacked) => `
            <article class="${stacked ? "stack-carousel__card " : ""}gallery-card js-gallery-card magnetic" style="--card-bg:${item.color}"
              data-id="${item.id}" data-title="${item.title}" data-category-label="${item.type}" data-description="${item.description}" data-cursor="image">
              <div class="gallery-card__inner js-image-reveal"><img src="${item.image}" alt="${item.title}" loading="lazy" class="gallery-card__img"></div>
              <div class="gallery-card__meta">
                <span class="gallery-card__type-label">${item.type}</span>
                <span class="gallery-card__title">${item.title}</span>
              </div>
            </article>`;

const carousel = (id, label, cards, first) => `
        <div class="stack-carousel stack-carousel--${id}" data-carousel="${id}" aria-label="${label}">
          <div class="stack-carousel__stage">${cards.join("")}</div>
          <div class="stack-carousel__meta">
            <span class="stack-carousel__index" data-carousel-index>01 / ${pad(cards.length)}</span>
            <span class="stack-carousel__category" data-carousel-category>${first.type}</span>
            <h3 class="stack-carousel__title" data-carousel-title>${first.title}</h3>
            <p class="stack-carousel__description" data-carousel-description>${first.description}</p>
          </div>
          <div class="stack-carousel__controls">
            <button class="stack-carousel__control magnetic" type="button" data-carousel-prev>Previous</button>
            <button class="stack-carousel__control magnetic" type="button" data-carousel-next>Next</button>
          </div>
        </div>`;

export function HomePage() {
  const { intro, projects, canvaGallery: samples, finalCta } = c;
  return `
  <div class="page page--home">
    ${hero("home", button(c.hero.cta1Href, c.hero.cta1Label) + button(c.hero.cta2Href, c.hero.cta2Label, "ghost"))}

    ${scrollFilm()}

    <section class="metric-ribbon" aria-label="Ankit's work in numbers">
      <div class="container metric-ribbon__grid">
        ${c.hero.metrics.map((m) => `<div class="metric-ribbon__item" data-animate="fade-up"><strong class="metric-ribbon__value">${m.value}</strong><span class="metric-ribbon__label">${m.label}</span></div>`).join("")}
      </div>
    </section>

    <section class="intro-section" id="section-about">
      <div class="container">
        <h2 class="intro-section__headline animate-title">${intro.lines.join("<br>")}</h2>
        <div class="intro-section__layout">
          <div class="intro-section__copy" data-animate="fade-up">
            <p>${intro.paragraph}</p>
            <p class="intro-section__beyond">${intro.beyond}</p>
          </div>
          ${projectArt(projects[3], { className: "intro-section__image js-image-reveal" })}
        </div>
      </div>
    </section>

    <section class="services-section" id="section-services">
      <div class="container">
        ${header("Services", "WHAT I CAN<br>TAKE OFF YOUR PLATE")}
        ${serviceList()}
      </div>
    </section>

    <section class="work-section" id="section-work">
      <div class="container">
        ${header("Work", "SELECTED<br>WORK")}
        ${filters()}
        ${carousel("work", "Selected work", projects.map(stackedProjectCard), { ...projects[0], type: projects[0].categoryLabel })}
        <div class="work-grid js-work-grid work-grid--fallback">${projects.map(projectCard).join("")}</div>
      </div>
    </section>

    <section class="canva-section" id="section-canva">
      <div class="container">
        ${header("Design samples", samples.heading.join("<br>"), samples.subheading)}
        ${carousel("canva", "Design samples", samples.items.map((item) => sampleCard(item, true)), samples.items[0])}
      </div>
    </section>

    <section class="case-section" id="section-case">
      <div class="container">
        ${header("One story", "SELLING A SMELL<br>THROUGH A SCREEN")}
        ${caseStudies()}
      </div>
    </section>

    <section class="experience-section" id="section-experience">
      <div class="container">
        ${header("Experience", "WHERE I<br>LEARNED THIS")}
        ${experienceList()}
      </div>
    </section>

    <section class="process-section" id="section-process">
      <div class="container">
        ${header("How it works", "SIX STEPS,<br>NO SURPRISES")}
        ${processSteps()}
      </div>
    </section>

    <section class="results-section" id="section-results">
      <div class="container">
        ${header(c.results.subheading, "THE NUMBERS<br>SO FAR")}
        ${stats()}
      </div>
    </section>

    <section class="credentials-section" id="section-credentials">
      <div class="container">
        ${header("Background", "STUDIES, COURSES<br>AND AWARDS")}
        ${credentials()}
      </div>
    </section>

    ${closing(finalCta.headline, finalCta.sub, button(finalCta.ctaHref, finalCta.ctaLabel))}
  </div>`;
}
