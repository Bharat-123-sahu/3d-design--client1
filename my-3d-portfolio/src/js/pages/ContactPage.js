import { button, header, hero } from "../components/sections.js";
import { siteContent as c } from "../data/siteContent.js";

const serviceOptions = [
  ["social-media", "Social media marketing"], ["meta-ads", "Meta Ads"], ["ecommerce", "Ecommerce advertising"], ["seo", "SEO"],
  ["content", "Content strategy"], ["creative", "Creative direction"], ["influencer", "Influencer marketing"],
  ["marketplace", "Marketplace management"], ["other", "Something else"],
];
const socials = [["instagram", "Instagram"], ["linkedin", "LinkedIn"], ["twitter", "X"], ["youtube", "YouTube"]];

export function ContactPage() {
  const { contact, contactGuide: guide, brand } = c;
  const digits = contact.whatsapp.replace(/\D/g, "");
  // The sample number is all zeros after the country code; show it once it is real.
  const whatsapp = /[1-9]/.test(digits.slice(2));
  return `
  <div class="page page--contact parallax-container">
    ${hero("contact", button("#contact-form", "Write to me", "primary", false) + button(`mailto:${contact.email}`, "Email instead", "ghost", false))}

    <section class="contact-section" id="contact-form">
      <div class="container">
        ${header("Your message", "WHAT DO YOU<br>NEED HELP WITH?", "Pick the line closest to yours and I will start the message for you, or write it from scratch.")}
        <div class="contact-starters" data-animate="fade-up">
          ${guide.starters.map((s) => `<button type="button" class="contact-starter" data-starter-type="${s.type}" data-starter-text="${s.text}">${s.label}</button>`).join("")}
        </div>

        <div class="contact-layout">
          <div class="contact-form-wrap" data-animate="fade-up">
            <form class="contact-form js-contact-form" novalidate>
              <div class="form-pair">
                <div class="form-group">
                  <label class="form-label" for="cf-name">Your name</label>
                  <input type="text" id="cf-name" name="from_name" autocomplete="name" class="form-control" placeholder="Riya Sharma" required>
                </div>
                <div class="form-group">
                  <label class="form-label" for="cf-email">Email</label>
                  <input type="email" id="cf-email" name="reply_to" autocomplete="email" inputmode="email" class="form-control" placeholder="riya@yourbrand.com" required>
                </div>
              </div>
              <div class="form-pair">
                <div class="form-group">
                  <label class="form-label" for="cf-company">Brand or website (optional)</label>
                  <input type="text" id="cf-company" name="company" autocomplete="organization" class="form-control" placeholder="yourbrand.com">
                </div>
                <div class="form-group">
                  <label class="form-label" for="cf-type">I need help with</label>
                  <select id="cf-type" name="project_type" class="form-control" required>
                    <option value="" disabled selected>Choose one</option>
                    ${serviceOptions.map(([value, label]) => `<option value="${value}">${label}</option>`).join("")}
                  </select>
                </div>
              </div>
              <div class="form-group">
                <label class="form-label" for="cf-message">Your message</label>
                <textarea id="cf-message" name="message" class="form-control" placeholder="What do you sell, who buys it, and what would you like to change?" rows="6" required></textarea>
              </div>
              <div class="form-status js-form-status" aria-live="polite"></div>
              <button type="submit" class="btn btn--primary btn--full magnetic js-submit-btn"><span class="btn__text">Send message</span></button>
            </form>
          </div>

          <aside class="contact-details" data-animate="fade-up">
            <div class="contact-details__block">
              <h3 class="contact-details__label">Email</h3>
              <a href="mailto:${contact.email}" class="contact-details__value magnetic">${contact.email}</a>
            </div>
            ${whatsapp ? `<div class="contact-details__block">
              <h3 class="contact-details__label">WhatsApp</h3>
              <a href="https://wa.me/${digits}" target="_blank" rel="noopener" class="contact-details__value magnetic">${contact.whatsapp}</a>
            </div>` : ""}
            <div class="contact-details__block">
              <h3 class="contact-details__label">Based in</h3>
              <p class="contact-details__value">${brand.location}, working with brands anywhere</p>
            </div>
            <div class="contact-details__block">
              <h3 class="contact-details__label">Elsewhere</h3>
              <div class="contact-social__links">
                ${socials.map(([key, label]) => `<a href="${contact[key]}" target="_blank" rel="noopener" class="contact-social__link magnetic">${label}</a>`).join("")}
              </div>
            </div>
          </aside>
        </div>
      </div>
    </section>

    <section class="contact-next">
      <div class="container">
        ${header("After you press send", "WHAT HAPPENS<br>NEXT")}
        <ol class="contact-next__steps">
          ${guide.steps.map((s, i) => `<li class="capability-card" data-animate="fade-up"><b class="contact-next__num">${i + 1}</b><h3 class="capability-card__title">${s.title}</h3><p class="capability-card__desc">${s.desc}</p></li>`).join("")}
        </ol>
      </div>
    </section>

    <section class="faq-section">
      <div class="container">
        ${header("Before you ask", "QUICK<br>ANSWERS")}
        <div class="faq">
          ${guide.faq.map(({ q, a }) => `<details class="faq__item" data-animate="fade-up"><summary>${q}</summary><p>${a}</p></details>`).join("")}
        </div>
      </div>
    </section>

    <section class="closing-section">
      <div class="container"><h2 class="closing-text animate-title">${guide.closing.join("<br>")}</h2></div>
    </section>
  </div>`;
}
