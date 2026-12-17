import { siteContent } from "../data/siteContent.js";

/** Home: a small window that grows with the scroll until it is the whole screen. */
export function scrollFilm() {
  const { src, poster, title, hint, scenes } = siteContent.film;
  const inside = src
    ? `<video class="film__video" src="${src}"${poster ? ` poster="${poster}"` : ""} muted loop playsinline preload="metadata"></video>
       <button class="film__sound" type="button" aria-pressed="false">Sound on</button>`
    : scenes
        .map(
          (s, i) => `
        <article class="film__scene" style="--pc:${s.color}">
          <i class="film__pattern" aria-hidden="true"></i>
          <b class="film__word" aria-hidden="true">${s.word}</b>
          <img class="film__art" src="${s.art}" alt="" width="960" height="720" ${i ? 'loading="lazy"' : ""} decoding="async">
          <div class="film__caption"><h3>${s.line}</h3><p>${s.note}</p></div>
        </article>`,
        )
        .join("");
  return `
    <section class="film${src ? " film--video" : ""}" id="section-film" aria-labelledby="film-title">
      <div class="film__stage">
        <h2 class="film__title" id="film-title"><span>${title[0]}</span> <span>${title[1]}</span></h2>
        <div class="film__window">${inside}</div>
        <svg class="film__rim" aria-hidden="true"><polygon class="film__rim-outer"/><polygon class="film__rim-inner"/></svg>
        <p class="film__hint" aria-hidden="true">${hint}</p>
        ${src ? "" : `<ol class="film__dots" aria-hidden="true">${scenes.map((s) => `<li><i></i>${s.word}</li>`).join("")}</ol>`}
      </div>
    </section>`;
}
