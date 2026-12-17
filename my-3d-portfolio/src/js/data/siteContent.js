export const siteContent = {
  brand: {
    name: "Ankit Jain",
    tagline: "Digital Marketer",
    positioning: "Social Media Manager + Meta Ads Specialist",
    location: "India",
    availableFor:
      "Available for digital marketing, social media and performance campaigns",
    images: {
      location: "/assets/images/about/india-location.jpg",
      marketing: "/assets/images/about/about-marketing.jpg",
      team: "/assets/images/about/team-work.jpg",
      hero: "/assets/images/hero/hero-banner.jpg",
    },
  },

  navigation: [
    { label: "HOME", href: "/" },
    { label: "WORK", href: "/work" },
    { label: "SERVICES", href: "/value" },
    { label: "ABOUT", href: "/about" },
    { label: "CONTACT", href: "/contact" },
  ],

  contact: {
    email: "hello@ankitjain.digital",
    whatsapp: "+91 00000 00000",
    phone: "+91 00000 00000",
    instagram: "https://instagram.com/",
    linkedin: "https://linkedin.com/in/",
    twitter: "https://twitter.com/",
    youtube: "https://youtube.com/",
  },

  hero: {
    // The headline and intro text live in pageCopy.js, with one version per design.
    cta1Label: "See the work",
    cta1Href: "/work",
    cta2Label: "Let's talk",
    cta2Href: "/contact",
    orbitCards: ["IDEAS", "STRATEGY", "CONTENT", "GROWTH"],
    metrics: [
      { value: "12+", label: "Brand accounts I look after" },
      { value: "8", label: "People on the creative team" },
      { value: "250+", label: "Orders a month for one perfume brand" },
    ],
  },

  intro: {
    lines: ["PEOPLE FIRST.", "PLATFORMS", "SECOND."],
    paragraph:
      "Algorithms change every month. People do not. So I start with who you want to reach and what they care about, then choose the platform, the post and the ad that fit. Today that means 12+ brand accounts, an eight-person team, and campaigns across social, ecommerce and search.",
    beyond:
      "Away from work Ankit writes poetry. His book is called Fragrance of the Soul: Verses of Life's Kaleidoscope.",
    image: `/assets/images/marketing/digital-marketing-strategy.png`,
  },

  services: [
    {
      index: "01",
      title: "Social Media Marketing",
      description:
        "Your pages planned, posted and answered, week after week.",
      goodFor: "Pages that go quiet whenever you get busy",
      tags: ["Strategy", "Growth", "Engagement", "Management"],
      featured: true,
      image: "/assets/images/services/social-media.jpg",
    },
    {
      index: "02",
      title: "Meta Ads",
      description:
        "Facebook and Instagram ads set up, tested and kept in check, so money goes to the ones that work.",
      goodFor: "Reaching new buyers quickly",
      tags: ["Campaigns", "Audience", "Creative", "Reporting"],
      featured: true,
      image: "/assets/images/services/meta-ads.jpg",
    },
    {
      index: "03",
      title: "Ecommerce Advertising",
      description:
        "Ads that send shoppers to your store, with the budget watched against orders rather than likes.",
      goodFor: "Online stores that want steady orders",
      tags: ["Ecommerce", "Budgets", "Orders", "Optimization"],
      featured: true,
      image: "/assets/images/services/ecommerce.jpg",
    },
    {
      index: "04",
      title: "SEO",
      description:
        "Pages cleaned up and written so people find you when they search for what you sell.",
      goodFor: "Getting found without paying per click",
      tags: ["SEO", "Monitoring", "Websites", "Landing Pages"],
      featured: true,
      image: "/assets/images/services/seo.jpg",
    },
    {
      index: "05",
      title: "Content Strategy",
      description:
        "A calendar, the hooks and the captions, so you always know what goes out next and why.",
      goodFor: "Teams who keep asking what to post today",
      tags: ["Copywriting", "Calendars", "Hooks", "Messaging"],
      featured: true,
      image: "/assets/images/services/content-strategy.jpg",
    },
    {
      index: "06",
      title: "Creative Direction",
      description:
        "One clear look for posts, ads and reels, with the designers and editors briefed properly.",
      goodFor: "Brands that look different on every platform",
      tags: ["Creative", "Coordination", "Design", "Execution"],
      featured: true,
      image: "/assets/images/services/creative-direction.jpg",
    },
    {
      index: "07",
      title: "Influencer Marketing",
      description:
        "Finding creators who suit your brand, briefing them and following up until it is live.",
      goodFor: "Launches and products people need to see in use",
      tags: ["Influencers", "Reach", "Collaboration", "Campaigns"],
      featured: false,
      image: "/assets/images/services/influencer-marketing.jpg",
    },
    {
      index: "08",
      title: "Brand Strategy",
      description:
        "What you stand for, who it is for and how to say it, written down in plain words.",
      goodFor: "New brands, and old ones that lost the thread",
      tags: ["Positioning", "Messaging", "Identity", "Channels"],
      featured: false,
      image: "/assets/images/services/brand-strategy.jpg",
    },
    {
      index: "09",
      title: "Conversion Optimization",
      description:
        "Finding the step where visitors leave your page or form, then fixing that step first.",
      goodFor: "Plenty of visitors but few enquiries",
      tags: ["Funnels", "Landing Pages", "Testing", "Response"],
      featured: false,
      image: "/assets/images/services/conversion-optimization.jpg",
    },
    {
      index: "10",
      title: "Marketplace Management",
      description:
        "Listings, stock and everyday account work on the marketplaces you sell on.",
      goodFor: "Sellers with more orders than hours",
      tags: ["Marketplace", "Accounts", "Operations", "Commerce"],
      featured: false,
      image: "/assets/images/services/marketplace-management.jpg",
    },
  ],

  projects: [
    {
      id: "social-growth",
      title: "Social Media Growth",
      category: "social",
      categoryLabel: "Social Media",
      year: "2026",
      description:
        "Running brand pages end to end: a monthly plan, daily posts, and replies to the people who comment.",
      services: ["Social Strategy", "Account Management", "Engagement"],
      image: "/assets/images/projects/social-growth.jpg",
      art: "/assets/projects/social-growth.webp",
      color: "#29d9ff",
    },
    {
      id: "meta-ads",
      title: "Meta Ads Campaign",
      category: "ads",
      categoryLabel: "Meta Ads",
      year: "2026",
      description:
        "Facebook and Instagram campaigns with several versions of each ad, so the budget follows the one people respond to.",
      services: ["Meta Ads", "Audience", "Creative Testing"],
      image: "/assets/images/projects/meta-ads.jpg",
      art: "/assets/projects/meta-ads.webp",
      color: "#8855ff",
    },
    {
      id: "ecommerce-campaign",
      title: "Ecommerce Campaign",
      category: "ecommerce",
      categoryLabel: "Ecommerce",
      year: "2025",
      description:
        "Ads for a perfume brand with INR 70,000+ a month to spend. They brought in 250+ orders every month.",
      services: ["Ecommerce Ads", "Meta Ads", "Performance Monitoring"],
      image: "/assets/images/projects/ecommerce-campaign.jpg",
      art: "/assets/projects/ecommerce-campaign.webp",
      color: "#f84f8f",
    },
    {
      id: "brand-content",
      title: "Brand Content",
      category: "content",
      categoryLabel: "Content",
      year: "2025",
      description:
        "Hooks, captions and layouts that sound like the same brand on every post, reel and banner.",
      services: ["Content Strategy", "Copywriting", "Creative Direction"],
      image: "/assets/images/projects/brand-content.jpg",
      art: "/assets/projects/brand-content.webp",
      color: "#bbff5c",
    },
    {
      id: "seo-growth",
      title: "SEO Growth",
      category: "seo",
      categoryLabel: "SEO",
      year: "2025",
      description:
        "Search work for business websites and landing pages: what people type, and which page should answer it.",
      services: ["SEO", "Performance Monitoring", "Landing Pages"],
      image: "/assets/images/projects/seo-growth.jpg",
      art: "/assets/projects/seo-growth.webp",
      color: "#ffd166",
    },
    {
      id: "marketplace-management",
      title: "Marketplace Management",
      category: "branding",
      categoryLabel: "Marketplace",
      year: "2024",
      description:
        "Keeping seller accounts healthy: listings, stock, client updates and the small jobs that pile up.",
      services: ["Marketplace", "Client Communication", "Operations"],
      image: "/assets/images/projects/marketplace-management.jpg",
      art: "/assets/projects/marketplace-management.webp",
      color: "#29d9ff",
    },
  ],

  canvaGallery: {
    heading: ["MADE TO", "STOP A THUMB"],
    subheading: "Sample layouts for posts, ads, banners and covers. Tap one to see it larger.",
    items: [
      {
        id: "c1",
        type: "Instagram Post",
        title: "New Arrival Post",
        description: "One product, one line, one button. Nothing for the eye to trip over.",
        image: "/assets/canva/instagram-post.webp",
        color: "#1a1a2e",
      },
      {
        id: "c2",
        type: "Carousel Creative",
        title: "Tips Carousel",
        description: "Useful on every slide, so people swipe to the end and save it.",
        image: "/assets/canva/carousel.webp",
        color: "#16213e",
      },
      {
        id: "c3",
        type: "Ad Creative",
        title: "Sale Ad",
        description: "The offer is readable before the thumb has moved on.",
        image: "/assets/canva/ad-creative.webp",
        color: "#0f3460",
      },
      {
        id: "c4",
        type: "Banner",
        title: "Website Banner",
        description: "A promise and a button, sized for the top of a page.",
        image: "/assets/canva/banner.webp",
        color: "#1a1a2e",
      },
      {
        id: "c5",
        type: "Poster",
        title: "Offer Poster",
        description: "Festive and loud, with the discount where you look first.",
        image: "/assets/canva/promo-poster.webp",
        color: "#16213e",
      },
      {
        id: "c6",
        type: "Reel Cover",
        title: "Reel Cover",
        description: "A cover that still makes sense as a tiny square on your grid.",
        image: "/assets/canva/reel-cover.webp",
        color: "#0f3460",
      },
    ],
  },

  caseStudies: [
    {
      id: "perfume-ecommerce",
      client: "Perfume Ecommerce Campaign",
      industry: "Ecommerce",
      challenge: "A perfume is hard to sell on a screen, because nobody can smell it. The store needed orders every month, not one lucky week.",
      strategy: "Sell the moment, not the bottle. Meta Ads were split by audience, and each group saw the reason that suited it.",
      creative: "Short product videos and clean stills, swapped out as soon as people stopped responding.",
      campaign: "INR 70,000+ a month in ad budget, checked often and moved towards the ads that sold.",
      result: "250+ orders a month.",
      metrics: [
        { label: "Monthly ad budget", value: "INR 70,000+" },
        { label: "Monthly orders", value: "250+" },
      ],
    },
  ],

  process: [
    {
      step: "01",
      title: "Listen",
      description: "You tell me what you sell, who buys it and what you have tried. I ask a lot of questions here.",
    },
    {
      step: "02",
      title: "Plan",
      description: "We choose the few channels that suit your buyers and leave the rest alone.",
    },
    {
      step: "03",
      title: "Make",
      description: "Hooks, captions, designs and reels get made in batches, so nothing is rushed on the day.",
    },
    {
      step: "04",
      title: "Launch",
      description: "Posts go live and ads start small, with several versions running side by side.",
    },
    {
      step: "05",
      title: "Watch",
      description: "I check what people click, ask and buy, and share it with you in plain words.",
    },
    {
      step: "06",
      title: "Grow",
      description: "More budget for what works. What does not work gets replaced.",
    },
  ],

  results: {
    heading: "THE NUMBERS SO FAR",
    subheading: "Results",
    disclaimer: "All of these come from Ankit's own accounts, clients and teams.",
    stats: [
      { label: "Brand accounts managed", value: "12+" },
      { label: "People on the team", value: "8" },
      { label: "Orders a month for a perfume brand", value: "250+" },
      { label: "Followers on one account I managed", value: "97K+" },
      { label: "Websites and landing pages looked after", value: "7+" },
    ],
  },

  experience: [
    {
      year: "2026",
      company: "Agile Tech Solutions Pvt. Ltd.",
      role: "Social Media Manager",
      period: "May 2026 - Present",
      highlights: [
        "Looks after 12+ client accounts across social media.",
        "Coordinates an eight-person creative and marketing team.",
        "Plans the content and keeps clients in the loop.",
      ],
    },
    {
      year: "2025",
      company: "Recreators Design & Media Pvt. Ltd.",
      role: "Social Media Manager & Meta Ads Executive",
      period: "Sep 2025 - Apr 2026",
      highlights: [
        "Ran social pages and Meta Ads side by side.",
        "Worked on ads for online stores and improved the creatives.",
        "Tracked results and reported them to clients.",
      ],
    },
    {
      year: "2022",
      company: "Mendica Infotech Pvt. Ltd.",
      role: "Project Manager / Digital Marketing Executive",
      period: "May 2022 - Aug 2025",
      highlights: [
        "Managed marketing projects from brief to delivery.",
        "Looked after business websites and landing pages.",
        "Helped with marketplace accounts and SEO checks.",
      ],
    },
  ],

  education: [
    { title: "MBA", year: "2023" },
    { title: "BBA", year: "2020" },
  ],

  certifications: [
    "Digital Marketing - Digiperform",
    "Leadership & Human Resource Management - TMU",
    "Computer Applications - Mahaveer Computers",
    "Social Media Marketing - Coursera",
  ],

  awards: [
    { title: "Best Employee of the Year", issuer: "Mendica Infotech" },
    { title: "Best Writer Award", issuer: "Teerthanker Mahaveer University" },
  ],

  testimonials: [],

  finalCta: {
    headline: ["YOUR BRAND", "IS NEXT"],
    ctaLabel: "Start a conversation",
    ctaHref: "/contact",
    sub: "Tell me what you sell. I will tell you where I would begin.",
  },

  // Home, the picture that grows to fill the screen as you scroll. Put a video
  // path in `src` (for example "/assets/showreel.mp4") to play that instead.
  film: {
    src: "",
    poster: "",
    title: ["FROM SCROLL", "TO SALE"],
    hint: "Keep scrolling",
    scenes: [
      { art: "/assets/projects/social-growth.webp", color: "#29b6f0", word: "SCROLL", line: "Someone is scrolling.", note: "Half awake, thumb moving, not looking for anything." },
      { art: "/assets/projects/brand-content.webp", color: "#8fcf3a", word: "STOP", line: "Your post makes them stop.", note: "A good first line buys you three more seconds." },
      { art: "/assets/projects/meta-ads.webp", color: "#8855ff", word: "RETURN", line: "Your ad brings them back.", note: "They meet you again tomorrow, with a reason to tap." },
      { art: "/assets/projects/ecommerce-campaign.webp", color: "#f0508c", word: "SOLD", line: "And they buy.", note: "One perfume brand did this 250+ times a month." },
    ],
  },

  about: {
    beliefs: [
      { title: "Plan before posting", desc: "I want to know who buys from you and why before anything goes live." },
      { title: "Try many, keep few", desc: "More hooks and more angles, so we learn quickly which one people like." },
      { title: "Talk in plain words", desc: "You will always know where the money went and what it did." },
      { title: "Follow it to the sale", desc: "A like is nice. I care about what happens after it: the visit, the question, the order." },
    ],
  },

  contactGuide: {
    // Tapping one fills in the form; `type` matches a Project type option.
    starters: [
      { label: "I get views but no enquiries", type: "social-media", text: "People see our posts, but very few contact us. We sell " },
      { label: "I want to start Meta Ads", type: "meta-ads", text: "We have not run proper ads yet and want to start. We sell " },
      { label: "My ads cost too much", type: "meta-ads", text: "Our ads are running, but each order costs too much. We sell " },
      { label: "I need someone to run our pages", type: "social-media", text: "We need someone to plan, post and reply on our pages. We sell " },
    ],
    steps: [
      { title: "I read it myself", desc: "Your message comes straight to me, not to a sales desk." },
      { title: "We talk it through", desc: "Your goal, your budget and what you have already tried." },
      { title: "You get a first plan", desc: "Where to begin, what to leave out, and what I would do first." },
    ],
    faq: [
      { q: "Do I need a big budget?", a: "Not to talk. Tell me the amount you have in mind and I will tell you honestly what it can and cannot do." },
      { q: "What kind of brands do you work with?", a: "Mostly online stores and service businesses that want social media and ads looked after together. If I am not the right person, I will say so." },
      { q: "Can you work with my own team?", a: "Yes. I coordinate an eight-person creative team today, so working alongside designers, editors and founders is normal for me." },
      { q: "What should I keep ready?", a: "Links to your pages and website, a rough monthly budget, and anything you have tried before, even if it failed." },
    ],
    closing: ["Good campaigns start", "with one honest message."],
  },
};
