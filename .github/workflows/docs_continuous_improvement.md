---
name: Docs Continuous Improvement
concurrency:
  group: "${{ github.repository }}-${{ github.workflow }}"
  cancel-in-progress: true
on:
  workflow_dispatch:
  schedule: every 3 days
  skip-if-match:
    query: "is:pr is:open head:automation/docs-continuous-improvement label:documentation label:automated-pr"
permissions:
  copilot-requests: write
  actions: read
  contents: read
safe-outputs:
  create-pull-request:
    title-prefix: "[docs-improvement] "
    base-branch: main
    protected-files: allowed
timeout-minutes: 15
max-ai-credits: 25
model: sonnet
network:
  allowed: [defaults, github]
tools:
  bash: true
imports:
  - carlkidcrypto/shared-workflows/shared/docs-continuous-improvement-core.md@e3c8f17974d590acbc50a16212b2837510ea45ef
  - carlkidcrypto/shared-workflows/shared/pr-preflight-checklist.md@e3c8f17974d590acbc50a16212b2837510ea45ef
---

# Documentation Continuous Improvement

Review and improve this repository's documentation gradually over time.

## Repo-Specific Targets

- `README.rst`, `CHANGELOG.md` (do not rewrite historical release entries), `Software-Requirements.rst`
- `PLATFORMS-TESTED.md`, `TROUBLESHOOTING-WINDOWS-WSL.md`, `TROUBLESHOOTING-LINUX.md`
- `sphinx_docs_build/source/` (`.rst`, configuration, and landing-page content)
- Public TypeScript docstrings and comments in `src/`

## Repo-Specific Rules

- Run `audit_docs.py` (resolved per `shared/docs-continuous-improvement-core.md`, with `--fix` if issues are found) before manual reads.
- Keep npm, Docker, Matterbridge, PurpleAir logger, Matter commissioning, mDNS/networking, firewall, IPv6, controller-sharing, and cron guidance aligned with `src/`, `package.json`, and Docker files.
- Highlight safety around `--fdr`, persistent volumes, commissioning state, firewall rules, and immutable Docker image tags.
- Keep examples privacy-safe using placeholders (`FULL_PATH_TO_SCRIPT`, `FULL_PATH_TO_SETTINGS_FILE`, `YOUR_LAN_INTERFACE`); never expose personal paths, IPs, hostnames, or tokens.
- For Sphinx edits, verify with `cd sphinx_docs_build && make clean && make html SPHINXOPTS="-W"`.
- Exclude `docs/html/`, `docs/html_*`, `dist/`, `node_modules/`, `package-lock.json`, Dockerfiles, runtime config, and tests.

## Pull Request

- Branch: `automation/docs-continuous-improvement` | Base: `main` | Title: `[docs-improvement] <short summary>` | Commit: `docs: improve documentation`
- Body: files updated, improvement types, follow-up gaps, and confirmation of no runtime or generated-artifact changes.
