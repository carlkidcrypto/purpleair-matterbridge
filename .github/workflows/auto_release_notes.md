---
name: Auto Update Release Notes
concurrency:
  group: "${{ github.repository }}-${{ github.workflow }}"
  cancel-in-progress: true
  job-discriminator: ${{ github.run_id }}
on:
  release:
    types: [published]
  workflow_dispatch:
    inputs:
      backfill_all:
        description: Backfill release notes for ALL existing releases
        required: false
        default: "false"
        type: boolean
      additional_context:
        description: Optional extra context to incorporate into every release note
        required: false
        default: ""
        type: string
permissions:
  actions: read
  contents: read
  copilot-requests: write
timeout-minutes: 20
max-ai-credits: 40
model: sonnet
network:
  allowed: [defaults, github, node, python]
tools:
  bash: true
imports:
  - carlkidcrypto/shared-workflows/shared/auto-release-notes-core.md@8547acd05c15c5727e663fb842576fc190030684
---

# Auto Update Release Notes

When a new release is published, generate and update its GitHub release notes from local git history, commit paths, and available PR or issue references.

## Goals

- Group changes into themes relevant to this TypeScript Matter plugin (`Runtime / Plugin`, `Containers / Packaging`, `Features / Enhancements`, `Bug Fixes`, `Tests`, `CI / Workflows`, `Documentation`, `Dependencies`, `Chores / Misc`).
- Include npm installation (`npm install purpleair-matterbridge@<npm_version>`) and immutable Docker image guidance (`docker pull carlkidcrypto/purpleair-matterbridge-images:<immutable_tag>`, Docker Hub, GHCR) for the released version.
- Fully overwrite the release body unless it contains `<!-- PROTECTED -->`.

## Steps

Use `.github/scripts/generate_release_notes.py` (pass `--additional-context "<context>"` when `additional_context` is non-empty):

- **`release: published`**:
  ```bash
  mkdir -p /tmp/gh-aw/agent
  python3 .github/scripts/generate_release_notes.py --tag "${{ github.event.release.tag_name }}" --output-file /tmp/gh-aw/agent/release_notes.md
  ```
  Review `/tmp/gh-aw/agent/release_notes.md` and update the release via `update_release` (or `--publish`).
- **`workflow_dispatch` (`backfill_all: true`)**:
  ```bash
  python3 .github/scripts/generate_release_notes.py --backfill --publish
  ```
- **`workflow_dispatch` (`backfill_all: false` or unset)**:
  ```bash
  python3 .github/scripts/generate_release_notes.py --latest --publish
  ```

## Repo-Specific Constraints

- Do not invent a `latest` Docker tag; this repository publishes immutable image tags only.
- Do not push commits, open PRs, or modify repository files.
