---
id: universe.exoplanets
risk: standard
owner: etylsarin
depends_on: [story.chapter, story.lab, learning.facts]
---

# Exoplanets and life

## Purpose

A visitor learns that most stars have planets, and how somebody can find a planet that nobody can see. In the minigame they do it the way telescopes do: from a dip in a star's light.

## Requirements

- EXO-1  The chapter has these stops, in this order: the crowd, the shadow, seven worlds, air, planets without a star, what comes next.
- EXO-2  Every fact passes the audit of `learning.facts`, and every text exists in every language of the site.
- EXO-3  Every level of the minigame can be won with the controls it shows, and none is won as it opens.
- EXO-4  While a planet is in front of its star, the star is darker by the share of its disc that the planet covers. The Sun is 109 Earths wide. The rest of the time it is at full light.
- EXO-5  The dips come back once per trip around the star.
- EXO-6  The measured dots of a level are the same on every visit, and lie around the light curve of the planet that is hidden in it.
- EXO-7  A level is won when the time of a trip is within 2.5% of the hidden planet's and the size between 12% too small and 13% too large. A wrong time comes first and gives `quick` or `slow`; then a wrong size gives `small` or `large`.
- EXO-8  The last level hides a planet that is within a tenth of Earth's size, around a star less than half as wide as the Sun.

## Always true

- EXO-A1  The star is never brighter than without a planet, and never darker than the covered share says.
- EXO-A2  A larger planet never makes a shallower dip.
