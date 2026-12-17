import { button, closing, credentials, experienceList, header, stats } from "../components/sections.js";
import { subHero } from "../components/subSections.js";
import { siteContent as c } from "../data/siteContent.js";

export function ExperiencePage() {
  return `
  <div class="page page--experience">
    ${subHero({ voice: "experience", art: "/assets/pages/experience.webp", color: "#2a8cff" })}

    <section class="experience-section"><div class="container">${experienceList()}</div></section>

    <section class="results-section">
      <div class="container">${header(c.results.subheading, "THE NUMBERS<br>SO FAR")}${stats()}</div>
    </section>

    <section class="credentials-section">
      <div class="container">${header("Background", "STUDIES, COURSES<br>AND AWARDS")}${credentials()}</div>
    </section>

    ${closing(["NEXT CHAPTER:", "YOURS?"], "I would like to hear what you are building.", button("/contact", "Tell me about it"))}
  </div>`;
}
