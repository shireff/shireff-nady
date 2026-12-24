import { siteConfig } from "@/config/site";

/**
 * /.well-known/search — search over the site's own content for agents.
 * Returns markdown; the body starts with "# Search results".
 */

const API_BASE = "https://api.shireff.dev/api";

const PAGES: { title: string; url: string; text: string }[] = [
  {
    title: "Home",
    url: "/",
    text: "Shireff Nady, front-end developer. Hero, highlights, resume button, links to every page.",
  },
  {
    title: "Projects",
    url: "/projects",
    text: "Portfolio projects with description, tech stack, live link and repository.",
  },
  {
    title: "Experiences",
    url: "/experiences",
    text: "Work history: companies, roles, dates and what was built at each one.",
  },
  {
    title: "Recommendations",
    url: "/recommendations",
    text: "Testimonials from colleagues and clients who worked with Shireff Nady.",
  },
  {
    title: "Services",
    url: "/services",
    text: "Frontend work for clients: frontend review, build sprint, monthly retainer, Arabic and RTL interfaces. How the process works.",
  },
  {
    title: "Services (Arabic)",
    url: "/services/ar",
    text: "خدمات تطوير الواجهات الأمامية بالعربية: مراجعة الواجهة، سبرنت بناء، ريتينر شهري، واجهات عربية وRTL.",
  },
  {
    title: "Contact",
    url: "/contact",
    text: "Contact form, email, phone and WhatsApp, LinkedIn and GitHub.",
  },
  {
    title: "Privacy policy (Strict Mode Uploader)",
    url: "/privacy/strict-mode-uploader",
    text: "Privacy policy for the Strict Mode Uploader app that publishes videos to Shireff's own YouTube channels.",
  },
];

// eslint-disable-next-line @typescript-eslint/no-explicit-any
async function fetchList(path: string): Promise<any[]> {
  try {
    const res = await fetch(`${API_BASE}${path}`, { next: { revalidate: 300 } });
    if (!res.ok) return [];
    const data = await res.json();
    return Array.isArray(data)
      ? data
      : (data.projects ?? data.experiences ?? data.services ?? data.data ?? []);
  } catch {
    return [];
  }
}

type Item = {
  section: string;
  title: string;
  text: string;
  url: string;
};

function profileItem(): Item {
  return {
    section: "Profile",
    title: `${siteConfig.name} — ${siteConfig.title}`,
    text: [
      siteConfig.description,
      `Email: ${siteConfig.author.email}. Location: ${siteConfig.author.location}.`,
      `GitHub: ${siteConfig.author.github}. LinkedIn: ${siteConfig.author.linkedin}.`,
      `Skills: ${siteConfig.seo.structuredData.knowsAbout.join(", ")}.`,
    ].join(" "),
    url: "/",
  };
}

async function buildCorpus(): Promise<Item[]> {
  const items: Item[] = [profileItem()];

  for (const page of PAGES) {
    items.push({ section: "Pages", ...page });
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const projects = await fetchList("/projects");
  for (const p of projects) {
    const title = p.title ?? p.name ?? "Untitled project";
    const tech = Array.isArray(p.techStack) ? p.techStack.join(", ") : "";
    const url = p.slug ? `/projects/${p.slug}` : "/projects";
    items.push({
      section: "Projects",
      title,
      text: [p.description ?? "", tech ? `Tech: ${tech}.` : ""].join(" ").trim(),
      url,
    });
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const experiences = await fetchList("/experiences");
  for (const e of experiences) {
    const title = `${e.role ?? e.title ?? "Role"} at ${e.company ?? "Company"}`;
    items.push({
      section: "Experience",
      title,
      text: [
        e.description ?? "",
        e.startDate || e.endDate ? `${e.startDate ?? ""} – ${e.endDate ?? "Present"}.` : "",
        Array.isArray(e.skills) ? `Skills: ${e.skills.join(", ")}.` : "",
      ]
        .join(" ")
        .trim(),
      url: "/experiences",
    });
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const services = await fetchList("/services?locale=en");
  for (const s of services) {
    const points = Array.isArray(s.points) ? s.points.join(" ") : "";
    items.push({
      section: "Services",
      title: s.title ?? "Service",
      text: [s.lead ?? "", points, s.fit ?? ""].join(" ").trim(),
      url: "/services",
    });
  }

  return items;
}

function tokenize(query: string): string[] {
  return Array.from(
    new Set(
      query
        .toLowerCase()
        .split(/[^a-z0-9\u0600-\u06FF+#.]+/)
        .map((t) => t.trim())
        .filter((t) => t.length > 1)
    )
  );
}

function score(item: Item, tokens: string[]): number {
  const haystack = `${item.title} ${item.text} ${item.section}`.toLowerCase();
  let total = 0;
  for (const token of tokens) {
    const inTitle = item.title.toLowerCase().includes(token);
    const count = haystack.split(token).length - 1;
    if (count > 0) total += count + (inTitle ? 3 : 0);
  }
  return total;
}

function snippet(text: string, tokens: string[]): string {
  const clean = text.replace(/\s+/g, " ").trim();
  if (!clean) return "";
  const lower = clean.toLowerCase();
  let at = -1;
  for (const token of tokens) {
    const found = lower.indexOf(token);
    if (found !== -1 && (at === -1 || found < at)) at = found;
  }
  if (at === -1 || clean.length <= 240) return clean.length > 240 ? `${clean.slice(0, 237)}...` : clean;
  const start = Math.max(0, at - 60);
  const piece = clean.slice(start, start + 240).trim();
  return `${start > 0 ? "..." : ""}${piece}${start + 240 < clean.length ? "..." : ""}`;
}

export async function GET(request: Request) {
  const url = new URL(request.url);
  const query = (url.searchParams.get("q") ?? "").trim();
  const tokens = tokenize(query);

  const corpus = await buildCorpus();
  const headers = {
    "Content-Type": "text/markdown; charset=utf-8",
    "Access-Control-Allow-Origin": "*",
    "Accept-Query": "q",
    Vary: "Accept",
    "Cache-Control": "public, s-maxage=300, stale-while-revalidate=600",
  };

  if (!tokens.length) {
    const lines = [
      "# Search results",
      "",
      `No query given. Call ${siteConfig.url}/.well-known/search?q=<your query>.`,
      "",
      "## What is searchable",
      "",
      "Pages, projects, work experience and services on this site.",
      "",
      "## Pages",
      "",
      ...PAGES.map((p) => `- [${p.title}](${siteConfig.url}${p.url}) — ${p.text}`),
      "",
    ];
    return new Response(lines.join("\n"), { status: 200, headers });
  }

  const ranked = corpus
    .map((item) => ({ item, rank: score(item, tokens) }))
    .filter((entry) => entry.rank > 0)
    .sort((a, b) => b.rank - a.rank)
    .slice(0, 8);

  const lines = ["# Search results", "", `Query: \`${query}\``, ""];

  if (!ranked.length) {
    lines.push(
      `No match for \`${query}\` on this site.`,
      "",
      `Try a broader query, or start from [${siteConfig.url}](${siteConfig.url}).`,
      ""
    );
    return new Response(lines.join("\n"), { status: 200, headers });
  }

  lines.push(`${ranked.length} result${ranked.length === 1 ? "" : "s"}`, "");

  let section = "";
  for (const { item } of ranked) {
    if (item.section !== section) {
      section = item.section;
      lines.push(`## ${section}`, "");
    }
    lines.push(`### [${item.title}](${siteConfig.url}${item.url})`);
    const text = snippet(item.text, tokens);
    if (text) lines.push("", text);
    lines.push("");
  }

  return new Response(lines.join("\n"), { status: 200, headers });
}
