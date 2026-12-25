---
id: matter.floating
risk: standard
owner: etylsarin
depends_on: [story.chapter, story.lab, learning.facts]
---

# Floating on the cold

## Purpose

A visitor learns what a superconductor is, how electrons pass through it without resistance, why a magnet floats above it, and how warm it may be. In the minigame they find the temperature at which only the right magnets float.

## Requirements

- FLOAT-1  The chapter has these stops, in this order: no resistance at all, two by two, it floats, the race for warmth.
- FLOAT-2  Every fact passes the audit of `learning.facts`, and every text exists in every language of the site. Whether there is a superconductor for room temperature is marked as open.
- FLOAT-3  Every level of the minigame can be won with the controls it shows, and none is won as it opens.
- FLOAT-4  Mercury floats a magnet up to 4.2 degrees above absolute zero, lead up to 7.2, niobium up to 9.2 and the ceramic up to 30. The dial goes through 2, 4, 6, 8, 10, 15, 20, 28, 35 and 77 degrees.
- FLOAT-5  Level `all` is won with the warmest step at which all four float, `two` when niobium and ceramic float and the others don't, `one` with the coldest step at which only the ceramic floats, and `warm` with the warmest step at which it does.
- FLOAT-6  When somebody falls who should float, the hint is `colder`. Otherwise it is `warmer`, or in level `one` `cooler` when a colder step would do as well.
- FLOAT-7  Who floats and who falls is shown only after a check, and up to how many degrees each of the four works only when the level is won.

## Always true

- FLOAT-A1  For each level exactly one step of the dial wins.

## Stored data

Nothing. `learning.progress` keeps the stars.
