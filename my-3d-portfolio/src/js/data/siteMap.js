import { projects, services } from "./details.js";

const page = (name) => `/assets/pages/${name}.webp`;

/**
 * Every page on the site, once. The navbar dropdowns, the phone menu and the
 * footer are all drawn from this list, so a page added here appears in all three.
 * Its route is registered in routes.js.
 */
export const siteMap = [
  {
    label: "HOME",
    name: "Home",
    href: "/",
    scene: "home",
    line: "Start here, or change how the whole site looks.",
    children: [
      { label: "Choose a look", href: "/designs", note: "Every design of this site, side by side", art: page("designs"), color: "#ff5f8a" },
      { label: "From scroll to sale", href: "/film", note: "How a passing thumb becomes an order", art: page("film"), color: "#7a5cff" },
      { label: "The numbers", href: "/numbers", note: "What I have handled so far", art: page("numbers"), color: "#ffb52e" },
    ],
  },
  {
    label: "WORK",
    name: "Work",
    href: "/work",
    scene: "work",
    line: "Six kinds of work, one story told in full, and design samples.",
    children: [
      ...projects.map((p) => ({ label: p.title, href: p.href, note: p.categoryLabel, art: p.art, color: p.color })),
      { label: "The perfume story", href: "/work/perfume-story", note: "Selling a smell through a screen", art: page("perfume"), color: "#f0708c" },
      { label: "Design samples", href: "/work/design-samples", note: "Posts, ads, banners and covers", art: page("samples"), color: "#22b8a6" },
    ],
  },
  {
    label: "SERVICES",
    name: "Services",
    href: "/services",
    scene: "value",
    line: "Take one or combine a few. Each has its own page.",
    children: services.map((s) => ({ label: s.title, href: s.href, note: s.goodFor, art: s.art, color: s.color })),
  },
  {
    label: "ABOUT",
    name: "About",
    href: "/about",
    scene: "about",
    line: "The person who will answer your message.",
    children: [
      { label: "Experience", href: "/experience", note: "Three companies since 2022", art: page("experience"), color: "#2a8cff" },
      { label: "How I work", href: "/team", note: "Six steps, no surprises", art: page("playbook"), color: "#1fb57a" },
      { label: "The practice", href: "/company", note: "Where, what and why", art: page("practice"), color: "#ff8a1f" },
      { label: "Studies and awards", href: "/about/studies", note: "MBA, courses and two awards", art: page("studies"), color: "#e0a32e" },
      { label: "The poetry side", href: "/about/poetry", note: "Fragrance of the Soul", art: page("poetry"), color: "#c25ad8" },
    ],
  },
  {
    label: "CONTACT",
    name: "Contact",
    href: "/contact",
    scene: "contact",
    line: "Two or three lines are enough to begin.",
    children: [
      { label: "Build your brief", href: "/contact/brief", note: "Three taps, and your message is written", art: page("brief"), color: "#ff5c4d" },
      { label: "What happens next", href: "/contact/next-steps", note: "After you press send", art: page("next"), color: "#29b6f0" },
      { label: "Quick answers", href: "/contact/questions", note: "Budget, teams and what to prepare", art: page("questions"), color: "#8fc93a" },
      { label: "Leave feedback", href: "/feedback", note: "Tell me how this site felt", art: page("feedback"), color: "#ff7fb0" },
    ],
  },
];

export const normalize = (href) => (href === "/value" ? "/services" : href);

/** The menu entry a path belongs to: its own, or its parent's. */
export const sectionOf = (path) =>
  siteMap.find((item) => normalize(item.href) === path || item.children.some((child) => child.href === path));

export const findPage = (path) => siteMap.flatMap((item) => item.children).find((child) => child.href === path);
