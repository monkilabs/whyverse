---
id: quantum.double-slit
risk: standard
owner: etylsarin
depends_on: [story.chapter, story.lab, learning.facts]
---

# The double slit

## Purpose

A visitor sees that single particles make the pattern of a wave, and that looking spoils it. In the minigame they find out what the width of the stripes depends on.

## Requirements

- SLIT-1  The chapter has these stops, in this order: when waves meet, one by one, no peeking, how large it works.
- SLIT-2  Every fact passes the audit of `learning.facts`, and every text exists in every language of the site.
- SLIT-3  Every level of the minigame can be won with the controls it shows, and none is won as it opens.
- SLIT-4  The width of the stripes is the length of the wave divided by the distance of the openings.
- SLIT-5  Level `gap` asks for a width of 2 and lets the visitor move only the openings. Level `wave` asks for a third and lets them change only the wave. Level `both` asks for 1, and at least three different settings win it. Level `heavy` asks for an eighth.
- SLIT-6  A level is won when the width is within 6%. Otherwise the hint says that the stripes have to be `wider` or `finer`.
