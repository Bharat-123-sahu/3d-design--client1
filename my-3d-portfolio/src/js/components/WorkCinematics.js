import { projectArt } from "./ProjectCard.js";

// Branch tips in the tree's 1000x500 viewBox; the bird visits them in order.
export const BRANCHES = [[200, 220], [810, 160], [290, 120], [700, 80], [160, 330], [850, 300]];

/** Leaves along the last stretch of every branch. Seeded, so the tree never changes. */
function leaves() {
  let seed = 7;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  return BRANCHES.flatMap(([x, y], b) =>
    Array.from({ length: 13 }, (_, i) => {
      const t = i / 12;
      const px = x + (530 - x) * t * 0.5 + (random() - 0.5) * 30;
      const py = y + (320 - y) * t * 0.42 + (random() - 0.5) * 34;
      const size = 0.65 + random() * 0.75;
      return `<path class="leaf leaf--${(i + b) % 3}" transform="translate(${px.toFixed(1)} ${py.toFixed(1)}) rotate(${Math.round(random() * 360)}) scale(${size.toFixed(2)})" d="M0 0Q7-10 22-5 16 8 0 0Z"/>`;
    }),
  ).join("");
}

const pad = (n) => String(n + 1).padStart(2, "0");
const card = (p, i, extra = "") => `<article class="cinema-card ${extra}" style="--project-color:${p.color}">
  ${projectArt(p, { eager: true })}
  <div class="cinema-card__body"><span>${pad(i)} / ${p.categoryLabel}</span><h3>${p.title}</h3><p>${p.description}</p></div>
</article>`;
const shell = (kind, number, title, body) => `<section class="work-cinema work-cinema--${kind}" id="work-${kind}" aria-labelledby="${kind}-title" data-cinematic="${kind}">
  <div class="work-cinema__inner"><header class="work-cinema__header"><p>${number} / SELECTED WORK</p><h2 id="${kind}-title">${title}</h2><a href="#work-grid">Explore all projects &nearr;</a></header>
  ${body}<div class="work-cinema__footer"><span>SCROLL TO EXPLORE</span><div class="work-cinema__progress"><i></i></div><span>ANKIT JAIN / PORTFOLIO</span></div></div>
</section>`;
export function workCinematics(projects) {
  const directions = ["N", "NE", "SE", "S", "SW", "NW"];
  const faces = ["front", "right", "back", "left", "top", "bottom"];
  return shell("radial", "01", "Every direction. A possibility.", `<div class="radial-stage"><div class="compass" aria-hidden="true"><span>N</span><span>E</span><span>S</span><span>W</span><b>IDEAS<br>IN ORBIT</b></div>${projects.map((p,i) => `<div class="radial-node" data-direction="${directions[i]}">${card(p,i)}</div>`).join("")}</div>`)
  + shell("dice", "02", "A different perspective.", `<div class="dice-stage"><div class="dice-camera"><div class="project-dice">${projects.map((p,i) => card(p,i,`dice-face dice-face--${faces[i]}`)).join("")}</div></div><div class="dice-captions">${projects.map((p,i) => `<div class="dice-caption"><span>${pad(i)} / ${p.categoryLabel}</span><h3>${p.title}</h3><p>${p.description}</p></div>`).join("")}</div></div>`)
  + shell("bird", "03", "Ideas find their place.", `<div class="bird-stage"><svg class="story-tree" viewBox="0 0 1000 500" preserveAspectRatio="none" aria-hidden="true"><path class="trunk" d="M488 500Q500 380 512 320 526 240 546 150L552 152Q546 240 540 320 536 400 556 500Z"/><path class="bough" d="M524 368Q350 312 200 220M528 316Q700 262 810 160M534 262Q380 184 290 120M543 222Q665 157 700 80M516 432Q365 397 160 330M530 396Q670 362 850 300"/><path class="twig" d="M350 303Q300 250 292 222M690 254Q730 258 772 246M400 198Q372 150 384 116M640 176Q632 130 606 100M330 384Q280 402 236 398M706 350Q756 372 802 366"/>${leaves()}<g>${BRANCHES.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5"/>`).join("")}</g></svg><div class="story-bird" aria-hidden="true"><svg viewBox="0 0 80 50"><path d="M22 28 3 31 1 38 9 40 24 37Z"/><path class="bird-beak" d="M66 18 79 23 66 27Z"/><path d="M17 33Q22 21 40 20 46 9 58 10 69 12 69 23 68 41 46 43 28 43 17 33Z"/><path class="bird-belly" d="M66 28Q64 40 46 42 34 42 27 38 48 40 66 28Z"/><circle class="bird-eye" cx="60" cy="19" r="2.6"/><path class="bird-wing" d="M48 32Q34 5 13 1 13 25 34 35Z"/></svg></div><div class="bird-cards">${projects.map((p,i)=>card(p,i)).join("")}</div></div>`);
}
