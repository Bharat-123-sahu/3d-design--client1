import { doors, pointCards, subHero } from "../../components/subSections.js";
import { button, closing, header } from "../../components/sections.js";
import { projects, services } from "../../data/details.js";

export const projectPage = (project) => () => {
  const next = projects[(projects.indexOf(project) + 1) % projects.length];
  const used = project.services.map((slug) => services.find((service) => service.slug === slug).href);
  const perfume = project.id === "ecommerce-campaign";
  return `
  <div class="page page--project page--sub">
    ${subHero({
      parent: ["Work", "/work"],
      name: project.title,
      title: project.headline,
      lead: project.lead,
      art: project.art,
      color: project.color,
      actions: button("/contact/brief", "Start one like this") + (perfume ? button("/work/perfume-story", "Read the full story", "ghost") : button("/work", "All work", "ghost")),
    })}

    <section class="sub-section"><div class="container">
      ${header("The job", "WHAT I<br>ACTUALLY DO")}
      ${pointCards(project.did)}
    </div></section>

    <section class="sub-section"><div class="container">
      ${header(perfume ? "In numbers" : "How I judge it", perfume ? "WHAT IT<br>CAME TO" : "WHAT I KEEP<br>AN EYE ON")}
      <dl class="watch-list">
        ${project.watch.map(([term, text]) => `<div class="watch-list__row" data-animate="fade-up"><dt>${term}</dt><dd>${text}</dd></div>`).join("")}
      </dl>
    </div></section>

    <section class="sub-section"><div class="container">
      ${header("Services in this work", "THE PARTS<br>THAT MADE IT")}
      ${doors(used)}
    </div></section>

    <section class="sub-section"><div class="container">
      ${header("Next up", "KEEP<br>LOOKING")}
      ${doors([next.href, "/work/design-samples"], ["Next kind of work", "Or see the visuals"])}
    </div></section>

    ${closing(["GOT SOMETHING", "TO SELL?"], "Let's make it the next one on this list.", button("/contact", "Start a project"))}
  </div>`;
};
