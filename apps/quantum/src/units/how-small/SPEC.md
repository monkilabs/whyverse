---
id: quantum.how-small
risk: standard
owner: etylsarin
depends_on: [story.chapter, story.lab, learning.facts]
---

# How small is small?

## Purpose

A visitor zooms from a grain down to quarks and learns how empty matter is, and that an electron is a cloud and no planet. In the minigame they look for things with a magnifying glass, ten times closer with each step.

## Requirements

- SMALL-1  The chapter has these stops, in this order: atoms in rows, the cloud, the core, three quarks, the end.
- SMALL-2  Every fact passes the audit of `learning.facts`, and every text exists in every language of the site.
- SMALL-3  Every level of the minigame can be won with the controls it shows, and none is won as it opens.
- SMALL-4  The glass goes in steps of ten, from 1 metre (step 0) to a millionth of a nanometre (step 15). The value is shown in words or numbers that the visitor's language uses.
- SMALL-5  A cell is at step 5, a virus at step 7, an atom at step 10 and its core at step 14.
- SMALL-6  Too far away gives `closer`, too close gives `back`.
- SMALL-7  The visitor has to see what fills the picture: it is named only when they check, and the scale marks every step alike. Between an atom and its core it names nothing, because there is nothing.
