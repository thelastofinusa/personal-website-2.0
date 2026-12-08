/**
 * Mock data for the /projects/[slug] page.
 *
 * Everything in here is made up. When the Sanity query exists, delete this
 * file, build `ProjectBySlugQueryResult` from the real schema and swap the
 * two fetchers used in page.tsx.
 */

export interface IProjectImage {
  image: string;
  width: number;
  height: number;
  alt: string;
  caption?: string;
}

export interface IProjectDetail {
  _id: string;
  slug: string;
  name: string;
  /** One sentence, shown under the title in the hero. Plain text. */
  tagline: string;
  /** Short Markdown, same field the list view already uses. */
  description: string;
  url: string | null;
  repoUrl: string | null;
  date: string;
  status: "Live" | "In progress" | "Open source" | "Archived";
  role: string;
  duration: string;
  category: string;
  tags: string[];
  mainImage: { image: string; width: number; height: number };
  /** Markdown, rendered with TextContent. */
  overview: string;
  highlights: { title: string; body: string }[];
  story: { label: string; title: string; body: string }[];
  gallery: IProjectImage[];
  stack: { group: string; items: string[] }[];
}

export type ProjectNeighbour = { slug: string; name: string } | null;

/* -------------------------------------------------------------------------- */
/*  Placeholder screenshots (inline SVG, so no remote image config is needed)   */
/* -------------------------------------------------------------------------- */

type ShotLayout = "landing" | "dashboard" | "list";

function shot(label: string, hue: number, layout: ShotLayout) {
  const bg = `hsl(${hue} 30% 96%)`;
  const ink = `hsl(${hue} 25% 24%)`;
  const soft = `hsl(${hue} 25% 87%)`;
  const accent = `hsl(${hue} 68% 52%)`;

  const bar = (x: number, y: number, w: number, h: number, fill = soft) =>
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${h / 2}" fill="${fill}"/>`;

  const chrome = `
    <circle cx="96" cy="84" r="22" fill="${accent}"/>
    ${bar(140, 76, 120, 16, ink)}
    ${bar(1040, 78, 90, 12)}${bar(1160, 78, 90, 12)}${bar(1280, 78, 90, 12)}
    ${bar(1410, 66, 110, 36, accent)}`;

  const layouts: Record<ShotLayout, string> = {
    landing: `
      ${bar(96, 300, 760, 60, ink)}
      ${bar(96, 390, 600, 60, ink)}
      ${bar(96, 500, 520, 20)}${bar(96, 540, 440, 20)}
      ${bar(96, 620, 200, 52, accent)}${bar(316, 620, 200, 52)}
      <rect x="940" y="240" width="560" height="560" rx="48" fill="${soft}"/>
      <circle cx="1220" cy="520" r="150" fill="${accent}" opacity=".85"/>
      <circle cx="1330" cy="420" r="54" fill="${bg}"/>`,
    dashboard: `
      <rect x="0" y="130" width="300" height="870" fill="${soft}" opacity=".7"/>
      ${bar(48, 190, 160, 18, ink)}${bar(48, 240, 200, 14)}${bar(48, 280, 180, 14)}${bar(48, 320, 210, 14)}
      <rect x="360" y="190" width="360" height="190" rx="28" fill="#fff"/>
      <rect x="760" y="190" width="360" height="190" rx="28" fill="#fff"/>
      <rect x="1160" y="190" width="360" height="190" rx="28" fill="#fff"/>
      ${bar(396, 226, 100, 14)}${bar(396, 278, 190, 40, accent)}
      ${bar(796, 226, 100, 14)}${bar(796, 278, 150, 40, ink)}
      ${bar(1196, 226, 100, 14)}${bar(1196, 278, 170, 40, ink)}
      <rect x="360" y="420" width="1160" height="320" rx="28" fill="#fff"/>
      <polyline fill="none" stroke="${accent}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"
        points="400,690 520,620 640,650 780,540 920,580 1060,480 1200,520 1340,450 1480,470"/>
      ${bar(360, 780, 1160, 28)}${bar(360, 836, 1160, 28)}${bar(360, 892, 1160, 28)}`,
    list: `
      ${[0, 1, 2, 3, 4]
        .map(
          (i) => `
        <rect x="360" y="${210 + i * 150}" width="880" height="118" rx="28" fill="#fff"/>
        <circle cx="428" cy="${269 + i * 150}" r="26" fill="${i === 1 ? accent : soft}"/>
        ${bar(480, 244 + i * 150, 420, 18, ink)}${bar(480, 282 + i * 150, 300, 14)}
        ${bar(1080, 252 + i * 150, 100, 30, i === 1 ? accent : soft)}`,
        )
        .join("")}`,
  };

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 1000">
    <rect width="1600" height="1000" fill="${bg}"/>
    ${chrome}
    ${layouts[layout]}
    <text x="96" y="940" font-family="ui-sans-serif, system-ui, sans-serif" font-size="26" fill="${ink}" opacity=".55">${label}</text>
  </svg>`;

  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

const img = (
  label: string,
  hue: number,
  layout: ShotLayout,
  alt: string,
  caption?: string,
): IProjectImage => ({
  image: shot(label, hue, layout),
  width: 1600,
  height: 1000,
  alt,
  caption,
});

/* -------------------------------------------------------------------------- */
/*  Projects                                                                   */
/* -------------------------------------------------------------------------- */

export const MOCK_PROJECTS: IProjectDetail[] = [
  {
    _id: "mock-kobo-ledger",
    slug: "kobo-ledger",
    name: "Kobo Ledger",
    tagline:
      "A bookkeeping app for freelancers who invoice in naira and get paid in dollars.",
    description:
      "Bookkeeping for **freelancers** who invoice in naira and get paid in dollars.",
    url: "https://example.com/kobo-ledger",
    repoUrl: "https://github.com/example/kobo-ledger",
    date: "2026-09-14",
    status: "Live",
    role: "Design & engineering",
    duration: "10 weeks",
    category: "Product",
    tags: ["Next.js", "Sanity", "Stripe", "Tailwind CSS"],
    mainImage: {
      image: shot("Kobo Ledger — overview", 152, "dashboard"),
      width: 1600,
      height: 1000,
    },
    overview: `Kobo Ledger started as a spreadsheet I kept for my own freelance work. Every month I was converting dollar payments to naira by hand, guessing at the rate on the day, and losing track of which invoices were actually settled.

The app does that bookkeeping for you. You log an invoice once, and it keeps both currencies side by side at the rate that applied when the money landed. It also reminds clients politely when a payment is late, and works on a bad connection.`,
    highlights: [
      {
        title: "Two currencies, one ledger",
        body: "Every entry stores the amount in both currencies and the rate used, so last month's numbers never shift when the rate does.",
      },
      {
        title: "Invoices that follow up",
        body: "Late invoices send a short, polite reminder by email on a schedule you choose, and stop as soon as the payment is marked received.",
      },
      {
        title: "Works offline",
        body: "Entries are saved on the device first and synced when the connection comes back, which matters more than it should.",
      },
    ],
    story: [
      {
        label: "Challenge",
        title: "Rates move, books shouldn't",
        body: "Most invoicing tools convert at today's rate every time you open them, which quietly rewrites your history. I needed totals that stay put after the fact.",
      },
      {
        label: "Approach",
        title: "Store the rate with the entry",
        body: "Each transaction keeps its own rate and a note on where it came from. Reports are built from those stored values, never from a live conversion.",
      },
      {
        label: "Outcome",
        title: "Month-end in ten minutes",
        body: "A closing report that used to take an afternoon of spreadsheet work is now one export. A handful of friends use it to do their own books.",
      },
    ],
    gallery: [
      img(
        "Kobo Ledger — dashboard",
        152,
        "dashboard",
        "Dashboard showing monthly totals in naira and dollars",
        "The dashboard keeps both currencies visible at once.",
      ),
      img(
        "Kobo Ledger — invoices",
        152,
        "list",
        "List of invoices with status badges",
        "Invoice list with paid, due and late states.",
      ),
      img(
        "Kobo Ledger — landing page",
        152,
        "landing",
        "Marketing landing page for Kobo Ledger",
      ),
      img(
        "Kobo Ledger — reports",
        152,
        "dashboard",
        "Monthly report view with a revenue chart",
        "Reports are built from stored rates, not live ones.",
      ),
    ],
    stack: [
      {
        group: "Frontend",
        items: ["Next.js", "React", "Tailwind CSS", "Motion"],
      },
      { group: "Content and data", items: ["Sanity", "Postgres", "Zod"] },
      { group: "Services", items: ["Stripe", "Resend", "Vercel"] },
    ],
  },
  {
    _id: "mock-tidewater-docs",
    slug: "tidewater-docs",
    name: "Tidewater Docs",
    tagline:
      "A small documentation generator that turns a folder of Markdown into a fast, searchable site.",
    description:
      "Turns a folder of **Markdown** into a fast, searchable docs site.",
    url: "https://example.com/tidewater-docs",
    repoUrl: "https://github.com/example/tidewater-docs",
    date: "2026-06-02",
    status: "Open source",
    role: "Author and maintainer",
    duration: "Ongoing",
    category: "Developer tools",
    tags: ["TypeScript", "Bun", "CLI"],
    mainImage: {
      image: shot("Tidewater Docs — home", 210, "landing"),
      width: 1600,
      height: 1000,
    },
    overview: `Tidewater is the docs tool I wanted for my own packages: no config file to start, instant search, and a build that finishes before I look away from the terminal.

You point it at a folder and it produces a static site with a sidebar built from your file structure, full-text search that runs in the browser, and light and dark themes.`,
    highlights: [
      {
        title: "Zero config to start",
        body: "The sidebar, titles and ordering come from your folders and front matter. A config file is optional.",
      },
      {
        title: "Search without a server",
        body: "The index is built at compile time and shipped as one small file, so search works on any static host.",
      },
      {
        title: "Fast builds",
        body: "A few hundred pages build in under a second on a laptop, so it is practical to run on every save.",
      },
    ],
    story: [
      {
        label: "Challenge",
        title: "Docs tools want to be frameworks",
        body: "Most generators ask you to learn their conventions before you write a single page. I wanted the reverse.",
      },
      {
        label: "Approach",
        title: "Treat the folder as the source of truth",
        body: "Structure, titles and order are inferred from files. Anything you configure only overrides a sensible default.",
      },
      {
        label: "Outcome",
        title: "Used across my own packages",
        body: "Every open-source package I maintain now ships its docs with it, and a few other people have opened pull requests.",
      },
    ],
    gallery: [
      img(
        "Tidewater Docs — home",
        210,
        "landing",
        "Docs home page with a search field",
      ),
      img(
        "Tidewater Docs — reference",
        210,
        "list",
        "A reference page with a sidebar",
        "The sidebar is generated from the folder tree.",
      ),
    ],
    stack: [
      { group: "Language", items: ["TypeScript", "Bun"] },
      { group: "Rendering", items: ["Remark", "Shiki", "React"] },
      { group: "Tooling", items: ["Biome", "Changesets", "GitHub Actions"] },
    ],
  },
  {
    _id: "mock-mosaic-ui",
    slug: "mosaic-ui",
    name: "Mosaic UI",
    tagline:
      "An in-progress component library built around composable primitives and good defaults.",
    description:
      "Composable **React** primitives with good defaults. Still being built.",
    url: null,
    repoUrl: "https://github.com/example/mosaic-ui",
    date: "2026-11-20",
    status: "In progress",
    role: "Design & engineering",
    duration: "Started Nov 2026",
    category: "Design systems",
    tags: ["React", "Tailwind CSS", "Accessibility"],
    mainImage: {
      image: shot("Mosaic UI — components", 28, "list"),
      width: 1600,
      height: 1000,
    },
    overview: `Mosaic is a set of small, unstyled-by-default building blocks that you copy into your project and then make your own.

It is not finished, and there is no public site yet. This page exists so the layout can be reviewed while the content is still placeholder.`,
    highlights: [
      {
        title: "Copy, don't install",
        body: "Components live in your repo, so changing one never means waiting on a release.",
      },
      {
        title: "Accessible first",
        body: "Keyboard behavior and focus handling are written before the visual design.",
      },
      {
        title: "Themeable with variables",
        body: "Color, radius and spacing come from CSS variables, so a new theme is one block of CSS.",
      },
    ],
    story: [
      {
        label: "Challenge",
        title: "Libraries fight your design",
        body: "Overriding a library's styles often costs more than writing the component yourself.",
      },
      {
        label: "Approach",
        title: "Start from primitives",
        body: "Behavior is separate from looks, so a button can be restyled without touching how it works.",
      },
    ],
    gallery: [
      img("Mosaic UI — components", 28, "list", "Grid of component previews"),
    ],
    stack: [
      { group: "Frontend", items: ["React", "Tailwind CSS", "Motion"] },
      { group: "Tooling", items: ["Storybook", "Vitest", "Biome"] },
    ],
  },
];

/* -------------------------------------------------------------------------- */
/*  Fetchers (same shape the Sanity versions should return)                    */
/* -------------------------------------------------------------------------- */

export async function fetchMockProjectSlugs() {
  return MOCK_PROJECTS.map((project) => project.slug);
}

export async function fetchMockProjectBySlug(slug: string) {
  const index = MOCK_PROJECTS.findIndex((project) => project.slug === slug);

  if (index === -1) {
    return { project: null, previousProject: null, nextProject: null };
  }

  const toNeighbour = (
    project: IProjectDetail | undefined,
  ): ProjectNeighbour =>
    project ? { slug: project.slug, name: project.name } : null;

  return {
    project: MOCK_PROJECTS[index],
    previousProject: toNeighbour(MOCK_PROJECTS[index - 1]),
    nextProject: toNeighbour(MOCK_PROJECTS[index + 1]),
  };
}
