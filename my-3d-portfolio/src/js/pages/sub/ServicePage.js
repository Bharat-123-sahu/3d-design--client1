import { checkList, doors, pointCards, signList, stepList, subHero } from "../../components/subSections.js";
import { button, closing, header } from "../../components/sections.js";
import { services } from "../../data/details.js";

export const servicePage = (service) => () => {
  const at = services.indexOf(service);
  const next = services[(at + 1) % services.length];
  const before = services[(at + services.length - 1) % services.length];
  return `
  <div class="page page--service page--sub">
    ${subHero({
      parent: ["Services", "/services"],
      name: service.title,
      title: service.headline,
      lead: service.lead,
      art: service.art,
      color: service.color,
      actions: button("/contact/brief", "Build my brief") + button("/services", "All services", "ghost"),
    })}

    <section class="sub-section"><div class="container split">
      ${header("Does this sound familiar?", "YOU MIGHT<br>NEED THIS IF")}
      ${signList(service.signs)}
    </div></section>

    <section class="sub-section"><div class="container">
      ${header("What you get", "WHAT LANDS<br>ON YOUR DESK", service.goodFor + ".")}
      ${pointCards(service.gets)}
    </div></section>

    <section class="sub-section"><div class="container">
      ${header("How we begin", "THE FIRST<br>THREE MOVES")}
      ${stepList(service.steps)}
    </div></section>

    <section class="sub-section"><div class="container split">
      ${header("Keep these ready", "WHAT I NEED<br>FROM YOU", "Tick what you already have. A missing one is never a reason to wait.")}
      ${checkList(service.need)}
    </div></section>

    <section class="sub-section"><div class="container">
      ${header("Keep looking", "WHERE TO<br>GO FROM HERE")}
      ${doors([`/work/${service.work}`, before.href, next.href], ["See this kind of work", "Previous service", "Next service"])}
    </div></section>

    ${closing(["LET'S TALK", "ABOUT YOURS"], "Tell me where things stand today. I will tell you where I would begin.", button("/contact", "Write to me"))}
  </div>`;
};
