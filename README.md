# Whyverse

[![Whyverse: science you can touch](site/share.jpg)](https://whyverse.org)

**[whyverse.org](https://whyverse.org)** is for everyone who still asks why. Interactive journeys through science: 3D pictures you can touch, a few words around them, and a minigame in every chapter. English and Czech.

| Journey | App | What it is |
|---|---|---|
| [Universe](https://whyverse.org/universe/) | `apps/universe` | Ten chapters, from our Sun to the edge of what we can see |
| [Matter](https://whyverse.org/matter/) | `apps/matter` | Eight chapters, from the floor under you to a cat in a net of atoms |
| [Quantum world](https://whyverse.org/quantum/) | `apps/quantum` | Nine chapters, from an atom to what nobody knows |

## Start

You need Node.js 24.9 or later. Older ones run the site, but not its tests.

```bash
npm install
npx nx serve universe   # http://localhost:4200
npx nx serve quantum    # http://localhost:4201
npx nx serve matter     # http://localhost:4202
```

There is no database and no key to set up.

The pre-commit hook scans for secrets with the [Infisical CLI](https://infisical.com/docs/cli/overview): `npm install -g @infisical/cli`.

## Layout

```
apps/
  universe/       the Universe site: chapters, scenes, texts, minigames
  matter/         the Matter site
  quantum/        the Quantum world site
  sites-e2e/      browser tests of all of them (Playwright)
packages/
  story/          turns a chapter's content into a page; home page, languages
  stage/          the 3D: the journey from scene to scene, and its building blocks
  learning/       sourced facts, progress, the frame around a minigame
  ui/             shared interface components
docs/             what the project is as a whole; docs/README.md is the index
site/             the entry page that leads to all sites, the 404 page and the icons
scripts/          joining the sites, the brand's pictures, stills of the scenes, planet maps, levels of Slingshot
```

A feature is a **unit**: a folder with a `SPEC.md`, a contract and acceptance tests, whose code can be rebuilt from them. Add one with `npx @monkilabs/backbone unit <path>`.

## Check a change

```bash
npx nx affected -t lint typecheck test
```

To see exactly what goes online:

```bash
npm run build:site && npm run start:site    # http://127.0.0.1:4200
npx nx run sites-e2e:e2e                    # the browser tests, on that build
```

After a change to a 3D scene, photograph it again: `node scripts/make-stills.mjs universe stars`.

## A new chapter

1. `npx @monkilabs/backbone unit apps/<site>/src/units/<chapter>`, then write its `SPEC.md`.
2. `story.ts`: the stops and their pieces, each with its source. `more.ts`: the small facts behind the button of each stop. `content/<locale>.json`: the words.
3. `scenes.tsx`: one scene per stop, from the building blocks in `@stage/things`. A part that only this chapter has goes to `scene/`.
4. `src/`: the rules of the minigame as plain functions, and its picture. `LabGame` does the rest.
5. Add it to `chapters.ts`, `site.ts` and `src/content/`.

## Publish

Every merge to `main` puts all sites on [whyverse.org](https://whyverse.org) and makes a new [version](https://github.com/monkilabs/whyverse/releases) (`.github/workflows/pages.yml`). [docs/runbook.md](docs/runbook.md) says how to undo it.

## Licence

| What | Licence |
|---|---|
| The code, and everything not named below | [MIT](LICENSE) |
| The words on the sites (`content/*.json`) and the pictures the code draws (`apps/*/public/stills`, `site/share.jpg`, `site/brand/world.webp`), in the repository or on the screen | [CC BY 4.0](LICENSE-CONTENT) |

Use, change and share them, also commercially. With the code, keep the text of its licence. With words and pictures, give credit ("Whyverse, whyverse.org, CC BY 4.0") and say if you changed something.

The licences don't cover:

- **The planet maps**, which are not ours: [Solar System Scope](https://www.solarsystemscope.com/textures/), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). `apps/universe/public/space/LICENSE.txt` lists every file made from them and what we changed. For a picture that shows them, credit both.
- **The fonts**: Spectral and Karla, under the [SIL Open Font License](https://openfontlicense.org/).
- **The names Whyverse and MonkiLabs, the sign and the logo.** Give your own version a name and a sign of its own.
- **The agent files in `.claude/`**, which come from [OpenCastle](https://github.com/monkilabs/opencastle) under its own MIT licence. A skill adapted from somebody else names them at its end.

Palette: "Ocean Sunset" from [coolors.co](https://coolors.co/palettes/trending).
