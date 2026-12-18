---
name: web-astro-static-content-sites
description: >-
  Use when: Building content-heavy blogs, documentation portals, or marketing landing pages where near-zero client JS is desired. Builds ultra-fast marketing, documentation, and editorial sites with Astro using zero-JS static HTML by default, typed Content Collections, selective hydration Islands, and View Transitions. Produces: Typed Content Collections config with Zod frontmatter validation. | Kích hoạt khi cần: Website Nội dung Hiệu năng Cao với Kiến trúc Astro Islands - Xây dựng website tài liệu, marketing và tin tức siêu nhanh bằng Astro với HTML tĩnh không JS mặc định, Content Collections có kiểu chặt chẽ, Islands hydration chọn lọc và View Transitions..
---

# High-Performance Content Sites with Astro Islands Architecture (Website Nội dung Hiệu năng Cao với Kiến trúc Astro Islands)

> **Language Rule / Quy tắc ngôn ngữ:** Respond in the user's language (English or Vietnamese) or bilingually when requested.
> **Category / Danh mục:** Frontend & Web Engineering | **Repository:** `vbc-official/web-astro-static-content-sites`
> **VI Summary:** Xây dựng website tài liệu, marketing và tin tức siêu nhanh bằng Astro với HTML tĩnh không JS mặc định, Content Collections có kiểu chặt chẽ, Islands hydration chọn lọc và View Transitions.

## 1. When to Use / Khi nào kích hoạt
- Building content-heavy blogs, documentation portals, or marketing landing pages where near-zero client JS is desired.
- Migrating an over-engineered React/Next.js marketing site to Astro for instant LCP and minimal bundle size.
- Integrating interactive React, Vue, or Svelte widgets selectively using `client:visible` or `client:idle` directives.
- Setting up type-safe Markdown/MDX Content Collections with Zod frontmatter validation.

## 2. Core Principles & Standards / Nguyên tắc & Tiêu chuẩn
- Zero JavaScript by default: keep `.astro` components pure server/build-time HTML and CSS; add `client:*` hydration directives only to genuinely interactive islands.
- Prefer `client:visible` or `client:idle` over `client:load` for below-the-fold interactive widgets so critical rendering stays unblocked.
- Validate all Markdown/MDX frontmatter at build time using Astro Content Collections (`defineCollection` + Zod).
- Optimize every image via `astro:assets` (`<Image />` / `<Picture />`) for automatic dimensions, WebP/AVIF conversion, and zero CLS.

## 3. Required Inputs / Dữ liệu đầu vào
| Input Field | Requirement & Format |
| :--- | :--- |
| **Site Structure & Content Types** | Pages, blog/docs collections, i18n routes, and static vs. SSR/hybrid adapter needs. |
| **Interactive Islands** | Widgets requiring client JS (search modal, pricing toggle, carousel, newsletter form) and UI framework (React/Vue/Svelte). |
| **SEO & Performance Targets** | Canonical URLs, OpenGraph tags, RSS/sitemap generation, and target Lighthouse scores. |
| **Deployment Target** | Static host (Cloudflare Pages, Vercel, Netlify, GitHub Pages) or edge/Node SSR adapter. |

## 4. Step-by-Step Workflow / Quy trình thực hiện
### Step 1: Configure Content Collections and Schemas
  - Define `src/content/config.ts` (or `src/content.config.ts` in Astro 5) with strict Zod schemas for title, description, publishDate, tags, and cover image.
  - Generate typed static paths via `getCollection` and `getStaticPaths`.

### Step 2: Build Zero-JS Layout Shells and SEO Metadata
  - Create a reusable `BaseLayout.astro` emitting canonical URLs, OpenGraph/Twitter meta tags, JSON-LD structured data, and `<ClientRouter />` / `<ViewTransitions />` if desired.
  - Use `<Image />` from `astro:assets` with explicit sizes and `loading='eager'` + `fetchpriority='high'` on hero images.

### Step 3: Hydrate Interactive Islands Selectively
  - Isolate interactive components into small framework islands with the lowest-priority hydration directive (`client:visible`, `client:media`, `client:idle`).
  - Pass minimal serializable props into islands; avoid wrapping entire page layouts in a single hydrated React root.

### Step 4: Add Sitemap, RSS, and Search
  - Enable `@astrojs/sitemap` and `@astrojs/rss` for automated discovery.
  - Integrate static client-side search (e.g., Pagefind) so search works without a backend server.

### Step 5: Verify Build Output and Client JS Footprint
  - Run `astro build` and inspect `dist/` chunk sizes to confirm non-interactive pages ship 0KB of framework JS.
  - Run Lighthouse on built pages to verify LCP, CLS = 0, and accessibility.

## 5. Rules, Formulas & Guardrails / Quy tắc kiểm soát
- Hydration Priority Rule: use `client:load` only for above-the-fold immediate controls; use `client:visible` for below-the-fold widgets and `client:idle` for non-urgent utilities.
- Zero-JS Page Rule: static blog/docs pages without interactive widgets must ship 0KB of React/Vue runtime.
- Schema Gate: build must fail if any Markdown/MDX entry is missing required SEO frontmatter (`title`, `description`, `publishDate`).

## 6. Common Pitfalls & Verification Checklist / Lỗi thường gặp & Checklist nghiệm thu
### Common Pitfalls to Avoid
- [!] Putting `client:load` on a top-level `<AppWrapper>` component, turning Astro back into a heavy SPA.
- [!] Using raw `<img>` tags pointing to `public/` instead of `astro:assets`, losing automatic AVIF/WebP optimization and width/height CLS protection.
- [!] Attaching DOM event listeners inside `<script>` tags without handling `astro:page-load` when View Transitions are enabled.

### Verification Checklist
- [ ] Typed Content Collections config with Zod frontmatter validation.
- [ ] Zero-JS `.astro` layouts, SEO head partial, and `astro:assets` image usage.
- [ ] Selectively hydrated interactive islands (`client:visible` / `client:idle`).
- [ ] Clean `astro build` output with sitemap/RSS and verified Lighthouse 95+ scores.
