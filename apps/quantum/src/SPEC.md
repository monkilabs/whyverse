---
id: quantum.home
risk: low
owner: etylsarin
depends_on: [quantum.antimatter, quantum.double-slit, quantum.entanglement, quantum.how-small, quantum.light, quantum.machines, quantum.superposition, quantum.tunnelling, quantum.uncertainty, stage.view, story.chapter]
---

# Home page of Quantum world

## Purpose

A visitor sees what the site is about, picks a chapter, and finds back to where they were. `src/home.tsx` exports `HomePage`; `src/chapters.ts` lists the chapters; the texts are in `src/content`.

## Requirements

- QHOME-1  The page shows all chapters in the order of the journey: how small is small, atoms and light, the double slit, superposition, uncertainty, tunnelling, entanglement, antimatter and the Higgs, quantum machines. Each has its title, a question and a link, over a picture from the chapter. Each also names all of its stops in their order, and every name leads straight to its stop, so that a visitor finds a subject without knowing its chapter.
- QHOME-2  The large button leads to the first chapter.
- QHOME-3  A chapter whose minigame the visitor has played shows how many stars they have, out of how many. The levels that the page counts are the levels that the minigame has.
- QHOME-4  When there is progress, the visitor can clear it. The page asks once more before it does.
- QHOME-5  The page says that nothing about the visitor is sent anywhere, and who made the pictures.
- QHOME-6  The page leads to Universe and to Matter.
- QHOME-7  Every text exists in every language of the site.
