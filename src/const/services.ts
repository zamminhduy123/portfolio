export type LandingPageService = {
  id: string;
  title: string;
  category: string;
  summary: string;
  details: string;
  outcomes: string[];
  features: string[];
  image: string;
  fullImage?: string;
  alt: string;
  link?: string;
};

export const LANDING_PAGE_SERVICES: LandingPageService[] = [
  {
    id: "topokkey",
    title: "Topokkey",
    category: "iPhone app",
    summary:
      "A landing page for a Korean study keyboard, with a working keyboard you can type on before you download the app.",
    details:
      "Built for Topokkey, an iPhone keyboard that checks your Korean and explains each mistake before you press Send. The page lets the product explain itself: a live Hangul keyboard in the first screen, a globe showing which languages come next, and a phone that plays each feature as you scroll. Privacy, pricing, and an FAQ answer what people ask before they install a keyboard. Made with dmlx, the AI studio I run with another AI engineer.",
    outcomes: [
      "Visitors try the keyboard before they download anything",
      "Each feature is shown on the phone while you read about it",
      "Privacy and pricing questions are answered on the page",
    ],
    features: [
      "Working keyboard demo",
      "Scroll-driven feature tour",
      "Interactive globe",
      "English and Vietnamese",
    ],
    image: "/services/topokkey.webp",
    fullImage: "/services/full-topokkey.webp",
    alt: "Topokkey landing page with a working Korean keyboard on a phone",
    link: "https://topokkey.dmlx.app/",
  },
  {
    id: "phaya-thai-spa",
    title: "Phaya Thai Spa",
    category: "Wellness service",
    summary:
      "A Vietnamese landing page for a Thai spa brand, designed around service discovery, branch selection, and fast booking.",
    details:
      "Built to present Phaya's Thai-inspired wellness experience clearly: hero positioning, service menus, recommended treatments, branch discovery, booking flow, promotion space, and app download prompts. The page helps customers understand the brand atmosphere before choosing a service or location.",
    outcomes: [
      "Turns a large spa menu into a guided browsing experience",
      "Makes branch and booking actions easy to find",
      "Uses visuals and service sections to communicate trust",
    ],
    features: [
      "Service menu",
      "Branch finder",
      "Booking flow",
      "Promotion sections",
    ],
    image:
      "./services/phaya.webp",
    fullImage: "./services/full-phaya.webp",
    alt: "Phaya Thai Spa landing page",
    link: "https://phaya-bliss-flow.vercel.app/",
  },
  {
    id: "dich-pdf",
    title: "DichPDF",
    category: "Document translation",
    summary:
      "A web tool that translates PDF files into Vietnamese and keeps the original layout.",
    details:
      "Built with TanStack Start, React, Tailwind, and react-pdf. The page is dark and quiet so the documents stand out. The first screen has a sample contract with a divider you drag to compare the original and the translation. Further down, real pages with charts, formulas, and tables sit next to their Vietnamese versions. Then come the four steps, credit-based pricing, and an FAQ, all in Vietnamese. Made with dmlx, the AI studio I run with another AI engineer.",
    outcomes: [
      "Shows the result on real documents instead of describing it",
      "Lets people start with free translations every day, no card needed",
      "Explains pricing and privacy before anyone has to ask",
    ],
    features: [
      "Upload and translate tool",
      "Drag to compare",
      "Credit-based pricing",
      "FAQ",
    ],
    image: "/services/dichpdf.webp",
    fullImage: "/services/full-dichpdf.webp",
    alt: "DichPDF landing page with an English contract being turned into Vietnamese",
    link: "https://dichpdf.dmlx.app/",
  },
{
  id: "gymhop",
  title: "GymHop",
  category: "Fitness app",
  summary:
    "A pay-per-session gym discovery and check-in app — find gyms nearby, buy credit bundles, and scan QR at the desk with no memberships, plus owner tools for validation and payouts.",
  details:
    "Designed as a complete two-sided flow in Figma: onboarding, map discovery with ratings and distances, gym detail with equipment tags and reviews, credit bundles with MoMo/card checkout, QR check-in with stepper and fallback codes, success and referral states, and an owner loop covering QR validation, daily earnings with payout requests, and gym profile management. Built on a lime-and-ink design system with Inter type, tinted cards, and auto-layout throughout.",
  outcomes: [
    "Turns a gray wireframe flow into 13 visual screens users can actually picture",
    "Makes credits feel tangible with bundles, balances, and receipts",
    "Gives owners equal weight with validation, payout, and profile screens",
  ],
  features: [
    "Gym discovery map",
    "QR check-in flow",
    "Credit bundles",
    "Owner payout dashboard",
  ],
  image:
    "./services/gymhop.webp",
  fullImage: "/services/gymhop-full.webp",
  alt: "GymHop app design",
  link: "https://gymhop-landing.vercel.app/",
},
  {
    id: "sho-cinema",
    title: "SHO Cinema LoveTech",
    category: "Entertainment venue",
    summary:
      "A landing page for private cinema, PS5, PC couple rooms, karaoke mini, and food ordering at a Gò Vấp venue.",
    details:
      "Built for a venue where the offer depends on mood and occasion. The page presents room types, experience categories, gallery moments, booking steps, contact channels, and location details so visitors can decide quickly and message the business.",
    outcomes: [
      "Shows several room experiences without overwhelming visitors",
      "Moves users from browsing to booking contact",
      "Makes the venue feel concrete through gallery and amenity sections",
    ],
    features: [
      "Room showcase",
      "Experience cards",
      "Gallery",
      "Messenger and Zalo CTAs",
    ],
    image:
      "./services/sho.webp",
    fullImage: "/services/full-sho.webp",
    alt: "SHO Cinema landing page",
    link: "https://sho-landing.vercel.app/",
  },
  {
    id: "kni-education",
    title: "KNI Education",
    category: "Education",
    summary:
      "A bilingual education landing page for TestAS preparation and Germany study-abroad guidance.",
    details:
      "Built to explain a specialized education offer with credibility. The page positions TestAS preparation, highlights student outcomes, introduces the teacher with a video, lays out the teaching roadmap and pricing, and routes visitors toward consultation or a trial lesson.",
    outcomes: [
      "Explains a niche education service in practical terms",
      "Builds authority with roadmap, results, and instructor profile",
      "Guides students toward consultation and trial registration",
    ],
    features: [
      "Bilingual content",
      "Intro video",
      "Learning roadmap",
      "Lead forms",
      "Trust sections",
    ],
    image:
      "./services/kni.webp",
    fullImage: "/services/kni-full.webp",
    alt: "KNI Education landing page",
    link: "https://kni.vn/vn/",
  },
  {
    id: "tung-bach-nhat",
    title: "Tùng Bách Nhật",
    category: "Industrial supplier",
    summary:
      "A corporate product showcase for an MRO equipment supplier serving oil, energy, chemical, food, and industrial clients.",
    details:
      "Built to present an industrial supplier with clear credibility signals: company positioning, industry coverage, experience metrics, partner logos, product highlights, client trust, and contact paths for sales inquiries.",
    outcomes: [
      "Makes a technical supplier offer understandable at a glance",
      "Highlights product depth, industries served, and business trust",
      "Routes buyers toward product browsing or direct contact",
    ],
    features: [
      "Product showcase",
      "Industry sections",
      "Client logos",
      "Contact CTAs",
    ],
    image:
      "./services/tungbachnhat.webp",
    fullImage: "/services/full-tungbachnhat.webp",
    alt: "Tùng Bách Nhật industrial supplier website",
    link: "https://tungbachnhat.vn/",
  },
  {
    id: "saas-product",
    title: "SaaS Product Landing Page",
    category: "Product launch",
    summary:
      "A focused landing page for explaining a digital product, showing the core workflow, and turning visitors into demo requests or signups.",
    details:
      "Built for software products that need a clear first impression. The page can cover the hero message, product benefits, proof points, feature sections, screenshots, FAQs, and conversion-focused calls to action.",
    outcomes: [
      "Explains the product in the first screen",
      "Guides visitors toward signup or contact",
      "Supports analytics and iteration after launch",
    ],
    features: [
      "Responsive layout",
      "Conversion-focused sections",
      "Product screenshots",
      "Contact or signup CTA",
    ],
    image: "/services/daucv.webp",
    fullImage: "/services/full-daucv.webp",
    alt: "SaaS landing page example",
    link: "https://daucv.com",
  },
  {
    id: "portfolio-business",
    title: "Portfolio / Service Business Page",
    category: "Personal brand",
    summary:
      "A clean website for presenting your work, credibility, and services so potential clients know what you do and how to contact you.",
    details:
      "Good for freelancers, consultants, small studios, and technical professionals. The page is organized around trust: what you offer, examples of work, who you help, and the simplest path to start a conversation.",
    outcomes: [
      "Creates a professional home for your business",
      "Packages services into a clear story",
      "Makes contact and inquiry friction low",
    ],
    features: [
      "Service overview",
      "Work showcase",
      "About section",
      "Contact section",
    ],
    image: "/services/portfolio.webp",
    alt: "This portfolio website, with the journey drawn along a line",
  },
];
