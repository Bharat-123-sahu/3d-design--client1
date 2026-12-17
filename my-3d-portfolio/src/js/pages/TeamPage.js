import { button, closing, header, processSteps, stats } from "../components/sections.js";
import { subHero } from "../components/subSections.js";
import { siteContent as c } from "../data/siteContent.js";

export function TeamPage() {
  const { testimonials, results } = c;
  return `
  <div class="page page--team parallax-container">
    ${subHero({
      parent: ["About", "/about"],
      name: "How it works",
      title: ["THE", "PLAYBOOK"],
      lead: "The same six steps for every brand, because surprises belong in the posts and not in the process.",
      art: "/assets/pages/playbook.webp",
      color: "#1fb57a",
      actions: button("/contact/next-steps", "What happens first"),
    })}

    <section class="process-section"><div class="container">${processSteps()}</div></section>

    <section class="results-section">
      <div class="container">${header(results.subheading, "THE NUMBERS<br>SO FAR")}${stats()}</div>
    </section>

    ${
      testimonials.length
        ? `<section class="testimonials-section">
      <div class="container">
        ${header("Client words", "WHAT CLIENTS<br>SAY")}
        <div class="testimonials-track">
          ${testimonials
            .map(
              (t) => `
          <div class="testimonial-card" data-animate="fade-up">
            <p class="testimonial-card__quote">"${t.quote}"</p>
            <div class="testimonial-card__author">
              ${t.image ? `<img src="${t.image}" alt="" class="testimonial-card__img">` : ""}
              <div><strong class="testimonial-card__name">${t.name}</strong><span class="testimonial-card__company">${t.company}</span></div>
            </div>
          </div>`,
            )
            .join("")}
        </div>
      </div>
    </section>`
        : ""
    }

    ${closing(["READY FOR", "STEP ONE?"], "Step one is easy. You talk, I listen.", button("/contact", "Start a conversation"))}
  </div>`;
}
