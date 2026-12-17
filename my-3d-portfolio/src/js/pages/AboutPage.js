import { projectArt } from "../components/ProjectCard.js";
import { button, closing, credentials, header, processSteps } from "../components/sections.js";
import { subHero } from "../components/subSections.js";
import { siteContent as c } from "../data/siteContent.js";

export function AboutPage() {
  return `
  <div class="page page--about parallax-container">
    ${subHero({ voice: "about", art: "/assets/pages/studies.webp", color: "#e0a32e" })}

    <section class="philosophy-section">
      <div class="container philosophy-layout">
        <div class="philosophy-block">
          <p class="section-label" data-animate="fade-up">What I believe</p>
          <h2 class="philosophy-block__title animate-title">Good marketing makes the right people feel seen, then gives them a reason to act.</h2>
          <p class="philosophy-block__text" data-animate="fade-up">${c.intro.beyond} It helps more than you would think: a poem and an ad both have about two seconds to say something true.</p>
        </div>
        ${projectArt(c.projects[1], { className: "philosophy-image js-image-reveal" })}
      </div>
    </section>

    <section class="capabilities-section">
      <div class="container">
        ${header("How I think", "FOUR HABITS<br>I WORK BY")}
        <div class="capabilities-grid">
          ${c.about.beliefs.map((b) => `<div class="capability-card magnetic" data-animate="fade-up"><h3 class="capability-card__title">${b.title}</h3><p class="capability-card__desc">${b.desc}</p></div>`).join("")}
        </div>
      </div>
    </section>

    <section class="process-section">
      <div class="container">
        ${header("How it works", "SIX STEPS,<br>NO SURPRISES")}
        ${processSteps()}
      </div>
    </section>

    <section class="credentials-section">
      <div class="container">
        ${header("Background", "STUDIES, COURSES<br>AND AWARDS")}
        ${credentials()}
      </div>
    </section>

    ${closing(["SHALL WE", "TALK?"], "Tell me about your brand. I am a good listener.", button("/contact", "Write to me") + button("/work", "See my work", "ghost"))}
  </div>`;
}
