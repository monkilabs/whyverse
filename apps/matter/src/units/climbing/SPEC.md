---
id: matter.climbing
risk: standard
owner: etylsarin
depends_on: [story.chapter, story.lab, learning.facts]
---

# The liquid that climbs out

## Purpose

A visitor learns what a superfluid does and why: close to absolute zero, atoms spread out as waves until they all act as one. In the minigame they cool atoms just far enough for their waves to touch.

## Requirements

- CLIMB-1  The chapter has these stops, in this order: up the wall and out, through the finest cracks, the whirl that stays, one single wave.
- CLIMB-2  Every fact passes the audit of `learning.facts`, and every text exists in every language of the site.
- CLIMB-3  Every level of the minigame can be won with the controls it shows, and none is won as it opens.
- CLIMB-4  The wave of an atom is 5.82 atoms wide, divided by the square root of its mass and of its temperature. Helium has mass 4, neon 20, lithium 7. The temperature is in degrees above absolute zero.
- CLIMB-5  A level is won when the wave is at least as wide as the gap from atom to atom, and at most 12 percent wider. When it is narrower, the hint is `apart`, when it is wider, `over`.
- CLIMB-6  Levels `cool` and `heavy` let the visitor change only the temperature, `crowd` only the gap, and `both` both.

## Always true

- CLIMB-A1  Colder or lighter atoms never have a shorter wave.

## Stored data

Nothing. `learning.progress` keeps the stars.
