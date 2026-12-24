# Deployment Configuration

<!-- Written by `npx opencastle init` from the repository on 2026-12-22. It is yours: correct it and
     add what the code cannot say. No OpenCastle command rewrites it. -->

Read by the `deployment-infrastructure` skill.

**Platform:** GitHub Pages, plain files (`docs/architecture/adr-0003-plain-files-on-github-pages.md`)

**Build:** `npm run build:site`, with `BASE_PATH` set to the path the sites live under

**CI:** `.github/workflows/pages.yml` publishes a merge to `main`; `ci.yml` and `e2e.yml` check a pull request

## Environment

`BASE_PATH` and, from it, `NEXT_PUBLIC_BASE_PATH`. No secret.

## Rollback

`docs/runbook.md`.
