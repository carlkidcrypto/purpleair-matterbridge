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
  github: false
  bash: true
imports:
  - carlkidcrypto/shared-workflows/shared/docs-continuous-improvement-core.md@f28e00b87100cb559f0d890f66eeca8c5e347b1c
  - carlkidcrypto/shared-workflows/shared/pr-preflight-checklist.md@f28e00b87100cb559f0d890f66eeca8c5e347b1c
steps:
  - name: Pre-fetch and run docs audit
    run: |
      mkdir -p /tmp/gh-aw/agent
      if [ -f ".github/scripts/audit_docs.py" ]; then
        cp .github/scripts/audit_docs.py /tmp/gh-aw/agent/audit_docs.py
      elif ! curl -fsSL --retry 5 --retry-delay 2 --retry-all-errors \
        "https://raw.githubusercontent.com/carlkidcrypto/shared-workflows/75599aad2a535029909b7e47909b9a53e7e028c3/scripts/audit_docs.py" \
        -o /tmp/gh-aw/agent/audit_docs.py; then
        rm -f /tmp/gh-aw/agent/audit_docs.py
        echo "Audit unavailable: failed to fetch audit_docs.py" > /tmp/gh-aw/agent/docs_audit.txt
      fi
      if [ -f /tmp/gh-aw/agent/audit_docs.py ]; then
        python3 /tmp/gh-aw/agent/audit_docs.py > /tmp/gh-aw/agent/docs_audit.txt 2>&1 || true
      fi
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

## Pre-Computed Audit

- Read `/tmp/gh-aw/agent/docs_audit.txt` first (generated before the agent started) instead of curling external scripts.
- If `/tmp/gh-aw/agent/audit_docs.py` is present, re-run `python3 /tmp/gh-aw/agent/audit_docs.py` locally after edits to verify zero regressions.
