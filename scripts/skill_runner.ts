import fs from "node:fs";
import path from "node:path";

export interface SkillInputSpec {
  field: string;
  detail: string;
}

export interface WorkflowStepSpec {
  stepTitle: string;
  actions: string[];
}

export interface SkillSpecification {
  id: string;
  slug: string;
  title: string;
  description: string;
  category: string;
  language: string;
  inputsRequired: SkillInputSpec[];
  workflowSteps: WorkflowStepSpec[];
  rules: string[];
  pitfalls: string[];
  checklist: string[];
}

export interface ValidationSummary {
  slug: string;
  ready: boolean;
  readinessPercent: number;
  presentFields: string[];
  missingFields: string[];
}

export const SKILL_SPEC: SkillSpecification = {
  "id": "021",
  "slug": "web-astro-static-content-sites",
  "title": "High-Performance Content Sites with Astro Islands Architecture",
  "description": "Builds ultra-fast marketing, documentation, and editorial sites with Astro using zero-JS static HTML by default, typed Content Collections, selective hydration Islands, and View Transitions.",
  "category": "Frontend & Web Engineering",
  "language": "en",
  "nd30Compliant": false,
  "inputsRequired": [
    {
      "field": "Site Structure & Content Types",
      "detail": "Pages, blog/docs collections, i18n routes, and static vs. SSR/hybrid adapter needs."
    },
    {
      "field": "Interactive Islands",
      "detail": "Widgets requiring client JS (search modal, pricing toggle, carousel, newsletter form) and UI framework (React/Vue/Svelte)."
    },
    {
      "field": "SEO & Performance Targets",
      "detail": "Canonical URLs, OpenGraph tags, RSS/sitemap generation, and target Lighthouse scores."
    },
    {
      "field": "Deployment Target",
      "detail": "Static host (Cloudflare Pages, Vercel, Netlify, GitHub Pages) or edge/Node SSR adapter."
    }
  ],
  "workflowSteps": [
    {
      "stepTitle": "Configure Content Collections and Schemas",
      "actions": [
        "Define `src/content/config.ts` (or `src/content.config.ts` in Astro 5) with strict Zod schemas for title, description, publishDate, tags, and cover image.",
        "Generate typed static paths via `getCollection` and `getStaticPaths`."
      ]
    },
    {
      "stepTitle": "Build Zero-JS Layout Shells and SEO Metadata",
      "actions": [
        "Create a reusable `BaseLayout.astro` emitting canonical URLs, OpenGraph/Twitter meta tags, JSON-LD structured data, and `<ClientRouter />` / `<ViewTransitions />` if desired.",
        "Use `<Image />` from `astro:assets` with explicit sizes and `loading='eager'` + `fetchpriority='high'` on hero images."
      ]
    },
    {
      "stepTitle": "Hydrate Interactive Islands Selectively",
      "actions": [
        "Isolate interactive components into small framework islands with the lowest-priority hydration directive (`client:visible`, `client:media`, `client:idle`).",
        "Pass minimal serializable props into islands; avoid wrapping entire page layouts in a single hydrated React root."
      ]
    },
    {
      "stepTitle": "Add Sitemap, RSS, and Search",
      "actions": [
        "Enable `@astrojs/sitemap` and `@astrojs/rss` for automated discovery.",
        "Integrate static client-side search (e.g., Pagefind) so search works without a backend server."
      ]
    },
    {
      "stepTitle": "Verify Build Output and Client JS Footprint",
      "actions": [
        "Run `astro build` and inspect `dist/` chunk sizes to confirm non-interactive pages ship 0KB of framework JS.",
        "Run Lighthouse on built pages to verify LCP, CLS = 0, and accessibility."
      ]
    }
  ],
  "rules": [
    "Hydration Priority Rule: use `client:load` only for above-the-fold immediate controls; use `client:visible` for below-the-fold widgets and `client:idle` for non-urgent utilities.",
    "Zero-JS Page Rule: static blog/docs pages without interactive widgets must ship 0KB of React/Vue runtime.",
    "Schema Gate: build must fail if any Markdown/MDX entry is missing required SEO frontmatter (`title`, `description`, `publishDate`)."
  ],
  "pitfalls": [
    "Putting `client:load` on a top-level `<AppWrapper>` component, turning Astro back into a heavy SPA.",
    "Using raw `<img>` tags pointing to `public/` instead of `astro:assets`, losing automatic AVIF/WebP optimization and width/height CLS protection.",
    "Attaching DOM event listeners inside `<script>` tags without handling `astro:page-load` when View Transitions are enabled."
  ],
  "checklist": [
    "Typed Content Collections config with Zod frontmatter validation.",
    "Zero-JS `.astro` layouts, SEO head partial, and `astro:assets` image usage.",
    "Selectively hydrated interactive islands (`client:visible` / `client:idle`).",
    "Clean `astro build` output with sitemap/RSS and verified Lighthouse 95+ scores."
  ]
};

export function createInputTemplate(): Record<string, string> {
  const template: Record<string, string> = {};
  for (const item of SKILL_SPEC.inputsRequired) {
    template[item.field] = "";
  }
  return template;
}

export function validateSkillInput(payload: Record<string, unknown>): ValidationSummary {
  const presentFields: string[] = [];
  const missingFields: string[] = [];
  for (const item of SKILL_SPEC.inputsRequired) {
    const raw = payload[item.field];
    const hasValue = raw !== undefined && raw !== null && String(raw).trim().length > 0;
    if (hasValue) presentFields.push(item.field);
    else missingFields.push(item.field);
  }
  const total = SKILL_SPEC.inputsRequired.length;
  const readinessPercent = total > 0 ? Math.round((presentFields.length / total) * 1000) / 10 : 100;
  return { slug: SKILL_SPEC.slug, ready: missingFields.length === 0, readinessPercent, presentFields, missingFields };
}

function runCli(): void {
  const args = process.argv.slice(2);
  if (args.includes("--checklist")) {
    console.log(SKILL_SPEC.checklist.map((item, idx) => `${idx + 1}. [ ] ${item}`).join("\n"));
    return;
  }
  const tplIdx = args.indexOf("--template");
  if (tplIdx !== -1 && args[tplIdx + 1]) {
    const outPath = path.resolve(args[tplIdx + 1]);
    fs.writeFileSync(outPath, JSON.stringify(createInputTemplate(), null, 2) + "\n", "utf8");
    console.log("Wrote template:", outPath);
    return;
  }
  const valIdx = args.indexOf("--validate");
  if (valIdx !== -1 && args[valIdx + 1]) {
    const parsed = JSON.parse(fs.readFileSync(path.resolve(args[valIdx + 1]), "utf8")) as Record<string, unknown>;
    const result = validateSkillInput(parsed);
    console.log(JSON.stringify(result, null, 2));
    if (!result.ready) process.exitCode = 2;
    return;
  }
  console.log(JSON.stringify({
    id: SKILL_SPEC.id,
    slug: SKILL_SPEC.slug,
    title: SKILL_SPEC.title,
    category: SKILL_SPEC.category,
    inputs: SKILL_SPEC.inputsRequired.map((x) => x.field),
  }, null, 2));
}

if (process.argv[1] && process.argv[1].endsWith("skill_runner.ts")) {
  runCli();
}
