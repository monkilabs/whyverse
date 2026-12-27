# Whyverse — Low-Level Design

> Only what no single unit can tell you. What one unit does is in its
> `SPEC.md`; how its code works today is in the code.

## 1. Data

There is no server-side data. Three kinds of data exist:

| Data | Where | Who writes it |
|---|---|---|
| Facts: ID, source, date checked, whether it is settled | TypeScript beside the chapter | A person or an agent, in a pull request |
| A chapter: its stops and pieces, and the details behind each stop's button | `story.ts` and `more.ts` in the chapter's unit | The same |
| Its texts, the facts' wording included | `content/<locale>.json` in the chapter's unit | The same, all languages in one pull request |
| Its scenes | `scenes.tsx` in the chapter's unit, one per stop; larger parts of them in `scene/` | The same |
| Still pictures of the scenes, and the covers on the home pages | `apps/<site>/public/stills/` | `scripts/make-stills.mjs`, after a scene has changed |
| Progress | The visitor's `localStorage` | The site |

## 2. Rules that always hold

- A number shown to a visitor comes from a fact or from data with a source. It is never typed into a component.
- The physics and scoring of a minigame are plain functions: the same input gives the same result, in a test and in the browser.
- A text is a key in the catalogs. No component contains words.
- An app holds content; what two chapters need is in a package.
- The current stop is worked out from where the stops are now, never from what happened before. One place decides it, and the picture, the list and the address follow.
- `packages/story` is the only shared package that imports Next.js.
- Every address in a page starts with the base path (`files.root`), because a site doesn't live at the root of its domain.

## 3. Flows across units

**Showing a stop:** `useCurrentStop` names the current stop. `Chapter` gives it to `Stage`, which flies there and draws only the stop it leaves and the one it reaches.

**Touching a picture:** a press or a dial goes into the `Controls` that every scene reads on each frame. React doesn't render for it.

**Finishing a chapter:** the minigame reports a result to its frame (`minigame`). The frame hands it to `progress`, which keeps the best one. The home page reads `progress` and marks the chapter.

## 4. Tests

- **Acceptance tests** beside each unit prove its spec, in Jest.
- **`packages/story/src/testing`** puts a page around a chapter and plays its minigame, for all of those tests.
- **`apps/sites-e2e`** opens the files that go online in a browser, on a desktop and a phone, some of it also in Safari's engine, and in every language: every stop down and up again, accessibility at every stop, pages without scripts, minigames with the keyboard, and every 3D scene once.
- `coverage-baseline.json` keeps coverage from falling.
