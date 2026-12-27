---
id: universe.home
risk: low
owner: etylsarin
depends_on: [stage.view, story.chapter, story.lab, universe.big-bang, universe.black-holes, universe.exoplanets, universe.galaxies, universe.gravitational-waves, universe.how-we-know, universe.matter, universe.neutrinos, universe.solar-system, universe.stars]
---

# Home page of Universe

## Purpose

A visitor sees what the site is about, picks a chapter, and finds back to where they were. `src/home.tsx` exports `HomePage`; `src/chapters.ts` lists the chapters; the texts are in `src/content`.

## Requirements

- HOME-1  The page shows all chapters in the order of the journey: solar system, types of stars, exoplanets, black holes, galaxies, gravitational waves, neutrinos, what the universe is made of, Big Bang, how we know. Each has its title, a question and a link, over a picture from the chapter. Each also names all of its stops in their order, and every name leads straight to its stop, so that a visitor finds a subject without knowing its chapter.
- HOME-2  The large button leads to the first chapter.
- HOME-3  A chapter whose minigame the visitor has played shows how many stars they have, out of how many. The levels that the page counts are the levels that the minigame has.
- HOME-4  When there is progress, the visitor can clear it. The page asks once more before it does.
- HOME-5  The page says that nothing about the visitor is sent anywhere, and who made the pictures.
- HOME-6  The page leads to Matter and to Quantum world.
- HOME-7  Every text exists in every language of the site.
