import { workCinematics } from "../components/WorkCinematics.js";
import { projectCard } from "../components/ProjectCard.js";
import { button, caseStudies, closing, header } from "../components/sections.js";
import { subHero } from "../components/subSections.js";
import { siteContent as c } from "../data/siteContent.js";
import { filters } from "./HomePage.js";

export function WorkPage() {
  return `
  <div class="page page--work parallax-container">
    ${subHero({ voice: "work", art: "/assets/pages/samples.webp", color: "#22b8a6" })}

    ${workCinematics(c.projects)}

    <section class="work-section" id="work-grid">
      <div class="container">
        ${filters()}
        <div class="work-grid js-work-grid">${c.projects.map(projectCard).join("")}</div>
      </div>
    </section>

    <section class="case-section" id="section-case">
      <div class="container">
        ${header("One story", "SELLING A SMELL<br>THROUGH A SCREEN")}
        ${caseStudies()}
      </div>
    </section>

    ${closing(["GOT SOMETHING", "TO SELL?"], "Let's make it the next one on this page.", button("/contact", "Start a project"))}
  </div>`;
}
