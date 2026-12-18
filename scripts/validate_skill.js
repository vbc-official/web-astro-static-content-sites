#!/usr/bin/env node
"use strict";

const fs = require("fs");
const path = require("path");

const SKILL_SPEC = {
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

function buildTemplate() {
  const tpl = {};
  for (const item of SKILL_SPEC.inputsRequired) {
    tpl[item.field] = "";
  }
  return tpl;
}

function validateInput(payload) {
  const present = [];
  const missing = [];
  for (const item of SKILL_SPEC.inputsRequired) {
    const val = payload[item.field];
    if (val === undefined || val === null || String(val).trim() === "") missing.push(item.field);
    else present.push(item.field);
  }
  const total = SKILL_SPEC.inputsRequired.length;
  const score = total > 0 ? Math.round((present.length / total) * 1000) / 10 : 100;
  return { slug: SKILL_SPEC.slug, ready: missing.length === 0, readinessPercent: score, presentFields: present, missingFields: missing };
}

function main() {
  const args = process.argv.slice(2);
  const tplIdx = args.indexOf("--template");
  if (tplIdx !== -1 && args[tplIdx + 1]) {
    const target = path.resolve(args[tplIdx + 1]);
    fs.writeFileSync(target, JSON.stringify(buildTemplate(), null, 2) + "\n", "utf8");
    console.log("Created template:", target);
    return;
  }
  const valIdx = args.indexOf("--validate");
  if (valIdx !== -1 && args[valIdx + 1]) {
    const result = validateInput(JSON.parse(fs.readFileSync(path.resolve(args[valIdx + 1]), "utf8")));
    console.log(JSON.stringify(result, null, 2));
    if (!result.ready) process.exitCode = 2;
    return;
  }
  if (args.includes("--checklist")) {
    SKILL_SPEC.checklist.forEach((item, i) => console.log(`${i + 1}. [ ] ${item}`));
    return;
  }
  console.log(JSON.stringify({
    id: SKILL_SPEC.id,
    slug: SKILL_SPEC.slug,
    title: SKILL_SPEC.title,
    category: SKILL_SPEC.category,
    requiredFields: SKILL_SPEC.inputsRequired.map((x) => x.field),
  }, null, 2));
}

if (require.main === module) {
  main();
}

module.exports = { SKILL_SPEC, buildTemplate, validateInput };
