# Release Tools

Standardized automation and validation utilities for managing releases, version bumps, dependency synchronization, and documentation checks across `purpleair-matterbridge`.

## Overview

The `release_tools/` directory delegates version bumping to the unified `carlkidcrypto/shared-workflows` engine (`scripts/bump_version.py`) via a thin local shim (`release.sh`) configured by `release_tools/release_config.json`.

## Available Tools

### `release.sh`

Thin consumer shim (`shared-workflows/scripts/bump_version_shim.sh`, pinned to `a4fd4c862d701ebca58944ad31ec99267c5dcda1`) that delegates version bumps to `shared-workflows/scripts/bump_version.py` using `release_tools/release_config.json`.

- **Validation**: Supports CalSemVer (e.g. `2026.12.15`, `2026.12.15-beta.0`) and Semantic Versioning.
- **Auto-detection**: Automatically reads the current version from `package.json` (`version_source` in `release_config.json`).
- **Safety checks**:
  - Updates `package.json`, `package-lock.json`, `purpleair-matterbridge.config.json`, and `sphinx_docs_build/source/conf.py`.
  - Runs `black --check sphinx_docs_build/source/conf.py` and configured `verify_commands` (`format:check`, `lint`, `typecheck`, `test`, `build`) when `--verify` is passed.

### `release_config.json`

Repository-specific configuration consumed by `bump_version.py` (`version_source`, `excludes`, `semver_files`, `extra_files`, and `verify_commands`).

### `bump_purpleair_data_logger.sh`

Dedicated script for synchronizing the `purpleair-data-logger` dependency version across Docker configuration and documentation without changing the Matterbridge plugin package version.

### Command-Line Usage

```bash
# Preview changes without modifying files
./release_tools/release.sh --dry-run 2026.12.15

# Bump version and automatically verify formatting, linting, typechecking, tests, and build
./release_tools/release.sh --verify 2026.12.15

# Emit machine-readable JSON output
./release_tools/release.sh --dry-run --json 2026.12.15

# Bump only purpleair-data-logger dependency
./release_tools/bump_purpleair_data_logger.sh 2026.12.15
```

### Options

| Flag | Long Option | Description |
| :--- | :--- | :--- |
| `-n` | `--dry-run` | Shows files that would be modified without writing changes. |
| `-v` | `--verify` | Runs `black --check` on `conf.py` and `verify_commands` (`format:check`, `lint`, `typecheck`, `test`, `build`). |
| | `--json` | Emits machine-readable JSON output. |
| `-h` | `--help` | Displays help message and examples. |

---

## Managed File Touchpoints

When running `release.sh` in `purpleair-matterbridge`, the following files are synchronized:

1. `package.json` &mdash; npm plugin package version
2. `package-lock.json` &mdash; npm dependency lockfile
3. `purpleair-matterbridge.config.json` &mdash; Matterbridge plugin configuration manifest
4. `sphinx_docs_build/source/conf.py` &mdash; Sphinx documentation release variable (`release = "<VER>"`)

When running `bump_purpleair_data_logger.sh`:
5. `docker/requirements.txt` &mdash; Docker PurpleAir data logger pip requirement pin
6. `README.rst` &mdash; Documentation image tags
7. `TROUBLESHOOTING-WINDOWS-WSL.md` &mdash; WSL troubleshooting guide image tag references

---

## Standard Release Checklist

1. **Create a release branch or worktree**:
   ```bash
   git checkout -b chore/bump-v2026.12.15
   ```
2. **Execute version bump with verification**:
   ```bash
   ./release_tools/release.sh --verify 2026.12.15
   ```
3. **Inspect the git status and diff**:
   ```bash
   git diff
   ```
4. **Commit and push**:
   ```bash
   git commit -am "chore: bump version to 2026.12.15"
   git push -u origin chore/bump-v2026.12.15
   ```
5. **Open Pull Request**:
   - Open a PR targeting `main`.
   - Wait for maintainer review and merge.
