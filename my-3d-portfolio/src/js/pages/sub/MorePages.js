import { doors, pointCards, stepList, subHero, talk } from "../../components/subSections.js";
import { button, caseStudies, closing, credentials, header, stats } from "../../components/sections.js";
import { scrollFilm } from "../../components/ScrollFilm.js";
import { siteContent as c } from "../../data/siteContent.js";
import { findPage } from "../../data/siteMap.js";
import { designs } from "../../designs/registry.js";
import { sampleCard } from "../HomePage.js";

const opening = (path, parent, words) => subHero({ ...findPage(path), name: findPage(path).label, parent, ...words });
const section = (inside, split = false) => `<section class="sub-section"><div class="container${split ? " split" : ""}">${inside}</div></section>`;

/* ── Home ──────────────────────────────────────────────────── */
export const DesignsPage = () => `
  <div class="page page--designs page--sub">
    ${opening("/designs", ["Home", "/"], {
      title: ["ONE SITE,", `${designs.length} COSTUMES`],
      lead: "Same words, same work, a different world each time. Pick one and the whole site changes around you, with its own type, cards, colours and entrance.",
      actions: '<button class="btn btn--primary magnetic" type="button" data-design-random>Surprise me</button>',
    })}
    ${section(`
      <div class="look-grid" role="group" aria-label="Designs">
        ${designs
          .map(
            ({ id, name, note, swatches }, i) => `
        <button class="look-card" type="button" data-design-pick="${id}" aria-pressed="false" style="--a:${swatches[0]};--b:${swatches[1]};--c:${swatches[2]}" data-animate="fade-up">
          <span class="look-card__shot"><img src="/assets/designs/${id}.webp" alt="" width="640" height="400" loading="lazy" decoding="async"></span>
          <span class="look-card__body"><b>${name}</b><span>${note}</span></span>
          <span class="look-card__swatches" aria-hidden="true"><i></i><i></i><i></i></span>
          <span class="look-card__no" aria-hidden="true">${String(i + 1).padStart(2, "0")}</span>
        </button>`,
          )
          .join("")}
      </div>`)}
    ${closing(["SEEN ENOUGH", "OUTFITS?"], "Your brand deserves this much thought too.", talk)}
  </div>`;

export const FilmPage = () => `
  <div class="page page--film page--sub">
    ${opening("/film", ["Home", "/"], {
      title: ["FROM SCROLL", "TO SALE"],
      lead: "Four small moments sit between a stranger and an order. Scroll, and watch them happen.",
    })}
    ${scrollFilm()}
    ${section(`${header("The same four, slowly", "WHERE I COME<br>INTO IT")}${pointCards([
      ["They scroll", "You cannot stop everyone. We decide who is worth stopping, and where they spend their evening."],
      ["They stop", "A first line and a picture with one clear idea. This is most of the work."],
      ["They return", "Ads that remember them: a different message for someone who has already looked."],
      ["They buy", "A page that answers the last question, and a button that says what happens next."],
    ])}`)}
    ${section(`${header("Services behind it", "WHO DOES<br>WHICH PART")}${doors(["/services/content-strategy", "/services/meta-ads", "/services/conversion-optimization"], ["The stop", "The return", "The sale"])}`)}
    ${closing(c.finalCta.headline, c.finalCta.sub, talk)}
  </div>`;

const numberNotes = [
  ["12+ brand accounts", "Pages I look after at the moment, in different trades and different tones of voice."],
  ["8 people", "Designers, editors and marketers I coordinate every day, so your work does not depend on one pair of hands."],
  ["250+ orders a month", "One perfume brand, with a budget of INR 70,000+ a month."],
  ["97K+ followers", "The largest single account I have managed."],
  ["7+ websites", "Business sites and landing pages I have looked after, including their search."],
];
export const NumbersPage = () => `
  <div class="page page--numbers page--sub">
    ${opening("/numbers", ["Home", "/"], {
      title: ["SMALL LIST,", "REAL NUMBERS"],
      lead: "Only things I have handled myself. No averages, no industry benchmarks, no borrowed logos.",
      actions: button("/work/perfume-story", "See one in detail") + button("/experience", "Where I worked", "ghost"),
    })}
    ${section(stats())}
    ${section(`${header("Read them properly", "WHAT EACH<br>ONE MEANS")}<dl class="watch-list">${numberNotes.map(([term, text]) => `<div class="watch-list__row" data-animate="fade-up"><dt>${term}</dt><dd>${text}</dd></div>`).join("")}</dl>`)}
    ${closing(["YOUR NUMBER", "GOES HERE"], "Tell me which one you want to move.", talk)}
  </div>`;

/* ── Work ──────────────────────────────────────────────────── */
export const PerfumePage = () => `
  <div class="page page--perfume page--sub">
    ${opening("/work/perfume-story", ["Work", "/work"], {
      title: ["SELLING A SMELL", "THROUGH A SCREEN"],
      lead: "You cannot smell a video. That was the whole problem, and the whole fun of it.",
      actions: button("/work/ecommerce-campaign", "More on ecommerce work"),
    })}
    ${section(caseStudies())}
    ${section(`${header("Worth keeping", "THREE THINGS<br>IT TAUGHT ME")}${pointCards([
      ["Sell when, not what", "People did not need the notes of the perfume. They needed the evening they would wear it."],
      ["Change the picture before it dies", "A good ad gets tired. New videos have to be ready before the old one stops working."],
      ["Steady beats lucky", "One big week feels good. Orders every month keep a business open."],
    ])}`)}
    ${section(`${header("Keep looking", "IF YOU RUN<br>A STORE")}${doors(["/services/ecommerce-advertising", "/services/conversion-optimization", "/services/meta-ads"])}`)}
    ${closing(["HARD TO", "SELL ONLINE?"], "Those are my favourite ones.", talk)}
  </div>`;

export const SamplesPage = () => `
  <div class="page page--samples page--sub">
    ${opening("/work/design-samples", ["Work", "/work"], {
      title: ["MADE TO", "STOP A THUMB"],
      lead: "Sample layouts for posts, ads, banners and covers. Tap one to see it larger.",
      actions: button("/services/creative-direction", "How I direct the look"),
    })}
    ${section(`<div class="sample-wall">${c.canvaGallery.items.map((item) => `<figure class="sample-wall__item" data-animate="fade-up">${sampleCard(item)}<figcaption>${item.description}</figcaption></figure>`).join("")}</div>`)}
    ${section(`${header("My checklist", "BEFORE IT<br>GOES OUT")}${pointCards([
      ["One idea", "If it needs two sentences to explain, it is two posts."],
      ["Readable in a second", "Big words, strong contrast, nothing important near the edge."],
      ["Yours without the logo", "Cover the name. You should still know who made it."],
      ["A next step", "Save, send, ask or buy. One of them, never all four."],
    ])}`)}
    ${closing(["NEED A SET", "LIKE THIS?"], "Tell me the occasion and the size.", talk)}
  </div>`;

/* ── About ─────────────────────────────────────────────────── */
export const StudiesPage = () => `
  <div class="page page--studies page--sub">
    ${opening("/about/studies", ["About", "/about"], {
      title: ["STILL", "A STUDENT"],
      lead: "An MBA and a BBA for the business side, courses for the marketing side, and two awards: one for work, one for writing.",
      actions: button("/experience", "Where I used it"),
    })}
    ${section(credentials())}
    ${section(`${header("Keep reading", "THE REST<br>OF THE STORY")}${doors(["/experience", "/about/poetry", "/team"])}`)}
    ${closing(["SHALL WE", "TALK?"], "Tell me about your brand. I am a good listener.", talk)}
  </div>`;

export const PoetryPage = () => `
  <div class="page page--poetry page--sub">
    ${opening("/about/poetry", ["About", "/about"], {
      title: ["THE OTHER", "NOTEBOOK"],
      lead: "When the dashboards are closed I write poems. They became a book, Fragrance of the Soul: Verses of Life's Kaleidoscope, and the writing once won me the Best Writer Award at Teerthanker Mahaveer University.",
      actions: button("/services/content-strategy", "How I write for brands"),
    })}
    ${section(`${header("Useful at work too", "WHAT POEMS<br>TAUGHT MY ADS")}${pointCards([
      ["Cut until it hurts", "A poem has no room for a spare word. Neither does a headline."],
      ["Show one thing", "One wet umbrella says more than the word monsoon. One product in use says more than a feature list."],
      ["Read it aloud", "If I stumble while speaking it, people will stumble while reading it."],
      ["End on the right word", "The last line is the one they carry away. In an ad, that line is the button."],
    ])}`)}
    ${section(`${header("Keep reading", "FROM VERSE<br>TO VOICE")}${doors(["/work/brand-content", "/services/content-strategy", "/about/studies"])}`)}
    ${closing(["GIVE ME", "YOUR FIRST LINE"], "Tell me what you sell. I will try to say it in fewer words.", talk)}
  </div>`;

/* ── Contact ───────────────────────────────────────────────── */
export const briefChoices = {
  goal: {
    ask: "What do you want more of?",
    options: [
      ["Orders", "We want more orders from our online store.", "ecommerce"],
      ["Enquiries", "We want more people to contact us.", "meta-ads"],
      ["Attention", "We want more of the right people to notice us.", "social-media"],
      ["Free evenings", "We want someone to run our pages for us.", "social-media"],
    ],
  },
  now: {
    ask: "What is running today?",
    options: [
      ["Nothing yet", "Nothing is running yet."],
      ["Posts only", "We post, but we do not run ads."],
      ["Ads, not going well", "Our ads are running, but the results are weak."],
      ["Both, but messy", "We post and run ads, without one plan behind them."],
    ],
  },
  when: {
    ask: "When should it begin?",
    options: [
      ["As soon as possible", "We would like to begin as soon as possible."],
      ["This month", "We would like to begin this month."],
      ["Just looking", "We are only looking for now, and would like your opinion."],
    ],
  },
};
export const BriefPage = () => `
  <div class="page page--brief page--sub">
    ${opening("/contact/brief", ["Contact", "/contact"], {
      title: ["THREE TAPS,", "ONE BRIEF"],
      lead: "Not sure how to begin? Tap your answers. The letter writes itself, and you can change every word before sending.",
      actions: button("#brief", "Begin", "primary", false),
    })}
    <section class="sub-section" id="brief"><div class="container brief js-brief">
      <div class="brief__asks">
        ${Object.entries(briefChoices)
          .map(
            ([key, { ask, options }], i) => `
        <fieldset class="brief__ask"><legend><b>${i + 1}</b>${ask}</legend><div class="brief__options">
          ${options.map(([label], k) => `<label class="brief__chip"><input type="radio" name="brief-${key}" value="${k}"><span>${label}</span></label>`).join("")}
        </div></fieldset>`,
          )
          .join("")}
        <label class="brief__sell" for="brief-sell"><span>And what do you sell?</span><input id="brief-sell" class="form-control" type="text" maxlength="120" placeholder="Handmade candles, from Jaipur" autocomplete="off"></label>
      </div>
      <div class="brief__letter" aria-live="polite">
        <p class="brief__hello">Hello Ankit,</p>
        <p class="brief__text" data-brief-text>Tap an answer and your letter starts here.</p>
        <button type="button" class="btn btn--primary magnetic" data-brief-send disabled>Put this in the form</button>
      </div>
    </div></section>
    ${section(`${header("Still thinking?", "READ THESE<br>FIRST")}${doors(["/contact/questions", "/contact/next-steps", "/services/meta-ads"])}`)}
  </div>`;

export const NextStepsPage = () => `
  <div class="page page--next page--sub">
    ${opening("/contact/next-steps", ["Contact", "/contact"], {
      title: ["YOU PRESS SEND.", "THEN WHAT?"],
      lead: "No ticket number and no sales desk. Here is what happens to your message.",
      actions: button("/contact", "Write it now") + button("/contact/brief", "Help me write it", "ghost"),
    })}
    ${section(stepList([
      ...c.contactGuide.steps.map((step) => [step.title, step.desc]),
      ["You decide", "If the plan makes sense, we begin. If it does not, keep it. It is yours."],
    ]))}
    ${section(`${header("Make it quicker", "WORTH<br>SENDING ALONG")}${pointCards([
      ["Your links", "Website, pages and store. I will look before we talk."],
      ["A rough budget", "A range is fine. It decides what we can try first."],
      ["What you tried", "Especially what failed. It saves us from repeating it."],
    ])}`)}
    ${closing(["READY", "WHEN YOU ARE"], "Two or three lines are enough to begin.", button("/contact", "Write to me"))}
  </div>`;

export const QuestionsPage = () => `
  <div class="page page--questions page--sub">
    ${opening("/contact/questions", ["Contact", "/contact"], {
      title: ["ASKED", "ALMOST DAILY"],
      lead: "Short answers to what people usually want to know before they write.",
      actions: button("/contact", "Ask your own"),
    })}
    ${section(`<div class="faq">${c.contactGuide.faq.map(({ q, a }, i) => `<details class="faq__item" data-animate="fade-up"${i ? "" : " open"}><summary>${q}</summary><p>${a}</p></details>`).join("")}</div>`)}
    ${section(`${header("Longer answers", "THESE PAGES<br>EXPLAIN MORE")}${doors(["/team", "/contact/next-steps", "/numbers"])}`)}
    ${closing(["NOT ON", "THE LIST?"], "Then it is probably a good question.", button("/contact", "Ask it"))}
  </div>`;
