import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { createRouteTrigger, prefersReducedMotion } from "../utils/animationRegistry.js";

gsap.registerPlugin(ScrollTrigger);

export function initImageReveal() {
  const wrappers = gsap.utils.toArray(
    ".js-image-reveal, .work-card__image, .gallery-card__inner, .case-visual",
  );

  wrappers.forEach((wrapper) => {
    if (wrapper.dataset.imageRevealManaged === "true") return;
    wrapper.dataset.imageRevealManaged = "true";
    if (wrapper.classList.contains("project-art")) return revealStage(wrapper);

    const image = wrapper.querySelector("img") || wrapper.firstElementChild;

    if (prefersReducedMotion()) {
      gsap.set(wrapper, { clipPath: "inset(0% 0% 0% 0%)" });
      if (image) gsap.set(image, { scale: 1 });
      return;
    }

    gsap.set(wrapper, {
      clipPath: "inset(0% 100% 0% 0%)",
      willChange: "clip-path",
    });
    if (image) {
      gsap.set(image, { scale: 1.12, willChange: "transform" });
    }

    const show = () => {
      gsap.to(wrapper, {
        clipPath: "inset(0% 0% 0% 0%)",
        duration: 1.05,
        ease: "power3.out",
        overwrite: "auto",
      });
      if (image) {
        gsap.to(image, {
          scale: 1,
          duration: 1.25,
          ease: "power3.out",
          overwrite: "auto",
        });
      }
    };

    const hide = () => {
      gsap.to(wrapper, {
        clipPath: "inset(0% 0% 0% 100%)",
        duration: 0.72,
        ease: "power2.inOut",
        overwrite: "auto",
      });
      if (image) {
        gsap.to(image, {
          scale: 1.08,
          duration: 0.72,
          ease: "power2.inOut",
          overwrite: "auto",
        });
      }
    };

    createRouteTrigger({
      id: "route:image-reveal",
      trigger: wrapper,
      start: "top 88%",
      end: "bottom 12%",
      onEnter: show,
      onLeave: hide,
      onEnterBack: show,
      onLeaveBack: hide,
    });
  });
}


/** The stage opens, then its cut-out jumps up in front. Nothing clips the art. */
function revealStage(wrapper) {
  const stage = wrapper.querySelector(".project-art__bg");
  const art = wrapper.querySelector("img");
  if (prefersReducedMotion()) return;
  gsap.set(stage, { clipPath: "inset(50% 50% 50% 50% round 40px)" });
  if (art) gsap.set(art, { autoAlpha: 0, scale: 0.6, y: 60 });
  createRouteTrigger({
    id: "route:image-reveal",
    trigger: wrapper,
    start: "top 90%",
    once: true,
    onEnter: () => {
      gsap.to(stage, { clipPath: "inset(0% 0% 0% 0% round 0px)", duration: 0.8, ease: "expo.out", clearProps: "clipPath" });
      if (art) gsap.to(art, { autoAlpha: 1, scale: 1, y: 0, duration: 0.9, delay: 0.16, ease: "back.out(1.9)", clearProps: "all" });
    },
  });
}
