# ADR 4: One kind of chapter for all sites

Date: 2026-12-23 · Status: accepted

## Context

The first chapter was built by hand: its own page, its own scene, its own texts in a large catalog. Seventeen chapters built that way would drift apart, and a new one would take as long as the first.

## Decision

- A chapter is content: a list of stops with pieces of text (`story.ts`), texts per language, one 3D scene per stop, and the rules and the picture of a minigame. `packages/story` turns it into a page.
- Texts come in ten styles, from a shout to a flap. A style decides how a piece looks; the layout decides where it goes.
- Scenes are built from a few parts (`@stage/things`): a star, a planet, a swarm of specks, a sheet, a painted card, a black hole. A scene that needs more brings its own component.
- Most minigames are "find the right settings". `LabGame` does everything but the picture and the judge, which is a plain function. Slingshot has its own frame.
- A chapter's texts travel only with its own page.

## What we rejected

- **Free layout per chapter.** Prettier in single places, but somebody would have to check every page on every screen.
- **Texts in a content system.** One more service, for texts that are written in a pull request anyway.

## Consequences

- A fix to the page or the 3D reaches every chapter at once. So does a mistake, which is why the browser tests open them all.
- A chapter that doesn't fit the pattern first has to say what it needs that the pattern lacks.
