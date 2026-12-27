---
id: matter.home
risk: low
owner: etylsarin
depends_on: [matter.climbing, matter.floating, matter.light, matter.magnets, matter.solid, matter.switch, matter.thin, matter.water, stage.view, story.chapter]
---

# Home page of Matter

## Purpose

A visitor sees what the site is about, picks a chapter, and finds back to where they were. `src/home.tsx` exports `HomePage`; `src/chapters.ts` lists the chapters; the texts are in `src/content`.

## Requirements

- MHOME-1  The page shows all chapters in the order of the journey: solid ground, ice and water and steam, magnets, the switch in every chip, light from a crystal, floating on the cold, the liquid that climbs out, one atom thick. Each has its title, a question and a link, over a picture from the chapter. Each also names all of its stops in their order, and every name leads straight to its stop, so that a visitor finds a subject without knowing its chapter.
- MHOME-2  The large button leads to the first chapter.
- MHOME-3  A chapter whose minigame the visitor has played shows how many stars they have, out of how many. The levels that the page counts are the levels that the minigame has.
- MHOME-4  When there is progress, the visitor can clear it. The page asks once more before it does.
- MHOME-5  The page says that nothing about the visitor is sent anywhere, and who made the pictures.
- MHOME-6  The page leads to Quantum world and to Universe.
- MHOME-7  Every text exists in every language of the site.
