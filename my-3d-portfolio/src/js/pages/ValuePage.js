import { button, closing, header, processSteps, serviceList } from "../components/sections.js";
import { subHero } from "../components/subSections.js";

export function ValuePage() {
  return `
  <div class="page page--value parallax-container">
    ${subHero({ voice: "services", art: "/assets/pages/designs.webp", color: "#ff5f8a" })}

    <section class="services-section" id="section-services">
      <div class="container">${serviceList()}</div>
    </section>

    <section class="process-section">
      <div class="container">
        ${header("How it works", "WHAT WORKING<br>TOGETHER LOOKS LIKE")}
        ${processSteps()}
      </div>
    </section>

    ${closing(["NOT SURE", "WHICH ONE?"], "Describe the problem in your own words. Choosing the service is my job.", button("/contact", "Describe it to me"))}
  </div>`;
}
