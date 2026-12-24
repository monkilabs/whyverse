---
id: universe.black-holes
risk: standard
owner: etylsarin
depends_on: [story.chapter, story.lab, learning.facts]
---

# Black holes

## Purpose

A visitor learns what a black hole is and that it is no vacuum cleaner: far away, it pulls like any star of the same mass. In the minigame they bend light around one, with Einstein's equation behind it.

## Requirements

- HOLE-1  The chapter has these stops, in this order: the hole, falling in, keeping calm, the one in our galaxy, the first photo, the sleepers.
- HOLE-2  Every fact passes the audit of `learning.facts`, and every text exists in every language of the site.
- HOLE-3  Every level of the minigame can be won with the controls it shows, and none is won as it opens.
- HOLE-4  Light that is aimed far beside the hole bends by about as much as Einstein's formula says: 2 divided by the aim, in radians, with the aim in radii of the horizon. From an aim of 40 on, it is within 5% of that.
- HOLE-5  Light that is aimed closer than 2.598 radii (half of the square root of 27) falls in. Light aimed further out comes back.
- HOLE-6  Light that goes all the way around the hole counts as more than 180 degrees.
- HOLE-7  The levels ask for a turn of 24, 90, 180 and 270 degrees. The first is won within 3 degrees, the second within 8, the third within 20 and the last within 45.
- HOLE-8  A miss gives `fell` when the light fell in, `little` when it turned too little and `much` when it turned too much.

## Always true

- HOLE-A1  The closer light passes, the more it bends.
- HOLE-A2  The same aim gives the same path.
