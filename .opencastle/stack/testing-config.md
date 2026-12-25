# Testing Configuration

<!-- Written by `npx opencastle init` from the repository on 2026-12-22. It is yours: correct it and
     add what the code cannot say. No OpenCastle command rewrites it. -->

Read by the `testing-workflow` and `browser-testing` skills.

**Frameworks:** Jest (one `jest.config.ts` per project) and Playwright (`apps/sites-e2e/playwright.config.ts`)

**Test files:** `acceptance/` beside each `SPEC.md`; `apps/sites-e2e/src`

**Run:** `npm run test`, `npm run test:coverage`

## Browser checks

Dev server: `npx nx serve universe` (4200), `quantum` (4201) or `matter` (4202). What goes online: `npm run build:site && npm run start:site`.

Breakpoints (apps/universe/tailwind.config.js): sm 640px · md 768px · lg 1024px · xl 1280px · 2xl 1536px

## Still to describe

<!-- Add these by hand, or run /oc:bootstrap-customizations to have an agent read the code and fill them in. -->

- Test data: the text catalogs and `story.ts` of each chapter
