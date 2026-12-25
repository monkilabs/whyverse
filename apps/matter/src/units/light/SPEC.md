---
id: matter.light
risk: standard
owner: etylsarin
depends_on: [story.chapter, story.lab, learning.facts]
---

# Light from a crystal

## Purpose

A visitor learns how an LED turns electricity into light, why blue was needed for white, how a camera turns light back into electricity, and why light stays inside a glass fibre. In the minigame they mix colours from red, green and blue.

## Requirements

- GLOW-1  The chapter has these stops, in this order: straight into light, the missing blue, the other way round, light around the corner.
- GLOW-2  Every fact passes the audit of `learning.facts`, and every text exists in every language of the site.
- GLOW-3  Every level of the minigame can be won with the controls it shows, and none is won as it opens.
- GLOW-4  Each lamp goes from 0 to 10. The wanted light is 10, 10, 10 of red, green and blue in level `white`, 10, 10, 0 in `yellow`, 6, 0, 10 in `violet` and 10, 6, 2 in `candle`.
- GLOW-5  A level is won when each lamp is at most 1 off. Otherwise the hint names the lamp that is farthest off and whether it needs more or less, such as `blue-more`. Of lamps that are equally far off, the first of red, green and blue is named.
- GLOW-6  Level `white` lets the visitor change only the blue.

## Always true

- GLOW-A1  Whoever changes the lamp that the hint names by one, again and again, wins in at most 30 steps.

## Stored data

Nothing. `learning.progress` keeps the stars.
