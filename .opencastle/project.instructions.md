# Project Context

**Whyverse** (whyverse.org) is a family of interactive websites about science, for curious adults who don't work in it. There are three: **Universe**, **Matter** and **Quantum world**. `docs/HLD.md` says what it promises and what it will not do: read section 1 before you design anything.

## How it fits together

One Nx repository, no backend, no database, no accounts (`docs/architecture/adr-0001-one-repo-no-backend.md`).

| Path | What it is |
|---|---|
| `apps/universe`, `apps/matter`, `apps/quantum` | The sites: Next.js apps that build into plain files and hold only content. A chapter is a unit in `src/units/`: `story.ts`, `content/`, `scenes.tsx`, and its minigame in `src/` |
| `apps/sites-e2e` | Playwright tests of all of them, on the files that go online |
| `packages/story` | Turns a chapter's content into a page; the home page, languages, the `LabGame` minigame engine, the test rig |
| `packages/stage` | The 3D: `Stage`, and building blocks in `src/things/` |
| `packages/learning` | `facts`, `progress`, `minigame` |
| `packages/ui` | Plain interface components, with Storybook |
| `docs/` | What the project is as a whole; `docs/README.md` is the index |
| `site/` | The entry page that leads to all sites and the 404 page (`page.html`, `content/`), and the icons |

## Rules of this project

- **Every number and claim a visitor reads is a fact with a source** and a date it was checked, or data with a source. Look it up; never write one from memory. What scientists still argue about is marked open.
- **Every stop explains its subject** in one open piece of the style `why`: not only what is so, but how and why, for somebody who last had physics in high school. After a change to a chapter's texts, let the agent `curious-reader` read it before you publish. `docs/translation-style.md`, *How a stop explains*, has the rules.
- **Texts are keys** in `content/<locale>.json` beside the chapter or the site, never words in a component. A change comes in every language at once. `docs/translation-style.md` says how we explain things.
- **A page reads and works without 3D**, with a keyboard, with a screen reader and with reduced motion.
- **Nothing a visitor uses comes from another server.**
- **What two chapters need goes into a package.** Look at `@stage/things` and `@story` before you build something new, and look at the scene in a browser before you call it done.

## Agent contract

What every change needs, from a fresh clone to done. It is derived from `package.json`, the git hooks and `.github/workflows/`: when one of them changes, change this section with it.

- **Setup:** `npm ci`, on Node 24 (`.github/actions/setup-ci/action.yml`). The tests need it: older ones can't load the packages that come only as ES modules. No environment values and no database are needed.
- **Done check:** a change is done when `npx nx affected -t lint typecheck test` passes. For a change to a page, also `npm run build:site` and `npx nx run sites-e2e:e2e:ci`.
- **Units say who wrote them:** after a change to a unit, run `node scripts/check-rules.mjs record --model <the model you run as> --tool <the assistant>` and commit the `unit.json` files it writes. Where its acceptance tests changed, add `--tests-by` with the model that wrote them, or `"same session"`. After a rebuild, add `--rebuilt` and the unit's ID. The first lines of the script say the rest. `npm run verify:rules` fails without this, and when a rule from `manifest.yaml` is broken.
- **`docs/units.md` lists all units:** what each is for, what it uses and who uses it. `npm run units` writes it from the specs, so change the spec and run it again. A spec names every unit that its code imports under `depends_on`, and the check compares the two. A unit's folder can lie inside another's: `node scripts/check-rules.mjs code <unit>` prints exactly the files that a rebuild may delete.
- **What CI runs beyond it:** specs against their tests (`spec-check`), the manifesto's rules (`verify:rules`), the coverage baseline, the build, the npm audit gate and the browser tests, and a secret scan. Drafts are skipped.
- **Secrets:** none for the sites. `secret-scan.yml` and `cache-maintenance.yml` can use one GitHub Actions secret, `ALERT_WEBHOOK_URL`. Never read, print or set it.
- **Hands off:** `main` (every change goes through a pull request), and a merge publishes the sites at once; and the files OpenCastle writes (edit `.opencastle/` and run `npx --no opencastle sync --yes`).

## Key Commands

```bash
npx nx serve universe                  # http://localhost:4200, quantum on 4201, matter on 4202
npx nx affected -t lint typecheck test
npm run build:site                     # what goes online, in dist/site
node scripts/make-stills.mjs quantum light    # after a change to a 3D scene; needs a build
node scripts/make-brand.mjs            # after a change to the sign or the name (docs/brand.md)
npx tsx scripts/slingshot-levels.ts    # how many aims win each level; after a change to one
npx @monkilabs/backbone unit <path>    # a new feature starts as a unit
```

## Domain Quick Reference

| Domain | Skill | Key paths |
|---|---|---|
| A unit and its spec | `unit-specs` | `**/SPEC.md` |
| Pages and languages | `nextjs-framework` | `packages/story/src/site.tsx`, `apps/*/src/app/` |
| Accessibility | `accessibility-standards` | every component |
| Browser tests | `playwright-testing` | `apps/sites-e2e/` |
| Workspace and projects | `nx-workspace` | `nx.json`, `**/project.json` |
| Publishing | `github-platform` | `.github/workflows/pages.yml`, `docs/runbook.md` |
