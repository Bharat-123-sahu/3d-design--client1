import gsap from "gsap";
import { takeBrief } from "./subPages.js";
import { sendContactForm } from "../services/emailService.js";

export function initContactFormHandler() {
  const form = document.querySelector(".js-contact-form");
  if (!form) return;

  const submitBtn = form.querySelector(".js-submit-btn");
  const btnText = submitBtn.querySelector(".btn__text");
  const statusContainer = form.querySelector(".js-form-status");

  // Prevent duplicate bindings
  if (form.dataset.handlerInitialized) return;
  form.dataset.handlerInitialized = "true";

  // A starter line picks the service and begins the message.
  const draft = form.querySelector('[name="message"]');
  const starters = [...document.querySelectorAll(".contact-starter")];
  const ours = () => starters.some((s) => s.dataset.starterText.trim() === draft.value.trim());
  for (const starter of starters)
    starter.addEventListener("click", () => {
      form.querySelector('[name="project_type"]').value = starter.dataset.starterType;
      // Never write over something the visitor typed.
      if (!draft.value.trim() || ours()) draft.value = starter.dataset.starterText;
      starters.forEach((s) => s.setAttribute("aria-pressed", String(s === starter)));
      draft.focus({ preventScroll: true });
      draft.setSelectionRange(draft.value.length, draft.value.length);
      form.scrollIntoView({ block: "center", behavior: "smooth" });
    });

  // A letter written on the "Build your brief" page arrives here.
  const brief = takeBrief();
  if (brief?.text) {
    draft.value = brief.text;
    if (brief.type) form.querySelector('[name="project_type"]').value = brief.type;
    setTimeout(() => form.isConnected && form.scrollIntoView({ block: "center", behavior: "smooth" }), 900);
  }

  form.addEventListener("submit", async (e) => {
    e.preventDefault();

    // Basic frontend validation
    const name = form.querySelector('[name="from_name"]').value.trim();
    const email = form.querySelector('[name="reply_to"]').value.trim();
    const type = form.querySelector('[name="project_type"]').value;
    const message = form.querySelector('[name="message"]').value.trim();

    if (!name || !email || !type || !message) {
      showStatus(
        "error",
        "Almost there",
        "Your name, email, what you need help with and a message are needed before this can be sent.",
      );
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      showStatus(
        "error",
        "Check the email address",
        "It looks incomplete, so my reply would not reach you.",
      );
      return;
    }

    if (message.length < 10) {
      showStatus(
        "error",
        "A little more, please",
        "One full sentence about what you sell is enough.",
      );
      return;
    }

    // Loading state
    submitBtn.disabled = true;
    submitBtn.style.opacity = "0.7";
    submitBtn.style.cursor = "not-allowed";
    const originalBtnText = btnText.innerText;
    btnText.innerText = "Sending…";

    // Clear previous status
    statusContainer.className = "form-status js-form-status";
    statusContainer.innerHTML = "";

    try {
      await sendContactForm(form);

      // Success state
      showStatus(
        "success",
        "Message sent",
        "Thank you. I will read it and reply to your email.",
      );
      form.reset();
    } catch (error) {
      // Error state
      console.error("Contact Form Submission Error:", error);

      if (error.message === "MISSING_ENV_KEYS") {
        showStatus(
          "error",
          "The form is not connected",
          "Please use the email address on this page instead.",
        );
      } else {
        showStatus(
          "error",
          "That did not go through",
          "Your message is still in the form. Try again in a minute, or use the email address on this page.",
        );
      }
    } finally {
      // Restore button
      submitBtn.disabled = false;
      submitBtn.style.opacity = "1";
      submitBtn.style.cursor = "";
      btnText.innerText = originalBtnText;
    }
  });

  function showStatus(type, title, text) {
    statusContainer.className = `form-status js-form-status is-${type}`;
    statusContainer.innerHTML = `
      <strong class="form-status__title">${title}</strong>
      <p class="form-status__text">${text}</p>
    `;

    // Animate reveal
    gsap.fromTo(
      statusContainer,
      { opacity: 0, y: 10 },
      { opacity: 1, y: 0, duration: 0.4, ease: "power2.out" },
    );
  }
}
