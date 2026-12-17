import { button, closing, header, serviceList } from "../components/sections.js";
import { subHero } from "../components/subSections.js";
import { siteContent as c } from "../data/siteContent.js";

const facts = [
  ["Where", `${c.brand.location}, working with brands anywhere.`],
  ["What", "Social media, Meta Ads, content and search for online stores and growing brands."],
  ["Why", "So brands know what their marketing did this month, and what to do next."],
];

export function CompanyPage() {
  return `
  <div class="page page--company parallax-container">
    ${subHero({
      parent: ["About", "/about"],
      name: "The practice",
      title: ["BUILT TO", "GROW BRANDS"],
      lead: "One person you can call, with a creative team he works with every day.",
      art: "/assets/pages/practice.webp",
      color: "#ff8a1f",
      actions: button("/services", "See the services"),
    })}

    <section class="company-info-section">
      <div class="container company-info-grid">
        ${facts.map(([label, text]) => `<div class="info-block" data-animate="fade-up"><h2 class="info-block__label">${label}</h2><p class="info-block__value">${text}</p></div>`).join("")}
      </div>
    </section>

    <section class="services-section">
      <div class="container">${header("Services", "EVERYTHING<br>IN ONE PLACE")}${serviceList()}</div>
    </section>

    ${closing(["LET'S BUILD", "SOMETHING"], "It can start small.", button("/contact", "Start a project"))}
  </div>`;
}
