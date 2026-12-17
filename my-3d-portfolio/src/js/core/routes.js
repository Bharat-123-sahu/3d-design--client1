import { projects, services } from "../data/details.js";
import { findPage } from "../data/siteMap.js";
import { AboutPage } from "../pages/AboutPage.js";
import { CompanyPage } from "../pages/CompanyPage.js";
import { ContactPage } from "../pages/ContactPage.js";
import { ExperiencePage } from "../pages/ExperiencePage.js";
import { FeedbackPage } from "../pages/FeedbackPage.js";
import { HomePage } from "../pages/HomePage.js";
import { TeamPage } from "../pages/TeamPage.js";
import { ValuePage } from "../pages/ValuePage.js";
import { WorkPage } from "../pages/WorkPage.js";
import { BriefPage, DesignsPage, FilmPage, NextStepsPage, NumbersPage, PerfumePage, PoetryPage, QuestionsPage, SamplesPage, StudiesPage } from "../pages/sub/MorePages.js";
import { projectPage } from "../pages/sub/ProjectPage.js";
import { servicePage } from "../pages/sub/ServicePage.js";

/** Every address on the site. `scene` is the stop on the 3D map it belongs to. */
export const routes = [
  { path: "/", page: HomePage, scene: "home" },
  { path: "/designs", page: DesignsPage, scene: "home" },
  { path: "/film", page: FilmPage, scene: "home" },
  { path: "/numbers", page: NumbersPage, scene: "home" },

  { path: "/work", page: WorkPage, scene: "work", title: "Work" },
  ...projects.map((project) => ({ path: project.href, page: projectPage(project), scene: "work", title: `${project.title} · Work` })),
  { path: "/work/perfume-story", page: PerfumePage, scene: "work" },
  { path: "/work/design-samples", page: SamplesPage, scene: "work" },

  { path: "/services", page: ValuePage, scene: "value", title: "Services" },
  ...services.map((service) => ({ path: service.href, page: servicePage(service), scene: "value" })),

  { path: "/about", page: AboutPage, scene: "about", title: "About" },
  { path: "/experience", page: ExperiencePage, scene: "experience" },
  { path: "/team", page: TeamPage, scene: "team" },
  { path: "/company", page: CompanyPage, scene: "company" },
  { path: "/about/studies", page: StudiesPage, scene: "about" },
  { path: "/about/poetry", page: PoetryPage, scene: "about" },

  { path: "/contact", page: ContactPage, scene: "contact", title: "Contact" },
  { path: "/contact/brief", page: BriefPage, scene: "contact" },
  { path: "/contact/next-steps", page: NextStepsPage, scene: "contact" },
  { path: "/contact/questions", page: QuestionsPage, scene: "contact" },
  { path: "/feedback", page: FeedbackPage, scene: "feedback" },
].map((route) => ({ ...route, title: route.title ?? findPage(route.path)?.label }));
