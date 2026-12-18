#!/usr/bin/env bash
set -euo pipefail

SKILL_ID="021"
SKILL_SLUG="web-astro-static-content-sites"
REPO_URL="https://github.com/vbc-official/web-astro-static-content-sites.git"
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

show_help() {
  cat <<EOF
Usage: bash scripts/quickstart.sh [--info | --inputs | --checklist | --template FILE | --validate FILE | --install DIR]
Skill: [${SKILL_ID}] ${SKILL_SLUG}
EOF
}

show_info() {
  printf 'Skill ID: %s\n' "${SKILL_ID}"
  printf 'Slug:     %s\n' "${SKILL_SLUG}"
  printf 'Repo:     %s\n' "${REPO_URL}"
}

show_inputs() {
  printf 'Required inputs for %s:\n' "${SKILL_SLUG}"
  printf '  - %s: %s\n' "Site Structure & Content Types" "Pages, blog/docs collections, i18n routes, and static vs. SSR/hybrid adapter needs."
  printf '  - %s: %s\n' "Interactive Islands" "Widgets requiring client JS (search modal, pricing toggle, carousel, newsletter form) and UI framework (React/Vue/Svelte)."
  printf '  - %s: %s\n' "SEO & Performance Targets" "Canonical URLs, OpenGraph tags, RSS/sitemap generation, and target Lighthouse scores."
  printf '  - %s: %s\n' "Deployment Target" "Static host (Cloudflare Pages, Vercel, Netlify, GitHub Pages) or edge/Node SSR adapter."
}

show_checklist() {
  printf 'Verification checklist for %s:\n' "${SKILL_SLUG}"
  printf '%s\n' "1. [ ] Typed Content Collections config with Zod frontmatter validation."
  printf '%s\n' "2. [ ] Zero-JS `.astro` layouts, SEO head partial, and `astro:assets` image usage."
  printf '%s\n' "3. [ ] Selectively hydrated interactive islands (`client:visible` / `client:idle`)."
  printf '%s\n' "4. [ ] Clean `astro build` output with sitemap/RSS and verified Lighthouse 95+ scores."
}

MODE="${1:---info}"
case "${MODE}" in
  --help|-h) show_help ;;
  --info) show_info ;;
  --inputs) show_inputs ;;
  --checklist) show_checklist ;;
  --template)
    OUT_FILE="${2:-input-template.json}"
    if command -v python >/dev/null 2>&1; then python "${SCRIPT_DIR}/run_skill.py" --template "${OUT_FILE}"; else node "${SCRIPT_DIR}/validate_skill.js" --template "${OUT_FILE}"; fi
    ;;
  --validate)
    IN_FILE="${2:?Missing input JSON file path}"
    if command -v python >/dev/null 2>&1; then python "${SCRIPT_DIR}/run_skill.py" --validate "${IN_FILE}"; else node "${SCRIPT_DIR}/validate_skill.js" --validate "${IN_FILE}"; fi
    ;;
  --install)
    TARGET_DIR="${2:-.agents/skills/${SKILL_SLUG}}"
    git clone "${REPO_URL}" "${TARGET_DIR}"
    ;;
  *)
    show_help
    exit 1
    ;;
esac
