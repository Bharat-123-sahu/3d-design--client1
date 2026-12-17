import { siteContent as c } from "../data/siteContent.js";
import { siteMap } from "../data/siteMap.js";

/** Every page on the site, grouped the way the menu groups them. */
export function Footer() {
  const { brand, contact } = c;
  const digits = contact.whatsapp.replace(/\D/g, "");
  // The sample number is all zeros after the country code; show it once it is real.
  const whatsapp = /[1-9]/.test(digits.slice(2));
  return `
    <footer class="footer" id="footer">
      <div class="container footer__top">
        <div class="footer__brand">
          <span class="footer__logo">${brand.name}</span>
          <p class="footer__tagline">Social media, Meta Ads and content, looked after by one person who answers your messages.</p>
          <div class="footer__reach">
            <a href="mailto:${contact.email}">${contact.email}</a>
            ${whatsapp ? `<a href="https://wa.me/${digits}" target="_blank" rel="noopener">WhatsApp</a>` : ""}
            <span>${brand.location}, working with brands anywhere</span>
          </div>
          <div class="footer__social">
            <a href="${contact.instagram}" target="_blank" rel="noopener">Instagram</a>
            <a href="${contact.linkedin}" target="_blank" rel="noopener">LinkedIn</a>
            <a href="${contact.twitter}" target="_blank" rel="noopener">X</a>
            <a href="${contact.youtube}" target="_blank" rel="noopener">YouTube</a>
          </div>
        </div>

        <nav class="footer__map" aria-label="All pages">
          ${siteMap
            .map(
              (item) => `
          <div class="footer__col footer__col--${item.label.toLowerCase()}">
            <h2 class="footer__col-title"><a href="${item.href}" data-route>${item.name}</a></h2>
            <ul>${item.children.map((child) => `<li><a href="${child.href}" data-route>${child.label}</a></li>`).join("")}</ul>
          </div>`,
            )
            .join("")}
        </nav>
      </div>

      <div class="container footer__bottom">
        <span>&copy; ${new Date().getFullYear()} ${brand.name}. All rights reserved.</span>
        <span class="footer__bottom-right">${brand.tagline}</span>
      </div>

      <div class="footer__glow" aria-hidden="true"></div>
    </footer>
  `;
}
