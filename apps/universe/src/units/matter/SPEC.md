---
id: universe.matter
risk: standard
owner: etylsarin
depends_on: [story.chapter, story.lab, learning.facts]
---

# What the universe is made of

## Purpose

A visitor learns that everything we can see is only a twentieth of what there is, and that nobody knows what the rest is. In the minigame they find dark matter the way Vera Rubin did: from stars that go around too fast.

## Requirements

- DARK-1  The chapter has these stops, in this order: the shares, dark matter, the web, dark energy, doubts.
- DARK-2  Every fact passes the audit of `learning.facts`, and every text exists in every language of the site.
- DARK-3  Every level of the minigame can be won with the controls it shows, and none is won as it opens.
- DARK-4  Without dark matter, stars far out go around more slowly than stars halfway.
- DARK-5  With much dark matter, the speed far out stays almost level: between halfway and the edge it changes by less than a tenth in the level `flat`.
- DARK-6  A level is won when the curve is within 4.5% at the edge of what is seen and within 6% near the middle, at 12% of the way out. The outer part comes first and gives `outer-more` or `outer-less`; then the inner part gives `inner-more` or `inner-less`. Level `naive` shows only the part near the middle and lets the visitor change only the stars, so its hints are always `inner-more` and `inner-less`.
- DARK-7  The levels `flat`, `dwarf` and `bright` can't be won without dark matter.

## Always true

- DARK-A1  More stars or more dark matter never make anything go around more slowly.
