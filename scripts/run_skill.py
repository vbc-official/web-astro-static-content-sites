#!/usr/bin/env python3
"""Python runner and input validator for web-astro-static-content-sites."""

import argparse
import json
import sys
from pathlib import Path
from typing import Any, Dict, List

SKILL_SPEC: Dict[str, Any] = json.loads(r"""{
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
}""")


def build_template() -> Dict[str, str]:
    """Create starter JSON keyed by every required field."""
    return {item["field"]: "" for item in SKILL_SPEC["inputsRequired"]}


def validate_payload(payload: Dict[str, Any]) -> Dict[str, Any]:
    """Validate input JSON against required fields."""
    missing: List[str] = []
    present: List[str] = []
    for item in SKILL_SPEC["inputsRequired"]:
        field = item["field"]
        val = payload.get(field)
        if val is None or (isinstance(val, str) and not val.strip()):
            missing.append(field)
        else:
            present.append(field)
    total = len(SKILL_SPEC["inputsRequired"])
    score = round((len(present) / total) * 100, 1) if total else 100.0
    return {
        "skill": SKILL_SPEC["slug"],
        "ready": len(missing) == 0,
        "readinessPercent": score,
        "presentFields": present,
        "missingFields": missing,
    }


def render_runbook(payload: Dict[str, Any]) -> str:
    """Render structured Markdown runbook from supplied inputs."""
    lines = [
        f"# Runbook: [{SKILL_SPEC['id']}] {SKILL_SPEC['title']}",
        f"- Category: {SKILL_SPEC['category']}",
        "",
        "## Provided Inputs",
    ]
    for item in SKILL_SPEC["inputsRequired"]:
        field = item["field"]
        lines.append(f"- **{field}**: {payload.get(field, '<missing>')}")
    lines.append("")
    lines.append("## Workflow Steps")
    for idx, step in enumerate(SKILL_SPEC["workflowSteps"], start=1):
        lines.append(f"{idx}. **{step['stepTitle']}**")
        for act in step["actions"]:
            lines.append(f"   - {act}")
    lines.append("")
    lines.append("## Checklist")
    for chk in SKILL_SPEC["checklist"]:
        lines.append(f"- [ ] {chk}")
    return "\n".join(lines)


def export_markdown_report(payload: Dict[str, Any], out_path: Path) -> None:
    """Write a complete Markdown audit and checklist report to disk."""
    validation = validate_payload(payload)
    sections = [
        render_runbook(payload),
        "",
        "## Readiness Assessment",
        f"- Ready: {validation['ready']}",
        f"- Readiness Score: {validation['readinessPercent']}%",
        f"- Missing Fields: {', '.join(validation['missingFields']) or 'None'}",
        "",
        "## Key Rules & Guardrails",
    ]
    for rule in SKILL_SPEC["rules"]:
        sections.append(f"- {rule}")
    sections.append("")
    sections.append("## Common Pitfalls")
    for pitfall in SKILL_SPEC["pitfalls"]:
        sections.append(f"- {pitfall}")
    out_path.write_text("\n".join(sections) + "\n", encoding="utf-8")


def main() -> int:
    parser = argparse.ArgumentParser(description=f"Runner for {SKILL_SPEC['slug']}")
    parser.add_argument("--info", action="store_true")
    parser.add_argument("--checklist", action="store_true")
    parser.add_argument("--template", metavar="FILE")
    parser.add_argument("--validate", metavar="FILE")
    parser.add_argument("--runbook", metavar="FILE")
    args = parser.parse_args()

    if args.template:
        out_path = Path(args.template)
        out_path.write_text(json.dumps(build_template(), indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
        print(f"Wrote starter input template to {out_path}")
        return 0
    if args.validate:
        data = json.loads(Path(args.validate).read_text(encoding="utf-8"))
        report = validate_payload(data)
        print(json.dumps(report, indent=2, ensure_ascii=False))
        return 0 if report["ready"] else 2
    if args.runbook:
        data = json.loads(Path(args.runbook).read_text(encoding="utf-8"))
        print(render_runbook(data))
        return 0
    if args.checklist:
        for idx, chk in enumerate(SKILL_SPEC["checklist"], start=1):
            print(f"{idx}. [ ] {chk}")
        return 0

    print(json.dumps({
        "id": SKILL_SPEC["id"],
        "slug": SKILL_SPEC["slug"],
        "title": SKILL_SPEC["title"],
        "category": SKILL_SPEC["category"],
        "requiredInputCount": len(SKILL_SPEC["inputsRequired"]),
        "workflowStepCount": len(SKILL_SPEC["workflowSteps"]),
    }, indent=2, ensure_ascii=False))
    return 0


if __name__ == "__main__":
    sys.exit(main())
