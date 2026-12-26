---
id: quantum.antimatter
risk: standard
owner: etylsarin
depends_on: [story.chapter, story.lab, learning.facts]
---

# Antimatter and the Higgs

## Purpose

A visitor learns that every particle has a twin that destroys it, that even the shortest-lived twins seem to hold on to each other for a moment, that nobody knows why any matter is left, and that a field gives electrons the mass without which there would be no atoms. In the minigame they recognise a positron by its track, as in 1932.

## Requirements

- ANTI-1  The chapter has these stops, in this order: the mirror twin, when they meet, a pair for an instant (toponium), why is anything left, antimatter in a bottle, the field that gives mass.
- ANTI-2  Every fact passes the audit of `learning.facts`, and every text exists in every language of the site. Why there was more matter than antimatter, and whether the extra pairs of top quarks are toponium, are marked as open.
- ANTI-3  Every level of the minigame can be won with the controls it shows, and none is won as it opens.
- ANTI-4  Level `speed` lets the visitor change only the speed, level `twin` the particle and the speed, the others the particle, the way and the speed.
- ANTI-5  An electron from below bends to the right and a positron from below to the left. From above it is the other way round.
- ANTI-6  The radius of a track grows in proportion to the speed. In the levels with a plate, a particle has 0.55 of its speed behind it: in the upper half when it came from below, in the lower half when it came from above.
- ANTI-7  When the track bends to the other side than the one in the chamber, the hint is `side`. When it bends to the same side but the particle came from the other end, it is `plate`. Otherwise the speed decides: a level is won when it is at most 0.5 off, and the hint is `slow` or `fast` when it is not.

## Always true

- ANTI-A1  An electron and a positron that come from opposite ends bend to the same side.

## Stored data

Nothing. `learning.progress` keeps the stars.
