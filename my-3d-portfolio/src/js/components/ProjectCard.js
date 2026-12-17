/**
 * Project artwork on a stage lit in the project's own colour. `art` is a cut-out
 * illustration that stands in front of the stage and may step out of it; a
 * project with only a photo (`image`) fills the stage instead.
 */
export function projectArt(p, { eager = false, className = "" } = {}) {
  const source = p.art ?? p.image;
  return `<div class="project-art ${p.art || !p.image ? "" : "project-art--photo"} ${className}" style="--pc:${p.color}">
    <i class="project-art__bg" aria-hidden="true"><i class="project-art__pattern"></i></i>
    ${source ? `<img src="${source}" alt="" width="960" height="720" loading="${eager ? "eager" : "lazy"}" decoding="async" draggable="false">` : ""}
    <i class="project-art__corners" aria-hidden="true"></i>
  </div>`;
}

// One set of markup for every design. Each stylesheet in scss/designs turns it
// into its own object: an arch, a ticket, a chip, a machine module and so on.
const inside = (p, i) => `
      ${projectArt(p, { className: "work-card__image js-image-reveal" })}
      <div class="work-card__body">
        <div class="work-card__meta-row">
          <span class="work-card__cat-badge">${p.categoryLabel}</span>
          <span class="work-card__year">${p.year}</span>
        </div>
        <h3 class="work-card__title"><a class="work-card__link" href="/work/${p.id}" data-route draggable="false">${p.title}</a></h3>
        <p class="work-card__desc">${p.description}</p>
        <div class="work-card__tags">
          ${p.services.map((s) => `<span class="work-card__tag">${s}</span>`).join("")}
        </div>
      </div>
      <b class="work-card__no" aria-hidden="true">${String(i + 1).padStart(2, "0")}</b>
      <i class="work-card__go" aria-hidden="true"></i>`;

export const projectCard = (p, i) => `
    <article class="work-card project-card js-work-card" style="--pc:${p.color}" data-category="${p.category}" data-animate="fade-up" data-cursor="project">${inside(p, i)}
    </article>`;

export const stackedProjectCard = (p, i) => `
    <article class="stack-carousel__card work-card project-card js-work-card" style="--pc:${p.color}"
      data-category="${p.category}" data-category-label="${p.categoryLabel}" data-title="${p.title}" data-description="${p.description}" data-cursor="project">${inside(p, i)}
    </article>`;
