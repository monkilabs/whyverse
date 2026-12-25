---
id: matter.solid
risk: standard
owner: etylsarin
depends_on: [story.chapter, story.lab, learning.facts]
---

# Solid ground

## Purpose

A visitor learns that atoms are almost empty, and that things are solid because electrons keep out of each other's way. In the minigame they put the electrons of an atom in their places.

## Requirements

- SOLID-1  The chapter has these stops, in this order: mostly nothing, you never touch the table, one seat, one electron, it even holds up stars.
- SOLID-2  Every fact passes the audit of `learning.facts`, and every text exists in every language of the site.
- SOLID-3  Every level of the minigame can be won with the controls it shows, and none is won as it opens.
- SOLID-4  The rows have room for 2, 8 and 8 electrons. The levels `helium`, `carbon`, `neon` and `sodium` ask for 2, 6, 10 and 11 electrons.
- SOLID-5  When a row has more electrons than seats, the hint is `full`. Otherwise it is `few` or `many` when their number differs from the charges, and `low` when a row has electrons while a lower one has a free seat. Only when nothing of this is so, the level is won.

## Always true

- SOLID-A1  For each level exactly one way to seat the electrons wins.

## Stored data

Nothing. `learning.progress` keeps the stars.
