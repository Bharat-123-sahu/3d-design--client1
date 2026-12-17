import gsap from "gsap";
import { trackDisposer } from "./utils/animationRegistry.js";
import { setOverlayScroller } from "./utils/dialog.js";
import { initMobileNavigation } from "./components/MobileNavigation.js";
import { initMobileGroups, initNavDropdowns } from "./components/NavDropdowns.js";
import "../scss/main.scss";
import "../scss/pages.scss";

import { ThreeScene } from "./three/ThreeScene.js";
import { SceneController } from "./core/SceneController.js";
import { TransitionManager } from "./core/TransitionManager.js";
import { Router } from "./core/Router.js";
import { routes } from "./core/routes.js";
import { ThemeManager } from "./core/ThemeManager.js";
import { ThunderIntro } from "./core/ThunderIntro.js";
import { DesignManager } from "./designs/DesignManager.js";
import { DesignSwitcher } from "./designs/DesignSwitcher.js";
import { CharacterNavigation } from "./components/CharacterNavigation.js";
import { navigationNodes } from "./data/navigationData.js";
import { initFeedback } from "./animations/FeedbackController.js";
import { initSubPages } from "./animations/subPages.js";
import { initScrollFilm } from "./animations/ScrollFilmController.js";
import { CharacterNavigationManager } from "./core/CharacterNavigationManager.js";
import { initWorkScroll } from "./animations/WorkScrollController.js";
import { PlayfulDelights } from "./effects/PlayfulDelights.js";

import { Navbar } from "./components/Navbar.js";
import { Footer } from "./components/Footer.js";


// Existing animation systems — preserved
import { initSmoothScroll } from "./animations/smoothScroll.js";
import { initPageLoad } from "./animations/pageLoad.js";
import { initScrollAnimations } from "./animations/scrollAnimations.js";
import { initTextAnimations } from "./animations/textAnimations.js";
import { initServiceAnimations } from "./animations/serviceAnimations.js";
import { initThreeScrollAnimations } from "./animations/threeScrollAnimations.js";
import { initAboutAnimations } from "./animations/aboutAnimations.js";
import { initProcessAnimations } from "./animations/processAnimations.js";
import { initCursorEffects } from "./animations/cursorEffects.js";
import { initParallaxElements } from "./animations/parallaxElements.js";
import { initCardEffects } from "./animations/cardEffects.js";
import { initGlitchText } from "./animations/glitchText.js";
import { initImageReveal } from "./animations/imageReveal.js";
import { initStackedCarousels } from "./animations/StackedCarouselManager.js";
import { initScrollProgress } from "./animations/scrollProgress.js";

// New animation systems
import {
  initWorkFilter,
  initGalleryDrag,
  initServiceRowAnimations,
} from "./animations/galleryEffects.js";
import {
  initCounterAnimations,
  initSectionReveal,
  initProcessStepsAnimation,
  initCaseStudyAnimations,
  initTestimonialAnimations,
  initStatCardAnimations,
} from "./animations/sectionsAnimations.js";
import { initContactFormHandler } from "./animations/contactFormHandler.js";
import { initNavbarStateManager } from "./animations/navbarStateManager.js";

function initPageAnimations(sceneController, lenis) {
  initWorkScroll(lenis);
  initFeedback(sceneController?.threeScene?.navManager);
  initScrollFilm();
  initSubPages();
  // Existing systems
  try {
    initScrollAnimations();
  } catch (e) {
    console.warn("[scrollAnimations]", e);
  }
  try {
    initTextAnimations();
  } catch (e) {
    console.warn("[textAnimations]", e);
  }
  try {
    initServiceAnimations();
  } catch (e) {
    console.warn("[serviceAnimations]", e);
  }
  try {
    initAboutAnimations();
  } catch (e) {
    console.warn("[aboutAnimations]", e);
  }
  try {
    initProcessAnimations();
  } catch (e) {
    console.warn("[processAnimations]", e);
  }
  try {
    // Persistent cursor is initialized outside the route animation context.
  } catch (e) {
    console.warn("[cursorEffects]", e);
  }
  try {
    initParallaxElements();
  } catch (e) {
    console.warn("[parallaxElements]", e);
  }
  try {
    initCardEffects();
  } catch (e) {
    console.warn("[cardEffects]", e);
  }
  try {
    initGlitchText();
  } catch (e) {
    console.warn("[glitchText]", e);
  }
  try {
    initThreeScrollAnimations(sceneController?.threeScene, sceneController);
  } catch (e) {
    console.warn("[threeScrollAnimations]", e);
  }
  try {
    initImageReveal();
  } catch (e) {
    console.warn("[imageReveal]", e);
  }
  try {
    initStackedCarousels();
  } catch (e) {
    console.warn("[stackedCarousels]", e);
  }
  try {
    // Persistent progress bar is initialized outside the route context.
  } catch (e) {
    console.warn("[scrollProgress]", e);
  }

  // New systems
  try {
    initWorkFilter();
  } catch (e) {
    console.warn("[workFilter]", e);
  }
  try {
    initGalleryDrag();
  } catch (e) {
    console.warn("[galleryDrag]", e);
  }
  try {
    initServiceRowAnimations();
  } catch (e) {
    console.warn("[serviceRowAnimations]", e);
  }
  try {
    initCounterAnimations();
  } catch (e) {
    console.warn("[counterAnimations]", e);
  }
  try {
    initSectionReveal();
  } catch (e) {
    console.warn("[sectionReveal]", e);
  }
  try {
    initProcessStepsAnimation();
  } catch (e) {
    console.warn("[processStepsAnimation]", e);
  }
  try {
    initCaseStudyAnimations();
  } catch (e) {
    console.warn("[caseStudyAnimations]", e);
  }
  try {
    initTestimonialAnimations();
  } catch (e) {
    console.warn("[testimonialAnimations]", e);
  }
  try {
    initStatCardAnimations();
  } catch (e) {
    console.warn("[statCardAnimations]", e);
  }
  try {
    initContactFormHandler();
  } catch (e) {
    console.warn("[contactFormHandler]", e);
  }

  try {
    initPageLoad({ sceneController });
  } catch (e) {
    console.warn("[pageLoad]", e);
  }
}

function bindSectionNavigation(transitionManager) {
  document.addEventListener("click", (e) => {
    const link = e.target.closest("[data-nav-target]");
    if (!link) return;
    e.preventDefault();
    transitionManager.goTo(link.dataset.navTarget);
  });
}

function initThreeLayer(sceneController) {
  const canvas = document.getElementById("three-canvas");
  if (!canvas) return null;

  let threeScene;
  try {
    threeScene = new ThreeScene(canvas, (sceneInstance) => {
      sceneController.attach(sceneInstance);
      sceneController.refresh();
    });
  } catch (error) {
    // Only renderer creation failures use the accessible content fallback.
    if (!/Error creating WebGL context/i.test(error.message)) throw error;
    console.warn("WebGL unavailable; displaying page content.", error.message);
    canvas.hidden = true;
    document.documentElement.classList.add("no-webgl");
    return null;
  }

  sceneController.attach(threeScene);
  return threeScene;
}

/**
 * Initialize the active navbar pill after DOM is ready.
 */
function initNavPill() {
  const pill = document.getElementById("navbar-active-pill");
  const activeLink = document.querySelector(".navbar__link.is-active");
  if (!pill || !activeLink) return;

  const navEl = activeLink.closest(".navbar__nav");
  if (!navEl) return;
  const navRect = navEl.getBoundingClientRect();
  const linkRect = activeLink.parentElement.getBoundingClientRect();

  // Position pill under the active link instantly on first render
  gsap.set(pill, {
    x: linkRect.left - navRect.left,
    width: linkRect.width,
    opacity: 1,
  });
}

function bootstrap() {
  const app = document.querySelector("#app");
  if (!app) return;

  app.innerHTML = `
    ${Navbar()}
    <main id="page-content"></main>
    <div id="three-canvas" aria-hidden="true"></div>
    ${Footer()}
    <div class="scroll-progress" aria-hidden="true"></div>
    <div class="page-transition" aria-hidden="true"></div>
  `;

  initMobileNavigation();
  initNavDropdowns();
  initMobileGroups();
  initNavbarStateManager();
  initCursorEffects();

  const lenis = initSmoothScroll();
  setOverlayScroller(lenis);
  const sceneController = new SceneController();
  const threeScene = initThreeLayer(sceneController);
  if (typeof window !== "undefined") {
    window.__THREE_SCENE__ = threeScene;
    window.__SCENE_CONTROLLER__ = sceneController;
  }
  new ThemeManager({ sceneController });
  const designManager = new DesignManager();
  designManager.attach({ threeScene, sceneController, lenis });
  new DesignSwitcher(designManager);
  const designReady = designManager.start();
  if (typeof window !== "undefined") window.__DESIGNS__ = designManager;

  const transitionManager = new TransitionManager({ lenis, sceneController });

  const router = new Router({
    rootElement: document.getElementById("page-content"),
    transitionManager,
    sceneController,
    lenis,
    onRouteChange: () => {
      // Capture route-owned decorative timelines as well as explicit triggers.
      initCursorEffects();
      initScrollProgress();
      const context = gsap.context(() =>
        initPageAnimations(sceneController, lenis),
      );
      trackDisposer(() => context.revert());
    },
  });
  if (typeof window !== "undefined") window.__ROUTER__ = router;

  bindSectionNavigation(transitionManager);
  window.addEventListener("openPage", (event) => router.navigateTo(event.detail.path));

  router.register(routes);

  threeScene?.worldScene?.setDestinationSelectHandler?.((nodeId) => {
    const route = navigationNodes[nodeId]?.route;
    if (route) router.navigateTo(route, true);
  });

  // Initial render (no character nav yet — intro hasn't fired)
  router.start();

  // Initialize Thunder Intro
  if (threeScene) {
    // The intro wears the saved design, so wait for it rather than flash blue.
    designReady.finally(
      () =>
        new ThunderIntro({
          threeScene,
          sceneController,
          lenis,
          palette: designManager.theme?.intro,
          designs: designManager,
        }),
    );

    // When intro completes: create CharacterNavigationManager and unlock navigation
    window.addEventListener(
      "introComplete",
      () => {
        // Create character navigation system
        const navManager = new CharacterNavigationManager(
          threeScene.scene,
          threeScene.camera,
          threeScene.worldScene,
        );

        // Link navManager into ThreeScene animate loop and theme system
        threeScene.navManager = navManager;

        // Link navManager into Router so clicks trigger character walking
        router.navManager = navManager;

        // The 3D map is ready but stays closed until the visitor opens it
        threeScene.worldScene?.activate?.();
        threeScene.container.style.pointerEvents = "auto";

        navManager.unlock();
        const characterNavigation = new CharacterNavigation(navManager, router);
        threeScene.characterNavigation = characterNavigation;
        threeScene.attachCharacterView(characterNavigation.viewport);
        characterNavigation.bindWorldCharacter(threeScene);
        // START opens the page straight away; nobody has to click the guide first.
        router.takeOff = (from) => designManager.takeOff(from);
        router.leaveIntro();
        router.navigateTo(window.location.pathname, true, { history: false });
        initNavPill();
        new PlayfulDelights({
          sceneController,
          characterNav: characterNavigation,
        });
      },
      { once: true },
    );
  } else {
    router.leaveIntro();
    router.navigateTo(window.location.pathname, false, { history: false });
  }
}

bootstrap();
